import { useEffect, useRef, type ReactNode } from "react";
import { Lock } from "lucide-react";
import { clearPredictorSearch, getPredictorSearch, persistPredictorSearch, type PredictorSearch } from "@/lib/predictorIntent";
import { trackEvent } from "@/lib/analytics";
import { useOpenLogin, useSignedIn } from "@/lib/loginGate";
import { captureLeadFromUser } from "@/api/leads";
import { useAuthStore } from "@/store/AuthStore";

/** Roles whose tool use is worth a counsellor's call (not counsellors, ProBuddies or school students). */
const STUDENT_ROLES = new Set(["student", "user", "mbaStudent"]);

interface LoginGateProps {
  /** Analytics name of the tool, e.g. "cat_percentile_predictor". */
  tool: string;
  /** What the student searched: saved so the counsellor sees it on the lead. */
  search?: PredictorSearch;
  title?: string;
  message?: string;
  button?: string;
  /** The result. Shown blurred behind the lock until the student signs in. */
  children: ReactNode;
  className?: string;
  /** Skip the lock: the student already gave a verified-enough number on this tool. */
  unlocked?: boolean;
}

/**
 * Wrap a tool's result: signed in → the result; otherwise the result blurred
 * under a "Log in free to see your result" card. Use only around content that
 * appears after the student acts (it is blurred, not removed); for content in
 * the prerendered page, render a placeholder instead of the real thing.
 */
export default function LoginGate({
  tool,
  search,
  title = "Log in free to see your result",
  message = "Verify your mobile number with a one-time code. It takes 20 seconds and your result opens right here.",
  button = "Log in with OTP",
  children,
  className = "",
  unlocked = false,
}: LoginGateProps) {
  const authed = useSignedIn();
  const signedIn = authed || unlocked;
  const openLogin = useOpenLogin(tool);
  const shown = useRef(false);
  const role = useAuthStore((s) => s.role);
  const userId = useAuthStore((s) => s.userId);
  const sentFor = useRef<string | null>(null);

  // A signed-in student used a tool: add this search to their lead, so a
  // counsellor sees a returning student's fresh intent (the backend appends
  // it to the existing lead, or creates one for accounts that predate lead
  // capture). Once per search; the stored search is then cleared so it is
  // never attached to someone else's lead on a shared device.
  useEffect(() => {
    if (!authed || !userId || !role || !STUDENT_ROLES.has(role)) return;
    const s = search ?? getPredictorSearch();
    if (!s) return;
    const key = `${s.exam}|${s.tool}|${s.summary}`;
    if (sentFor.current === key) return;
    sentFor.current = key;
    persistPredictorSearch(s);
    captureLeadFromUser(useAuthStore.getState().user, userId, { update: true });
    clearPredictorSearch();
  }, [authed, userId, role, search]);

  useEffect(() => {
    if (signedIn || shown.current) return;
    shown.current = true;
    if (search) persistPredictorSearch(search);
    trackEvent("login_gate", { tool, action: "shown" });
  }, [signedIn, search, tool]);

  if (signedIn) return <>{children}</>;

  return (
    <div className={`relative ${className}`}>
      {/* inert: the blurred result can't be focused, clicked or shared (e.g. its WhatsApp link). */}
      <div aria-hidden inert className="pointer-events-none select-none blur-[6px]">
        {children}
      </div>
      <div className="absolute inset-0 z-10 flex items-start justify-center rounded-2xl bg-white/70 px-4 pt-6 sm:pt-10">
        <div className="w-full max-w-md rounded-2xl border border-[#2F43F2]/20 bg-white p-5 text-center shadow-lg">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#2F43F2]/10">
            <Lock className="h-5 w-5 text-[#2F43F2]" aria-hidden />
          </span>
          <p className="mt-3 font-[Poppins] text-[17px] font-semibold text-slate-900">{title}</p>
          <p className="mt-1.5 text-[13.5px] leading-6 text-slate-600">{message}</p>
          <button
            type="button"
            onClick={() => openLogin(search)}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2F43F2] px-5 py-3 text-[14px] font-semibold text-white hover:bg-[#2335d0]"
          >
            {button}
          </button>
        </div>
      </div>
    </div>
  );
}
