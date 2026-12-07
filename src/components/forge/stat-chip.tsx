import { cn } from "@/lib/utils";

export function StatChip({
  label,
  value,
  className,
}: {
  label: string;
  value: string | number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-lg)] border border-border bg-surface-2 px-3 py-2.5",
        className,
      )}
    >
      <div className="text-[11px] font-medium uppercase tracking-wide text-subtle">
        {label}
      </div>
      <div className="mt-0.5 text-lg font-semibold tabular tracking-tight text-fg">
        {value}
      </div>
    </div>
  );
}
