import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import {
  Award,
  Camera,
  ChevronRight,
  Facebook,
  Share2,
  Trash2,
  UserPlus,
} from "lucide-react";
import { toast, Toaster } from "sonner";
import { AppShell } from "@/components/forge/app-shell";
import { ProfileAvatar } from "@/components/forge/avatar";
import { Segmented } from "@/components/forge/segmented";
import { StatChip } from "@/components/forge/stat-chip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ACHIEVEMENTS } from "@/lib/forge/achievements";
import { equipmentLabel, goalLabel } from "@/lib/forge/macros";
import { compressProfilePhoto } from "@/lib/forge/photo";
import { useForgeStore } from "@/lib/forge/store";
import type { Equipment, Experience, Goal, Units } from "@/lib/forge/types";
import { formatNumber } from "@/lib/utils";

export const Route = createFileRoute("/profile/")({
  component: ProfilePage,
});

function ProfilePage() {
  const navigate = useNavigate();
  const profile = useForgeStore((s) => s.getActiveProfile());
  const profiles = useForgeStore((s) => s.profiles);
  const streaks = useForgeStore((s) => s.getStreaks());
  const achievements = useForgeStore((s) => s.getAchievements());
  const prs = useForgeStore((s) => s.getExercisePRs());
  const sessionPR = useForgeStore((s) => s.getSessionLoadPR());
  const updateProfile = useForgeStore((s) => s.updateProfile);
  const setActiveProfile = useForgeStore((s) => s.setActiveProfile);
  const createProfile = useForgeStore((s) => s.createProfile);
  const setGoal = useForgeStore((s) => s.setGoal);
  const facebookConnected = useForgeStore((s) => s.facebookConnected);
  const setFacebookConnected = useForgeStore((s) => s.setFacebookConnected);
  const markAchievementsSeen = useForgeStore((s) => s.markAchievementsSeen);
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState("");
  const [photoBusy, setPhotoBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const unlocked = new Set(achievements.map((a) => a.id));
  const unseen = achievements.filter((a) => !a.seen);

  if (!profile) {
    return (
      <AppShell>
        <p className="text-muted">No profile yet.</p>
        <Button className="mt-4" asChild>
          <Link to="/onboarding">Create profile</Link>
        </Button>
      </AppShell>
    );
  }

  function shareSummary() {
    const topPr = [...prs].sort((a, b) => b.weight - a.weight)[0];
    const text = [
      `Forge training summary — ${profile!.name}`,
      `Workout streak: ${streaks.workoutCurrent}d (best ${streaks.workoutLongest}d)`,
      sessionPR ? `Best session load: ${formatNumber(sessionPR.load)}` : null,
      topPr
        ? `Top PR: ${topPr.exerciseName} @ ${topPr.weight}${profile!.units}`
        : null,
      `Goal: ${goalLabel(profile!.goal)} · ${equipmentLabel(profile!.equipment)}`,
    ]
      .filter(Boolean)
      .join("\n");

    if (navigator.share) {
      void navigator.share({ title: "Forge progress", text }).catch(() => {
        void navigator.clipboard?.writeText(text);
        toast.success("Summary copied — paste to Facebook or anywhere");
      });
    } else {
      void navigator.clipboard?.writeText(text);
      toast.success("Summary copied — paste to Facebook or anywhere");
    }
  }

  async function onPhotoSelected(file: File | undefined) {
    if (!file || !profile) return;
    setPhotoBusy(true);
    try {
      const dataUrl = await compressProfilePhoto(file);
      updateProfile(profile.id, { photoDataUrl: dataUrl });
      toast.success("Profile photo updated");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not use that image");
    } finally {
      setPhotoBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <AppShell>
      <Toaster theme="dark" position="top-center" />
      <header className="mb-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-medium uppercase tracking-[0.14em] text-primary">
            Profile
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">{profile.name}</h1>
          <p className="mt-1 text-sm text-muted">
            {equipmentLabel(profile.equipment)} · {goalLabel(profile.goal)}
          </p>
        </div>
        <div className="flex flex-col items-center gap-1.5">
          <button
            type="button"
            className="group relative"
            onClick={() => fileRef.current?.click()}
            disabled={photoBusy}
            aria-label="Upload profile photo"
          >
            <ProfileAvatar profile={profile} size="lg" />
            <span className="absolute inset-0 flex items-center justify-center rounded-[var(--radius-xl)] bg-bg/55 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              <Camera className="size-5 text-fg" />
            </span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="user"
            className="sr-only"
            onChange={(e) => void onPhotoSelected(e.target.files?.[0])}
          />
          <div className="flex gap-1">
            <Button
              size="sm"
              variant="ghost"
              className="h-7 px-2 text-[11px]"
              disabled={photoBusy}
              onClick={() => fileRef.current?.click()}
            >
              {photoBusy ? "…" : profile.photoDataUrl ? "Change" : "Upload"}
            </Button>
            {profile.photoDataUrl && (
              <Button
                size="sm"
                variant="ghost"
                className="h-7 px-2 text-[11px] text-muted"
                onClick={() => {
                  updateProfile(profile.id, { photoDataUrl: undefined });
                  toast.message("Photo removed");
                }}
                aria-label="Remove photo"
              >
                <Trash2 className="size-3" />
              </Button>
            )}
          </div>
        </div>
      </header>

      {unseen.length > 0 && (
        <button
          type="button"
          onClick={markAchievementsSeen}
          className="mb-4 flex w-full items-center justify-between rounded-[var(--radius-xl)] border border-success/30 bg-success/10 px-4 py-3 text-left"
        >
          <span className="text-sm text-success">
            {unseen.length} new achievement{unseen.length > 1 ? "s" : ""}
          </span>
          <Badge variant="success">Tap to clear</Badge>
        </button>
      )}

      <div className="mb-5 grid grid-cols-3 gap-2">
        <StatChip label="Workout" value={`${streaks.workoutCurrent}d`} />
        <StatChip label="Fuel" value={`${streaks.fuelCurrent}d`} />
        <StatChip label="Mind" value={`${streaks.mindCurrent}d`} />
      </div>

      <section className="card-surface mb-5 space-y-4 p-4">
        <h2 className="text-sm font-medium text-muted">Active plan</h2>
        <div className="space-y-2">
          <Label>Equipment</Label>
          <Segmented
            value={profile.equipment}
            onChange={(v: Equipment) => updateProfile(profile.id, { equipment: v })}
            options={[
              { value: "bodyweight", label: "BW" },
              { value: "dumbbells", label: "DB" },
              { value: "full_gym", label: "Gym" },
            ]}
          />
        </div>
        <div className="space-y-2">
          <Label>Goal</Label>
          <Segmented
            value={profile.goal}
            onChange={(v: Goal) => {
              setGoal(v);
            }}
            options={[
              { value: "muscle", label: "Muscle" },
              { value: "cut", label: "Cut" },
              { value: "maintain", label: "Hold" },
            ]}
          />
        </div>
        <div className="space-y-2">
          <Label>Experience</Label>
          <Segmented
            value={profile.experience}
            onChange={(v: Experience) =>
              updateProfile(profile.id, { experience: v })
            }
            options={[
              { value: "beginner", label: "Beginner" },
              { value: "intermediate", label: "Mid" },
              { value: "advanced", label: "Advanced" },
            ]}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label>Bodyweight ({profile.units})</Label>
            <Input
              inputMode="decimal"
              defaultValue={profile.bodyweight}
              onBlur={(e) =>
                updateProfile(profile.id, {
                  bodyweight: Number(e.target.value) || profile.bodyweight,
                })
              }
            />
          </div>
          <div className="space-y-1">
            <Label>Units</Label>
            <Segmented
              value={profile.units}
              onChange={(v: Units) => updateProfile(profile.id, { units: v })}
              options={[
                { value: "lb", label: "lb" },
                { value: "kg", label: "kg" },
              ]}
            />
          </div>
        </div>
      </section>

      <section className="mb-5">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-medium text-muted">Personal records</h2>
        </div>
        <div className="card-surface divide-y divide-border">
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-sm text-muted">Best session load</span>
            <span className="font-semibold tabular">
              {sessionPR ? formatNumber(sessionPR.load) : "—"}
            </span>
          </div>
          {prs.length === 0 ? (
            <div className="px-4 py-3 text-sm text-subtle">
              Complete weighted sets to earn exercise PRs.
            </div>
          ) : (
            [...prs]
              .sort((a, b) => b.weight - a.weight)
              .slice(0, 6)
              .map((pr) => (
                <div
                  key={pr.exerciseId}
                  className="flex items-center justify-between gap-2 px-4 py-3"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">
                      {pr.exerciseName}
                    </div>
                    <div className="text-xs text-subtle">{pr.dateKey}</div>
                  </div>
                  <div className="tabular text-sm font-semibold">
                    {pr.weight}
                    {profile.units} × {pr.reps}
                  </div>
                </div>
              ))
          )}
        </div>
      </section>

      <section className="mb-5">
        <div className="mb-2 flex items-center gap-2">
          <Award className="size-4 text-muted" />
          <h2 className="text-sm font-medium text-muted">Achievements</h2>
          <Badge>
            {achievements.length}/{ACHIEVEMENTS.length}
          </Badge>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {ACHIEVEMENTS.map((a) => {
            const got = unlocked.has(a.id);
            return (
              <div
                key={a.id}
                className={`rounded-[var(--radius-lg)] border p-3 ${
                  got
                    ? "border-primary/35 bg-primary/10"
                    : "border-border bg-surface opacity-55"
                }`}
              >
                <div className="text-sm font-medium text-fg">{a.title}</div>
                <div className="mt-0.5 text-[11px] leading-snug text-muted">
                  {a.description}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card-surface mb-5 space-y-3 p-4">
        <h2 className="text-sm font-medium text-muted">Social</h2>
        <Button className="w-full" variant="secondary" onClick={shareSummary}>
          <Share2 className="size-4" /> Share PR / weekly summary
        </Button>
        <div className="rounded-[var(--radius-lg)] border border-border bg-bg p-3">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Facebook className="size-4" /> Facebook
          </div>
          <p className="mt-1 text-xs text-muted">
            Connect to share milestones with friends. OAuth runs in demo mode
            here — core training never requires login.
          </p>
          <Button
            className="mt-3 w-full"
            variant={facebookConnected ? "success" : "outline"}
            onClick={() => {
              if (facebookConnected) {
                setFacebookConnected(false);
                toast.message("Facebook disconnected");
              } else {
                setFacebookConnected(true);
                toast.success("Facebook connected (demo mode)");
              }
            }}
          >
            {facebookConnected
              ? "Connected · tap to disconnect"
              : "Connect Facebook"}
          </Button>
        </div>
      </section>

      <section className="mb-4">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-medium text-muted">Profiles</h2>
          <Button size="sm" variant="ghost" onClick={() => setShowNew((v) => !v)}>
            <UserPlus className="size-3.5" /> New
          </Button>
        </div>
        {showNew && (
          <div className="card-surface mb-2 flex gap-2 p-3">
            <Input
              placeholder="Name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <Button
              onClick={() => {
                if (!newName.trim()) return;
                createProfile({
                  name: newName.trim(),
                  bodyweight: profile.bodyweight,
                  units: profile.units,
                  equipment: profile.equipment,
                  goal: profile.goal,
                  experience: profile.experience,
                  daysPerWeek: profile.daysPerWeek,
                  sessionMinutes: profile.sessionMinutes,
                });
                setNewName("");
                setShowNew(false);
                toast.success("Profile created");
              }}
            >
              Add
            </Button>
          </div>
        )}
        <ul className="space-y-1">
          {profiles.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => setActiveProfile(p.id)}
                className={`flex w-full items-center justify-between rounded-[var(--radius-lg)] border px-3 py-3 text-left ${
                  p.id === profile.id
                    ? "border-border-strong bg-surface-2"
                    : "border-border bg-surface"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <ProfileAvatar profile={p} size="sm" />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{p.name}</div>
                    <div className="text-xs text-subtle">
                      {goalLabel(p.goal)} · {equipmentLabel(p.equipment)}
                    </div>
                  </div>
                </div>
                <ChevronRight className="size-4 shrink-0 text-subtle" />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <Button
        variant="ghost"
        className="w-full text-muted"
        onClick={() => navigate({ to: "/onboarding" })}
      >
        Re-run setup wizard
      </Button>
    </AppShell>
  );
}
