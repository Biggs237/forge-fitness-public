import type {
  ExerciseProgress,
  PlannedExercise,
  Profile,
  Units,
} from "./types";
import { getExercise } from "./exercises";

/** Smallest plate-friendly bump by unit and movement. */
export function weightIncrement(
  units: Units,
  pattern?: string,
): number {
  const compound =
    pattern === "squat" ||
    pattern === "hinge" ||
    pattern === "horizontal_push" ||
    pattern === "vertical_push";
  if (units === "kg") return compound ? 2.5 : 2;
  return compound ? 5 : 5;
}

function roundToIncrement(weight: number, units: Units): number {
  const step = units === "kg" ? 2.5 : 5;
  return Math.max(step, Math.round(weight / step) * step);
}

export function hitAllRepTargets(ex: PlannedExercise): boolean {
  if (!ex.sets.length) return false;
  return ex.sets.every((s) => {
    if (!s.completed) return false;
    const target = s.targetReps ?? s.reps;
    return s.reps >= target;
  });
}

export function workingWeight(ex: PlannedExercise): number {
  const completed = ex.sets.filter((s) => s.completed);
  if (!completed.length) return ex.sets[0]?.weight ?? 0;
  // Prefer the heaviest completed set (double progression friendly)
  return Math.max(...completed.map((s) => s.weight));
}

/**
 * After a finished exercise, compute next suggested load.
 * Progress only when every set is complete and reps ≥ target.
 */
export function progressAfterExercise(
  ex: PlannedExercise,
  profile: Profile,
  dateKey: string,
  previous?: ExerciseProgress,
): ExerciseProgress | null {
  if (ex.bodyweight) return null;
  const catalog = getExercise(ex.exerciseId);
  const pattern = ex.pattern ?? catalog?.pattern;
  const weight = workingWeight(ex);
  if (weight <= 0 && !ex.sets.some((s) => s.completed)) return previous ?? null;

  const allDone = ex.sets.every((s) => s.completed);
  const repsHit = hitAllRepTargets(ex);
  const inc = weightIncrement(profile.units, pattern);

  let nextWeight = weight;
  let progressed = false;
  if (allDone && repsHit && weight > 0) {
    nextWeight = roundToIncrement(weight + inc, profile.units);
    progressed = nextWeight > weight;
  } else if (allDone && weight > 0) {
    // Missed reps — hold load
    nextWeight = roundToIncrement(weight, profile.units);
  } else if (previous) {
    nextWeight = previous.nextWeight;
  }

  return {
    exerciseId: ex.exerciseId,
    lastWeight: weight,
    nextWeight,
    lastDateKey: dateKey,
    progressed,
    lastHitTargets: allDone && repsHit,
  };
}

export function applyProgressionMap(
  existing: Record<string, ExerciseProgress>,
  exercises: PlannedExercise[],
  profile: Profile,
  dateKey: string,
): { map: Record<string, ExerciseProgress>; bumped: ExerciseProgress[] } {
  const map = { ...existing };
  const bumped: ExerciseProgress[] = [];
  for (const ex of exercises) {
    const next = progressAfterExercise(ex, profile, dateKey, map[ex.exerciseId]);
    if (!next) continue;
    map[ex.exerciseId] = next;
    if (next.progressed) bumped.push(next);
  }
  return { map, bumped };
}
