import { useEffect, useState } from "react";
import { PhoneCall } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import LeadDialog from "./LeadDialog";

/** Below this scroll depth the hero's own call button is on screen. */
const SHOW_AFTER_PX = 700;

/**
 * Phones only, home page: a "Talk to a counsellor" bar that appears once the
 * hero has scrolled away. Leaves room on the right for the site's chat bubble.
 */
export default function MobileCallBar() {
  const [shown, setShown] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > SHOW_AFTER_PX);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div
        className={`fixed inset-x-0 bottom-0 z-30 border-t border-[#E3E7F0] bg-white/95 px-3 py-2.5 shadow-[0_-6px_18px_rgba(15,23,42,0.08)] backdrop-blur transition-transform duration-300 md:hidden ${
          shown ? "translate-y-0" : "translate-y-full"
        }`}
        aria-hidden={!shown}
      >
        <div className="flex items-center gap-2 pr-[72px]">
          <button
            type="button"
            tabIndex={shown ? 0 : -1}
            onClick={() => {
              setOpen(true);
              trackEvent("home_tool_click", { exam: "all", tool: "counselling_call", location: "mobile_bar" });
            }}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#FA660F] px-3 font-[Poppins] text-[14px] font-semibold text-white cursor-pointer"
          >
            <PhoneCall className="h-4 w-4" aria-hidden="true" />
            Talk to a counsellor, free
          </button>
        </div>
      </div>
      {open && (
        <LeadDialog
          title="Get a free counselling call"
          subheading="Tell us your exam and what you need help with. A ProCounsel counsellor will call you back. Free."
          intent="Home page: mobile call bar"
          formId="home_mobile_bar"
          askCourse
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
