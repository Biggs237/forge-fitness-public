import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  Pause,
  RefreshCw,
  TrendingUp,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { toast, Toaster } from "sonner";
import { AchievementBanner } from "@/components/forge/achievement-toast";
import { AppShell } from "@/components/forge/app-shell";
import { ExerciseDemo } from "@/components/forge/exercise-demo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getExercise, swapsFor } from "@/lib/forge/exercises";
import {
  formatLastSetLine,
  formatLastSummary,
  getLastPerformance,
} from "@/lib/forge/last-performance";
import { playSound } from "@/lib/forge/sounds";
import {
  cueNextExercise,
  cueRest,
  cueSetDone,
  cueStartExercise,
  speak,
  stopVoice,
} from "@/lib/forge/voice";
import { useForgeStore } from "@/lib/forge/store";
import type {
  AchievementUnlock,
  PlannedExercise,
  Profile,
  WorkoutSession,
} from "@/lib/forge/types";
import { rebuildExerciseForSwap } from "@/lib/forge/workouts";
import { cn, formatNumber } from "@/lib/utils";

const VOICE_PREF_KEY = "forge-voice-cues";

export const Route = createFileRoute("/train/session")({
  component: SessionPage,
});

function SessionPage() {
  const profile = useForgeStore((s) => s.getActiveProfile());
  const session = useForgeStore((s) => s.getActiveSession());

  if (!profile || !session) {
    return (
      <AppShell hideNav>
        <p className="text-muted">No active session.</p>
        <Button className="mt-4" asChild>
          <Link to="/train">Back to Train</Link>
        </Button>
      </AppShell>
    );
  }

  return <SessionPlayer profile={profile} session={session} />;
}

