import { cn } from "@/lib/utils";
import type { Profile } from "@/lib/forge/types";

export function ProfileAvatar({
  profile,
  size = "md",
  className,
}: {
  profile: Pick<Profile, "name" | "photoHue" | "photoDataUrl">;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const dim =
    size === "sm" ? "size-9 text-sm" : size === "lg" ? "size-16 text-xl" : "size-14 text-lg";

  if (profile.photoDataUrl) {
    return (
      <img
        src={profile.photoDataUrl}
        alt={`${profile.name} profile`}
        className={cn(
          "shrink-0 rounded-[var(--radius-xl)] border border-border object-cover",
          dim,
          className,
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-[var(--radius-xl)] border border-border font-semibold text-fg",
        dim,
        className,
      )}
      style={{
        background: `hsl(${profile.photoHue ?? 28} 18% 20%)`,
      }}
      aria-hidden
    >
      {profile.name.slice(0, 1).toUpperCase()}
    </div>
  );
}
