import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, queryOptions } from "@tanstack/react-query";
import { ArrowRight, BarChart3, Mic, Sparkles, Target, TrendingUp } from "lucide-react";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Button } from "@/components/ui/button";
import { getDashboard } from "@/lib/dashboard.functions";

const dashOpts = queryOptions({ queryKey: ["dashboard"], queryFn: getDashboard });

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: Dashboard,
});

const DIM_LABEL: Record<string, string> = {
  clarity: "Clarity",
  confidence: "Confidence",
  relevance: "Relevance",
  filler: "Filler control",
};

function Dashboard() {
  const { data } = useQuery(dashOpts);
  if (!data) return <div className="grid place-items-center py-16"><div className="text-muted-foreground">Loading…</div></div>;

  if (data.totalAnswers === 0) {
    return (
      <div className="grid place-items-center py-16">
        <div className="max-w-md text-center">
          <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-gradient-primary shadow-glow">
            <Sparkles className="size-7 text-primary-foreground" />
          </div>
          <h1 className="mt-6 font-display text-4xl">Welcome to Cadence</h1>
          <p className="mt-3 text-muted-foreground">
            Record your first answer to start tracking your interview readiness across four dimensions.
          </p>
          <Link to="/practice">
            <Button size="lg" className="mt-6 bg-gradient-primary shadow-glow">
              <Mic className="mr-2 size-4" /> Start your first question
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">Your progress</h1>
          <p className="mt-1 text-muted-foreground">
            {data.totalAnswers} answer{data.totalAnswers === 1 ? "" : "s"} across {data.totalSessions} session
            {data.totalSessions === 1 ? "" : "s"}.
          </p>
        </div>
        <Link to="/practice">
          <Button className="bg-gradient-primary shadow-glow">
            <Mic className="mr-2 size-4" /> New practice
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {(["clarity", "confidence", "relevance", "filler"] as const).map((k) => (
          <ScoreCard key={k} label={DIM_LABEL[k]} value={data.averages[k]} />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border bg-card-gradient p-6 shadow-card lg:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp className="size-4 text-primary" />
            <h2 className="font-display text-xl">Last 10 answers</h2>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.3 0.05 280 / 50%)" />
                <XAxis dataKey="idx" stroke="oklch(0.7 0.03 280)" fontSize={12} />
                <YAxis domain={[0, 10]} stroke="oklch(0.7 0.03 280)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: "oklch(0.2 0.06 280)",
                    border: "1px solid oklch(0.3 0.05 280)",
                    borderRadius: 12,
                  }}
                />
                <Line type="monotone" dataKey="clarity" stroke="oklch(0.7 0.2 275)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="confidence" stroke="oklch(0.72 0.18 155)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="relevance" stroke="oklch(0.78 0.17 75)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="filler" stroke="oklch(0.7 0.2 320)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border bg-card-gradient p-6 shadow-card">
          <div className="mb-4 flex items-center gap-2">
            <Target className="size-4 text-primary" />
            <h2 className="font-display text-xl">Focus next</h2>
          </div>
          {data.weakest && (
            <>
              <p className="text-sm text-muted-foreground">Your weakest dimension is</p>
              <p className="mt-1 font-display text-2xl text-primary">{DIM_LABEL[data.weakest]}</p>
              <p className="mt-4 text-sm text-muted-foreground">
                Run a focused 5-question mock interview to lift this score.
              </p>
              <Link to="/practice">
                <Button variant="secondary" className="mt-4 w-full">
                  Start a mock interview <ArrowRight className="ml-2 size-4" />
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>

      {data.recentSessions.length > 0 && (
        <div className="rounded-2xl border bg-card-gradient p-6 shadow-card">
          <div className="mb-4 flex items-center gap-2">
            <BarChart3 className="size-4 text-primary" />
            <h2 className="font-display text-xl">Recent sessions</h2>
          </div>
          <div className="divide-y divide-border/60">
            {data.recentSessions.slice(0, 5).map((s) => (
              <Link
                key={s.id}
                to="/sessions"
                className="flex items-center justify-between py-3 transition-colors hover:text-foreground"
              >
                <div>
                  <div className="text-sm capitalize">{s.mode.replace("_", " ")}</div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(s.started_at).toLocaleString()} • {s.question_count} question
                    {s.question_count === 1 ? "" : "s"}
                  </div>
                </div>
                <div className="font-display text-lg">
                  {avg([s.avg_clarity, s.avg_confidence, s.avg_relevance, s.avg_filler])}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function avg(vals: (number | null)[]) {
  const ns = vals.map((v) => Number(v ?? 0)).filter((n) => n > 0);
  if (!ns.length) return "—";
  return (ns.reduce((a, b) => a + b, 0) / ns.length).toFixed(1);
}

function ScoreCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border bg-card-gradient p-5 shadow-card">
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-2 flex items-baseline gap-1">
        <span className="font-display text-4xl">{value.toFixed(1)}</span>
        <span className="text-sm text-muted-foreground">/ 10</span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full bg-gradient-primary transition-all"
          style={{ width: `${Math.min(100, (value / 10) * 100)}%` }}
        />
      </div>
    </div>
  );
}
