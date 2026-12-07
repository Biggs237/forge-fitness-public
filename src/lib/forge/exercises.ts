import type { Equipment, Exercise } from "./types";

export const EXERCISES: Exercise[] = [
  // Bodyweight
  { id: "bw_pushup", name: "Push-up", equipment: ["bodyweight", "dumbbells", "full_gym"], muscleGroup: "push", pattern: "horizontal_push", bodyweight: true, defaultSets: 3, defaultReps: 12, restSec: 60, cues: "Brace core, full lockout." },
  { id: "bw_incline_pushup", name: "Incline push-up", equipment: ["bodyweight"], muscleGroup: "push", pattern: "horizontal_push", bodyweight: true, defaultSets: 3, defaultReps: 12, restSec: 45 },
  { id: "bw_decline_pushup", name: "Decline push-up", equipment: ["bodyweight"], muscleGroup: "push", pattern: "horizontal_push", bodyweight: true, defaultSets: 3, defaultReps: 10, restSec: 75 },
  { id: "bw_diamond_pushup", name: "Diamond push-up", equipment: ["bodyweight"], muscleGroup: "push", pattern: "horizontal_push", bodyweight: true, defaultSets: 3, defaultReps: 10, restSec: 75 },
  { id: "bw_pike_pushup", name: "Pike push-up", equipment: ["bodyweight"], muscleGroup: "push", pattern: "vertical_push", bodyweight: true, defaultSets: 3, defaultReps: 8, restSec: 75 },
  { id: "bw_dip", name: "Bench / chair dip", equipment: ["bodyweight", "full_gym"], muscleGroup: "push", pattern: "vertical_push", bodyweight: true, defaultSets: 3, defaultReps: 10, restSec: 75 },
  { id: "bw_pullup", name: "Pull-up", equipment: ["bodyweight", "full_gym"], muscleGroup: "pull", pattern: "vertical_pull", bodyweight: true, defaultSets: 3, defaultReps: 6, restSec: 90 },
  { id: "bw_chinup", name: "Chin-up", equipment: ["bodyweight", "full_gym"], muscleGroup: "pull", pattern: "vertical_pull", bodyweight: true, defaultSets: 3, defaultReps: 6, restSec: 90 },
  { id: "bw_inverted_row", name: "Inverted row", equipment: ["bodyweight", "full_gym"], muscleGroup: "pull", pattern: "horizontal_pull", bodyweight: true, defaultSets: 3, defaultReps: 10, restSec: 75 },
  { id: "bw_superman", name: "Superman hold", equipment: ["bodyweight"], muscleGroup: "pull", pattern: "posterior", bodyweight: true, defaultSets: 3, defaultReps: 12, restSec: 45 },
  { id: "bw_squat", name: "Bodyweight squat", equipment: ["bodyweight"], muscleGroup: "legs", pattern: "squat", bodyweight: true, defaultSets: 3, defaultReps: 15, restSec: 60 },
  { id: "bw_lunge", name: "Reverse lunge", equipment: ["bodyweight", "dumbbells"], muscleGroup: "legs", pattern: "lunge", bodyweight: true, defaultSets: 3, defaultReps: 10, restSec: 60 },
  { id: "bw_glute_bridge", name: "Glute bridge", equipment: ["bodyweight", "dumbbells"], muscleGroup: "legs", pattern: "hinge", bodyweight: true, defaultSets: 3, defaultReps: 15, restSec: 45 },
  { id: "bw_hip_thrust", name: "Single-leg glute bridge", equipment: ["bodyweight"], muscleGroup: "legs", pattern: "hinge", bodyweight: true, defaultSets: 3, defaultReps: 10, restSec: 60 },
  { id: "bw_calf_raise", name: "Calf raise", equipment: ["bodyweight", "dumbbells", "full_gym"], muscleGroup: "legs", pattern: "calves", bodyweight: true, defaultSets: 3, defaultReps: 15, restSec: 45 },
  { id: "bw_plank", name: "Plank", equipment: ["bodyweight", "dumbbells", "full_gym"], muscleGroup: "core", pattern: "anti_extension", bodyweight: true, defaultSets: 3, defaultReps: 40, restSec: 45, cues: "Reps = seconds held." },
  { id: "bw_dead_bug", name: "Dead bug", equipment: ["bodyweight"], muscleGroup: "core", pattern: "anti_extension", bodyweight: true, defaultSets: 3, defaultReps: 10, restSec: 45 },
  { id: "bw_side_plank", name: "Side plank", equipment: ["bodyweight"], muscleGroup: "core", pattern: "anti_lateral", bodyweight: true, defaultSets: 3, defaultReps: 30, restSec: 45 },
  { id: "bw_hollow", name: "Hollow body hold", equipment: ["bodyweight"], muscleGroup: "core", pattern: "anti_extension", bodyweight: true, defaultSets: 3, defaultReps: 30, restSec: 45 },
  { id: "bw_burpee", name: "Burpee", equipment: ["bodyweight"], muscleGroup: "full", pattern: "conditioning", bodyweight: true, defaultSets: 3, defaultReps: 10, restSec: 60 },
  { id: "bw_mountain", name: "Mountain climber", equipment: ["bodyweight"], muscleGroup: "full", pattern: "conditioning", bodyweight: true, defaultSets: 3, defaultReps: 20, restSec: 45 },
  { id: "bw_jump_squat", name: "Jump squat", equipment: ["bodyweight"], muscleGroup: "legs", pattern: "squat", bodyweight: true, defaultSets: 3, defaultReps: 10, restSec: 75 },

  // Dumbbells
  { id: "db_bench", name: "Dumbbell bench press", equipment: ["dumbbells", "full_gym"], muscleGroup: "push", pattern: "horizontal_push", bodyweight: false, defaultSets: 4, defaultReps: 8, restSec: 90 },
  { id: "db_floor_press", name: "Dumbbell floor press", equipment: ["dumbbells"], muscleGroup: "push", pattern: "horizontal_push", bodyweight: false, defaultSets: 3, defaultReps: 10, restSec: 75 },
  { id: "db_ohp", name: "Dumbbell overhead press", equipment: ["dumbbells", "full_gym"], muscleGroup: "push", pattern: "vertical_push", bodyweight: false, defaultSets: 3, defaultReps: 8, restSec: 90 },
  { id: "db_lateral", name: "Lateral raise", equipment: ["dumbbells", "full_gym"], muscleGroup: "push", pattern: "isolation", bodyweight: false, defaultSets: 3, defaultReps: 12, restSec: 45 },
  { id: "db_fly", name: "Dumbbell fly", equipment: ["dumbbells", "full_gym"], muscleGroup: "push", pattern: "isolation", bodyweight: false, defaultSets: 3, defaultReps: 12, restSec: 60 },
  { id: "db_tricep_ext", name: "Overhead tricep extension", equipment: ["dumbbells", "full_gym"], muscleGroup: "push", pattern: "isolation", bodyweight: false, defaultSets: 3, defaultReps: 12, restSec: 60 },
  { id: "db_row", name: "One-arm dumbbell row", equipment: ["dumbbells", "full_gym"], muscleGroup: "pull", pattern: "horizontal_pull", bodyweight: false, defaultSets: 4, defaultReps: 10, restSec: 75 },
  { id: "db_rdl", name: "Dumbbell RDL", equipment: ["dumbbells", "full_gym"], muscleGroup: "legs", pattern: "hinge", bodyweight: false, defaultSets: 3, defaultReps: 10, restSec: 90 },
  { id: "db_goblet", name: "Goblet squat", equipment: ["dumbbells"], muscleGroup: "legs", pattern: "squat", bodyweight: false, defaultSets: 4, defaultReps: 10, restSec: 90 },
  { id: "db_split_squat", name: "Dumbbell split squat", equipment: ["dumbbells", "full_gym"], muscleGroup: "legs", pattern: "lunge", bodyweight: false, defaultSets: 3, defaultReps: 10, restSec: 75, cues: "Hold DBs at sides; front shin vertical." },
  { id: "db_lunge", name: "Dumbbell walking lunge", equipment: ["dumbbells"], muscleGroup: "legs", pattern: "lunge", bodyweight: false, defaultSets: 3, defaultReps: 10, restSec: 75 },
  { id: "db_curl", name: "Dumbbell curl", equipment: ["dumbbells", "full_gym"], muscleGroup: "pull", pattern: "isolation", bodyweight: false, defaultSets: 3, defaultReps: 12, restSec: 45 },
  { id: "db_hammer", name: "Hammer curl", equipment: ["dumbbells", "full_gym"], muscleGroup: "pull", pattern: "isolation", bodyweight: false, defaultSets: 3, defaultReps: 12, restSec: 45 },
  { id: "db_shrug", name: "Dumbbell shrug", equipment: ["dumbbells", "full_gym"], muscleGroup: "pull", pattern: "isolation", bodyweight: false, defaultSets: 3, defaultReps: 12, restSec: 45 },
  { id: "db_hip_thrust", name: "Dumbbell hip thrust", equipment: ["dumbbells"], muscleGroup: "legs", pattern: "hinge", bodyweight: false, defaultSets: 3, defaultReps: 12, restSec: 75 },
  { id: "db_pullover", name: "Dumbbell pullover", equipment: ["dumbbells", "full_gym"], muscleGroup: "pull", pattern: "horizontal_pull", bodyweight: false, defaultSets: 3, defaultReps: 12, restSec: 60 },
  { id: "db_bulgarian", name: "Bulgarian split squat", equipment: ["dumbbells", "full_gym"], muscleGroup: "legs", pattern: "lunge", bodyweight: false, defaultSets: 3, defaultReps: 8, restSec: 90 },
  { id: "db_farmers", name: "Farmer carry", equipment: ["dumbbells", "full_gym"], muscleGroup: "full", pattern: "carry", bodyweight: false, defaultSets: 3, defaultReps: 40, restSec: 60, cues: "Reps = steps or seconds." },

  // Full gym
  { id: "bb_bench", name: "Barbell bench press", equipment: ["full_gym"], muscleGroup: "push", pattern: "horizontal_push", bodyweight: false, defaultSets: 4, defaultReps: 6, restSec: 120 },
  { id: "bb_ohp", name: "Barbell overhead press", equipment: ["full_gym"], muscleGroup: "push", pattern: "vertical_push", bodyweight: false, defaultSets: 4, defaultReps: 6, restSec: 120 },
  { id: "bb_incline", name: "Incline bench press", equipment: ["full_gym"], muscleGroup: "push", pattern: "horizontal_push", bodyweight: false, defaultSets: 3, defaultReps: 8, restSec: 90 },
  { id: "cable_fly", name: "Cable fly", equipment: ["full_gym"], muscleGroup: "push", pattern: "isolation", bodyweight: false, defaultSets: 3, defaultReps: 12, restSec: 60 },
  { id: "tricep_pushdown", name: "Tricep pushdown", equipment: ["full_gym"], muscleGroup: "push", pattern: "isolation", bodyweight: false, defaultSets: 3, defaultReps: 12, restSec: 45 },
  { id: "bb_row", name: "Barbell row", equipment: ["full_gym"], muscleGroup: "pull", pattern: "horizontal_pull", bodyweight: false, defaultSets: 4, defaultReps: 8, restSec: 90 },
  { id: "lat_pulldown", name: "Lat pulldown", equipment: ["full_gym"], muscleGroup: "pull", pattern: "vertical_pull", bodyweight: false, defaultSets: 3, defaultReps: 10, restSec: 75 },
  { id: "seated_row", name: "Seated cable row", equipment: ["full_gym"], muscleGroup: "pull", pattern: "horizontal_pull", bodyweight: false, defaultSets: 3, defaultReps: 10, restSec: 75 },
  { id: "face_pull", name: "Face pull", equipment: ["full_gym"], muscleGroup: "pull", pattern: "isolation", bodyweight: false, defaultSets: 3, defaultReps: 15, restSec: 45 },
  { id: "bb_squat", name: "Back squat", equipment: ["full_gym"], muscleGroup: "legs", pattern: "squat", bodyweight: false, defaultSets: 4, defaultReps: 6, restSec: 150 },
  { id: "bb_deadlift", name: "Conventional deadlift", equipment: ["full_gym"], muscleGroup: "legs", pattern: "hinge", bodyweight: false, defaultSets: 3, defaultReps: 5, restSec: 180 },
  { id: "bb_rdl", name: "Barbell RDL", equipment: ["full_gym"], muscleGroup: "legs", pattern: "hinge", bodyweight: false, defaultSets: 3, defaultReps: 8, restSec: 120 },
  { id: "leg_press", name: "Leg press", equipment: ["full_gym"], muscleGroup: "legs", pattern: "squat", bodyweight: false, defaultSets: 3, defaultReps: 10, restSec: 90 },
  { id: "leg_curl", name: "Lying leg curl", equipment: ["full_gym"], muscleGroup: "legs", pattern: "isolation", bodyweight: false, defaultSets: 3, defaultReps: 12, restSec: 60 },
  { id: "leg_ext", name: "Leg extension", equipment: ["full_gym"], muscleGroup: "legs", pattern: "isolation", bodyweight: false, defaultSets: 3, defaultReps: 12, restSec: 60 },
  { id: "hack_squat", name: "Hack squat", equipment: ["full_gym"], muscleGroup: "legs", pattern: "squat", bodyweight: false, defaultSets: 3, defaultReps: 8, restSec: 120 },
  { id: "cable_crunch", name: "Cable crunch", equipment: ["full_gym"], muscleGroup: "core", pattern: "flexion", bodyweight: false, defaultSets: 3, defaultReps: 15, restSec: 45 },
  { id: "hanging_knee", name: "Hanging knee raise", equipment: ["full_gym"], muscleGroup: "core", pattern: "flexion", bodyweight: true, defaultSets: 3, defaultReps: 12, restSec: 60 },
];

export function exercisesForEquipment(equipment: Equipment): Exercise[] {
  return EXERCISES.filter((e) => e.equipment.includes(equipment));
}

export function getExercise(id: string): Exercise | undefined {
  return EXERCISES.find((e) => e.id === id);
}

export function swapsFor(exercise: Exercise, equipment: Equipment): Exercise[] {
  return exercisesForEquipment(equipment).filter(
    (e) => e.id !== exercise.id && (e.pattern === exercise.pattern || e.muscleGroup === exercise.muscleGroup),
  );
}
