import { useEffect, useRef, useState } from "react";
import { Mic, Square, Pause, Play, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface VoiceRecorderProps {
  onComplete: (blob: Blob, durationSec: number, mime: string) => void;
  disabled?: boolean;
  maxSeconds?: number;
}

export function VoiceRecorder({ onComplete, disabled, maxSeconds = 300 }: VoiceRecorderProps) {
  const [state, setState] = useState<"idle" | "recording" | "paused" | "processing">("idle");
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => cleanup(), []);

  function cleanup() {
    if (timerRef.current) window.clearInterval(timerRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    mediaRef.current = null;
  }

  async function start() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mime = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : MediaRecorder.isTypeSupported("audio/mp4")
          ? "audio/mp4"
          : "";
      const mr = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      chunksRef.current = [];
      mr.ondataavailable = (e) => e.data.size > 0 && chunksRef.current.push(e.data);
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mr.mimeType || "audio/webm" });
        cleanup();
        setState("processing");
        onComplete(blob, seconds, blob.type);
      };
      mr.start();
      mediaRef.current = mr;
      setSeconds(0);
      setState("recording");
      timerRef.current = window.setInterval(() => {
        setSeconds((s) => {
          if (s + 1 >= maxSeconds) {
            stop();
            return s + 1;
          }
          return s + 1;
        });
      }, 1000);
    } catch {
      setError("Microphone access denied. Enable it in your browser settings and try again.");
    }
  }

  function pause() {
    mediaRef.current?.pause();
    setState("paused");
    if (timerRef.current) window.clearInterval(timerRef.current);
  }
  function resume() {
    mediaRef.current?.resume();
    setState("recording");
    timerRef.current = window.setInterval(() => setSeconds((s) => s + 1), 1000);
  }
  function stop() {
    if (timerRef.current) window.clearInterval(timerRef.current);
    mediaRef.current?.stop();
  }

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  const active = state === "recording";

  return (
    <div className="flex flex-col items-center gap-6 rounded-2xl border bg-card-gradient p-8 shadow-card">
      <div className="flex h-20 items-end gap-1.5">
        {Array.from({ length: 28 }).map((_, i) => (
          <div
            key={i}
            className={active ? "wave-bar w-1.5 rounded-full bg-primary" : "w-1.5 rounded-full bg-muted"}
            style={{
              height: `${active ? 20 + ((i * 13) % 60) : 8}px`,
              animationDelay: `${(i % 7) * 80}ms`,
            }}
          />
        ))}
      </div>

      <div className="font-display text-4xl tabular-nums">{mm}:{ss}</div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex flex-wrap items-center justify-center gap-3">
        {state === "idle" && (
          <Button size="lg" disabled={disabled} onClick={start} className="bg-gradient-primary shadow-glow">
            <Mic className="mr-2 size-5" />
            Start recording
          </Button>
        )}
        {state === "recording" && (
          <>
            <Button size="lg" variant="secondary" onClick={pause}>
              <Pause className="mr-2 size-4" /> Pause
            </Button>
            <Button size="lg" variant="destructive" onClick={stop}>
              <Square className="mr-2 size-4" /> Stop & score
            </Button>
          </>
        )}
        {state === "paused" && (
          <>
            <Button size="lg" onClick={resume}>
              <Play className="mr-2 size-4" /> Resume
            </Button>
            <Button size="lg" variant="destructive" onClick={stop}>
              <Square className="mr-2 size-4" /> Stop & score
            </Button>
          </>
        )}
        {state === "processing" && (
          <Button size="lg" disabled>
            <Loader2 className="mr-2 size-4 animate-spin" /> Processing…
          </Button>
        )}
      </div>
      <p className="text-xs text-muted-foreground">Max {Math.floor(maxSeconds / 60)} minutes • voice is transcribed and scored in seconds</p>
    </div>
  );
}
