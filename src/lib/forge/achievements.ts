import type { AchievementId, AchievementUnlock, StreakState } from "./types";

export interface AchievementMeta {
  id: AchievementId;
  title: string;
  description: string;
  category: "workout" | "fuel" | "mind" | "pr";
}

export const ACHIEVEMENTS: AchievementMeta[] = [
  { id: "first_workout", title: "First forge", description: "Complete your first workout session.", category: "workout" },
  { id: "workout_streak_3", title: "3-day fire", description: "3-day workout streak.", category: "workout" },
  { id: "workout_streak_7", title: "Week of iron", description: "7-day workout streak.", category: "workout" },
  { id: "workout_streak_14", title: "Fortnight forged", description: "14-day workout streak.", category: "workout" },
  { id: "workout_streak_30", title: "Month of steel", description: "30-day workout streak.", category: "workout" },
  { id: "fuel_streak_3", title: "Fuel habit", description: "Log food 3 days in a row.", category: "fuel" },
  { id: "fuel_streak_7", title: "Macro week", description: "Log food 7 days in a row.", category: "fuel" },
  { id: "fuel_streak_14", title: "Two-week fuel", description: "Log food 14 days in a row.", category: "fuel" },
  { id: "fuel_streak_30", title: "Fuel master", description: "Log food 30 days in a row.", category: "fuel" },
  { id: "mind_streak_3", title: "Still mind", description: "3-day mindfulness streak.", category: "mind" },
  { id: "mind_streak_7", title: "Quiet week", description: "7-day mindfulness streak.", category: "mind" },
  { id: "mind_streak_14", title: "Deep calm", description: "14-day mindfulness streak.", category: "mind" },
  { id: "mind_streak_30", title: "Monastic month", description: "30-day mindfulness streak.", category: "mind" },
  { id: "first_pr", title: "New peak", description: "Set your first exercise PR.", category: "pr" },
  { id: "exercise_pr_100", title: "Century load", description: "Hit 100+ on any exercise PR.", category: "pr" },
  { id: "exercise_pr_200", title: "Double century", description: "Hit 200+ on any exercise PR.", category: "pr" },
  { id: "exercise_pr_300", title: "Triple threat", description: "Hit 300+ on any exercise PR.", category: "pr" },
  { id: "session_load_5k", title: "5K session", description: "Session total load reaches 5,000.", category: "pr" },
  { id: "session_load_10k", title: "10K session", description: "Session total load reaches 10,000.", category: "pr" },
  { id: "session_load_20k", title: "20K session", description: "Session total load reaches 20,000.", category: "pr" },
];

export function emptyStreaks(): StreakState {
  return {
    workoutCurrent: 0,
    workoutLongest: 0,
    fuelCurrent: 0,
    fuelLongest: 0,
    mindCurrent: 0,
    mindLongest: 0,
  };
}

function dayDiff(a: string, b: string) {
  const da = new Date(a + "T12:00:00");
  const db = new Date(b + "T12:00:00");
  return Math.round((db.getTime() - da.getTime()) / 86400000);
}

/** Update streak for an activity on dateKey (local calendar). One miss breaks streak. */
export function bumpStreak(
  streaks: StreakState,
  kind: "workout" | "fuel" | "mind",
  dateKey: string,
): StreakState {
  const next = { ...streaks };
  const lastKey =
    kind === "workout"
      ? next.workoutLastDate
      : kind === "fuel"
        ? next.fuelLastDate
        : next.mindLastDate;
  const currentKey =
    kind === "workout"
      ? "workoutCurrent"
      : kind === "fuel"
        ? "fuelCurrent"
        : "mindCurrent";
  const longestKey =
    kind === "workout"
      ? "workoutLongest"
      : kind === "fuel"
        ? "fuelLongest"
        : "mindLongest";
  const lastDateKey =
    kind === "workout"
      ? "workoutLastDate"
      : kind === "fuel"
        ? "fuelLastDate"
        : "mindLastDate";

  if (lastKey === dateKey) return next; // already counted today

  if (!lastKey) {
    next[currentKey] = 1;
  } else {
    const diff = dayDiff(lastKey, dateKey);
    if (diff === 1) next[currentKey] = next[currentKey] + 1;
    else if (diff > 1) next[currentKey] = 1;
    else return next; // past date
  }
  next[lastDateKey] = dateKey;
  next[longestKey] = Math.max(next[longestKey], next[currentKey]);
  return next;
}

export function unlocksFromStreaks(
  streaks: StreakState,
  existing: AchievementUnlock[],
  nowIso: string,
): AchievementUnlock[] {
  const have = new Set(existing.map((a) => a.id));
  const add: AchievementUnlock[] = [];
  const check = (id: AchievementId, ok: boolean) => {
    if (ok && !have.has(id)) add.push({ id, unlockedAt: nowIso, seen: false });
  };
  check("workout_streak_3", streaks.workoutLongest >= 3 || streaks.workoutCurrent >= 3);
  check("workout_streak_7", streaks.workoutLongest >= 7 || streaks.workoutCurrent >= 7);
  check("workout_streak_14", streaks.workoutLongest >= 14 || streaks.workoutCurrent >= 14);
  check("workout_streak_30", streaks.workoutLongest >= 30 || streaks.workoutCurrent >= 30);
  check("fuel_streak_3", streaks.fuelLongest >= 3 || streaks.fuelCurrent >= 3);
  check("fuel_streak_7", streaks.fuelLongest >= 7 || streaks.fuelCurrent >= 7);
  check("fuel_streak_14", streaks.fuelLongest >= 14 || streaks.fuelCurrent >= 14);
  check("fuel_streak_30", streaks.fuelLongest >= 30 || streaks.fuelCurrent >= 30);
  check("mind_streak_3", streaks.mindLongest >= 3 || streaks.mindCurrent >= 3);
  check("mind_streak_7", streaks.mindLongest >= 7 || streaks.mindCurrent >= 7);
  check("mind_streak_14", streaks.mindLongest >= 14 || streaks.mindCurrent >= 14);
  check("mind_streak_30", streaks.mindLongest >= 30 || streaks.mindCurrent >= 30);
  return add;
}

export function metaFor(id: AchievementId) {
  return ACHIEVEMENTS.find((a) => a.id === id);
}
