import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useForgeStore } from "@/lib/forge/store";

export const Route = createFileRoute("/")({
  component: IndexRedirect,
});

function IndexRedirect() {
  const onboardingComplete = useForgeStore((s) => s.onboardingComplete);
  const activeProfileId = useForgeStore((s) => s.activeProfileId);

  if (!onboardingComplete || !activeProfileId) {
    return <Navigate to="/onboarding" />;
  }
  return <Navigate to="/train" />;
}
