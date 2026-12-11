import { ArrowRight } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/AuthStore";
import { useSignedIn } from "@/lib/loginGate";
import { trackEvent } from "@/lib/analytics";
import { mockTestPath } from "@/lib/freeMockRoutes.mjs";

/**
 * Starts a free JEE Main / NEET mock. Signed in: straight into the player. Otherwise the
 * login opens and, once the student is in (after onboarding for a new account), the test starts.
 */
export default function StartMockButton({
  testId,
  label,
  variant = "primary",
  className = "",
}: {
  testId: string;
  label: string;
  variant?: "primary" | "secondary";
  className?: string;
}) {
  const signedIn = useSignedIn();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const to = mockTestPath(testId);

  const onClick = () => {
    trackEvent("free_mock_cta_click", { location: pathname, cta: label, test: testId, logged_in: signedIn });
    if (signedIn) {
      navigate(to);
      return;
    }
    // Drop leftovers of an abandoned flow (an /mba/ target, counsellor sign-up, promo) so this login lands in the test.
    useAuthStore.setState({ returnToPath: null, isCounselorSignupFlow: false, skipOnboardingForPromo: false });
    const { isLoginToggle, toggleLogin } = useAuthStore.getState();
    if (!isLoginToggle) toggleLogin(() => navigate(to));
  };

  const look =
    variant === "primary"
      ? "bg-[#2F43F2] text-white shadow-sm hover:bg-[#2335d0]"
      : "border border-slate-300 bg-white text-slate-900 hover:border-[#2F43F2]/50 hover:text-[#2F43F2]";
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-[14.5px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F43F2] ${look} ${className}`}
    >
      {label}
      <ArrowRight className="h-4 w-4" aria-hidden />
    </button>
  );
}
