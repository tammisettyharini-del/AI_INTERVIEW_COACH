import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient, queryOptions } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, Lightbulb, RotateCcw, ThumbsDown, ThumbsUp, Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { VoiceRecorder } from "@/components/voice-recorder";
import { getQuestion } from "@/lib/questions.functions";
import { submitAnswer, rateFeedback } from "@/lib/answers.functions";

export const Route = createFileRoute("/_authenticated/practice/$questionId")({
  component: PracticePage,
});

type AnswerResult = Awaited<ReturnType<typeof submitAnswer>>["answer"];

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onloadend = () => {
      const s = String(r.result);
      res(s.split(",")[1] ?? "");
    };
    r.onerror = rej;
    r.readAsDataURL(blob);
  });
}

function PracticePage() {
  const { questionId } = Route.useParams();
  const qc = useQueryClient();

  const qOpts = queryOptions({
    queryKey: ["question", questionId],
    queryFn: () => getQuestion({ data: { id: questionId } }),
  });
  const { data: question } = useQuery(qOpts);
  if (!question) return <div className="grid place-items-center py-16"><div className="text-muted-foreground">Loading…</div></div>;

  const [showHint, setShowHint] = useState(false);
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [processing, setProcessing] = useState(false);

  const mutation = useMutation({
    mutationFn: async (payload: { blob: Blob; duration: number; mime: string }) => {
      const audioBase64 = await blobToBase64(payload.blob);
      return submitAnswer({
        data: {
          questionId,
          audioBase64,
          audioMime: payload.mime,
          durationSeconds: payload.duration,
        },
      });
    },
    onSuccess: (r) => {
      setResult(r.answer);
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Scored!");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed to score answer"),
    onSettled: () => setProcessing(false),
  });

  async function handleRecording(blob: Blob, duration: number, mime: string) {
    if (duration < 5) {
      toast.warning("Recording was too short — try answering for at least a few seconds.");
      return;
    }
    setProcessing(true);
    mutation.mutate({ blob, duration, mime });
  }

  function reset() {
    setResult(null);
  }

  if (result) {
    return (
      <ResultView
        question={question.text}
        answer={result}
        onAgain={reset}
        onRate={(h) => rateFeedback({ data: { answerId: result.id, helpful: h } }).then(() => toast.success("Thanks!"))}
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Link to="/practice" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Back to questions
      </Link>

      <div className="rounded-2xl border bg-card-gradient p-8 shadow-card">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="capitalize">{question.category}</Badge>
          <Badge variant="outline" className="capitalize">{question.difficulty}</Badge>
        </div>
        <h1 className="font-display text-3xl leading-tight md:text-4xl">{question.text}</h1>
        {question.hint && (
          <div className="mt-6">
            {showHint ? (
              <div className="flex gap-3 rounded-xl border border-primary/30 bg-primary/10 p-4 text-sm">
                <Lightbulb className="size-4 shrink-0 text-primary" />
                <p>{question.hint}</p>
              </div>
            ) : (
              <button
                className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                onClick={() => setShowHint(true)}
              >
                <Lightbulb className="size-4" /> Show a hint
              </button>
            )}
          </div>
        )}
      </div>

      {processing ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border bg-card-gradient p-12 shadow-card">
          <Loader2 className="size-10 animate-spin text-primary" />
          <p className="font-display text-xl">Transcribing & scoring…</p>
          <p className="text-sm text-muted-foreground">This usually takes 5–10 seconds.</p>
        </div>
      ) : (
        <VoiceRecorder onComplete={handleRecording} />
      )}
    </div>
  );
}

