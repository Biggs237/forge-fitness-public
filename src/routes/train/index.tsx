import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Flame, Play, Trophy } from "lucide-react";
import { toast, Toaster } from "sonner";
import { AppShell } from "@/components/forge/app-shell";
import { ProfileAvatar } from "@/components/forge/avatar";
import { Segmented } from "@/components/forge/segmented";
import { StatChip } from "@/components/forge/stat-chip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { equipmentLabel, goalLabel } from "@/lib/forge/macros";
import { playSound } from "@/lib/forge/sounds";
import { useForgeStore } from "@/lib/forge/store";
import type { Equipment, Goal, Profile } from "@/lib/forge/types";
import { buildWorkout, todayFocus } from "@/lib/forge/workouts";
import { formatNumber, todayKey } from "@/lib/utils";

export const Route = createFileRoute("/train/")({
  component: TrainPage,
});

function TrainPage() {
  const profile = useForgeStore((s) => s.getActiveProfile());
  const onboardingComplete = useForgeStore((s) => s.onboardingComplete);

  if (!profile || !onboardingComplete) {
    return (
      <AppShell hideNav>
        <div className="flex min-h-[70dvh] flex-col justify-center gap-4">
          <div>
            <div className="text-xs font-medium uppercase tracking-[0.16em] text-primary">
              Forge
            </div>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">
              Train. Fuel. Focus.
            </h1>
            <p className="mt-2 max-w-sm text-sm text-muted">
              Bodyweight, dumbbells, or full gym — progressive sessions, macros, and
              mindfulness in one calm place.
            </p>
          </div>
          <Button asChild size="lg" className="w-full" sound="start">
            <Link to="/onboarding">Get started</Link>
          </Button>
        </div>
      </AppShell>
    );
  }

  return <TrainContent profile={profile} />;
}

