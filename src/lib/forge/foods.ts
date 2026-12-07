import type { FoodItem } from "./types";

export const FOODS: FoodItem[] = [
  { id: "f_egg", name: "Eggs (large)", serving: "2 eggs", calories: 140, protein: 12, carbs: 1, fat: 10, tags: ["breakfast", "protein"] },
  { id: "f_egg_white", name: "Egg whites", serving: "1 cup", calories: 126, protein: 26, carbs: 2, fat: 0, tags: ["protein"] },
  { id: "f_oatmeal", name: "Oatmeal (dry)", serving: "1/2 cup", calories: 150, protein: 5, carbs: 27, fat: 3, tags: ["breakfast", "carbs"] },
  { id: "f_greek", name: "Greek yogurt nonfat", serving: "170 g", calories: 100, protein: 17, carbs: 6, fat: 0, tags: ["protein", "snack"] },
  { id: "f_cottage", name: "Cottage cheese 1%", serving: "1 cup", calories: 160, protein: 28, carbs: 6, fat: 2, tags: ["protein"] },
  { id: "f_chicken", name: "Chicken breast cooked", serving: "6 oz", calories: 280, protein: 52, carbs: 0, fat: 6, tags: ["protein", "dinner", "lunch"] },
  { id: "f_turkey", name: "Ground turkey 93%", serving: "4 oz", calories: 170, protein: 22, carbs: 0, fat: 9, tags: ["protein"] },
  { id: "f_salmon", name: "Salmon cooked", serving: "5 oz", calories: 290, protein: 32, carbs: 0, fat: 18, tags: ["protein", "dinner"] },
  { id: "f_tuna", name: "Tuna canned in water", serving: "1 can", calories: 120, protein: 26, carbs: 0, fat: 1, tags: ["protein"] },
  { id: "f_beef", name: "Lean ground beef 90%", serving: "4 oz", calories: 200, protein: 22, carbs: 0, fat: 12, tags: ["protein"] },
  { id: "f_steak", name: "Sirloin steak", serving: "6 oz", calories: 330, protein: 42, carbs: 0, fat: 17, tags: ["protein", "dinner"] },
  { id: "f_tofu", name: "Firm tofu", serving: "1/2 block", calories: 180, protein: 20, carbs: 4, fat: 11, tags: ["protein", "veg"] },
  { id: "f_tempeh", name: "Tempeh", serving: "100 g", calories: 190, protein: 20, carbs: 9, fat: 11, tags: ["protein", "veg"] },
  { id: "f_whey", name: "Whey protein shake", serving: "1 scoop", calories: 120, protein: 24, carbs: 3, fat: 1, tags: ["protein", "snack"] },
  { id: "f_casein", name: "Casein protein", serving: "1 scoop", calories: 120, protein: 24, carbs: 3, fat: 1, tags: ["protein"] },
  { id: "f_rice", name: "White rice cooked", serving: "1 cup", calories: 205, protein: 4, carbs: 45, fat: 0, tags: ["carbs"] },
  { id: "f_brown_rice", name: "Brown rice cooked", serving: "1 cup", calories: 215, protein: 5, carbs: 45, fat: 2, tags: ["carbs"] },
  { id: "f_quinoa", name: "Quinoa cooked", serving: "1 cup", calories: 220, protein: 8, carbs: 39, fat: 4, tags: ["carbs"] },
  { id: "f_potato", name: "Baked potato", serving: "1 medium", calories: 160, protein: 4, carbs: 37, fat: 0, tags: ["carbs"] },
  { id: "f_sweet_potato", name: "Sweet potato", serving: "1 medium", calories: 100, protein: 2, carbs: 23, fat: 0, tags: ["carbs"] },
  { id: "f_pasta", name: "Pasta cooked", serving: "1 cup", calories: 220, protein: 8, carbs: 43, fat: 1, tags: ["carbs"] },
  { id: "f_bread", name: "Whole wheat bread", serving: "2 slices", calories: 160, protein: 8, carbs: 28, fat: 2, tags: ["carbs"] },
  { id: "f_bagel", name: "Bagel plain", serving: "1 medium", calories: 270, protein: 10, carbs: 53, fat: 2, tags: ["carbs", "breakfast"] },
  { id: "f_banana", name: "Banana", serving: "1 medium", calories: 105, protein: 1, carbs: 27, fat: 0, tags: ["fruit", "snack"] },
  { id: "f_apple", name: "Apple", serving: "1 medium", calories: 95, protein: 0, carbs: 25, fat: 0, tags: ["fruit"] },
  { id: "f_berries", name: "Mixed berries", serving: "1 cup", calories: 70, protein: 1, carbs: 17, fat: 0, tags: ["fruit"] },
  { id: "f_orange", name: "Orange", serving: "1 medium", calories: 62, protein: 1, carbs: 15, fat: 0, tags: ["fruit"] },
  { id: "f_avocado", name: "Avocado", serving: "1/2 fruit", calories: 120, protein: 1, carbs: 6, fat: 11, tags: ["fat"] },
  { id: "f_almonds", name: "Almonds", serving: "1 oz", calories: 160, protein: 6, carbs: 6, fat: 14, tags: ["fat", "snack"] },
  { id: "f_pb", name: "Peanut butter", serving: "2 tbsp", calories: 190, protein: 8, carbs: 7, fat: 16, tags: ["fat"] },
  { id: "f_olive", name: "Olive oil", serving: "1 tbsp", calories: 120, protein: 0, carbs: 0, fat: 14, tags: ["fat"] },
  { id: "f_butter", name: "Butter", serving: "1 tbsp", calories: 100, protein: 0, carbs: 0, fat: 11, tags: ["fat"] },
  { id: "f_cheese", name: "Cheddar cheese", serving: "1 oz", calories: 110, protein: 7, carbs: 1, fat: 9, tags: ["fat", "protein"] },
  { id: "f_milk", name: "Milk 2%", serving: "1 cup", calories: 120, protein: 8, carbs: 12, fat: 5, tags: ["drink"] },
  { id: "f_almond_milk", name: "Almond milk unsweetened", serving: "1 cup", calories: 30, protein: 1, carbs: 1, fat: 2.5, tags: ["drink"] },
  { id: "f_broccoli", name: "Broccoli steamed", serving: "1 cup", calories: 55, protein: 4, carbs: 11, fat: 0, tags: ["veg"] },
  { id: "f_spinach", name: "Spinach raw", serving: "2 cups", calories: 14, protein: 2, carbs: 2, fat: 0, tags: ["veg"] },
  { id: "f_salad", name: "Mixed green salad", serving: "large bowl", calories: 40, protein: 3, carbs: 6, fat: 0, tags: ["veg"] },
  { id: "f_beans", name: "Black beans", serving: "1/2 cup", calories: 110, protein: 7, carbs: 20, fat: 0.5, tags: ["carbs", "protein"] },
  { id: "f_lentils", name: "Lentils cooked", serving: "1 cup", calories: 230, protein: 18, carbs: 40, fat: 1, tags: ["carbs", "protein"] },
  { id: "f_hummus", name: "Hummus", serving: "1/4 cup", calories: 100, protein: 5, carbs: 9, fat: 6, tags: ["snack"] },
  { id: "f_rice_cake", name: "Rice cakes", serving: "2 cakes", calories: 70, protein: 1, carbs: 15, fat: 0, tags: ["snack"] },
  { id: "f_granola", name: "Granola", serving: "1/3 cup", calories: 150, protein: 4, carbs: 22, fat: 6, tags: ["breakfast"] },
  { id: "f_protein_bar", name: "Protein bar", serving: "1 bar", calories: 200, protein: 20, carbs: 22, fat: 6, tags: ["snack"] },
  { id: "f_coffee", name: "Black coffee", serving: "12 oz", calories: 5, protein: 0, carbs: 0, fat: 0, tags: ["drink"] },
  { id: "f_creamer", name: "Coffee creamer", serving: "2 tbsp", calories: 70, protein: 0, carbs: 5, fat: 5, tags: ["drink"] },
  { id: "f_pizza", name: "Cheese pizza slice", serving: "1 slice", calories: 285, protein: 12, carbs: 36, fat: 10, tags: ["meal"] },
  { id: "f_burger", name: "Cheeseburger", serving: "1 sandwich", calories: 540, protein: 30, carbs: 40, fat: 29, tags: ["meal"] },
  { id: "f_fries", name: "French fries", serving: "medium", calories: 360, protein: 4, carbs: 48, fat: 17, tags: ["sides"] },
  { id: "f_sushi", name: "Salmon roll", serving: "6 pieces", calories: 300, protein: 18, carbs: 38, fat: 8, tags: ["meal"] },
  { id: "f_burrito", name: "Chicken burrito", serving: "1", calories: 650, protein: 35, carbs: 75, fat: 22, tags: ["meal"] },
  { id: "f_salad_cf", name: "Chicken Caesar salad", serving: "1 bowl", calories: 470, protein: 35, carbs: 18, fat: 28, tags: ["meal", "lunch"] },
  { id: "f_smoothie", name: "Protein smoothie", serving: "16 oz", calories: 280, protein: 30, carbs: 28, fat: 6, tags: ["snack", "drink"] },
  { id: "f_chia", name: "Chia pudding", serving: "1 cup", calories: 220, protein: 8, carbs: 22, fat: 12, tags: ["breakfast"] },
  { id: "f_turkey_sandwich", name: "Turkey sandwich", serving: "1", calories: 380, protein: 28, carbs: 38, fat: 12, tags: ["lunch"] },
  { id: "f_eggs_toast", name: "Eggs on toast", serving: "2 eggs + 2 toast", calories: 320, protein: 18, carbs: 28, fat: 14, tags: ["breakfast"] },
  { id: "f_overnight_oats", name: "Overnight oats", serving: "1 jar", calories: 350, protein: 18, carbs: 48, fat: 10, tags: ["breakfast"] },
  { id: "f_dark_chocolate", name: "Dark chocolate 70%", serving: "1 oz", calories: 170, protein: 2, carbs: 13, fat: 12, tags: ["snack"] },
  { id: "f_ice_cream", name: "Ice cream", serving: "1/2 cup", calories: 140, protein: 2, carbs: 17, fat: 7, tags: ["dessert"] },
  { id: "f_wine", name: "Red wine", serving: "5 oz", calories: 125, protein: 0, carbs: 4, fat: 0, tags: ["drink"] },
  { id: "f_beer", name: "Beer lager", serving: "12 oz", calories: 150, protein: 1, carbs: 13, fat: 0, tags: ["drink"] },
];

