import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, queryOptions } from "@tanstack/react-query";
import { useState } from "react";
import { Search, Mic } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { listQuestions } from "@/lib/questions.functions";

const buildOpts = queryOptions({
  queryKey: ["questions", "all"],
  queryFn: () => listQuestions({ data: { limit: 100 } }),
});

export const Route = createFileRoute("/_authenticated/practice/")({
  component: PracticeIndex,
});

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "behavioral", label: "Behavioral" },
  { id: "hr", label: "HR / Culture" },
  { id: "leadership", label: "Leadership" },
  { id: "technical", label: "Technical" },
  { id: "pm", label: "Product" },
];

const DIFF_COLOR: Record<string, string> = {
  easy: "bg-success/15 text-success",
  medium: "bg-warning/15 text-warning",
  hard: "bg-destructive/15 text-destructive",
};

function PracticeIndex() {
  const { data = [] } = useQuery(buildOpts);
  const [cat, setCat] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = data.filter((q) => {
    if (cat !== "all" && q.category !== cat) return false;
    if (search && !q.text.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-4xl">Pick a question</h1>
        <p className="mt-1 text-muted-foreground">
          Record an answer out loud — we'll transcribe, score and write you a model answer.
        </p>
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative max-w-md flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search questions…"
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => setCat(c.id)}
              className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                cat === c.id
                  ? "border-primary bg-primary/15 text-foreground"
                  : "border-border bg-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((q) => (
          <Link
            key={q.id}
            to="/practice/$questionId"
            params={{ questionId: q.id }}
            className="group rounded-2xl border bg-card-gradient p-6 shadow-card transition-all hover:border-primary/60 hover:shadow-glow"
          >
            <div className="mb-3 flex items-center gap-2">
              <Badge variant="secondary" className="capitalize">{q.category}</Badge>
              <span className={`rounded-full px-2 py-0.5 text-xs capitalize ${DIFF_COLOR[q.difficulty]}`}>
                {q.difficulty}
              </span>
            </div>
            <p className="font-display text-xl leading-snug">{q.text}</p>
            <div className="mt-4 flex items-center gap-2 text-sm text-primary opacity-0 transition-opacity group-hover:opacity-100">
              <Mic className="size-4" /> Practice this question →
            </div>
          </Link>
        ))}
        {filtered.length === 0 && (
          <p className="col-span-full py-12 text-center text-muted-foreground">No questions match your filters.</p>
        )}
      </div>
    </div>
  );
}
