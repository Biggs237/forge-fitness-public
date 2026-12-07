import type { ReactNode } from "react";
import {
  Outlet,
  createRootRoute,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useForgeStore } from "@/lib/forge/store";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1, viewport-fit=cover",
      },
      {
        name: "theme-color",
        content: "#121214",
      },
      {
        title: "Forge — Train. Fuel. Focus.",
      },
      {
        name: "description",
        content:
          "Clean bodyweight, dumbbell, and full-gym training with macros, mindfulness, and streaks.",
      },
      { name: "author", content: "Mahoney Digital" },
      { name: "creator", content: "Mahoney Digital" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/manifest.webmanifest" },
    ],
  }),
  component: RootComponent,
});

function RootComponent() {
  return (
    <RootDocument>
      <HydrateGate>
        <Outlet />
      </HydrateGate>
    </RootDocument>
  );
}

function HydrateGate({ children }: { children: ReactNode }) {
  const hydrateDone = useForgeStore((s) => s.hydrateDone);
  const setHydrateDone = useForgeStore((s) => s.setHydrateDone);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (useForgeStore.persist.hasHydrated()) {
      setHydrateDone();
    }
    const unsub = useForgeStore.persist.onFinishHydration(() => {
      setHydrateDone();
    });
    return unsub;
  }, [setHydrateDone]);

  if (!mounted || !hydrateDone) {
    return (
      <div className="app-shell flex min-h-dvh flex-col items-center justify-center gap-3 px-6">
        <div className="text-2xl font-semibold tracking-tight text-fg">Forge</div>
        <div className="text-sm text-muted">Loading your training log…</div>
      </div>
    );
  }

  return <>{children}</>;
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