export function searchFoods(query: string): FoodItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return FOODS.slice(0, 24);
  return FOODS.filter(
    (f) =>
      f.name.toLowerCase().includes(q) ||
      f.tags?.some((t) => t.includes(q)),
  ).slice(0, 30);
}

/** Deterministic "AI" meal estimator for demo when live Grok is unavailable. */
export function estimateMealFromText(text: string): {
  name: string;
  serving: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  confidence: "high" | "medium" | "low";
  notes: string;
} {
  const t = text.toLowerCase();
  const parts: string[] = [];
  let calories = 0;
  let protein = 0;
  let carbs = 0;
  let fat = 0;

  const rules: { keys: string[]; cal: number; p: number; c: number; f: number; label: string }[] = [
    { keys: ["chicken", "breast"], cal: 280, p: 52, c: 0, f: 6, label: "chicken" },
    { keys: ["salmon", "fish"], cal: 290, p: 32, c: 0, f: 18, label: "salmon" },
    { keys: ["beef", "steak", "burger"], cal: 330, p: 35, c: 0, f: 20, label: "beef" },
    { keys: ["egg"], cal: 140, p: 12, c: 1, f: 10, label: "eggs" },
    { keys: ["rice"], cal: 205, p: 4, c: 45, f: 0, label: "rice" },
    { keys: ["pasta", "noodle"], cal: 220, p: 8, c: 43, f: 1, label: "pasta" },
    { keys: ["potato"], cal: 160, p: 4, c: 37, f: 0, label: "potato" },
    { keys: ["oat", "oatmeal"], cal: 150, p: 5, c: 27, f: 3, label: "oats" },
    { keys: ["bread", "toast", "sandwich"], cal: 160, p: 8, c: 28, f: 2, label: "bread" },
    { keys: ["salad", "lettuce", "greens"], cal: 40, p: 3, c: 6, f: 0, label: "salad" },
    { keys: ["avocado"], cal: 120, p: 1, c: 6, f: 11, label: "avocado" },
    { keys: ["cheese"], cal: 110, p: 7, c: 1, f: 9, label: "cheese" },
    { keys: ["yogurt", "greek"], cal: 100, p: 17, c: 6, f: 0, label: "yogurt" },
    { keys: ["protein", "shake", "whey"], cal: 120, p: 24, c: 3, f: 1, label: "protein shake" },
    { keys: ["banana"], cal: 105, p: 1, c: 27, f: 0, label: "banana" },
    { keys: ["apple"], cal: 95, p: 0, c: 25, f: 0, label: "apple" },
    { keys: ["almond", "nuts"], cal: 160, p: 6, c: 6, f: 14, label: "nuts" },
    { keys: ["peanut butter", "pb"], cal: 190, p: 8, c: 7, f: 16, label: "peanut butter" },
    { keys: ["oil", "olive"], cal: 120, p: 0, c: 0, f: 14, label: "oil" },
    { keys: ["fries", "chips"], cal: 360, p: 4, c: 48, f: 17, label: "fries" },
    { keys: ["pizza"], cal: 285, p: 12, c: 36, f: 10, label: "pizza" },
    { keys: ["burrito", "taco"], cal: 550, p: 28, c: 60, f: 20, label: "burrito/taco" },
    { keys: ["smoothie"], cal: 280, p: 20, c: 30, f: 6, label: "smoothie" },
    { keys: ["coffee", "latte"], cal: 80, p: 4, c: 8, f: 3, label: "coffee drink" },
  ];

  for (const rule of rules) {
    if (rule.keys.some((k) => t.includes(k))) {
      calories += rule.cal;
      protein += rule.p;
      carbs += rule.c;
      fat += rule.f;
      parts.push(rule.label);
    }
  }

  // quantity hints
  const mult = /\blarge\b|\bxl\b|\bdouble\b/.test(t) ? 1.35 : /\bsmall\b|\bhalf\b/.test(t) ? 0.65 : 1;
  calories = Math.round(calories * mult);
  protein = Math.round(protein * mult);
  carbs = Math.round(carbs * mult);
  fat = Math.round(fat * mult);

  if (parts.length === 0) {
    // generic plate estimate
    calories = 450;
    protein = 28;
    carbs = 40;
    fat = 18;
    parts.push("mixed meal");
  }

  const confidence = parts.length >= 3 ? "high" : parts.length === 2 ? "medium" : "low";

  return {
    name: text.trim().slice(0, 60) || "Described meal",
    serving: "1 serving (estimated)",
    calories,
    protein,
    carbs,
    fat,
    confidence,
    notes: `Estimated from: ${parts.join(", ")}. Review and edit before saving.`,
  };
}
