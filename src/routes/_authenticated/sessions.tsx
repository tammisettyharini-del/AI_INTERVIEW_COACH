import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, queryOptions } from "@tanstack/react-query";
import { History, Mic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { listSessions } from "@/lib/dashboard.functions";

export const Route = createFileRoute("/_authenticated/sessions")({
  component: SessionsPage,
});

function SessionsPage() {
  const { data = [] } = useQuery(queryOptions({ queryKey: ["sessions"], queryFn: listSessions }));

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">Session history</h1>
          <p className="mt-1 text-muted-foreground">Every answer you've recorded, with scores.</p>
        </div>
        <Link to="/practice">
          <Button className="bg-gradient-primary shadow-glow">
            <Mic className="mr-2 size-4" /> New practice
          </Button>
        </Link>
      </div>

      {data.length === 0 ? (
        <div className="grid place-items-center rounded-2xl border bg-card-gradient p-16 text-center shadow-card">
          <History className="size-10 text-muted-foreground" />
          <h2 className="mt-4 font-display text-2xl">No sessions yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">Record your first answer to start building history.</p>
          <Link to="/practice">
            <Button className="mt-6 bg-gradient-primary shadow-glow">Start practicing</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {data.map((s) => {
            const ans = (s as { answers?: { id: string; clarity_score: number; confidence_score: number; relevance_score: number; filler_score: number }[] }).answers ?? [];
            return (
              <div key={s.id} className="rounded-2xl border bg-card-gradient p-5 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm capitalize text-muted-foreground">{s.mode.replace("_", " ")}</div>
                    <div className="font-display text-lg">
                      {new Date(s.started_at).toLocaleString()}
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-3 text-center">
                    <Mini label="Clarity" value={s.avg_clarity} />
                    <Mini label="Confidence" value={s.avg_confidence} />
                    <Mini label="Relevance" value={s.avg_relevance} />
                    <Mini label="Filler" value={s.avg_filler} />
                  </div>
                </div>
                <div className="mt-3 text-xs text-muted-foreground">
                  {ans.length} answer{ans.length === 1 ? "" : "s"}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Mini({ label, value }: { label: string; value: number | null }) {
  const v = Number(value ?? 0);
  return (
    <div className="min-w-16">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="font-display text-xl">{v > 0 ? v.toFixed(1) : "—"}</div>
    </div>
  );
}
