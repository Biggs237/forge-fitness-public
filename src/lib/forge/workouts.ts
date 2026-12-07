import { uid } from "../utils";
import { exercisesForEquipment, getExercise } from "./exercises";
import type {
  Equipment,
  Experience,
  ExerciseProgress,
  Focus,
  Goal,
  PlannedExercise,
  PlannedSet,
  Profile,
  WorkoutTemplate,
} from "./types";

function pickIds(
  equipment: Equipment,
  patterns: string[],
  count: number,
  exclude: Set<string> = new Set(),
): string[] {
  const pool = exercisesForEquipment(equipment);
  const chosen: string[] = [];
  for (const pattern of patterns) {
    if (chosen.length >= count) break;
    const candidates = pool.filter(
      (e) =>
        e.pattern === pattern && !exclude.has(e.id) && !chosen.includes(e.id),
    );
    if (candidates.length) {
      chosen.push(candidates[0]!.id);
    }
  }
  if (chosen.length < count) {
    for (const e of pool) {
      if (chosen.length >= count) break;
      if (!exclude.has(e.id) && !chosen.includes(e.id)) chosen.push(e.id);
    }
  }
  return chosen.slice(0, count);
}

function volumeFor(goal: Goal, experience: Experience) {
  const base =
    experience === "beginner" ? 0.85 : experience === "advanced" ? 1.15 : 1;
  if (goal === "muscle") return { setMult: 1.15 * base, repBias: 1, restMult: 1 };
  if (goal === "cut") return { setMult: 0.9 * base, repBias: 1.1, restMult: 0.85 };
  return { setMult: 1 * base, repBias: 1, restMult: 1 };
}

function exerciseRest(ex: { restSec?: number; defaultRestSec?: number }) {
  return ex.restSec ?? ex.defaultRestSec ?? 75;
}

function defaultWeight(exerciseId: string, profile: Profile): number {
  const ex = getExercise(exerciseId)!;
  if (ex.bodyweight) return 0;
  const bw = profile.bodyweight;
  let weight = 0;
  if (ex.pattern === "squat" || ex.pattern === "hinge")
    weight = Math.round((bw * 0.45) / 5) * 5;
  else if (
    ex.pattern === "horizontal_push" ||
    ex.pattern === "vertical_push"
  )
    weight = Math.round((bw * 0.3) / 5) * 5;
  else if (
    ex.pattern === "horizontal_pull" ||
    ex.pattern === "vertical_pull"
  )
    weight = Math.round((bw * 0.35) / 5) * 5;
  else weight = Math.round((bw * 0.15) / 5) * 5;
  if (profile.equipment === "dumbbells")
    weight = Math.max(5, Math.round((weight * 0.45) / 5) * 5);
  return weight;
}

function makeSets(
  exerciseId: string,
  goal: Goal,
  experience: Experience,
  profile: Profile,
  progression?: ExerciseProgress,
): PlannedSet[] {
  const ex = getExercise(exerciseId)!;
  const vol = volumeFor(goal, experience);
  let sets = Math.max(2, Math.round(ex.defaultSets * vol.setMult));
  if (profile.sessionMinutes === 20) sets = Math.min(sets, 3);
  if (profile.sessionMinutes === 60 && goal === "muscle")
    sets = Math.min(5, sets + 1);

  const reps = Math.max(5, Math.round(ex.defaultReps * vol.repBias));
  let weight = 0;
  if (!ex.bodyweight) {
    weight =
      progression && progression.nextWeight > 0
        ? progression.nextWeight
        : defaultWeight(exerciseId, profile);
  }

  return Array.from({ length: sets }, () => ({
    id: uid("set"),
    weight,
    reps,
    targetReps: reps,
    completed: false,
  }));
}

function planExercise(
  exerciseId: string,
  profile: Profile,
  progression?: ExerciseProgress,
): PlannedExercise {
  const ex = getExercise(exerciseId)!;
  const vol = volumeFor(profile.goal, profile.experience);
  const sets = makeSets(
    exerciseId,
    profile.goal,
    profile.experience,
    profile,
    progression,
  );
  const progressed =
    !!progression?.progressed &&
    !ex.bodyweight &&
    (progression?.nextWeight ?? 0) > 0;

  const baseNotes = ex.cues ?? ex.notes;
  const progressNote = progressed
    ? `Auto +load: ${sets[0]?.weight}${profile.units} (hit all reps last time).`
    : progression && !ex.bodyweight && progression.lastHitTargets === false
      ? `Hold ${sets[0]?.weight}${profile.units} until all target reps are hit.`
      : undefined;

  return {
    id: uid("pex"),
    exerciseId: ex.id,
    name: ex.name,
    pattern: ex.pattern,
    muscleGroup: ex.muscleGroup,
    bodyweight: ex.bodyweight,
    restSec: Math.round(exerciseRest(ex) * vol.restMult),
    sets,
    notes: [baseNotes, progressNote].filter(Boolean).join(" "),
    weightProgressed: progressed,
  };
}

type DayPlan = { focus: Focus; patterns: string[] };

