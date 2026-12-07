import { playSound } from "@/lib/forge/sounds";
import { cn } from "@/lib/utils";

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  className,
  sound = true,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  className?: string;
  /** Play UI click when a segment is chosen (default true). */
  sound?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex rounded-[var(--radius-lg)] border border-border bg-surface p-1",
        className,
      )}
      role="tablist"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              if (sound && opt.value !== value) playSound("click");
            }}
            onClick={() => {
              if (opt.value === value) return;
              onChange(opt.value);
            }}
            className={cn(
              "pressable min-h-10 flex-1 rounded-[var(--radius-md)] px-2 py-2 text-xs font-medium transition-colors sm:text-sm",
              active
                ? "bg-primary text-primary-fg shadow-sm"
                : "text-muted hover:text-fg",
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
