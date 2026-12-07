import type {
  ExerciseProgress,
  Units,
  WorkoutSession,
} from "./types";

export type LastSetSnapshot = {
  weight: number;
  reps: number;
  completed: boolean;
};

export type LastPerformance = {
  dateKey: string;
  bodyweight: boolean;
  /** Completed sets from the most recent finished session that included this lift */
  sets: LastSetSnapshot[];
  /** Heaviest completed set weight */
  bestWeight: number;
  /** Reps on the heaviest set (tie → most reps) */
  bestReps: number;
  units: Units;
};

/**
 * Find the most recent *completed* session (excluding current) that has
 * logged sets for this exercise, and return that performance snapshot.
 */
export function getLastPerformance(opts: {
  exerciseId: string;
  profileId: string;
  units: Units;
  sessions: WorkoutSession[];
  activeSessionId?: string | null;
  progression?: ExerciseProgress;
}): LastPerformance | null {
  const {
    exerciseId,
    profileId,
    units,
    sessions,
    activeSessionId,
    progression,
  } = opts;

  const history = sessions
    .filter(
      (s) =>
        s.profileId === profileId &&
        s.completedAt &&
        s.id !== activeSessionId,
    )
    .sort((a, b) => {
      if (a.dateKey !== b.dateKey) return b.dateKey.localeCompare(a.dateKey);
      return (b.completedAt ?? "").localeCompare(a.completedAt ?? "");
    });

  for (const sess of history) {
    const ex = sess.exercises.find((e) => e.exerciseId === exerciseId);
    if (!ex) continue;
    const logged = ex.sets.filter((s) => s.completed);
    if (!logged.length) continue;

    const sets: LastSetSnapshot[] = ex.sets.map((s) => ({
      weight: s.weight,
      reps: s.reps,
      completed: s.completed,
    }));

    let bestWeight = 0;
    let bestReps = 0;
    for (const s of logged) {
      if (
        s.weight > bestWeight ||
        (s.weight === bestWeight && s.reps > bestReps)
      ) {
        bestWeight = s.weight;
        bestReps = s.reps;
      }
    }

    return {
      dateKey: sess.dateKey,
      bodyweight: ex.bodyweight,
      sets,
      bestWeight,
      bestReps,
      units,
    };
  }

  // Fallback: progression memory only (no full set detail)
  if (progression && progression.lastWeight > 0) {
    return {
      dateKey: progression.lastDateKey,
      bodyweight: false,
      sets: [
        {
          weight: progression.lastWeight,
          reps: 0,
          completed: true,
        },
      ],
      bestWeight: progression.lastWeight,
      bestReps: 0,
      units,
    };
  }

  return null;
}

export function formatLastSetLine(
  last: LastPerformance,
  setIndex: number,
): string | null {
  const s = last.sets[setIndex];
  if (!s || !s.completed) return null;
  if (last.bodyweight) return `Last: BW × ${s.reps}`;
  if (s.reps > 0) return `Last: ${s.weight} × ${s.reps}`;
  return `Last: ${s.weight} ${last.units}`;
}

export function formatLastSummary(last: LastPerformance): string {
  const unit = last.units;
  if (last.bodyweight) {
    const reps = last.sets.filter((s) => s.completed).map((s) => s.reps);
    if (!reps.length) return "No previous log";
    return `Last: BW × ${reps.join(", ")}`;
  }

  const completed = last.sets.filter((s) => s.completed);
  if (!completed.length && last.bestWeight > 0) {
    return `Last: ${last.bestWeight} ${unit}`;
  }

  const weights = new Set(completed.map((s) => s.weight));
  if (weights.size === 1) {
    const w = completed[0]!.weight;
    const reps = completed.map((s) => s.reps).join(", ");
    return `Last: ${w} ${unit} × ${reps}`;
  }

  return `Last: ${completed.map((s) => `${s.weight}×${s.reps}`).join(" · ")}`;
}