function weekStructure(daysPerWeek: number): DayPlan[] {
  const d = daysPerWeek;
  if (d <= 3) {
    return [
      {
        focus: "Full body",
        patterns: [
          "squat",
          "horizontal_push",
          "horizontal_pull",
          "hinge",
          "anti_extension",
        ],
      },
      {
        focus: "Full body",
        patterns: [
          "lunge",
          "vertical_push",
          "vertical_pull",
          "hinge",
          "anti_lateral",
        ],
      },
      {
        focus: "Full body",
        patterns: [
          "squat",
          "horizontal_push",
          "horizontal_pull",
          "carry",
          "anti_extension",
        ],
      },
    ];
  }
  if (d === 4) {
    return [
      {
        focus: "Upper",
        patterns: [
          "horizontal_push",
          "horizontal_pull",
          "vertical_push",
          "vertical_pull",
          "isolation",
        ],
      },
      {
        focus: "Lower",
        patterns: ["squat", "hinge", "lunge", "calves", "anti_extension"],
      },
      {
        focus: "Upper",
        patterns: [
          "vertical_push",
          "vertical_pull",
          "horizontal_push",
          "horizontal_pull",
          "isolation",
        ],
      },
      {
        focus: "Lower",
        patterns: ["hinge", "squat", "lunge", "calves", "anti_lateral"],
      },
    ];
  }
  const ppl: DayPlan[] = [
    {
      focus: "Push",
      patterns: [
        "horizontal_push",
        "vertical_push",
        "isolation",
        "isolation",
        "anti_extension",
      ],
    },
    {
      focus: "Pull",
      patterns: [
        "vertical_pull",
        "horizontal_pull",
        "isolation",
        "posterior",
        "anti_lateral",
      ],
    },
    {
      focus: "Legs",
      patterns: ["squat", "hinge", "lunge", "calves", "anti_extension"],
    },
    {
      focus: "Push",
      patterns: [
        "vertical_push",
        "horizontal_push",
        "isolation",
        "carry",
        "anti_extension",
      ],
    },
    {
      focus: "Pull",
      patterns: [
        "horizontal_pull",
        "vertical_pull",
        "isolation",
        "hinge",
        "anti_lateral",
      ],
    },
    {
      focus: "Legs",
      patterns: ["hinge", "squat", "lunge", "calves", "conditioning"],
    },
  ];
  return ppl.slice(0, Math.min(6, d));
}

export function generateWeekPlan(
  profile: Profile,
  progressionMap: Record<string, ExerciseProgress> = {},
): WorkoutTemplate[] {
  const days = weekStructure(profile.daysPerWeek);
  const used = new Set<string>();
  const exerciseCount =
    profile.sessionMinutes === 20 ? 4 : profile.sessionMinutes === 40 ? 5 : 6;

  return days.map((day, i) => {
    const ids = pickIds(profile.equipment, day.patterns, exerciseCount, used);
    ids.forEach((id) => used.add(id));
    if (i >= Math.floor(days.length / 2)) used.clear();

    const exercises = ids.map((id) =>
      planExercise(id, profile, progressionMap[id]),
    );
    const estimatedMinutes = Math.min(
      profile.sessionMinutes,
      12 +
        exercises.reduce(
          (s, e) => s + e.sets.length * 2.2 + e.restSec / 60,
          0,
        ),
    );

    return {
      id: `day_${i}`,
      focus: day.focus,
      dayIndex: i,
      estimatedMinutes: Math.round(estimatedMinutes),
      exercises,
    };
  });
}

export function todaysTemplate(
  profile: Profile,
  completedFocusesThisWeek: Focus[] = [],
  progressionMap: Record<string, ExerciseProgress> = {},
): WorkoutTemplate {
  const plan = generateWeekPlan(profile, progressionMap);
  for (const day of plan) {
    if (!completedFocusesThisWeek.includes(day.focus)) return day;
  }
  return plan[0]!;
}

/** Calendar-based focus for the Train home card. */
export function todayFocus(daysPerWeek: number): Focus {
  const days = weekStructure(daysPerWeek);
  const jsDay = new Date().getDay();
  const monIndex = (jsDay + 6) % 7;
  const idx = monIndex % days.length;
  return days[idx]!.focus;
}

/** Build a session plan for a focus day. */
export function buildWorkout(
  profile: Profile,
  focus?: Focus,
  progressionMap: Record<string, ExerciseProgress> = {},
): { focus: Focus; exercises: PlannedExercise[]; estimatedMinutes: number } {
  const plan = generateWeekPlan(profile, progressionMap);
  const template =
    (focus && plan.find((d) => d.focus === focus)) ||
    todaysTemplate(profile, [], progressionMap);
  return {
    focus: template.focus,
    estimatedMinutes: template.estimatedMinutes,
    exercises: cloneTemplateToSessionExercises(template, profile),
  };
}

export function sessionTotalLoad(exercises: PlannedExercise[]): number {
  return exercises.reduce((sum, ex) => {
    return (
      sum +
      ex.sets.reduce((s, set) => {
        if (!set.completed) return s;
        const w = ex.bodyweight ? 0 : set.weight;
        return s + w * set.reps;
      }, 0)
    );
  }, 0);
}

export function cloneTemplateToSessionExercises(
  template: WorkoutTemplate,
  _profile: Profile,
): PlannedExercise[] {
  return template.exercises.map((ex) => ({
    ...ex,
    id: uid("pex"),
    sets: ex.sets.map((s) => ({
      ...s,
      id: uid("set"),
      completed: false,
      targetReps: s.targetReps ?? s.reps,
    })),
  }));
}

export function rebuildExerciseForSwap(
  from: PlannedExercise,
  newExerciseId: string,
  profile: Profile,
  progression?: ExerciseProgress,
): PlannedExercise {
  const planned = planExercise(newExerciseId, profile, progression);
  const setCount = from.sets.length;
  while (planned.sets.length < setCount) {
    planned.sets.push({
      id: uid("set"),
      weight: planned.sets[0]?.weight ?? 0,
      reps: planned.sets[0]?.reps ?? 10,
      targetReps: planned.sets[0]?.targetReps ?? planned.sets[0]?.reps ?? 10,
      completed: false,
    });
  }
  planned.sets = planned.sets.slice(0, setCount);
  return planned;
}
