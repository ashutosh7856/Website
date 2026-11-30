import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/AuthStore";
import { IS_PRERENDER } from "@/lib/clientReady";
import { persistPredictorSearch, type PredictorSearch } from "@/lib/predictorIntent";
import { trackEvent } from "@/lib/analytics";

/**
 * Free tools are open to read but their results need a login (phone + OTP), so
 * every student who uses a tool becomes a verified lead. See LoginGate.
 */

/**
 * True once the app has hydrated in a real browser. Module-level, so a gate
 * that mounts later (a tool result appears after the student submits) knows
 * at once: only components in the very first, hydrating render start false.
 */
let hydrated = false;

/**
 * Signed in = authenticated AND hydrated. The prerendered HTML and the first
 * client render always show the locked state, so they match (no hydration
 * error); a gate mounted after load never flashes the lock at a signed-in
 * student.
 */
export function useSignedIn(): boolean {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [ready, setReady] = useState(hydrated);
  useEffect(() => {
    if (IS_PRERENDER) return;
    hydrated = true;
    setReady(true);
  }, []);
  return ready && isAuthenticated;
}

/** For tests: forget that the app has hydrated. */
export function resetHydratedForTests() {
  hydrated = false;
}

/**
 * Opens the login dialog from a tool's lock. The search goes on the lead made
 * at login. Leftovers from an abandoned flow are cleared first, so this login
 * lands the student back on this page with the result open: an /mba/… target
 * from an earlier "Start free CAT prep" click (which would send an MBA student
 * into the app), and the counsellor-signup and promo flags (which would skip
 * the course/state onboarding and so leave the lead without them).
 */
export function useOpenLogin(tool: string) {
  const toggleLogin = useAuthStore((s) => s.toggleLogin);
  const isLoginToggle = useAuthStore((s) => s.isLoginToggle);
  return (search?: PredictorSearch) => {
    if (search) persistPredictorSearch(search);
    trackEvent("login_gate", { tool, action: "login_click" });
    useAuthStore.setState({ returnToPath: null, isCounselorSignupFlow: false, skipOnboardingForPromo: false });
    if (!isLoginToggle) toggleLogin();
  };
}
