import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { toast, Toaster } from "sonner";
import { AchievementBanner } from "@/components/forge/achievement-toast";
import { AppShell } from "@/components/forge/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getMeditation } from "@/lib/forge/meditations";
import { prefetchSpeech, speak, stopVoice } from "@/lib/forge/voice";
import { useForgeStore } from "@/lib/forge/store";
import type { AchievementUnlock } from "@/lib/forge/types";
import { todayKey } from "@/lib/utils";

export const Route = createFileRoute("/mind/$meditationId")({
  component: MeditationSessionPage,
});

function MeditationSessionPage() {
  const { meditationId } = Route.useParams();
  const navigate = useNavigate();
  const profile = useForgeStore((s) => s.getActiveProfile());
  const completeMeditation = useForgeStore((s) => s.completeMeditation);
  const def = getMeditation(meditationId);

  const totalSec = (def?.minutes ?? 1) * 60;
  const [left, setLeft] = useState(totalSec);
  const [running, setRunning] = useState(false);
  const [unlocks, setUnlocks] = useState<AchievementUnlock[]>([]);
  const [done, setDone] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [guideSource, setGuideSource] = useState<"ara" | "device" | null>(
    null,
  );
  const lastSpokenLine = useRef<string>("");
  const introSpoken = useRef(false);
  const outroSpoken = useRef(false);

  const lineIndex = useMemo(() => {
    if (!def) return 0;
    const progress = 1 - left / totalSec;
    return Math.min(
      def.script.length - 1,
      Math.floor(progress * def.script.length),
    );
  }, [def, left, totalSec]);

  const line = def?.script[lineIndex] ?? "";
  const guideName = def?.guide ?? "Ara";

  useEffect(() => {
    setLeft(totalSec);
    lastSpokenLine.current = "";
    introSpoken.current = false;
    outroSpoken.current = false;
    setDone(false);
  }, [totalSec, meditationId]);

  // Prefetch Ara intro + first lines when screen opens
  useEffect(() => {
    if (!def) return;
    const lines = [
      def.intro,
      def.script[0],
      def.script[1],
      def.outro,
    ].filter(Boolean) as string[];
    for (const t of lines) void prefetchSpeech(t, "guide");
  }, [def]);

  useEffect(() => {
    if (!running || left <= 0) return;
    const t = window.setInterval(() => {
      setLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [running, left]);

  // Speak intro once when session starts
  useEffect(() => {
    if (!voiceOn || !running || !def || done) return;
    if (introSpoken.current) return;
    introSpoken.current = true;
    const intro =
      def.intro ??
      `Hi, I'm ${guideName}. Let's begin this ${def.minutes}-minute practice.`;
    void (async () => {
      const src = await speak(intro, { style: "guide" });
      setGuideSource(src === "grok" ? "ara" : "device");
      // Warm next script line
      if (def.script[0]) void prefetchSpeech(def.script[0], "guide");
      lastSpokenLine.current = "";
    })();
  }, [voiceOn, running, def, done, guideName]);

  // Speak each script line as the timer progresses
  useEffect(() => {
    if (!voiceOn || !running || !line || done) return;
    if (!introSpoken.current) return;
    if (line === lastSpokenLine.current) return;
    lastSpokenLine.current = line;
    // Prefetch the following line for smoother guidance
    if (def?.script[lineIndex + 1]) {
      void prefetchSpeech(def.script[lineIndex + 1]!, "guide");
    }
    void (async () => {
      const src = await speak(line, { style: "guide" });
      setGuideSource(src === "grok" ? "ara" : "device");
    })();
  }, [line, lineIndex, voiceOn, running, done, def]);

  useEffect(() => {
    if (left === 0 && !done && profile && def) {
      setDone(true);
      setRunning(false);
      if (voiceOn && !outroSpoken.current) {
        outroSpoken.current = true;
        const outro =
          def.outro ??
          "Session complete. Carry this calm with you.";
        void speak(outro, { style: "guide" });
      } else {
        stopVoice();
      }
      const unlocked = completeMeditation({
        profileId: profile.id,
        meditationId: def.id,
        dateKey: todayKey(),
        minutes: def.minutes,
      });
      setUnlocks(unlocked);
      toast.success("Session complete. Mind streak updated.");
    }
  }, [left, done, profile, def, completeMeditation, voiceOn]);

  useEffect(() => {
    return () => stopVoice();
  }, []);

  if (!def) {
    return (
      <AppShell hideNav>
        <p className="text-muted">Meditation not found.</p>
        <Button className="mt-4" asChild>
          <Link to="/mind">Back</Link>
        </Button>
      </AppShell>
    );
  }

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  const pct = Math.round(((totalSec - left) / totalSec) * 100);

  async function beginOrResume() {
    setRunning((r) => {
      if (r) {
        stopVoice();
        return false;
      }
      return true;
    });
  }

  return (
    <AppShell hideNav className="flex flex-col">
      <Toaster theme="dark" position="top-center" />
      <AchievementBanner unlocks={unlocks} />

      <header className="mb-8 flex items-center gap-3">
        <Button
          variant="secondary"
          size="icon"
          asChild
          sound="none"
          onClick={() => stopVoice()}
        >
          <Link to="/mind" aria-label="Back">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-semibold">{def.title}</h1>
          <p className="text-xs text-muted">{def.subtitle}</p>
        </div>
        <Button
          size="icon"
          variant={voiceOn ? "secondary" : "ghost"}
          aria-label={voiceOn ? "Mute Ara" : "Enable Ara"}
          aria-pressed={voiceOn}
          onClick={() => {
            if (voiceOn) stopVoice();
            setVoiceOn((v) => !v);
          }}
        >
          {voiceOn ? (
            <Volume2 className="size-4" />
          ) : (
            <VolumeX className="size-4" />
          )}
        </Button>
      </header>

      <div className="flex flex-1 flex-col items-center justify-center gap-8 px-2 text-center">
        <Badge variant="accent" className="gap-1.5">
          <Volume2 className="size-3" />
          Guided by {guideName}
        </Badge>

        <div className="relative flex size-52 items-center justify-center">
          <svg
            className="absolute inset-0 size-full -rotate-90"
            viewBox="0 0 100 100"
          >
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="var(--color-surface-3)"
              strokeWidth="4"
            />
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="var(--color-primary)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 45}`}
              strokeDashoffset={`${2 * Math.PI * 45 * (1 - pct / 100)}`}
              className="transition-[stroke-dashoffset] duration-1000 linear"
            />
          </svg>
          <div className="text-4xl font-semibold tabular tracking-tight">
            {mm}:{ss}
          </div>
        </div>

        <p className="min-h-16 max-w-sm text-base leading-relaxed text-muted">
          {running || done ? line : def.intro ?? line}
        </p>

        {voiceOn && (
          <p className="text-[11px] text-subtle">
            {guideSource === "ara"
              ? "Speaking with Ara (Grok Voice)"
              : guideSource === "device"
                ? "Device voice · Ara when Grok Voice is available"
                : "Ara will guide when you begin"}
          </p>
        )}

        <div className="flex w-full max-w-xs flex-col gap-2">
          {!done ? (
            <Button className="w-full" size="lg" onClick={() => void beginOrResume()}>
              {running ? (
                <>
                  <Pause className="size-4" /> Pause
                </>
              ) : (
                <>
                  <Play className="size-4" />{" "}
                  {left === totalSec ? `Begin with ${guideName}` : "Resume"}
                </>
              )}
            </Button>
          ) : (
            <Button
              className="w-full"
              size="lg"
              onClick={() => {
                stopVoice();
                navigate({ to: "/mind" });
              }}
            >
              Done
            </Button>
          )}

          {voiceOn && running && line && (
            <Button
              variant="secondary"
              className="w-full"
              onClick={() => {
                lastSpokenLine.current = "";
                void speak(line, { style: "guide" });
              }}
            >
              <Volume2 className="size-4" /> Repeat line
            </Button>
          )}
        </div>

        {!done && left > 0 && left < totalSec && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              stopVoice();
              setLeft(0);
              setRunning(false);
            }}
          >
            Complete early
          </Button>
        )}
      </div>
    </AppShell>
  );
}
