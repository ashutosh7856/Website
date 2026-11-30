import { useAuthStore } from "@/store/AuthStore";
import { useClientReady } from "@/lib/clientReady";
import { persistPredictorSearch, type PredictorSearch } from "@/lib/predictorIntent";
import { trackEvent } from "@/lib/analytics";

/**
 * Free tools are open to read but their results need a login (phone + OTP), so
 * every student who uses a tool becomes a verified lead. See LoginGate.
 *
 * Signed in = authenticated AND hydrated: the prerendered HTML and the first
 * client render always show the locked state, so they match (no hydration
 * error), and a signed-in visitor sees the unlock a moment after load.
 */
export function useSignedIn(): boolean {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const ready = useClientReady();
  return ready && isAuthenticated;
}

/** Opens the login dialog; the search goes on the lead created at login. */
export function useOpenLogin(tool: string) {
  const toggleLogin = useAuthStore((s) => s.toggleLogin);
  const isLoginToggle = useAuthStore((s) => s.isLoginToggle);
  return (search?: PredictorSearch) => {
    if (search) persistPredictorSearch(search);
    trackEvent("login_gate", { tool, action: "login_click" });
    if (!isLoginToggle) toggleLogin();
  };
}
