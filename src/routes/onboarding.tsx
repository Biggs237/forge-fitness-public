import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/forge/app-shell";
import { Segmented } from "@/components/forge/segmented";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { calculateMacroTargets, equipmentLabel, goalLabel } from "@/lib/forge/macros";
import { playSound } from "@/lib/forge/sounds";
import { useForgeStore } from "@/lib/forge/store";
import type { Equipment, Experience, Goal, Sex, Units } from "@/lib/forge/types";
import { ChevronLeft, ChevronRight } from "lucide-react";

export const Route = createFileRoute("/onboarding")({
  component: OnboardingPage,
});

function OnboardingPage() {
  const navigate = useNavigate();
  const createProfile = useForgeStore((s) => s.createProfile);
  const completeOnboarding = useForgeStore((s) => s.completeOnboarding);

  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [sex, setSex] = useState<Sex>("male");
  const [age, setAge] = useState("28");
  const [bodyweight, setBodyweight] = useState("180");
  const [height, setHeight] = useState("70");
  const [units, setUnits] = useState<Units>("lb");
  const [equipment, setEquipment] = useState<Equipment>("dumbbells");
  const [goal, setGoal] = useState<Goal>("muscle");
  const [experience, setExperience] = useState<Experience>("intermediate");
  const [daysPerWeek, setDaysPerWeek] = useState(4);
  const [sessionMinutes, setSessionMinutes] = useState<20 | 40 | 60>(40);

  const preview = useMemo(() => {
    return calculateMacroTargets({
      id: "preview",
      name: name || "Athlete",
      sex,
      age: Number(age) || 30,
      bodyweight: Number(bodyweight) || 180,
      height: Number(height) || undefined,
      units,
      equipment,
      goal,
      experience,
      daysPerWeek,
      sessionMinutes,
      createdAt: "",
    });
  }, [name, sex, age, bodyweight, height, units, equipment, goal, experience, daysPerWeek, sessionMinutes]);

  const steps = 5;

  function finish() {
    createProfile({
      name: name.trim() || "Athlete",
      sex,
      age: Number(age) || undefined,
      bodyweight: Number(bodyweight) || (units === "kg" ? 80 : 180),
      height: Number(height) || undefined,
      units,
      equipment,
      goal,
      experience,
      daysPerWeek,
      sessionMinutes,
    });
    completeOnboarding();
    navigate({ to: "/train" });
  }

  return (
    <AppShell hideNav className="flex flex-col">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <div className="text-xs font-medium uppercase tracking-[0.14em] text-primary">
            Forge
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Set your foundation</h1>
        </div>
        <div className="text-sm tabular text-muted">
          {step + 1}/{steps}
        </div>
      </div>

      <div className="mb-6 h-1 overflow-hidden rounded-full bg-surface-3">
        <div
          className="h-full bg-primary transition-[width] duration-300"
          style={{ width: `${((step + 1) / steps) * 100}%` }}
        />
      </div>

      <div className="flex flex-1 flex-col gap-5">
        {step === 0 && (
          <section className="space-y-4">
            <p className="text-sm text-muted">
              A calm training companion for bodyweight, dumbbells, or full gym — built around your goal.
            </p>
            <div className="space-y-2">
              <Label htmlFor="name">What should we call you?</Label>
              <Input
                id="name"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <Label>Units</Label>
              <Segmented
                value={units}
                onChange={setUnits}
                options={[
                  { value: "lb", label: "Pounds" },
                  { value: "kg", label: "Kilograms" },
                ]}
              />
            </div>
          </section>
        )}

        {step === 1 && (
          <section className="space-y-4">
            <p className="text-sm text-muted">
              Used for macro targets. Optional fields stay private on this device.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="bw">Bodyweight ({units})</Label>
                <Input
                  id="bw"
                  inputMode="decimal"
                  value={bodyweight}
                  onChange={(e) => setBodyweight(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ht">Height ({units === "lb" ? "in" : "cm"})</Label>
                <Input
                  id="ht"
                  inputMode="decimal"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="age">Age</Label>
                <Input
                  id="age"
                  inputMode="numeric"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Sex</Label>
                <select
                  className="flex h-11 w-full rounded-[var(--radius-md)] border border-border bg-surface-2 px-3 text-sm text-fg outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  value={sex}
                  onChange={(e) => {
                    playSound("click");
                    setSex(e.target.value as Sex);
                  }}
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="space-y-4">
            <p className="text-sm text-muted">What can you train with most days?</p>
            <Segmented
              value={equipment}
              onChange={setEquipment}
              options={[
                { value: "bodyweight", label: "Bodyweight" },
                { value: "dumbbells", label: "Dumbbells" },
                { value: "full_gym", label: "Full gym" },
              ]}
            />
            <div className="card-surface space-y-2 p-4">
              <div className="text-sm font-medium text-fg">{equipmentLabel(equipment)}</div>
              <p className="text-sm text-muted">
                {equipment === "bodyweight" &&
                  "Progressive calisthenics — no gear required."}
                {equipment === "dumbbells" &&
                  "Home or hotel-friendly dumbbell movements only."}
                {equipment === "full_gym" &&
                  "Barbells, cables, and machines when available."}
              </p>
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="space-y-4">
            <p className="text-sm text-muted">Your goal shapes volume and nutrition.</p>
            <Segmented
              value={goal}
              onChange={setGoal}
              options={[
                { value: "muscle", label: "Muscle" },
                { value: "cut", label: "Cut" },
                { value: "maintain", label: "Maintain" },
              ]}
            />
            <div className="space-y-2">
              <Label>Experience</Label>
              <Segmented
                value={experience}
                onChange={setExperience}
                options={[
                  { value: "beginner", label: "Beginner" },
                  { value: "intermediate", label: "Intermediate" },
                  { value: "advanced", label: "Advanced" },
                ]}
              />
            </div>
            <div className="space-y-2">
              <Label>Days per week: {daysPerWeek}</Label>
              <input
                type="range"
                min={3}
                max={6}
                value={daysPerWeek}
                onChange={(e) => {
                  playSound("click");
                  setDaysPerWeek(Number(e.target.value));
                }}
                className="w-full accent-[var(--color-primary)]"
              />
            </div>
            <div className="space-y-2">
              <Label>Session length</Label>
              <Segmented
                value={String(sessionMinutes) as "20" | "40" | "60"}
                onChange={(v) => setSessionMinutes(Number(v) as 20 | 40 | 60)}
                options={[
                  { value: "20", label: "20 min" },
                  { value: "40", label: "40 min" },
                  { value: "60", label: "60 min" },
                ]}
              />
            </div>
          </section>
        )}

        {step === 4 && (
          <section className="space-y-4">
            <p className="text-sm text-muted">Review and start training.</p>
            <div className="card-surface space-y-3 p-4">
              <Row label="Name" value={name.trim() || "Athlete"} />
              <Row label="Equipment" value={equipmentLabel(equipment)} />
              <Row label="Goal" value={goalLabel(goal)} />
              <Row label="Schedule" value={`${daysPerWeek}× / ${sessionMinutes} min`} />
              <Row
                label="Daily fuel"
                value={`${preview.calories} kcal · P${preview.protein} C${preview.carbs} F${preview.fat}`}
              />
            </div>
            <p className="text-xs text-subtle">
              Everything stays on this device. You can change equipment and goal anytime from Train or Profile.
            </p>
          </section>
        )}
      </div>

      <div className="mt-8 flex gap-2">
        {step > 0 ? (
          <Button variant="secondary" className="flex-1" onClick={() => setStep((s) => s - 1)}>
            <ChevronLeft className="size-4" /> Back
          </Button>
        ) : (
          <Button
            variant="ghost"
            className="flex-1"
            onClick={() => {
              createProfile({
                name: "Athlete",
                bodyweight: 180,
                units: "lb",
                equipment: "dumbbells",
                goal: "muscle",
                experience: "intermediate",
                daysPerWeek: 4,
                sessionMinutes: 40,
                sex: "male",
              });
              completeOnboarding();
              navigate({ to: "/train" });
            }}
          >
            Skip setup
          </Button>
        )}
        {step < steps - 1 ? (
          <Button className="flex-[1.4]" onClick={() => setStep((s) => s + 1)}>
            Continue <ChevronRight className="size-4" />
          </Button>
        ) : (
          <Button className="flex-[1.4]" onClick={finish}>
            Start training
          </Button>
        )}
      </div>
    </AppShell>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-muted">{label}</span>
      <span className="text-right font-medium text-fg">{value}</span>
    </div>
  );
}
