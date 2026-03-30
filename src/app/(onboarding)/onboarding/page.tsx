import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { OnboardingFlow } from "@/components/onboarding/onboarding-flow";

// ────────────────────────────────────────────────────────────────────────────
// Server component — reads session, passes initialStep + name to client flow
// ────────────────────────────────────────────────────────────────────────────

export default async function OnboardingPage() {
  const session = await getSession();

  if (!session) redirect("/login");
  if (session.onboardingCompleted) redirect("/dashboard");

  return (
    <OnboardingFlow
      initialStep={session.onboardingStep}
      initialName={session.name}
    />
  );
}
