import { useEffect, useState } from "react";
import { ChevronDown, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { demoEmbedUrl, demoVideoIdFor } from "@/lib/forge/demo-videos";
import { cn } from "@/lib/utils";

export function ExerciseDemo({
  exerciseId,
  exerciseName,
  pattern,
  className,
}: {
  exerciseId: string;
  exerciseName: string;
  pattern?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const videoId = demoVideoIdFor(exerciseId, pattern);

  // Collapse when switching exercises so the next clip isn't mid-play under a closed panel
  useEffect(() => {
    setOpen(false);
  }, [exerciseId]);

  return (
    <div className={cn("mt-3", className)}>
      <Button
        type="button"
        size="sm"
        variant="secondary"
        className="w-full justify-between"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span className="inline-flex items-center gap-2">
          <Play className="size-3.5" />
          {open ? "Hide demo" : "Watch demo"}
        </span>
        <ChevronDown
          className={cn(
            "size-4 text-muted transition-transform",
            open && "rotate-180",
          )}
        />
      </Button>

      {open && (
        <div className="mt-2 overflow-hidden rounded-[var(--radius-lg)] border border-border bg-bg">
          <div className="relative aspect-video w-full bg-surface-3">
            <iframe
              key={videoId}
              src={demoEmbedUrl(videoId)}
              title={`${exerciseName} form demo`}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="absolute inset-0 h-full w-full border-0"
            />
          </div>
          <p className="px-3 py-2 text-[11px] leading-snug text-subtle">
            Form reference for {exerciseName}. Match range of motion to your
            mobility — stop if anything hurts.
          </p>
        </div>
      )}
    </div>
  );
}
