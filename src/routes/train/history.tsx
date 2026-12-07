import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { AppShell } from "@/components/forge/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { playSound } from "@/lib/forge/sounds";
import { useForgeStore } from "@/lib/forge/store";
import type { Focus } from "@/lib/forge/types";
import { formatNumber } from "@/lib/utils";

export const Route = createFileRoute("/train/history")({
  component: HistoryPage,
});

const focuses: Array<Focus | "All"> = [
  "All",
  "Push",
  "Pull",
  "Legs",
  "Full body",
  "Upper",
  "Lower",
  "Core",
];

function HistoryPage() {
  const profile = useForgeStore((s) => s.getActiveProfile());
  const sessions = useForgeStore((s) => s.sessions);
  const [filter, setFilter] = useState<Focus | "All">("All");

  const list = useMemo(() => {
    if (!profile) return [];
    return sessions
      .filter((s) => s.profileId === profile.id && s.completedAt)
      .filter((s) => (filter === "All" ? true : s.focus === filter))
      .sort((a, b) => (b.completedAt ?? "").localeCompare(a.completedAt ?? ""));
  }, [sessions, profile, filter]);

  return (
    <AppShell hideNav>
      <header className="mb-5 flex items-center gap-3">
        <Button variant="secondary" size="icon" asChild>
          <Link to="/train" aria-label="Back">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-xl font-semibold tracking-tight">History</h1>
          <p className="text-sm text-muted">Completed sessions</p>
        </div>
      </header>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {focuses.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => {
              if (f === filter) return;
              playSound("click");
              setFilter(f);
            }}
            className={`shrink-0 rounded-[var(--radius-pill)] border px-3 py-1.5 text-xs font-medium ${
              filter === f
                ? "border-transparent bg-primary text-primary-fg"
                : "border-border bg-surface text-muted"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="card-surface p-6 text-center">
          <p className="text-sm text-muted">No sessions yet. Finish a workout to build history.</p>
          <Button className="mt-4" asChild>
            <Link to="/train">Go train</Link>
          </Button>
        </div>
      ) : (
        <ul className="space-y-2">
          {list.map((s) => (
            <li key={s.id} className="card-surface p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-medium text-fg">{s.focus}</div>
                  <div className="text-xs text-subtle">
                    {s.dateKey}
                    {s.completedAt
                      ? ` · ${new Date(s.completedAt).toLocaleTimeString([], {
                          hour: "numeric",
                          minute: "2-digit",
                        })}`
                      : ""}
                  </div>
                </div>
                <Badge variant="default">
                  {formatNumber(s.totalLoad)} load
                </Badge>
              </div>
              <div className="mt-2 text-xs text-muted">
                {s.exercises.length} exercises ·{" "}
                {s.exercises.reduce(
                  (n, e) => n + e.sets.filter((x) => x.completed).length,
                  0,
                )}{" "}
                sets logged
              </div>
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  );
}
