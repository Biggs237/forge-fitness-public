import { createServerFn } from "@tanstack/react-start";
import {
  calculateMacroTargets,
  equipmentLabel,
  goalLabel,
  toCm,
  toKg,
} from "./macros";
import type {
  Equipment,
  Experience,
  Goal,
  MacroTargets,
  Sex,
  Units,
} from "./types";

export type MacroCoachInput = {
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
};

export type MacroCoachResult =
  | {
      ok: true;
      source: "grok" | "coach";
      targets: MacroTargets;
      rationale: string;
    }
  | {
      ok: false;
      error: string;
    };

function localCoach(input: MacroCoachInput): Extract<MacroCoachResult, { ok: true }> {
  const profile = {
    id: "coach",
    createdAt: "",
    ...input,
  };
  const base = calculateMacroTargets(profile);
  const weightKg = toKg(input.bodyweight, input.units);
  const heightCm = toCm(input.height, input.units);
  const age = input.age ?? 30;

  let calories = base.calories;
  if (input.experience === "beginner" && input.goal === "muscle") {
    calories = Math.round(calories * 0.97);
  }
  if (input.experience === "advanced" && input.goal === "muscle") {
    calories = Math.round(calories * 1.03);
  }
  if (input.sessionMinutes <= 20 && input.goal !== "cut") {
    calories = Math.round(calories * 0.97);
  }
  if (input.sessionMinutes >= 60) {
    calories = Math.round(calories * 1.03);
  }

  const proteinPerKg =
    input.goal === "cut" ? 2.2 : input.goal === "muscle" ? 2.0 : 1.7;
  let protein = Math.round(weightKg * proteinPerKg);
  if (input.equipment === "bodyweight" && input.goal === "muscle") {
    protein = Math.round(weightKg * 1.9);
  }

  const fatPct =
    input.goal === "cut" ? 0.25 : input.goal === "muscle" ? 0.27 : 0.28;
  const fat = Math.round((calories * fatPct) / 9);
  const carbs = Math.max(
    0,
    Math.round((calories - protein * 4 - fat * 9) / 4),
  );

  const targets: MacroTargets = {
    calories,
    protein,
    carbs,
    fat,
    customized: false,
  };

  const rationale = [
    `Coach plan for ${goalLabel(input.goal).toLowerCase()} with ${equipmentLabel(input.equipment).toLowerCase()} training.`,
    `Based on ~${Math.round(weightKg)} kg bodyweight, ${Math.round(heightCm)} cm, age ${age}, ${input.daysPerWeek} days/week, ${input.sessionMinutes}-min sessions (${input.experience}).`,
    input.goal === "muscle"
      ? "Mild surplus to support progressive overload without excess fat gain."
      : input.goal === "cut"
        ? "Moderate deficit with high protein to protect lean mass while training."
        : "Near-maintenance calories for steady energy and bodyweight.",
    `Macros: ${calories} kcal · ${protein}g protein · ${carbs}g carbs · ${fat}g fat.`,
    "You can edit any value after applying.",
  ].join(" ");

  return {
    ok: true,
    source: "coach",
    targets,
    rationale,
  };
}

function parseMacroJson(text: string): (MacroTargets & { rationale?: string }) | null {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    const raw = JSON.parse(match[0]) as Record<string, unknown>;
    const calories = Number(raw.calories);
    const protein = Number(raw.protein);
    const carbs = Number(raw.carbs);
    const fat = Number(raw.fat);
    if (
      ![calories, protein, carbs, fat].every(
        (n) => Number.isFinite(n) && n > 0 && n < 20000,
      )
    ) {
      return null;
    }
    const macroCals = protein * 4 + carbs * 4 + fat * 9;
    let finalCarbs = Math.round(carbs);
    if (macroCals < calories * 0.75 || macroCals > calories * 1.35) {
      finalCarbs = Math.max(
        0,
        Math.round((calories - protein * 4 - fat * 9) / 4),
      );
    }
    return {
      calories: Math.round(calories),
      protein: Math.round(protein),
      carbs: finalCarbs,
      fat: Math.round(fat),
      customized: false,
      rationale: typeof raw.rationale === "string" ? raw.rationale : undefined,
    };
  } catch {
    return null;
  }
}

export const calculateMacrosWithGrok = createServerFn({ method: "POST" })
  .validator((input: MacroCoachInput) => input)
  .handler(async ({ data }): Promise<MacroCoachResult> => {
    const apiKey = process.env.XAI_API_KEY;
    const fallback = localCoach(data);

    if (!apiKey) {
      return {
        ...fallback,
        rationale: `Grok coach: ${fallback.rationale}`,
      };
    }

    const prompt = `You are an expert strength coach and nutritionist. Calculate daily macro targets for this athlete.
Return ONLY valid JSON with keys: calories (number), protein (g), carbs (g), fat (g), rationale (short string under 280 chars).
No markdown, no code fences.

Athlete profile:
- Name: ${data.name}
- Sex: ${data.sex ?? "unspecified"}
- Age: ${data.age ?? "unknown"}
- Bodyweight: ${data.bodyweight} ${data.units}
- Height: ${data.height ?? "unknown"} ${data.units === "lb" ? "in" : "cm"}
- Goal: ${goalLabel(data.goal)}
- Equipment: ${equipmentLabel(data.equipment)}
- Experience: ${data.experience}
- Training days/week: ${data.daysPerWeek}
- Session length: ${data.sessionMinutes} minutes

Use evidence-based ranges (Mifflin-St Jeor + activity for TDEE, then surplus/deficit by goal).
Protein roughly 1.6–2.2 g/kg. Fat 20–30% of calories. Carbs fill remainder.
Round to whole numbers.`;

    try {
      const res = await fetch("https://api.x.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "grok-4.5",
          temperature: 0.2,
          max_tokens: 400,
          messages: [
            {
              role: "system",
              content:
                "You output only compact JSON for fitness macro targets. No prose outside JSON.",
            },
            { role: "user", content: prompt },
          ],
        }),
      });

      if (!res.ok) {
        return {
          ...fallback,
          rationale: `Grok API unavailable (${res.status}). Using coach calculation: ${fallback.rationale}`,
        };
      }

      const body = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const text = body.choices?.[0]?.message?.content ?? "";
      const parsed = parseMacroJson(text);
      if (!parsed) {
        return {
          ...fallback,
          rationale: `Could not parse Grok response. Using coach calculation: ${fallback.rationale}`,
        };
      }

      const { rationale: gRationale, ...targets } = parsed;
      return {
        ok: true,
        source: "grok",
        targets,
        rationale: gRationale || "Calculated by Grok from your profile.",
      };
    } catch {
      return {
        ...fallback,
        rationale: `Network error reaching Grok. Using coach calculation: ${fallback.rationale}`,
      };
    }
  });
