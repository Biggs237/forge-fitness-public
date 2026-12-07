import { create } from "zustand";
import { persist } from "zustand/middleware";
import { todayKey, uid } from "../utils";
import {
  bumpStreak,
  emptyStreaks,
  unlocksFromStreaks,
} from "./achievements";
import { calculateMacroTargets } from "./macros";
import { applyProgressionMap } from "./progression";
import { sessionTotalLoad } from "./workouts";
import type {
  AchievementId,
  AchievementUnlock,
  AppState,
  Equipment,
  ExercisePR,
  ExerciseProgress,
  FoodLogEntry,
  Goal,
  MacroTargets,
  MeditationLog,
  PlannedExercise,
  Profile,
  SessionLoadPR,
  StreakState,
  WorkoutSession,
} from "./types";

/** Stable empty refs so zustand selectors don't thrash. */
const EMPTY_STREAKS = emptyStreaks();
const EMPTY_ACHIEVEMENTS: AchievementUnlock[] = [];
const EMPTY_PRS: ExercisePR[] = [];
const EMPTY_PROGRESS: Record<string, ExerciseProgress> = {};

type ForgeActions = {
  hydrateDone: boolean;
  setHydrateDone: () => void;

  createProfile: (input: Omit<Profile, "id" | "createdAt">) => string;
  updateProfile: (id: string, patch: Partial<Profile>) => void;
  setActiveProfile: (id: string) => void;
  deleteProfile: (id: string) => void;
  completeOnboarding: () => void;

  setEquipment: (equipment: Equipment, confirm?: boolean) => { needsConfirm: boolean };
  setGoal: (goal: Goal) => { pendingTargets: MacroTargets };
  applyPendingTargets: () => void;
  dismissPendingTargets: () => void;
  setMacroTargets: (targets: MacroTargets) => void;

  startSession: (session: Omit<WorkoutSession, "id" | "totalLoad" | "completedAt">) => string;
  updateActiveSessionExercises: (exercises: PlannedExercise[]) => void;
  completeSession: () => {
    newAchievements: AchievementUnlock[];
    newPRs: ExercisePR[];
    progressed: ExerciseProgress[];
  };
  abandonSession: () => void;

  addFoodLog: (entry: Omit<FoodLogEntry, "id" | "createdAt">) => void;
  removeFoodLog: (id: string) => void;

  completeMeditation: (log: Omit<MeditationLog, "id" | "completedAt">) => AchievementUnlock[];

  markAchievementsSeen: () => void;
  setFacebookConnected: (v: boolean) => void;

  getActiveProfile: () => Profile | null;
  getStreaks: () => StreakState;
  getAchievements: () => AchievementUnlock[];
  getMacroTargets: () => MacroTargets | null;
  getActiveSession: () => WorkoutSession | null;
  getExercisePRs: () => ExercisePR[];
  getSessionLoadPR: () => SessionLoadPR | undefined;
  getProgressionMap: () => Record<string, ExerciseProgress>;
};

const initial: AppState = {
  version: 1,
  activeProfileId: null,
  profiles: [],
  sessions: [],
  foodLogs: [],
  macroTargetsByProfile: {},
  meditations: [],
  streaksByProfile: {},
  achievementsByProfile: {},
  exercisePRsByProfile: {},
  sessionLoadPRByProfile: {},
  progressionByProfile: {},
  activeSessionId: null,
  onboardingComplete: false,
  facebookConnected: false,
  pendingGoalTargets: null,
};

function ensureProfileMaps(
  state: AppState,
  profileId: string,
): Pick<
  AppState,
  | "streaksByProfile"
  | "achievementsByProfile"
  | "exercisePRsByProfile"
  | "macroTargetsByProfile"
  | "progressionByProfile"