function SessionPlayer({
  profile,
  session,
}: {
  profile: Profile;
  session: WorkoutSession;
}) {
  const navigate = useNavigate();
  const update = useForgeStore((s) => s.updateActiveSessionExercises);
  const completeSession = useForgeStore((s) => s.completeSession);
  const abandonSession = useForgeStore((s) => s.abandonSession);
  const progressionMap = useForgeStore((s) => s.getProgressionMap());
  const allSessions = useForgeStore((s) => s.sessions);

  const [activeIdx, setActiveIdx] = useState(0);
  const [restLeft, setRestLeft] = useState(0);
  const [resting, setResting] = useState(false);
  const [swapOpen, setSwapOpen] = useState(false);
  const [unlocks, setUnlocks] = useState<AchievementUnlock[]>([]);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [voiceOn, setVoiceOn] = useState(() => {
    if (typeof window === "undefined") return true;
    const v = localStorage.getItem(VOICE_PREF_KEY);
    return v !== "0";
  });
  const [nextConfirm, setNextConfirm] = useState<{
    idx: number;
    name: string;
    reason: "complete" | "select";
  } | null>(null);
  const announcedExercise = useRef<string | null>(null);
  const restEndAnnounced = useRef(false);

  const exercises = session.exercises;
  const safeIdx = Math.min(activeIdx, Math.max(0, exercises.length - 1));
  const current = exercises[safeIdx]!;
  const catalogEx = getExercise(current.exerciseId);

  const lastPerf = useMemo(
    () =>
      getLastPerformance({
        exerciseId: current.exerciseId,
        profileId: profile.id,
        units: profile.units,
        sessions: allSessions,
        activeSessionId: session.id,
        progression: progressionMap[current.exerciseId],
      }),
    [
      current.exerciseId,
      profile.id,
      profile.units,
      allSessions,
      session.id,
      progressionMap,
    ],
  );

  useEffect(() => {
    return () => stopVoice();
  }, []);

  useEffect(() => {
    if (!voiceOn) return;
    if (announcedExercise.current === current.id) return;
    announcedExercise.current = current.id;
    void speak(cueStartExercise(current.name, current.notes), {
      style: "coach",
    });
  }, [current.id, current.name, current.notes, voiceOn]);

  useEffect(() => {
    if (!resting || restLeft <= 0) return;
    restEndAnnounced.current = false;
    const t = window.setInterval(() => {
      setRestLeft((r) => {
        if (r <= 1) {
          setResting(false);
          if (voiceOn && !restEndAnnounced.current) {
            restEndAnnounced.current = true;
            void speak("Rest complete. Next set.", { style: "coach" });
          }
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [resting, restLeft, voiceOn]);

  const swapList = useMemo(() => {
    const base = getExercise(current.exerciseId);
    if (!base) return [];
    return swapsFor(base, profile.equipment).slice(0, 8);
  }, [current.exerciseId, profile.equipment]);

  const progress =
    exercises.reduce(
      (n, ex) => n + ex.sets.filter((s) => s.completed).length,
      0,
    ) /
    Math.max(
      1,
      exercises.reduce((n, ex) => n + ex.sets.length, 0),
    );

  const loggedSets = exercises.reduce(
    (n, ex) => n + ex.sets.filter((s) => s.completed).length,
    0,
  );

  function patchExercises(next: PlannedExercise[]) {
    update(next);
  }

  function updateSet(
    exIdx: number,
    setIdx: number,
    patch: Partial<(typeof current.sets)[0]>,
  ) {
    const next = exercises.map((ex, i) => {
      if (i !== exIdx) return ex;
      return {
        ...ex,
        sets: ex.sets.map((s, j) => (j === setIdx ? { ...s, ...patch } : s)),
      };
    });
    patchExercises(next);
  }

  function completeSet(exIdx: number, setIdx: number) {
    updateSet(exIdx, setIdx, { completed: true });
    const ex = exercises[exIdx]!;
    setRestLeft(ex.restSec);
    setResting(true);
    const after = exercises.map((e, i) => {
      if (i !== exIdx) return e;
      return {
        ...e,
        sets: e.sets.map((s, j) =>
          j === setIdx ? { ...s, completed: true } : s,
        ),
      };
    });
    const completedCount = after[exIdx]!.sets.filter((s) => s.completed).length;
    const totalSets = after[exIdx]!.sets.length;
    const exDone = completedCount === totalSets;

    if (voiceOn) {
      if (exDone) {
        void speak(cueSetDone(completedCount, totalSets), { style: "coach" });
      } else {
        void speak(
          `${cueSetDone(completedCount, totalSets)} ${cueRest(ex.restSec)}`,
          { style: "coach" },
        );
      }
    }

    if (exDone && exIdx < after.length - 1) {
      const next = after[exIdx + 1]!;
      setNextConfirm({
        idx: exIdx + 1,
        name: next.name,
        reason: "complete",
      });
    }
  }

  function requestExerciseChange(i: number) {
    if (i === safeIdx) return;
    const target = exercises[i];
    if (!target) return;
    playSound("click");
    setNextConfirm({
      idx: i,
      name: target.name,
      reason: "select",
    });
  }

  function confirmNextExercise() {
    if (!nextConfirm) return;
    if (voiceOn) {
      void speak(cueNextExercise(nextConfirm.name), { style: "coach" });
    }
    setActiveIdx(nextConfirm.idx);
    setResting(false);
    setRestLeft(0);
    setSwapOpen(false);
    setNextConfirm(null);
  }

  function stayOnExercise() {
    setNextConfirm(null);
  }

  function doSwap(newId: string) {
    const rebuilt = rebuildExerciseForSwap(
      current,
      newId,
      profile,
      progressionMap[newId],
    );
    const next = exercises.map((ex, i) => (i === safeIdx ? rebuilt : ex));
    patchExercises(next);
    setSwapOpen(false);
    announcedExercise.current = null;
    if (voiceOn) {
      void speak(cueStartExercise(rebuilt.name, rebuilt.notes), {
        style: "coach",
      });
    }
  }

  function requestCancel() {
    playSound("click");
    setCancelOpen(true);
  }

  function confirmCancel() {
    playSound("click");
    stopVoice();
    abandonSession();
    setCancelOpen(false);
    toast.message("Session cancelled");
    navigate({ to: "/train" });
  }

  function toggleVoice() {
    setVoiceOn((v) => {
      const next = !v;
      localStorage.setItem(VOICE_PREF_KEY, next ? "1" : "0");
      if (!next) stopVoice();
      return next;
    });
  }

  function finish() {
    playSound("success");
    stopVoice();
    if (voiceOn) {
      void speak("Workout complete. Great work.", { style: "coach" });
    }
    const { newAchievements, newPRs, progressed } = completeSession();
    setUnlocks(newAchievements);
    if (progressed.length) {
      toast.success(
        `Load up next time: ${progressed
          .slice(0, 3)
          .map((p) => {
            const name =
              exercises.find((e) => e.exerciseId === p.exerciseId)?.name ??
              "Lift";
            return `${name} → ${p.nextWeight}${profile.units}`;
          })
          .join(" · ")}`,
      );
    }
    if (newPRs.length) {
      toast.success(
        `PR: ${newPRs.map((p) => `${p.exerciseName} ${p.weight}`).join(", ")}`,
      );
    }
    if (newAchievements.length) {
      window.setTimeout(() => navigate({ to: "/train" }), 1600);
    } else {
      if (!progressed.length) {
        toast.success("Session complete. Streak updated.");
      }
      navigate({ to: "/train" });
    }
  }

  const targetHint =
    !current.bodyweight && current.sets[0]?.targetReps
      ? `Hit ${current.sets[0].targetReps}+ reps on every set to auto-increase next time.`
      : null;

  return (
    <AppShell hideNav className="pb-8">
      <Toaster theme="dark" position="top-center" />
      <AchievementBanner unlocks={unlocks} />

      <header className="mb-4 flex items-center justify-between gap-2">
        <button
          type="button"
          className="flex size-11 items-center justify-center rounded-[var(--radius-md)] border border-border bg-surface text-muted"
          onClick={requestCancel}
          aria-label="Cancel session"
        >
          <X className="size-5" />
        </button>
        <div className="text-center">
          <div className="text-xs uppercase tracking-wide text-subtle">
            {session.focus}
          </div>
          <div className="text-sm font-medium text-fg">
            Exercise {safeIdx + 1}/{exercises.length}
          </div>
        </div>
        <button
          type="button"
          className="flex size-11 items-center justify-center rounded-[var(--radius-md)] border border-border bg-surface text-muted"
          onClick={() => {
            playSound("click");
            toggleVoice();
          }}
          aria-label={voiceOn ? "Mute workout cues" : "Enable workout cues"}
          aria-pressed={voiceOn}
        >
          {voiceOn ? (
            <Volume2 className="size-5 text-primary" />
          ) : (
            <VolumeX className="size-5" />
          )}
        </button>
      </header>

      <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-surface-3">
        <div
          className="h-full bg-success transition-[width] duration-300"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>

      {resting && restLeft > 0 && (
        <div className="mb-4 flex items-center justify-between rounded-[var(--radius-xl)] border border-border bg-surface-2 px-4 py-3">
          <div className="flex items-center gap-2 text-sm text-muted">
            <Pause className="size-4" /> Rest
          </div>
          <div className="text-2xl font-semibold tabular text-fg">
            {restLeft}s
          </div>
          <Button size="sm" variant="ghost" onClick={() => setResting(false)}>
            Skip
          </Button>
        </div>
      )}

      <section className="card-surface p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold tracking-tight">
                {current.name}
              </h1>
              {current.weightProgressed && (
                <Badge variant="accent" className="gap-1">
                  <TrendingUp className="size-3" /> Progressed
                </Badge>
              )}
            </div>
            {current.notes && (
              <p className="mt-1 text-xs text-muted">{current.notes}</p>
            )}
            {targetHint && (
              <p className="mt-1 text-[11px] text-subtle">{targetHint}</p>
            )}
          </div>
          <div className="flex shrink-0 flex-col gap-1">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setSwapOpen((v) => !v)}
            >
              <RefreshCw className="size-3.5" /> Swap
            </Button>
            {voiceOn && (
              <Button
                size="sm"
                variant="ghost"
                className="text-[11px]"
                onClick={() =>
                  void speak(cueStartExercise(current.name, current.notes), {
                    style: "coach",
                  })
                }
              >
                <Volume2 className="size-3" /> Cue
              </Button>
            )}
          </div>
        </div>

        {/* Previous performance */}
        <div
          className={cn(
            "mt-3 rounded-[var(--radius-lg)] border px-3 py-2.5",
            lastPerf
              ? "border-primary/25 bg-primary/5"
              : "border-border bg-surface-2",
          )}
        >
          <div className="text-[10px] font-medium uppercase tracking-wide text-subtle">
            Previous
          </div>
          {lastPerf ? (
            <>
              <div className="mt-0.5 text-sm font-medium tabular text-fg">
                {formatLastSummary(lastPerf)}
              </div>
              <div className="mt-0.5 text-[11px] text-muted">
                {lastPerf.dateKey}
                {current.weightProgressed && !current.bodyweight
                  ? " · weight bumped for today"
                  : ""}
              </div>
            </>
          ) : (
            <div className="mt-0.5 text-sm text-muted">
              First time logging this lift — set a baseline.
            </div>
          )}
        </div>

        <ExerciseDemo
          exerciseId={current.exerciseId}
          exerciseName={current.name}
          pattern={current.pattern ?? catalogEx?.pattern}
        />

        {swapOpen && (
          <div className="mt-3 space-y-1 rounded-[var(--radius-lg)] border border-border bg-bg p-2">
            {swapList.length === 0 && (
              <p className="px-2 py-2 text-xs text-muted">No swaps available.</p>
            )}
            {swapList.map((ex) => (
              <button
                key={ex.id}
                type="button"
                className="flex w-full items-center justify-between rounded-[var(--radius-md)] px-3 py-2.5 text-left text-sm hover:bg-surface-2"
                onClick={() => {
                  playSound("click");
                  doSwap(ex.id);
                }}
              >
                <span>{ex.name}</span>
                <ChevronDown className="size-4 rotate-[-90deg] text-subtle" />
              </button>
            ))}
          </div>
        )}

        <div className="mt-4 space-y-2">
          <div className="grid grid-cols-[2rem_1fr_1fr_auto] gap-2 px-1 text-[11px] font-medium uppercase tracking-wide text-subtle">
            <span>#</span>
            <span>Weight</span>
            <span>Reps</span>
            <span className="w-11 text-center">Done</span>
          </div>
          {current.sets.map((set, setIdx) => {
            const lastLine = lastPerf
              ? formatLastSetLine(lastPerf, setIdx)
              : null;
            return (
              <div key={set.id} className="space-y-1">
                <div
                  className={cn(
                    "grid grid-cols-[2rem_1fr_1fr_auto] items-center gap-2 rounded-[var(--radius-md)] border px-2 py-2",
                    set.completed
                      ? "border-success/30 bg-success/10"
                      : "border-border bg-surface-2",
                  )}
                >
                  <span className="text-center text-sm tabular text-muted">
                    {setIdx + 1}
                  </span>
                  <Input
                    inputMode="decimal"
                    className="h-10"
                    disabled={current.bodyweight}
                    value={current.bodyweight ? "BW" : String(set.weight)}
                    onChange={(e) =>
                      updateSet(safeIdx, setIdx, {
                        weight: Number(e.target.value) || 0,
                      })
                    }
                  />
                  <Input
                    inputMode="numeric"
                    className="h-10"
                    value={String(set.reps)}
                    onChange={(e) =>
                      updateSet(safeIdx, setIdx, {
                        reps: Number(e.target.value) || 0,
                      })
                    }
                  />
                  <Button
                    size="icon"
                    variant={set.completed ? "success" : "secondary"}
                    className="size-10"
                    onClick={() =>
                      set.completed
                        ? updateSet(safeIdx, setIdx, { completed: false })
                        : completeSet(safeIdx, setIdx)
                    }
                    aria-label={
                      set.completed ? "Mark incomplete" : "Complete set"
                    }
                  >
                    <Check className="size-4" />
                  </Button>
                </div>
                {lastLine && (
                  <div className="pl-10 text-[11px] tabular text-subtle">
                    {lastLine}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
        {exercises.map((ex, i) => {
          const done = ex.sets.every((s) => s.completed);
          return (
            <button
              key={ex.id}
              type="button"
              onClick={() => requestExerciseChange(i)}
              className={cn(
                "min-w-[7rem] rounded-[var(--radius-lg)] border px-3 py-2 text-left",
                i === safeIdx
                  ? "border-border-strong bg-surface-2"
                  : "border-border bg-surface",
                done && "border-success/40",
              )}
            >
              <div className="truncate text-xs font-medium text-fg">
                {ex.name}
              </div>
              <div className="text-[11px] text-subtle">
                {ex.sets.filter((s) => s.completed).length}/{ex.sets.length}
                {ex.weightProgressed ? " · +" : ""}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-6 space-y-2">
        <div className="text-center text-sm text-muted">
          Session load{" "}
          <span className="font-semibold tabular text-fg">
            {formatNumber(session.totalLoad)}
          </span>
        </div>
        <Button className="w-full" size="lg" sound="none" onClick={finish}>
          Finish workout
        </Button>
        <Button
          className="w-full"
          size="lg"
          variant="ghost"
          onClick={requestCancel}
        >
          Cancel session
        </Button>
      </div>

      {cancelOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-bg/70 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-session-title"
        >
          <div className="w-full max-w-sm rounded-[var(--radius-xl)] border border-border-strong bg-surface p-5 shadow-[var(--shadow-soft)]">
            <div className="text-xs font-medium uppercase tracking-wide text-primary">
              Cancel session
            </div>
            <h2
              id="cancel-session-title"
              className="mt-1 text-lg font-semibold tracking-tight text-fg"
            >
              End this workout without saving?
            </h2>
            <p className="mt-2 text-sm text-muted">
              {loggedSets > 0
                ? `${loggedSets} set${loggedSets === 1 ? "" : "s"} logged will be discarded. Streak and PRs won’t update.`
                : "No sets logged yet. You can start a fresh session anytime."}
            </p>
            <div className="mt-5 flex gap-2">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setCancelOpen(false)}
              >
                Keep training
              </Button>
              <Button
                variant="danger"
                className="flex-1"
                onClick={confirmCancel}
              >
                Cancel session
              </Button>
            </div>
          </div>
        </div>
      )}

      {nextConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-bg/70 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="next-ex-title"
        >
          <div className="w-full max-w-sm rounded-[var(--radius-xl)] border border-border-strong bg-surface p-5 shadow-[var(--shadow-soft)]">
            <div className="text-xs font-medium uppercase tracking-wide text-primary">
              {nextConfirm.reason === "complete"
                ? "Exercise complete"
                : "Switch exercise"}
            </div>
            <h2
              id="next-ex-title"
              className="mt-1 text-lg font-semibold tracking-tight text-fg"
            >
              {nextConfirm.reason === "complete"
                ? "Move to the next exercise?"
                : "Go to this exercise?"}
            </h2>
            <p className="mt-2 text-sm text-muted">
              {nextConfirm.reason === "complete" ? (
                <>
                  Up next:{" "}
                  <span className="font-medium text-fg">{nextConfirm.name}</span>
                </>
              ) : (
                <>
                  Switch to{" "}
                  <span className="font-medium text-fg">{nextConfirm.name}</span>
                  ?
                </>
              )}
            </p>
            <div className="mt-5 flex gap-2">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={stayOnExercise}
              >
                Stay here
              </Button>
              <Button className="flex-1" onClick={confirmNextExercise}>
                {nextConfirm.reason === "complete" ? "Next exercise" : "Switch"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
