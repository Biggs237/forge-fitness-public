import type { Goal, MacroTargets, Profile, Sex } from "./types";

function mifflinBmr(weightKg: number, heightCm: number, age: number, sex: Sex | undefined) {
  // Mifflin-St Jeor
  const s = sex === "female" ? -161 : 5;
  return 10 * weightKg + 6.25 * heightCm - 5 * age + s;
}

export function toKg(weight: number, units: Profile["units"]) {
  return units === "kg" ? weight : weight * 0.453592;
}

export function toCm(height: number | undefined, units: Profile["units"]) {
  if (!height) return units === "kg" ? 175 : 175; // default ~5'9
  return units === "kg" ? height : height * 2.54;
}

export function calculateMacroTargets(profile: Profile): MacroTargets {
  const weightKg = toKg(profile.bodyweight, profile.units);
  const heightCm = toCm(profile.height, profile.units);
  const age = profile.age ?? 30;
  const bmr = mifflinBmr(weightKg, heightCm, age, profile.sex);
  // training lifestyle multiplier
  const activity = profile.daysPerWeek >= 5 ? 1.55 : profile.daysPerWeek >= 3 ? 1.45 : 1.35;
  const tdee = Math.round(bmr * activity);

  let calories = tdee;
  if (profile.goal === "muscle") calories = Math.round(tdee * 1.1);
  if (profile.goal === "cut") calories = Math.round(tdee * 0.8);
  if (profile.goal === "maintain") calories = tdee;

  // protein: muscle higher, cut high to spare muscle, maintain moderate
  const proteinPerKg =
    profile.goal === "muscle" ? 2.0 : profile.goal === "cut" ? 2.2 : 1.6;
  const protein = Math.round(weightKg * proteinPerKg);

  // fat ~25-30% calories
  const fatPct = profile.goal === "cut" ? 0.25 : 0.28;
  const fat = Math.round((calories * fatPct) / 9);
  const carbCals = Math.max(0, calories - protein * 4 - fat * 9);
  const carbs = Math.round(carbCals / 4);

  return {
    calories,
    protein,
    carbs,
    fat,
    customized: false,
  };
}

export function goalLabel(goal: Goal) {
  switch (goal) {
    case "muscle":
      return "Build muscle";
    case "cut":
      return "Cut fat";
    case "maintain":
      return "Maintain";
  }
}

export function equipmentLabel(eq: Profile["equipment"]) {
  switch (eq) {
    case "bodyweight":
      return "Bodyweight";
    case "dumbbells":
      return "Dumbbells";
    case "full_gym":
      return "Full gym";
  }
}
