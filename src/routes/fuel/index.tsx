import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Loader2, Plus, Sparkles, Trash2 } from "lucide-react";
import { toast, Toaster } from "sonner";
import { AppShell } from "@/components/forge/app-shell";
import { StatChip } from "@/components/forge/stat-chip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { estimateMealFromText, FOODS, searchFoods } from "@/lib/forge/foods";
import {
  calculateMacrosWithGrok,
  type MacroCoachResult,
} from "@/lib/forge/grok-macros";
import { useForgeStore } from "@/lib/forge/store";
import type { FoodItem, MacroTargets, Profile } from "@/lib/forge/types";
import { formatNumber, todayKey } from "@/lib/utils";

export const Route = createFileRoute("/fuel/")({
  component: FuelPage,
});

function FuelPage() {
  const profile = useForgeStore((s) => s.getActiveProfile());
  const targets = useForgeStore((s) => s.getMacroTargets());

  if (!profile || !targets) {
    return (
      <AppShell>
        <p className="text-muted">Create a profile to track fuel.</p>
      </AppShell>
    );
  }

  return <FuelContent profile={profile} targets={targets} />;
}

function FuelContent({
  profile,
  targets,
}: {
  profile: Profile;
  targets: MacroTargets;
}) {
  const foodLogs = useForgeStore((s) => s.foodLogs);
  const streaks = useForgeStore((s) => s.getStreaks());
  const addFoodLog = useForgeStore((s) => s.addFoodLog);
  const removeFoodLog = useForgeStore((s) => s.removeFoodLog);
  const setMacroTargets = useForgeStore((s) => s.setMacroTargets);
  const pendingGoalTargets = useForgeStore((s) => s.pendingGoalTargets);
  const applyPendingTargets = useForgeStore((s) => s.applyPendingTargets);
  const dismissPendingTargets = useForgeStore((s) => s.dismissPendingTargets);

  const [query, setQuery] = useState("");
  const [aiText, setAiText] = useState("");
  const [showCustom, setShowCustom] = useState(false);
  const [custom, setCustom] = useState({
    name: "",
    serving: "1 serving",
    calories: "",
    protein: "",
    carbs: "",
    fat: "",
  });
  const [editTargets, setEditTargets] = useState(false);
  const [draftTargets, setDraftTargets] = useState({
    calories: "",
    protein: "",
    carbs: "",
    fat: "",
  });
  const [aiPreview, setAiPreview] = useState<ReturnType<
    typeof estimateMealFromText
  > | null>(null);
  const [grokLoading, setGrokLoading] = useState(false);
  const [grokResult, setGrokResult] = useState<Extract<
    MacroCoachResult,
    { ok: true }
  > | null>(null);

  const dateKey = todayKey();
  const todayLogs = useMemo(() => {
    return foodLogs.filter(
      (f) => f.profileId === profile.id && f.dateKey === dateKey,
    );
  }, [foodLogs, profile.id, dateKey]);

  const totals = useMemo(
    () =>
      todayLogs.reduce(
        (acc, f) => ({
          calories: acc.calories + f.calories,
          protein: acc.protein + f.protein,
          carbs: acc.carbs + f.carbs,
          fat: acc.fat + f.fat,
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0 },
      ),
    [todayLogs],
  );

  const results = useMemo(() => searchFoods(query), [query]);
  const quick = FOODS.filter(
    (f) => f.tags?.includes("protein") || f.tags?.includes("breakfast"),
  ).slice(0, 8);

  function logFood(
    item: Pick<
      FoodItem,
      "name" | "serving" | "calories" | "protein" | "carbs" | "fat"
    > & {
      id?: string;
    },
    source: "db" | "custom" | "ai",
  ) {
    addFoodLog({
      profileId: profile.id,
      dateKey,
      foodId: item.id,
      name: item.name,
      serving: item.serving,
      calories: Math.round(item.calories),
      protein: Math.round(item.protein),
      carbs: Math.round(item.carbs),
      fat: Math.round(item.fat),
      meal: "snack",
      source,
    });
    toast.success(`Logged ${item.name}`);
  }

  function pct(current: number, target: number) {
    if (!target) return 0;
    return Math.min(100, Math.round((current / target) * 100));
  }

  async function runGrokMacros() {
    if (grokLoading) return;
    setGrokLoading(true);
    setGrokResult(null);
    try {
      const result = await calculateMacrosWithGrok({
        data: {
          name: profile.name,
          sex: profile.sex,
          age: profile.age,
          bodyweight: profile.bodyweight,
          height: profile.height,
          units: profile.units,
          equipment: profile.equipment,
          goal: profile.goal,
          experience: profile.experience,
          daysPerWeek: profile.daysPerWeek,
          sessionMinutes: profile.sessionMinutes,
        },
      });
      if (!result.ok) {
        toast.error(result.error || "Could not calculate macros");
        return;
      }
      setGrokResult(result);
      toast.success(
        result.source === "grok"
          ? "Grok calculated your targets"
          : "Macro targets ready",
      );
    } catch {
      toast.error("Something went wrong calculating macros");
    } finally {
      setGrokLoading(false);
    }
  }

  function applyGrokTargets() {
    if (!grokResult) return;
    setMacroTargets({
      ...grokResult.targets,
      customized: false,
    });
    setGrokResult(null);
    setEditTargets(false);
    toast.success("Macro targets applied");
  }

  return (
    <AppShell>
      <Toaster theme="dark" position="top-center" />
      <header className="mb-5">
        <div className="text-xs font-medium uppercase tracking-[0.14em] text-primary">
          Fuel
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">Daily macros</h1>
        <p className="mt-1 text-sm text-muted">
          Targets follow your {profile.goal} plan. Fuel streak:{" "}
          {streaks.fuelCurrent}d
        </p>
      </header>

      {pendingGoalTargets && (
        <div className="mb-4 rounded-[var(--radius-xl)] border border-border-strong bg-surface-2 p-4">
          <div className="text-sm font-medium">New targets available</div>
          <p className="mt-1 text-xs text-muted">
            {pendingGoalTargets.calories} kcal · P{pendingGoalTargets.protein} C
            {pendingGoalTargets.carbs} F{pendingGoalTargets.fat}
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

      <div className="card-surface mb-4 p-4">
        <div className="mb-3 flex items-start justify-between gap-2">
          <div>
            <div className="text-3xl font-semibold tabular tracking-tight">
              {formatNumber(totals.calories)}
              <span className="text-base font-normal text-muted">
                {" "}
                / {formatNumber(targets.calories)}
              </span>
            </div>
            <div className="text-xs text-subtle">calories today</div>
          </div>
          <div className="flex shrink-0 flex-col gap-1.5">
            <Button
              size="sm"
              onClick={() => void runGrokMacros()}
              disabled={grokLoading}
            >
              {grokLoading ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Sparkles className="size-3.5" />
              )}
              {grokLoading ? "Calculating…" : "Grok macros"}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setDraftTargets({
                  calories: String(targets.calories),
                  protein: String(targets.protein),
                  carbs: String(targets.carbs),
                  fat: String(targets.fat),
                });
                setEditTargets((v) => !v);
              }}
            >
              Edit targets
            </Button>
          </div>
        </div>
        <Progress
          value={pct(totals.calories, targets.calories)}
          className="mb-4 h-2.5"
        />
        <div className="grid grid-cols-3 gap-2">
          <MacroCell
            label="Protein"
            current={totals.protein}
            target={targets.protein}
            unit="g"
          />
          <MacroCell
            label="Carbs"
            current={totals.carbs}
            target={targets.carbs}
            unit="g"
          />
          <MacroCell
            label="Fat"
            current={totals.fat}
            target={targets.fat}
            unit="g"
          />
        </div>

        {grokResult && (
          <div className="mt-4 rounded-[var(--radius-lg)] border border-primary/35 bg-primary/10 p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-sm font-medium text-fg">
                {grokResult.source === "grok"
                  ? "Grok recommendation"
                  : "Grok coach recommendation"}
              </div>
              <Badge variant="accent">
                {grokResult.targets.calories} kcal
              </Badge>
            </div>
            <div className="mt-1 text-xs tabular text-muted">
              P{grokResult.targets.protein} · C{grokResult.targets.carbs} · F
              {grokResult.targets.fat}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-subtle">
              {grokResult.rationale}
            </p>
            <div className="mt-3 flex gap-2">
              <Button size="sm" onClick={applyGrokTargets}>
                Apply targets
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setGrokResult(null)}
              >
                Dismiss
              </Button>
            </div>
          </div>
        )}

        {editTargets && (
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-border pt-4">
            {(["calories", "protein", "carbs", "fat"] as const).map((k) => (
              <div key={k} className="space-y-1">
                <Label className="capitalize">{k}</Label>
                <Input
                  inputMode="numeric"
                  value={draftTargets[k]}
                  onChange={(e) =>
                    setDraftTargets((d) => ({ ...d, [k]: e.target.value }))
                  }
                />
              </div>
            ))}
            <Button
              className="col-span-2"
              onClick={() => {
                setMacroTargets({
                  calories: Number(draftTargets.calories) || targets.calories,
                  protein: Number(draftTargets.protein) || targets.protein,
                  carbs: Number(draftTargets.carbs) || targets.carbs,
                  fat: Number(draftTargets.fat) || targets.fat,
                  customized: true,
                });
                setEditTargets(false);
                toast.success("Targets updated");
              }}
            >
              Save targets
            </Button>
          </div>
        )}
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2">
        <StatChip
          label="Remaining kcal"
          value={formatNumber(Math.max(0, targets.calories - totals.calories))}
        />
        <StatChip label="Fuel streak" value={`${streaks.fuelCurrent}d`} />
      </div>

      <section className="mb-5">
        <h2 className="mb-2 text-sm font-medium text-muted">Describe a meal</h2>
        <div className="card-surface space-y-3 p-3">
          <div className="flex gap-2">
            <Input
              placeholder="e.g. chicken rice bowl with avocado"
              value={aiText}
              onChange={(e) => setAiText(e.target.value)}
            />
            <Button
              variant="secondary"
              onClick={() => {
                if (!aiText.trim()) return;
                setAiPreview(estimateMealFromText(aiText));
              }}
            >
              <Sparkles className="size-4" />
            </Button>
          </div>
          <p className="text-[11px] text-subtle">
            Meal lookup estimates nutrition from your description — always
            review before saving.
          </p>
          {aiPreview && (
            <div className="rounded-[var(--radius-lg)] border border-border bg-bg p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-medium text-fg">{aiPreview.name}</div>
                  <div className="text-xs text-muted">
                    {aiPreview.calories} kcal · P{aiPreview.protein} C
                    {aiPreview.carbs} F{aiPreview.fat}
                  </div>
                  <Badge className="mt-1" variant="accent">
                    {aiPreview.confidence} confidence
                  </Badge>
                </div>
              </div>
              <p className="mt-2 text-xs text-subtle">{aiPreview.notes}</p>
              <div className="mt-3 flex gap-2">
                <Button
                  size="sm"
                  onClick={() => {
                    logFood(aiPreview, "ai");
                    setAiPreview(null);
                    setAiText("");
                  }}
                >
                  Save to log
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setAiPreview(null)}
                >
                  Dismiss
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="mb-5">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-medium text-muted">Food database</h2>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowCustom((v) => !v)}
          >
            <Plus className="size-3.5" /> Custom
          </Button>
        </div>
        <Input
          placeholder="Search foods…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mb-3"
        />
        {showCustom && (
          <div className="card-surface mb-3 grid grid-cols-2 gap-2 p-3">
            <div className="col-span-2 space-y-1">
              <Label>Name</Label>
              <Input
                value={custom.name}
                onChange={(e) =>
                  setCustom((c) => ({ ...c, name: e.target.value }))
                }
              />
            </div>
            {(["calories", "protein", "carbs", "fat"] as const).map((k) => (
              <div key={k} className="space-y-1">
                <Label className="capitalize">{k}</Label>
                <Input
                  inputMode="decimal"
                  value={custom[k]}
                  onChange={(e) =>
                    setCustom((c) => ({ ...c, [k]: e.target.value }))
                  }
                />
              </div>
            ))}
            <Button
              className="col-span-2"
              onClick={() => {
                if (!custom.name.trim()) return;
                logFood(
                  {
                    name: custom.name,
                    serving: custom.serving,
                    calories: Number(custom.calories) || 0,
                    protein: Number(custom.protein) || 0,
                    carbs: Number(custom.carbs) || 0,
                    fat: Number(custom.fat) || 0,
                  },
                  "custom",
                );
                setShowCustom(false);
                setCustom({
                  name: "",
                  serving: "1 serving",
                  calories: "",
                  protein: "",
                  carbs: "",
                  fat: "",
                });
              }}
            >
              Add custom food
            </Button>
          </div>
        )}
        {!query && (
          <div className="mb-3 flex flex-wrap gap-2">
            {quick.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => logFood(f, "db")}
                className="rounded-[var(--radius-pill)] border border-border bg-surface px-3 py-1.5 text-xs text-muted hover:text-fg"
              >
                + {f.name}
              </button>
            ))}
          </div>
        )}
        <ul className="max-h-64 space-y-1 overflow-y-auto">
          {results.map((f) => (
            <li key={f.id}>
              <button
                type="button"
                onClick={() => logFood(f, "db")}
                className="flex w-full items-center justify-between gap-2 rounded-[var(--radius-lg)] border border-border bg-surface px-3 py-2.5 text-left hover:bg-surface-2"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-fg">
                    {f.name}
                  </div>
                  <div className="text-xs text-subtle">{f.serving}</div>
                </div>
                <div className="shrink-0 text-right text-xs text-muted">
                  <div className="tabular font-medium text-fg">{f.calories}</div>
                  <div>
                    P{f.protein} C{f.carbs} F{f.fat}
                  </div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-medium text-muted">Today's log</h2>
        {todayLogs.length === 0 ? (
          <div className="card-surface p-5 text-center text-sm text-muted">
            No food logged yet. Tap a food or describe a meal.
          </div>
        ) : (
          <ul className="space-y-2">
            {todayLogs.map((f) => (
              <li
                key={f.id}
                className="flex items-center justify-between gap-2 rounded-[var(--radius-lg)] border border-border bg-surface px-3 py-2.5"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{f.name}</div>
                  <div className="text-xs text-subtle">
                    {f.calories} kcal · P{f.protein} C{f.carbs} F{f.fat}
                    {f.source === "ai" ? " · estimated" : ""}
                  </div>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => removeFoodLog(f.id)}
                  aria-label="Remove"
                >
                  <Trash2 className="size-4 text-muted" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </AppShell>
  );
}

function MacroCell({
  label,
  current,
  target,
  unit,
}: {
  label: string;
  current: number;
  target: number;
  unit: string;
}) {
  const left = Math.max(0, target - current);
  return (
    <div className="rounded-[var(--radius-md)] bg-bg px-2 py-2">
      <div className="text-[11px] text-subtle">{label}</div>
      <div className="text-sm font-semibold tabular">
        {formatNumber(current)}
        <span className="font-normal text-muted">
          /{formatNumber(target)}
          {unit}
        </span>
      </div>
      <div className="text-[11px] text-subtle">{formatNumber(left)} left</div>
      <Progress
        className="mt-1.5 h-1"
        value={Math.min(100, Math.round((current / Math.max(1, target)) * 100))}
        indicatorClassName="bg-accent"
      />
    </div>
  );
}