function ResultView({
  question,
  answer,
  onAgain,
  onRate,
}: {
  question: string;
  answer: AnswerResult;
  onAgain: () => void;
  onRate: (helpful: boolean) => void;
}) {
  const fillers = (answer.filler_word_list ?? []) as { word: string; count: number }[];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/practice" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> Back to questions
        </Link>
        <Button onClick={onAgain} variant="secondary">
          <RotateCcw className="mr-2 size-4" /> Try again
        </Button>
      </div>

      <div className="rounded-2xl border bg-card-gradient p-6 shadow-card">
        <p className="text-sm text-muted-foreground">Question</p>
        <p className="mt-1 font-display text-2xl">{question}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Score label="Clarity" value={Number(answer.clarity_score)} reason={answer.clarity_reason ?? ""} />
        <Score label="Confidence" value={Number(answer.confidence_score)} reason={answer.confidence_reason ?? ""} />
        <Score label="Relevance" value={Number(answer.relevance_score)} reason={answer.relevance_reason ?? ""} />
        <Score label="Filler control" value={Number(answer.filler_score)} reason={answer.filler_reason ?? ""} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border bg-card-gradient p-6 shadow-card">
          <h3 className="font-display text-xl">Your transcript</h3>
          <p className="mt-3 whitespace-pre-wrap leading-relaxed text-foreground/90">
            {highlightFillers(answer.transcript ?? "", fillers.map((f) => f.word))}
          </p>
          {fillers.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2 border-t border-border/60 pt-4">
              {fillers.map((f) => (
                <span key={f.word} className="rounded-full bg-destructive/15 px-2.5 py-1 text-xs text-destructive">
                  {f.word} × {f.count}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-primary/30 bg-card-gradient p-6 shadow-card">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-primary" />
            <h3 className="font-display text-xl">Model answer</h3>
          </div>
          <p className="mt-3 whitespace-pre-wrap leading-relaxed text-foreground/90">{answer.model_answer}</p>
        </div>
      </div>

      <div className="rounded-2xl border bg-card-gradient p-6 shadow-card">
        <h3 className="font-display text-xl">Coach feedback</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <FeedbackBlock label="What you did well" body={answer.what_did_well ?? ""} tone="success" />
          <FeedbackBlock label="What to improve" body={answer.what_to_improve ?? ""} tone="warning" />
          <FeedbackBlock label="Pro tip" body={answer.pro_tip ?? ""} tone="primary" />
        </div>
        <div className="mt-6 flex items-center gap-3 border-t border-border/60 pt-4 text-sm">
          <span className="text-muted-foreground">Was this feedback helpful?</span>
          <Button size="sm" variant="ghost" onClick={() => onRate(true)}><ThumbsUp className="size-4" /></Button>
          <Button size="sm" variant="ghost" onClick={() => onRate(false)}><ThumbsDown className="size-4" /></Button>
        </div>
      </div>
    </div>
  );
}

function Score({ label, value, reason }: { label: string; value: number; reason: string }) {
  return (
    <div className="rounded-2xl border bg-card-gradient p-5 shadow-card">
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-2 flex items-baseline gap-1">
        <span className="font-display text-4xl">{value.toFixed(1)}</span>
        <span className="text-sm text-muted-foreground">/ 10</span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary">
        <div className="h-full bg-gradient-primary" style={{ width: `${Math.min(100, (value / 10) * 100)}%` }} />
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{reason}</p>
    </div>
  );
}

function FeedbackBlock({ label, body, tone }: { label: string; body: string; tone: "success" | "warning" | "primary" }) {
  const toneClass = {
    success: "border-success/30 bg-success/5",
    warning: "border-warning/30 bg-warning/5",
    primary: "border-primary/30 bg-primary/10",
  }[tone];
  return (
    <div className={`rounded-xl border p-4 ${toneClass}`}>
      <div className="text-xs font-medium uppercase tracking-wider opacity-80">{label}</div>
      <p className="mt-1 text-sm leading-relaxed">{body}</p>
    </div>
  );
}

function highlightFillers(text: string, fillers: string[]) {
  if (!fillers.length) return text;
  const re = new RegExp(`\\b(${fillers.map((f) => f.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&")).join("|")})\\b`, "gi");
  const parts = text.split(re);
  return parts.map((p, i) =>
    fillers.some((f) => f.toLowerCase() === p.toLowerCase()) ? (
      <mark key={i} className="rounded bg-destructive/30 px-1 text-destructive-foreground">{p}</mark>
    ) : (
      <span key={i}>{p}</span>
    ),
  );
}
