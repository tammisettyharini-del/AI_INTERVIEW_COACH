import { supabase } from "@/integrations/supabase/client";

export async function getDashboard() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  const userId = user.id;

  const [{ data: profile }, { data: answers }, { data: sessions }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
    supabase
      .from("answers")
      .select("id, created_at, clarity_score, confidence_score, relevance_score, filler_score, filler_word_count, question_id")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("sessions")
      .select("*")
      .eq("user_id", userId)
      .order("started_at", { ascending: false })
      .limit(20),
  ]);

  const list = answers ?? [];
  const totalAnswers = list.length;
  const avg = (k: keyof (typeof list)[number]) =>
    list.length ? list.reduce((a, r) => a + Number(r[k] ?? 0), 0) / list.length : 0;

  const trend = [...list].reverse().slice(-10).map((a, i) => ({
    idx: i + 1,
    clarity: Number(a.clarity_score ?? 0),
    confidence: Number(a.confidence_score ?? 0),
    relevance: Number(a.relevance_score ?? 0),
    filler: Number(a.filler_score ?? 0),
  }));

  const dims = {
    clarity: avg("clarity_score"),
    confidence: avg("confidence_score"),
    relevance: avg("relevance_score"),
    filler: avg("filler_score"),
  };
  const weakest = Object.entries(dims).sort((a, b) => a[1] - b[1])[0];
  const strongest = Object.entries(dims).sort((a, b) => b[1] - a[1])[0];

  return {
    profile,
    totalAnswers,
    totalSessions: sessions?.length ?? 0,
    averages: dims,
    trend,
    weakest: weakest?.[0] ?? null,
    strongest: strongest?.[0] ?? null,
    recentSessions: sessions ?? [],
  };
}

export async function listSessions() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("sessions")
    .select("*, answers(count)")
    .eq("user_id", user.id)
    .order("started_at", { ascending: false })
    .limit(20);
  if (error) throw new Error(error.message);
  return data ?? [];
}
