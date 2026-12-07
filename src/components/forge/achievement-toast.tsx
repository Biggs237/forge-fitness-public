import { Award } from "lucide-react";
import { metaFor } from "@/lib/forge/achievements";
import type { AchievementUnlock } from "@/lib/forge/types";

export function AchievementBanner({ unlocks }: { unlocks: AchievementUnlock[] }) {
  if (!unlocks.length) return null;
  return (
    <div className="fixed left-1/2 top-4 z-50 w-[min(22rem,calc(100%-2rem))] -translate-x-1/2 space-y-2">
      {unlocks.slice(0, 3).map((u) => {
        const meta = metaFor(u.id);
        return (
          <div
            key={u.id + u.unlockedAt}
            className="flex items-start gap-3 rounded-[var(--radius-xl)] border border-border-strong bg-surface px-4 py-3 shadow-[var(--shadow-soft)]"
          >
            <div className="flex size-10 items-center justify-center rounded-[var(--radius-md)] bg-success/15 text-success">
              <Award className="size-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium uppercase tracking-wide text-success">
                Achievement unlocked
              </div>
              <div className="truncate font-semibold text-fg">{meta?.title ?? u.id}</div>
              <div className="text-xs text-muted">{meta?.description}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
