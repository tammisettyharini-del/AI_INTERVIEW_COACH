import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { ArrowRight, Mic, Sparkles, Zap, BarChart3, MessageSquareQuote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  const { user, loading } = useAuth();
  if (!loading && user) return <Navigate to="/dashboard" />;

  return (
    <div className="min-h-screen bg-hero">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-6 md:px-6">
        <div className="flex items-center gap-2">
          <div className="grid size-9 place-items-center rounded-lg bg-gradient-primary shadow-glow">
            <Sparkles className="size-4 text-primary-foreground" />
          </div>
          <span className="font-display text-xl">Cadence</span>
        </div>
        <nav className="flex items-center gap-2">
          <Link to="/login">
            <Button variant="ghost">Log in</Button>
          </Link>
          <Link to="/login" search={{ mode: "signup" }}>
            <Button className="bg-gradient-primary shadow-glow">Start free</Button>
          </Link>
        </nav>
      </header>

      <section className="mx-auto grid max-w-6xl gap-12 px-4 pb-16 pt-10 md:grid-cols-2 md:gap-8 md:px-6 md:pb-24 md:pt-20">
        <div className="flex flex-col justify-center">
          <div className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary-foreground/90">
            <Zap className="size-3" />
            Powered by Lovable AI
          </div>
          <h1 className="font-display text-5xl leading-[1.05] md:text-6xl lg:text-7xl">
            Practice interviews out loud.<br />
            <span className="bg-gradient-to-r from-primary via-violet-300 to-primary bg-clip-text text-transparent">
              Improve overnight.
            </span>
          </h1>
          <p className="mt-6 max-w-lg text-lg text-muted-foreground">
            Cadence transcribes your answer, scores you on clarity, confidence, relevance and filler
            words, and writes you a model answer — in seconds.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/login" search={{ mode: "signup" }}>
              <Button size="lg" className="bg-gradient-primary shadow-glow">
                Try your first question
                <ArrowRight className="ml-2 size-4" />
              </Button>
            </Link>
            <a href="#how" className="inline-flex items-center px-4 py-2 text-sm text-muted-foreground hover:text-foreground">
              How it works →
            </a>
          </div>
          <div className="mt-10 grid grid-cols-3 gap-6 border-t border-border/60 pt-6">
            <Stat value="200+" label="Curated questions" />
            <Stat value="< 8s" label="Avg feedback time" />
            <Stat value="4D" label="Scoring dimensions" />
          </div>
        </div>

        <DemoCard />
      </section>

      <section id="how" className="border-t border-border/60 bg-background/50">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 md:grid-cols-3 md:px-6">
          <Feature icon={Mic} title="Speak naturally"
            body="Record an answer in your browser. We capture and transcribe — filler words and all." />
          <Feature icon={BarChart3} title="Score across 4 axes"
            body="Clarity. Confidence. Relevance. Filler usage. With a reason for every score." />
          <Feature icon={MessageSquareQuote} title="See a model answer"
            body="A fresh ideal answer to every question, side-by-side with your transcript." />
        </div>
      </section>

      <footer className="border-t border-border/60 py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Cadence. Voice-first interview coaching.
      </footer>
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="font-display text-2xl">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function Feature({ icon: Icon, title, body }: { icon: typeof Mic; title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-border/60 bg-card-gradient p-6 shadow-card">
      <div className="grid size-10 place-items-center rounded-lg bg-primary/15 text-primary">
        <Icon className="size-5" />
      </div>
      <h3 className="mt-4 font-display text-xl">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{body}</p>
    </div>
  );
}

function DemoCard() {
  return (
    <div className="relative">
      <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-br from-primary/30 to-transparent blur-2xl" />
      <div className="rounded-3xl border border-border/60 bg-card-gradient p-6 shadow-card md:p-8">
        <div className="mb-4 text-xs uppercase tracking-widest text-muted-foreground">Live session</div>
        <p className="font-display text-2xl leading-snug">
          "Tell me about a time you failed."
        </p>
        <div className="my-6 flex h-16 items-end justify-center gap-1.5">
          {Array.from({ length: 32 }).map((_, i) => (
            <div
              key={i}
              className="wave-bar w-1.5 rounded-full bg-primary"
              style={{ height: `${20 + ((i * 11) % 50)}px`, animationDelay: `${(i % 8) * 70}ms` }}
            />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <ScorePill label="Clarity" value={8.4} />
          <ScorePill label="Confidence" value={7.1} />
          <ScorePill label="Relevance" value={9.0} />
          <ScorePill label="Filler" value={6.5} />
        </div>
        <div className="mt-5 rounded-xl border border-border/60 bg-background/60 p-4 text-sm">
          <div className="text-xs font-medium uppercase tracking-wider text-primary">Pro tip</div>
          <p className="mt-1 text-muted-foreground">
            Open with the situation in one sentence, then jump to the lesson learned.
          </p>
        </div>
      </div>
    </div>
  );
}

function ScorePill({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-border/60 bg-background/60 p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="font-display text-2xl">{value.toFixed(1)}</div>
    </div>
  );
}