> {
  return {
    streaksByProfile: {
      ...state.streaksByProfile,
      [profileId]: state.streaksByProfile[profileId] ?? emptyStreaks(),
    },
    achievementsByProfile: {
      ...state.achievementsByProfile,
      [profileId]: state.achievementsByProfile[profileId] ?? [],
    },
    exercisePRsByProfile: {
      ...state.exercisePRsByProfile,
      [profileId]: state.exercisePRsByProfile[profileId] ?? [],
    },
    macroTargetsByProfile: {
      ...state.macroTargetsByProfile,
      [profileId]:
        state.macroTargetsByProfile[profileId] ??
        calculateMacroTargets(
          state.profiles.find((p) => p.id === profileId)!,
        ),
    },
    progressionByProfile: {
      ...state.progressionByProfile,
      [profileId]: state.progressionByProfile[profileId] ?? {},
    },
  };
}

function pushAchievements(
  existing: AchievementUnlock[],
  ids: AchievementId[],
  now: string,
): AchievementUnlock[] {
  const have = new Set(existing.map((a) => a.id));
  const add = ids
    .filter((id) => !have.has(id))
    .map((id) => ({ id, unlockedAt: now, seen: false }));
  return [...existing, ...add];
}

export const useForgeStore = create<AppState & ForgeActions>()(
  persist(
    (set, get) => ({
      ...initial,
      hydrateDone: false,
      setHydrateDone: () => set({ hydrateDone: true }),

      getActiveProfile: () => {
        const s = get();
        return s.profiles.find((p) => p.id === s.activeProfileId) ?? null;
      },
      getStreaks: () => {
        const s = get();
        if (!s.activeProfileId) return EMPTY_STREAKS;
        return s.streaksByProfile[s.activeProfileId] ?? EMPTY_STREAKS;
      },
      getAchievements: () => {
        const s = get();
        if (!s.activeProfileId) return EMPTY_ACHIEVEMENTS;
        return s.achievementsByProfile[s.activeProfileId] ?? EMPTY_ACHIEVEMENTS;
      },
      getMacroTargets: () => {
        const s = get();
        if (!s.activeProfileId) return null;
        return s.macroTargetsByProfile[s.activeProfileId] ?? null;
      },
      getActiveSession: () => {
        const s = get();
        if (!s.activeSessionId) return null;
        return s.sessions.find((x) => x.id === s.activeSessionId) ?? null;
      },
      getExercisePRs: () => {
        const s = get();
        if (!s.activeProfileId) return EMPTY_PRS;
        return s.exercisePRsByProfile[s.activeProfileId] ?? EMPTY_PRS;
      },
      getSessionLoadPR: () => {
        const s = get();
        if (!s.activeProfileId) return undefined;
        return s.sessionLoadPRByProfile[s.activeProfileId];
      },
      getProgressionMap: () => {
        const s = get();
        if (!s.activeProfileId) return EMPTY_PROGRESS;
        return s.progressionByProfile[s.activeProfileId] ?? EMPTY_PROGRESS;
      },

      createProfile: (input) => {
        const id = uid("prof");
        const profile: Profile = {
          ...input,
          id,
          createdAt: new Date().toISOString(),
          photoHue: Math.floor(Math.random() * 360),
        };
        const targets = calculateMacroTargets(profile);
        set((s) => ({
          profiles: [...s.profiles, profile],
          activeProfileId: id,
          streaksByProfile: { ...s.streaksByProfile, [id]: emptyStreaks() },
          achievementsByProfile: { ...s.achievementsByProfile, [id]: [] },
          exercisePRsByProfile: { ...s.exercisePRsByProfile, [id]: [] },
          macroTargetsByProfile: { ...s.macroTargetsByProfile, [id]: targets },
          progressionByProfile: { ...s.progressionByProfile, [id]: {} },
        }));
        return id;
      },

      updateProfile: (id, patch) => {
        set((s) => {
          const profiles = s.profiles.map((p) =>
            p.id === id ? { ...p, ...patch } : p,
          );
          const profile = profiles.find((p) => p.id === id);
          let macroTargetsByProfile = s.macroTargetsByProfile;
          let pendingGoalTargets = s.pendingGoalTargets;
          if (
            profile &&
            (patch.goal ||
              patch.bodyweight ||
              patch.daysPerWeek ||
              patch.sex ||
              patch.age ||
              patch.height ||
              patch.units)
          ) {
            const suggested = calculateMacroTargets(profile);
            const current = s.macroTargetsByProfile[id];
            if (current?.customized) {
              pendingGoalTargets = suggested;
            } else {
              macroTargetsByProfile = {
                ...macroTargetsByProfile,
                [id]: suggested,
              };
            }
          }
          return { profiles, macroTargetsByProfile, pendingGoalTargets };
        });
      },

      setActiveProfile: (id) => set({ activeProfileId: id }),

      deleteProfile: (id) => {
        set((s) => {
          const profiles = s.profiles.filter((p) => p.id !== id);
          const activeProfileId =
            s.activeProfileId === id
              ? (profiles[0]?.id ?? null)
              : s.activeProfileId;
          return {
            profiles,
            activeProfileId,
            onboardingComplete:
              profiles.length > 0 ? s.onboardingComplete : false,
          };
        });
      },

      completeOnboarding: () => set({ onboardingComplete: true }),

      setEquipment: (equipment) => {
        const profile = get().getActiveProfile();
        if (!profile) return { needsConfirm: false };
        get().updateProfile(profile.id, { equipment });
        return { needsConfirm: false };
      },

      setGoal: (goal) => {
        const profile = get().getActiveProfile();
        if (!profile) {
          return {
            pendingTargets: {
              calories: 0,
              protein: 0,
              carbs: 0,
              fat: 0,
              customized: false,
            },
          };
        }
        const next = { ...profile, goal };
        const pending = calculateMacroTargets(next);
        set((s) => {
          const profiles = s.profiles.map((p) =>
            p.id === profile.id ? { ...p, goal } : p,
          );
          const current = s.macroTargetsByProfile[profile.id];
          if (current?.customized) {
            return { profiles, pendingGoalTargets: pending };
          }
          return {
            profiles,
            macroTargetsByProfile: {
              ...s.macroTargetsByProfile,
              [profile.id]: pending,
            },
            pendingGoalTargets: pending,
          };
        });
        return { pendingTargets: pending };
      },

      applyPendingTargets: () => {
        const s = get();
        if (!s.activeProfileId || !s.pendingGoalTargets) return;
        set({
          macroTargetsByProfile: {
            ...s.macroTargetsByProfile,
            [s.activeProfileId]: {
              ...s.pendingGoalTargets,
              customized: false,
            },
          },
          pendingGoalTargets: null,
        });
      },

      dismissPendingTargets: () => set({ pendingGoalTargets: null }),

      setMacroTargets: (targets) => {
        const id = get().activeProfileId;
        if (!id) return;
        set((s) => ({
          macroTargetsByProfile: {
            ...s.macroTargetsByProfile,
            [id]: {
              calories: targets.calories,
              protein: targets.protein,
              carbs: targets.carbs,
              fat: targets.fat,
              customized: targets.customized,
            },
          },
        }));
      },

      startSession: (session) => {
        const id = uid("sess");
        const full: WorkoutSession = {
          ...session,
          id,
          totalLoad: 0,
        };
        set((s) => ({
          sessions: [full, ...s.sessions],
          activeSessionId: id,
        }));
        return id;
      },

      updateActiveSessionExercises: (exercises) => {
        const id = get().activeSessionId;
        if (!id) return;
        set((s) => ({
          sessions: s.sessions.map((sess) =>
            sess.id === id
              ? {
                  ...sess,
                  exercises,
                  totalLoad: sessionTotalLoad(exercises),
                }
              : sess,
          ),
        }));
      },

      completeSession: () => {
        const s = get();
        const session = s.getActiveSession();
        const profile = s.getActiveProfile();
        if (!session || !profile) {
          return { newAchievements: [], newPRs: [], progressed: [] };
        }

        const now = new Date().toISOString();
        const dateKey = session.dateKey || todayKey();
        const finalized = session.exercises.map((ex) => ({
          ...ex,
          sets: ex.sets.map((set) => ({
            ...set,
            completed: set.completed || set.reps > 0,
            targetReps: set.targetReps ?? set.reps,
          })),
        }));
        const totalLoad = sessionTotalLoad(finalized);
        const maps = ensureProfileMaps(s, profile.id);

        const { map: progressionMap, bumped } = applyProgressionMap(
          maps.progressionByProfile[profile.id] ?? {},
          finalized,
          profile,
          dateKey,
        );

        const streaks = bumpStreak(
          maps.streaksByProfile[profile.id]!,
          "workout",
          dateKey,
        );
        let achievements = [...maps.achievementsByProfile[profile.id]!];
        let prs = [...maps.exercisePRsByProfile[profile.id]!];
        const newPRs: ExercisePR[] = [];
        const newAchievementIds: AchievementId[] = [];

        for (const ex of finalized) {
          const best = ex.sets.reduce(
            (acc, set) => {
              if (!set.completed) return acc;
              if (
                set.weight > acc.weight ||
                (set.weight === acc.weight && set.reps > acc.reps)
              ) {
                return { weight: set.weight, reps: set.reps };
              }
              return acc;
            },
            { weight: -1, reps: 0 },
          );
          if (best.weight < 0) continue;
          const existing = prs.find((p) => p.exerciseId === ex.exerciseId);
          if (!existing || best.weight > existing.weight) {
            const pr: ExercisePR = {
              exerciseId: ex.exerciseId,
              exerciseName: ex.name,
              weight: Math.max(0, best.weight),
              reps: best.reps,
              dateKey,
              sessionId: session.id,
            };
            prs = [...prs.filter((p) => p.exerciseId !== ex.exerciseId), pr];
            newPRs.push(pr);
          }
        }

        if (newPRs.length) newAchievementIds.push("first_pr");
        const maxPrWeight = Math.max(
          0,
          ...prs.map((p) => p.weight),
          ...newPRs.map((p) => p.weight),
        );
        if (maxPrWeight >= 100) newAchievementIds.push("exercise_pr_100");
        if (maxPrWeight >= 200) newAchievementIds.push("exercise_pr_200");
        if (maxPrWeight >= 300) newAchievementIds.push("exercise_pr_300");

        let sessionLoadPR: SessionLoadPR | undefined =
          s.sessionLoadPRByProfile[profile.id];
        if (!sessionLoadPR || totalLoad > sessionLoadPR.load) {
          sessionLoadPR = {
            load: totalLoad,
            dateKey,
            sessionId: session.id,
            focus: session.focus,
          };
        }
        if (totalLoad >= 5000) newAchievementIds.push("session_load_5k");
        if (totalLoad >= 10000) newAchievementIds.push("session_load_10k");
        if (totalLoad >= 20000) newAchievementIds.push("session_load_20k");
        newAchievementIds.push("first_workout");

        const beforeIds = new Set(achievements.map((a) => a.id));
        achievements = pushAchievements(achievements, newAchievementIds, now);
        const streakUnlocks = unlocksFromStreaks(streaks, achievements, now);
        achievements = [...achievements, ...streakUnlocks];

        const newlyUnlocked = achievements.filter((a) => !beforeIds.has(a.id));

        set({
          sessions: s.sessions.map((sess) =>
            sess.id === session.id
              ? {
                  ...sess,
                  exercises: finalized,
                  totalLoad,
                  completedAt: now,
                }
              : sess,
          ),
          activeSessionId: null,
          streaksByProfile: {
            ...s.streaksByProfile,
            [profile.id]: streaks,
          },
          achievementsByProfile: {
            ...s.achievementsByProfile,
            [profile.id]: achievements,
          },
          exercisePRsByProfile: {
            ...s.exercisePRsByProfile,
            [profile.id]: prs,
          },
          sessionLoadPRByProfile: {
            ...s.sessionLoadPRByProfile,
            [profile.id]: sessionLoadPR,
          },
          progressionByProfile: {
            ...s.progressionByProfile,
            [profile.id]: progressionMap,
          },
        });

        return {
          newAchievements: newlyUnlocked,
          newPRs,
          progressed: bumped,
        };
      },

      abandonSession: () => {
        const id = get().activeSessionId;
        if (!id) return;
        set((s) => ({
          sessions: s.sessions.filter((x) => x.id !== id),
          activeSessionId: null,
        }));
      },

      addFoodLog: (entry) => {
        const id = uid("food");
        const full: FoodLogEntry = {
          ...entry,
          id,
          createdAt: new Date().toISOString(),
        };
        set((s) => {
          const maps = ensureProfileMaps(s, entry.profileId);
          const streaks = bumpStreak(
            maps.streaksByProfile[entry.profileId]!,
            "fuel",
            entry.dateKey,
          );
          let achievements = [
            ...maps.achievementsByProfile[entry.profileId]!,
          ];
          const now = new Date().toISOString();
          const streakUnlocks = unlocksFromStreaks(streaks, achievements, now);
          achievements = [...achievements, ...streakUnlocks];
          return {
            foodLogs: [full, ...s.foodLogs],
            streaksByProfile: {
              ...s.streaksByProfile,
              [entry.profileId]: streaks,
            },
            achievementsByProfile: {
              ...s.achievementsByProfile,
              [entry.profileId]: achievements,
            },
          };
        });
      },

      removeFoodLog: (id) =>
        set((s) => ({ foodLogs: s.foodLogs.filter((f) => f.id !== id) })),

      completeMeditation: (log) => {
        const full: MeditationLog = {
          ...log,
          id: uid("med"),
          completedAt: new Date().toISOString(),
        };
        let unlocked: AchievementUnlock[] = [];
        set((s) => {
          const maps = ensureProfileMaps(s, log.profileId);
          const streaks = bumpStreak(
            maps.streaksByProfile[log.profileId]!,
            "mind",
            log.dateKey,
          );
          let achievements = [
            ...maps.achievementsByProfile[log.profileId]!,
          ];
          const before = new Set(achievements.map((a) => a.id));
          const streakUnlocks = unlocksFromStreaks(
            streaks,
            achievements,
            full.completedAt,
          );
          achievements = [...achievements, ...streakUnlocks];
          unlocked = achievements.filter((a) => !before.has(a.id));
          return {
            meditations: [full, ...s.meditations],
            streaksByProfile: {
              ...s.streaksByProfile,
              [log.profileId]: streaks,
            },
            achievementsByProfile: {
              ...s.achievementsByProfile,
              [log.profileId]: achievements,
            },
          };
        });
        return unlocked;
      },

      markAchievementsSeen: () => {
        const id = get().activeProfileId;
        if (!id) return;
        set((s) => ({
          achievementsByProfile: {
            ...s.achievementsByProfile,
            [id]: (s.achievementsByProfile[id] ?? []).map((a) => ({
              ...a,
              seen: true,
            })),
          },
        }));
      },

      setFacebookConnected: (v) => set({ facebookConnected: v }),
    }),
    {
      name: "forge-fitness-v1",
      partialize: (s) => ({
        version: s.version,
        activeProfileId: s.activeProfileId,
        profiles: s.profiles,
        sessions: s.sessions,
        foodLogs: s.foodLogs,
        macroTargetsByProfile: s.macroTargetsByProfile,
        meditations: s.meditations,
        streaksByProfile: s.streaksByProfile,
        achievementsByProfile: s.achievementsByProfile,
        exercisePRsByProfile: s.exercisePRsByProfile,
        sessionLoadPRByProfile: s.sessionLoadPRByProfile,
        progressionByProfile: s.progressionByProfile,
        activeSessionId: s.activeSessionId,
        onboardingComplete: s.onboardingComplete,
        facebookConnected: s.facebookConnected,
        pendingGoalTargets: s.pendingGoalTargets,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<AppState>;
        return {
          ...current,
          ...p,
          progressionByProfile: p.progressionByProfile ?? {},
        };
      },
      onRehydrateStorage: () => (state) => {
        state?.setHydrateDone();
      },
    },
  ),
);
