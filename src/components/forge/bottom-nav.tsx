import { Link, useRouterState } from "@tanstack/react-router";
import { Brain, Dumbbell, Flame, User } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { to: "/train", label: "Train", icon: Dumbbell },
  { to: "/fuel", label: "Fuel", icon: Flame },
  { to: "/mind", label: "Mind", icon: Brain },
  { to: "/profile", label: "Profile", icon: User },
] as const;

export function BottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-bg/95 backdrop-blur-md"
      aria-label="Main"
    >
      <div className="mx-auto flex max-w-md items-stretch justify-around safe-pb px-2 pt-1">
        {items.map(({ to, label, icon: Icon }) => {
          const active = pathname === to || pathname.startsWith(to + "/");
          return (
            <Link
              key={to}
              to={to}
              className={cn(
                "flex min-h-12 min-w-[4.5rem] flex-1 flex-col items-center justify-center gap-0.5 rounded-[var(--radius-md)] px-2 py-1.5 text-[11px] font-medium transition-colors",
                active ? "text-fg" : "text-subtle hover:text-muted",
              )}
            >
              <Icon
                className={cn("size-5", active ? "text-fg" : "text-subtle")}
                strokeWidth={active ? 2.25 : 1.75}
              />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
