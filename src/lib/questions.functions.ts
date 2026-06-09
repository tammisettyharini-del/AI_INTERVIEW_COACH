import { supabase } from "@/integrations/supabase/client";

export async function listQuestions(args?: {
  data?: { category?: string; difficulty?: string; search?: string; limit?: number };
}) {
  const { category, difficulty, search, limit = 50 } = args?.data ?? {};
  let q = supabase.from("questions").select("*").eq("is_active", true).order("created_at");
  if (category && category !== "all") q = q.eq("category", category);
  if (difficulty && difficulty !== "all") q = q.eq("difficulty", difficulty);
  if (search) q = q.ilike("text", `%${search}%`);
  const { data, error } = await q.limit(limit);
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getQuestion(args: { data: { id: string } }) {
  const { data, error } = await supabase
    .from("questions")
    .select("*")
    .eq("id", args.data.id)
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function getRandomQuestions(args: {
  data: { count: number; category?: string; difficulty?: string };
}) {
  const { count, category, difficulty } = args.data;
  let q = supabase.from("questions").select("*").eq("is_active", true);
  if (category && category !== "all") q = q.eq("category", category);
  if (difficulty && difficulty !== "all") q = q.eq("difficulty", difficulty);
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  const shuffled = (data ?? []).sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}
