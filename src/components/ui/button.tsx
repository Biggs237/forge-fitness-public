import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { playSound, type SoundKind } from "@/lib/forge/sounds";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "pressable inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-md)] text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-fg hover:opacity-90",
        secondary:
          "bg-surface-2 text-fg border border-border hover:bg-surface-3",
        outline:
          "border border-border-strong bg-transparent text-fg hover:bg-surface-2",
        ghost: "text-fg hover:bg-surface-2",
        danger:
          "bg-danger/15 text-danger border border-danger/30 hover:bg-danger/25",
        success:
          "bg-success/15 text-success border border-success/30 hover:bg-success/25",
      },
      size: {
        default: "h-11 px-4 py-2 min-h-11",
        sm: "h-9 rounded-[var(--radius-sm)] px-3 text-xs min-h-9",
        lg: "h-12 rounded-[var(--radius-lg)] px-6 text-base min-h-12",
        icon: "h-11 w-11 min-h-11 min-w-11",
        pill: "h-10 rounded-[var(--radius-pill)] px-4",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  /** UI sound on press. Default click; use none to silence. */
  sound?: SoundKind | "none";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      sound = "click",
      onClick,
      onPointerDown,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : "button";

    function triggerSound() {
      if (props.disabled || sound === "none") return;
      playSound(sound);
    }

    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        onPointerDown={(e) => {
          if (e.button === 0) triggerSound();
          onPointerDown?.(e);
        }}
        onClick={onClick}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";
