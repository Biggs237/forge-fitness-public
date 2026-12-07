import type { ReactNode } from "react";
import { BottomNav } from "./bottom-nav";
import { cn } from "@/lib/utils";

const COMPANY_URL = "https://mahoneydigital.net";

export function AppShell({
  children,
  hideNav = false,
  className,
}: {
  children: ReactNode;
  hideNav?: boolean;
  className?: string;
}) {
  return (
    <div className="app-shell relative">
      <div
        className={cn(
          "min-h-dvh px-4 pt-4",
          hideNav ? "pb-6" : "pb-24",
          className,
        )}
      >
        {children}
        <p className="mt-8 pb-2 text-center text-[11px] leading-relaxed text-subtle">
          <a href={COMPANY_URL} className="hover:text-muted">
            A Mahoney Digital product
          </a>
          <span className="mt-1 block">Preview. Logs stay on this device.</span>
        </p>
      </div>
      {!hideNav && <BottomNav />}
    </div>
  );
}
