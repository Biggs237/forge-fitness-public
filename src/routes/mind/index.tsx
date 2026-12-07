import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, Volume2 } from "lucide-react";
import { AppShell } from "@/components/forge/app-shell";
import { StatChip } from "@/components/forge/stat-chip";
import { Badge } from "@/components/ui/badge";
import { MEDITATIONS } from "@/lib/forge/meditations";
import { useForgeStore } from "@/lib/forge/store";
import { todayKey } from "@/lib/utils";

export const Route = createFileRoute("/mind/")({
  component: MindPage,
});

function MindPage() {
  const profile = useForgeStore((s) => s.getActiveProfile());
  const streaks = useForgeStore((s) => s.getStreaks());
  const meditations = useForgeStore((s) => s.meditations);
  const today = todayKey();
  const doneToday =
    profile &&
    meditations.some((m) => m.profileId === profile.id && m.dateKey === today);

  return (
    <AppShell>
      <header className="mb-5">
        <div className="text-xs font-medium uppercase tracking-[0.14em] text-primary">
          Mind
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">Stillness</h1>
        <p className="mt-1 text-sm text-muted">
          Ara-guided sessions from one to twenty minutes — before or after
          training.
        </p>
      </header>

      <div className="mb-5 grid grid-cols-2 gap-2">
        <StatChip label="Mind streak" value={`${streaks.mindCurrent}d`} />
        <StatChip label="Longest" value={`${streaks.mindLongest}d`} />
      </div>

      {doneToday && (
        <div className="mb-4 rounded-[var(--radius-xl)] border border-success/30 bg-success/10 px-4 py-3 text-sm text-success">
          You practiced today. Streak protected.
        </div>
      )}

      <ul className="space-y-2">
        {MEDITATIONS.map((m) => (
          <li key={m.id}>
            <Link
              to="/mind/$meditationId"
              params={{ meditationId: m.id }}
              className="card-surface flex items-center justify-between gap-3 p-4 transition-colors hover:bg-surface-2"
            >
              <div className="min-w-0">
                <div className="font-medium text-fg">{m.title}</div>
                <div className="text-sm text-muted">{m.subtitle}</div>
                <div className="mt-1 flex items-center gap-1 text-[11px] text-subtle">
                  <Volume2 className="size-3" />
                  Guided by {m.guide ?? "Ara"}
                </div>
              </div>
              <Badge
                variant={m.minutes >= 20 ? "accent" : "default"}
                className="shrink-0 gap-1"
              >
                <Clock className="size-3" />
                {m.minutes} min
              </Badge>
            </Link>
          </li>
        ))}
      </ul>
    </AppShell>
  );
}
