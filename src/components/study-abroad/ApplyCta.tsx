import { ArrowRight } from "lucide-react";

/**
 * The study-abroad "apply" action, one label and one look everywhere: university
 * cards, the university page and its phone bar. It opens the enquiry dialog
 * (AbroadApplyDialog); the caller records the analytics event.
 *
 * - solid: brand navy, the page's one primary action (university page aside,
 *   phone bar). The arrow moves 2px on hover; nothing glows.
 * - quiet: a text action for cards, so a grid of 24 is not 24 loud buttons.
 */
export const APPLY_LABEL = "Apply with ProCounsel";

const SOLID =
  "group/apply inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#182452] font-[Poppins] font-semibold text-white transition-colors duration-150 hover:bg-[#22316B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#182452]/40 focus-visible:ring-offset-2 active:bg-[#141E45]";
const QUIET =
  "group/apply relative z-10 inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg font-[Poppins] text-[13.5px] font-semibold text-[#182452] transition-colors duration-150 hover:text-[#2F43F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#182452]/40";

export function ApplyCta({
  universityName,
  onClick,
  variant = "solid",
  className = "",
  label = APPLY_LABEL,
  namedForUniversity = true,
}: {
  universityName: string;
  onClick: () => void;
  variant?: "solid" | "quiet";
  className?: string;
  label?: string;
  /** Name the button "Get help applying to <university>". Off for a second copy on the same page (the phone bar). */
  namedForUniversity?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      aria-label={namedForUniversity ? `Get help applying to ${universityName}` : undefined}
      className={`${variant === "solid" ? SOLID : QUIET} ${className}`}
    >
      {label}
      <ArrowRight
        className="h-4 w-4 shrink-0 transition-transform duration-150 ease-out group-hover/apply:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover/apply:translate-x-0"
        aria-hidden
      />
    </button>
  );
}
