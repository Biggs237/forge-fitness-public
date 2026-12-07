export type Equipment = "bodyweight" | "dumbbells" | "full_gym";
export type Goal = "muscle" | "cut" | "maintain";
export type Experience = "beginner" | "intermediate" | "advanced";
export type Units = "lb" | "kg";
export type Sex = "male" | "female" | "other" | "prefer_not";
export type MuscleGroup =
  | "push"
  | "pull"
  | "legs"
  | "core"
  | "full"
  | "upper"
  | "lower"
  | "cardio";

export type Focus =
  | "Push"
  | "Pull"
  | "Legs"
  | "Full body"
  | "Upper"
  | "Lower"
  | "Core"
  | "Rest";

export interface Profile {
  id: string;
  name: string;
  sex?: Sex;
  age?: number;
  bodyweight: number;
  height?: number;
  units: Units;
  equipment: Equipment;
  goal: Goal;
  experience: Experience;
  daysPerWeek: number;
  sessionMinutes: 20 | 40 | 60;
  createdAt: string;
  /** Fallback monogram color when no photo */
  photoHue?: number;
  /** Compressed data URL of profile photo (JPEG/WebP) */
  photoDataUrl?: string;
}

export interface Exercise {
  id: string;
  name: string;
  equipment: Equipment[];
  muscleGroup: MuscleGroup;
  pattern: string;
  bodyweight: boolean;
  defaultSets: number;
  defaultReps: number;
  /** Rest between sets in seconds */
  restSec: number;
  /** @deprecated use restSec */
  defaultRestSec?: number;
  cues?: string;
  notes?: string;
  swaps?: string[];
}

export interface SetLog {
  id: string;
  weight: number;
  reps: number;
  /** Prescribed reps when the set was planned (for progression). */
  targetReps?: number;
  completed: boolean;
  rpe?: number;
}

/** Alias used by workout planner */
export type PlannedSet = SetLog;

export interface PlannedExercise {
  id: string;
  exerciseId: string;
  name: string;
  bodyweight: boolean;
  sets: SetLog[];
  restSec: number;
  notes?: string;
  pattern?: string;
  muscleGroup?: MuscleGroup;
  /** True when weight was auto-bumped from last session */
  weightProgressed?: boolean;
}

export interface WorkoutTemplate {
  id: string;
  focus: Focus;
  dayIndex: number;
  estimatedMinutes: number;
  exercises: PlannedExercise[];
}

export interface WorkoutSession {
  id: string;
  profileId: string;
  dateKey: string;
  focus: Focus;
  equipment: Equipment;
  exercises: PlannedExercise[];
  startedAt: string;
  completedAt?: string;
  totalLoad: number;
  notes?: string;
}

/** Per-exercise load memory for progressive overload */
export interface ExerciseProgress {
  exerciseId: string;
  lastWeight: number;
  nextWeight: number;
  lastDateKey: string;
  progressed: boolean;
  lastHitTargets: boolean;
}

export interface FoodItem {
  id: string;
  name: string;
  brand?: string;
  serving: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  tags?: string[];
}

export interface FoodLogEntry {
  id: string;
  profileId: string;
  dateKey: string;
  foodId?: string;
  name: string;
  serving: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  meal: "breakfast" | "lunch" | "dinner" | "snack";
  source: "db" | "custom" | "ai";
  createdAt: string;
}

export interface MacroTargets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  customized: boolean;
}

export interface MeditationDef {
  id: string;
  title: string;
  minutes: number;
  subtitle: string;
  /** Spoken lines paced across the session */
  script: string[];
  /** Opening spoken by Ara when the session starts */
  intro?: string;
  /** Closing spoken by Ara when the timer ends */
  outro?: string;
  /** Voice guide name shown in UI */
  guide?: string;
}

export interface MeditationLog {
  id: string;
  profileId: string;
  meditationId: string;
  dateKey: string;
  minutes: number;
  completedAt: string;
}

export interface StreakState {
  workoutCurrent: number;
  workoutLongest: number;
  workoutLastDate: string | null;
  fuelCurrent: number;
  fuelLongest: number;
  fuelLastDate: string | null;
  mindCurrent: number;
  mindLongest: number;
  mindLastDate: string | null;
}

export type AchievementId =
  | "first_workout"
  | "workout_streak_3"
  | "workout_streak_7"
  | "workout_streak_14"
  | "workout_streak_30"
  | "fuel_streak_3"
  | "fuel_streak_7"
  | "fuel_streak_14"
  | "mind_streak_3"
  | "mind_streak_7"
  | "mind_streak_14"
  | "first_pr"
  | "session_load_5k"
  | "session_load_10k"
  | "session_load_20k"
  | "exercise_pr_100"
  | "exercise_pr_200"
  | "exercise_pr_300";

export interface AchievementUnlock {
  id: AchievementId;
  unlockedAt: string;
  seen: boolean;
}

export interface ExercisePR {
  exerciseId: string;
  exerciseName: string;
  weight: number;
  reps: number;
  dateKey: string;
  sessionId: string;
}

export interface SessionLoadPR {
  load: number;
  dateKey: string;
  sessionId: string;
  focus: Focus;
}

export interface AppState {
  version: 1;
  activeProfileId: string | null;
  profiles: Profile[];
  sessions: WorkoutSession[];
  foodLogs: FoodLogEntry[];
  macroTargetsByProfile: Record<string, MacroTargets>;
  meditations: MeditationLog[];
  streaksByProfile: Record<string, StreakState>;
  achievementsByProfile: Record<string, AchievementUnlock[]>;
  exercisePRsByProfile: Record<string, ExercisePR[]>;
  sessionLoadPRByProfile: Record<string, SessionLoadPR>;
  /** Suggested next loads after successful sets */
  progressionByProfile: Record<string, Record<string, ExerciseProgress>>;
  activeSessionId: string | null;
  onboardingComplete: boolean;
  facebookConnected: boolean;
  pendingGoalTargets: MacroTargets | null;
}
