import { SceneHost } from "@/components/onboarding/SceneHost";

/**
 * Sign in, sign up and every onboarding step share one bakery scene, so moving
 * between steps animates the scene from one state to the next (like the
 * Figma prototype's smart animate) instead of reloading it.
 */
export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return <SceneHost>{children}</SceneHost>;
}
