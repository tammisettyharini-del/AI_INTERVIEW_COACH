/// <reference types="vite/client" />
import { supabase } from "@/integrations/supabase/client";

const FILLER_WORDS = [
  "um", "uh", "like", "you know", "basically", "literally", "actually",
  "right", "so", "kind of", "sort of", "i mean", "honestly", "just", "yeah",
];

function detectFillers(transcript: string) {
  const lower = ` ${transcript.toLowerCase().replace(/[.,!?;:]/g, " ")} `;
  const found: { word: string; count: number }[] = [];
  let total = 0;
  for (const w of FILLER_WORDS) {
    const re = new RegExp(`\\s${w.replace(/ /g, "\\s+")}\\s`, "g");
    const matches = lower.match(re);
    if (matches && matches.length) {
      found.push({ word: w, count: matches.length });
      total += matches.length;
    }
  }
  const score = Math.max(0, 10 - total * 1.5);
  return { total, list: found, score: Math.round(score * 10) / 10 };
}

interface AiResult {
  transcript: string;
  clarity: number;
  clarity_reason: string;
  confidence: number;
  confidence_reason: string;
  relevance: number;
  relevance_reason: string;
  what_did_well: string;
  what_to_improve: string;
  pro_tip: string;
  model_answer: string;
}

async function callAi(audioBase64: string, mime: string, questionText: string): Promise<AiResult> {
  const apiKey = (import.meta as { env: Record<string, string> }).env.VITE_OPENAI_API_KEY;
  if (!apiKey) throw new Error("VITE_OPENAI_API_KEY not set in .env");

  const format = mime.includes("webm") ? "webm" : mime.includes("mp4") ? "mp4" : "wav";

  const body = {
    model: "gpt-4o-audio-preview",
    messages: [
      {
        role: "system",
        content: `You are an expert interview coach. Transcribe the audio EXACTLY as spoken (include filler words like "um", "uh", "like" — do not clean them up). Then evaluate the answer and produce a model ideal answer. Use the submit_evaluation tool to return your structured response. Score 0-10 (one decimal allowed). Be specific and honest in reasons; cite phrases from the transcript.`,
      },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `Interview question:\n"""${questionText}"""\n\nTranscribe the recording, then evaluate the candidate's spoken answer.`,
          },
          {
            type: "input_audio",
            input_audio: { data: audioBase64, format },
          },
        ],
      },
    ],
    tools: [
      {
        type: "function",
        function: {
          name: "submit_evaluation",
          description: "Return transcript, scores, feedback and model answer.",
          parameters: {
            type: "object",
            properties: {
              transcript: { type: "string", description: "Verbatim transcript including filler words." },
              clarity: { type: "number", description: "0-10. Structure and easy-to-follow." },
              clarity_reason: { type: "string" },
              confidence: { type: "number", description: "0-10. Tone, assertion, hedging." },
              confidence_reason: { type: "string" },
              relevance: { type: "number", description: "0-10. How well it addresses the question." },
              relevance_reason: { type: "string" },
              what_did_well: { type: "string", description: "1-2 sentences." },
              what_to_improve: { type: "string", description: "1-2 sentences." },
              pro_tip: { type: "string", description: "One actionable tip." },
              model_answer: { type: "string", description: "150-250 word ideal answer." },
            },
            required: [
              "transcript", "clarity", "clarity_reason", "confidence", "confidence_reason",
              "relevance", "relevance_reason", "what_did_well", "what_to_improve", "pro_tip", "model_answer",
            ],
            additionalProperties: false,
          },
        },
      },
    ],
    tool_choice: { type: "function", function: { name: "submit_evaluation" } },
  };

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const txt = await res.text();
    if (res.status === 429) throw new Error("Too many requests — please try again in a moment.");
    if (res.status === 401) throw new Error("Invalid OpenAI API key — check VITE_OPENAI_API_KEY in .env");
    throw new Error(`OpenAI error ${res.status}: ${txt.slice(0, 200)}`);
  }

  const json = await res.json();
  const call = json.choices?.[0]?.message?.tool_calls?.[0];
  if (!call) throw new Error("OpenAI did not return a structured evaluation.");
  return JSON.parse(call.function.arguments) as AiResult;
}

export async function submitAnswer(args: {
  data: {
    questionId: string;
    sessionId?: string;
    audioBase64: string;
    audioMime?: string;
    durationSeconds: number;
  };
}) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  const { questionId, sessionId: passedSessionId, audioBase64, audioMime = "audio/webm", durationSeconds } = args.data;

  const { data: question, error: qErr } = await supabase
    .from("questions")
    .select("*")
    .eq("id", questionId)
    .single();
  if (qErr || !question) throw new Error("Question not found");

  let sessionId = passedSessionId;
  if (!sessionId) {
    const { data: s, error: sErr } = await supabase
      .from("sessions")
      .insert({ user_id: user.id, mode: "single", question_count: 1, status: "in_progress" })
      .select("id")
      .single();
    if (sErr) throw new Error(sErr.message);
    sessionId = s.id;
  }

  const ai = await callAi(audioBase64, audioMime, question.text);
  const fillers = detectFillers(ai.transcript);

  const { data: answer, error: aErr } = await supabase
    .from("answers")
    .insert({
      session_id: sessionId,
      user_id: user.id,
      question_id: questionId,
      transcript: ai.transcript,
      recording_duration_seconds: Math.round(durationSeconds),
      clarity_score: ai.clarity,
      confidence_score: ai.confidence,
      relevance_score: ai.relevance,
      filler_score: fillers.score,
      clarity_reason: ai.clarity_reason,
      confidence_reason: ai.confidence_reason,
      relevance_reason: ai.relevance_reason,
      filler_reason:
        fillers.total === 0
          ? "Excellent — no detected filler words."
          : `Detected ${fillers.total} filler word${fillers.total === 1 ? "" : "s"}.`,
      filler_word_count: fillers.total,
      filler_word_list: fillers.list,
      what_did_well: ai.what_did_well,
      what_to_improve: ai.what_to_improve,
      pro_tip: ai.pro_tip,
      model_answer: ai.model_answer,
    })
    .select("*")
    .single();
  if (aErr) throw new Error(aErr.message);

  const { data: sessionAnswers } = await supabase
    .from("answers")
    .select("clarity_score, confidence_score, relevance_score, filler_score")
    .eq("session_id", sessionId);
  if (sessionAnswers && sessionAnswers.length) {
    const avg = (k: keyof (typeof sessionAnswers)[number]) =>
      sessionAnswers.reduce((a, r) => a + Number(r[k] ?? 0), 0) / sessionAnswers.length;
    await supabase
      .from("sessions")
      .update({
        avg_clarity: avg("clarity_score"),
        avg_confidence: avg("confidence_score"),
        avg_relevance: avg("relevance_score"),
        avg_filler: avg("filler_score"),
      })
      .eq("id", sessionId);
  }

  return { answer, sessionId };
}

export async function rateFeedback(args: { data: { answerId: string; helpful: boolean } }) {
  const { error } = await supabase
    .from("answers")
    .update({ feedback_helpful: args.data.helpful })
    .eq("id", args.data.answerId);
  if (error) throw new Error(error.message);
  return { ok: true };
}