function TrainContent({ profile }: { profile: Profile }) {
  const navigate = useNavigate();
  const updateProfile = useForgeStore((s) => s.updateProfile);
  const setGoal = useForgeStore((s) => s.setGoal);
  const startSession = useForgeStore((s) => s.startSession);
  const activeSession = useForgeStore((s) => s.getActiveSession());
  const sessions = useForgeStore((s) => s.sessions);
  const streaks = useForgeStore((s) => s.getStreaks());
  const prs = useForgeStore((s) => s.getExercisePRs());
  const sessionPR = useForgeStore((s) => s.getSessionLoadPR());
  const progressionMap = useForgeStore((s) => s.getProgressionMap());
  const pendingGoalTargets = useForgeStore((s) => s.pendingGoalTargets);
  const applyPendingTargets = useForgeStore((s) => s.applyPendingTargets);
  const dismissPendingTargets = useForgeStore((s) => s.dismissPendingTargets);

  const [confirmEquip, setConfirmEquip] = useState<Equipment | null>(null);

  const focus = useMemo(
    () => todayFocus(profile.daysPerWeek),
    [profile.daysPerWeek],
  );

  const weekSessions = useMemo(() => {
    const now = new Date();
    const start = new Date(now);
    start.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    start.setHours(0, 0, 0, 0);
    return sessions.filter(
      (s) =>
        s.profileId === profile.id &&
        s.completedAt &&
        new Date(s.completedAt) >= start,
    ).length;
  }, [sessions, profile.id]);

  const bumpedCount = useMemo(
    () => Object.values(progressionMap).filter((p) => p.progressed).length,
    [progressionMap],
  );

  function begin() {
    if (activeSession) {
      playSound("start");
      navigate({ to: "/train/session" });
      return;
    }
    playSound("start");
    const plan = buildWorkout(profile, focus, progressionMap);
    startSession({
      profileId: profile.id,
      dateKey: todayKey(),
      focus: plan.focus,
      equipment: profile.equipment,
      exercises: plan.exercises,
      startedAt: new Date().toISOString(),
    });
    navigate({ to: "/train/session" });
  }

  return (
    <AppShell>
      <Toaster theme="dark" position="top-center" />
      <header className="mb-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-medium uppercase tracking-[0.14em] text-primary">
            Train
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Hey, {profile.name.split(" ")[0]}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {activeSession
              ? "Session in progress — pick up where you left off."
              : "One session. Log it. Leave stronger."}
          </p>
        </div>
        <Link to="/profile" className="shrink-0" aria-label="Open profile">
          <ProfileAvatar profile={profile} size="md" />
        </Link>
      </header>

      {pendingGoalTargets && (
        <div className="mb-4 rounded-[var(--radius-xl)] border border-border-strong bg-surface-2 p-4">
          <div className="text-sm font-medium text-fg">Update macro targets?</div>
          <p className="mt-1 text-xs text-muted">
            Your goal changed. Suggested: {pendingGoalTargets.calories} kcal · P
            {pendingGoalTargets.protein} C{pendingGoalTargets.carbs} F
            {pendingGoalTargets.fat}
          </p>
          <div className="mt-3 flex gap-2">
            <Button size="sm" onClick={applyPendingTargets}>
              Apply
            </Button>
            <Button size="sm" variant="ghost" onClick={dismissPendingTargets}>
              Keep mine
            </Button>
          </div>
        </div>
      )}

      <section className="card-surface mb-4 space-y-4 p-4">
        <div>
          <div className="text-xs font-medium uppercase tracking-wide text-subtle">
            Equipment
          </div>
          <div className="mt-2">
            <Segmented
              value={profile.equipment}
              onChange={(v: Equipment) => {
                if (v === profile.equipment) return;
                setConfirmEquip(v);
              }}
              options={[
                { value: "bodyweight", label: "Bodyweight" },
                { value: "dumbbells", label: "Dumbbells" },
                { value: "full_gym", label: "Full gym" },
              ]}
            />
          </div>
          {confirmEquip && confirmEquip !== profile.equipment && (
            <div className="mt-3 rounded-[var(--radius-lg)] border border-border bg-bg p-3">
              <p className="text-sm text-muted">
                Switch to {equipmentLabel(confirmEquip)}? Today's plan will
                rebuild.
              </p>
              <div className="mt-2 flex gap-2">
                <Button
                  size="sm"
                  onClick={() => {
                    updateProfile(profile.id, { equipment: confirmEquip });
                    setConfirmEquip(null);
                    toast.success(`Equipment set to ${equipmentLabel(confirmEquip)}`);
                  }}
                >
                  Confirm
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setConfirmEquip(null)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>

        <div>
          <div className="text-xs font-medium uppercase tracking-wide text-subtle">
            Goal
          </div>
          <div className="mt-2">
            <Segmented
              value={profile.goal}
              onChange={(v: Goal) => {
                if (v === profile.goal) return;
                setGoal(v);
                toast.message(`Goal: ${goalLabel(v)}`);
              }}
              options={[
                { value: "muscle", label: "Muscle" },
                { value: "cut", label: "Cut" },
                { value: "maintain", label: "Maintain" },
              ]}
            />
          </div>
        </div>
      </section>

      <div className="mb-5 grid grid-cols-3 gap-2">
        <StatChip
          label="Streak"
          value={`${streaks.workoutCurrent}d`}
          hint={`Best ${streaks.workoutLongest}d`}
        />
        <StatChip label="This week" value={String(weekSessions)} hint="sessions" />
        <StatChip
          label="Best load"
          value={sessionPR ? formatNumber(sessionPR.load) : "—"}
          hint="session PR"
        />
      </div>

      <section className="card-surface mb-5 overflow-hidden">
        <div className="border-b border-border px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-medium uppercase tracking-wide text-subtle">
                Today
              </div>
              <div className="text-lg font-semibold tracking-tight">{focus}</div>
            </div>
            <Badge variant="accent">{profile.sessionMinutes} min</Badge>
          </div>
        </div>
        <div className="space-y-3 p-4">
          <p className="text-sm text-muted">
            Built for {equipmentLabel(profile.equipment).toLowerCase()} ·{" "}
            {goalLabel(profile.goal).toLowerCase()} · {profile.experience}
            {bumpedCount > 0
              ? ` · ${bumpedCount} lift${bumpedCount > 1 ? "s" : ""} auto-progressed`
              : ""}
          </p>
          <Button
            className="w-full"
            size="lg"
            sound="none"
            onClick={begin}
          >
            <Play className="size-4" />
            {activeSession ? "Resume session" : "Start workout"}
          </Button>
        </div>
      </section>

      {(prs.length > 0 || sessionPR) && (
        <section className="mb-2">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-muted">
            <Trophy className="size-4" /> Recent PRs
          </div>
          <ul className="space-y-2">
            {sessionPR && (
              <li className="flex items-center justify-between rounded-[var(--radius-lg)] border border-border bg-surface px-3 py-2.5 text-sm">
                <span className="text-muted">Session load</span>
                <span className="font-semibold tabular">
                  {formatNumber(sessionPR.load)}
                </span>
              </li>
            )}
            {prs.slice(-3).reverse().map((pr) => (
              <li
                key={pr.exerciseId + pr.dateKey}
                className="flex items-center justify-between gap-2 rounded-[var(--radius-lg)] border border-border bg-surface px-3 py-2.5 text-sm"
              >
                <span className="truncate text-muted">{pr.exerciseName}</span>
                <span className="shrink-0 font-semibold tabular">
                  {pr.weight}
                  {profile.units} × {pr.reps}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {streaks.workoutCurrent > 0 && (
        <div className="mt-4 flex items-center gap-2 text-xs text-subtle">
          <Flame className="size-3.5 text-warning" />
          Keep the chain going — log today's session.
        </div>
      )}
    </AppShell>
  );
}
