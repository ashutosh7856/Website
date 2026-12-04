import { useState, type ReactNode } from "react";
import { ExternalLink } from "lucide-react";
import QuickLeadForm from "@/components/leads/QuickLeadForm";
import DialogShell from "@/components/Revamp/home/DialogShell";
import { trackEvent } from "@/lib/analytics";
import { applicationsClosed, partnerApplicationIntent, type PartnerApplyTarget } from "@/lib/partnerApply";

/**
 * A partner college's Apply button. It opens a short form (name and mobile),
 * which creates an MBA lead for the college and programme, and then shows the
 * institute's application link (or its official website until the team adds
 * one). After the application deadline it shows "Applications closed" instead.
 */
export function PartnerApplyTrigger({
  slug,
  collegeName,
  programme,
  target,
  deadline,
  className,
  closedClassName,
  children,
  ariaLabel,
  formId,
  onOpen,
}: {
  slug: string;
  /** Shown in the form and sent as the lead's college. */
  collegeName: string;
  /** The programme the student clicked, or "All programmes". */
  programme: string;
  target: PartnerApplyTarget;
  /** keyDates.applicationDeadline: YYYY-MM-DD or YYYY-MM. */
  deadline?: string | null;
  className: string;
  /** Style for the "Applications closed" label; defaults to a muted pill. */
  closedClassName?: string;
  /** Button content, e.g. "Apply now" and an icon. */
  children: ReactNode;
  ariaLabel?: string;
  /** Analytics placement id, e.g. "partner_profile_hero". */
  formId: string;
  onOpen?: () => void;
}) {
  const [open, setOpen] = useState(false);

  if (applicationsClosed(deadline)) {
    return (
      <span
        className={
          closedClassName ??
          "inline-flex shrink-0 items-center justify-center rounded-xl bg-slate-100 px-4 py-2.5 text-[13px] font-semibold text-slate-500"
        }
      >
        Applications closed
      </span>
    );
  }

  return (
    <>
      <button
        type="button"
        className={`${className} cursor-pointer`}
        aria-label={ariaLabel}
        aria-haspopup="dialog"
        onClick={() => {
          setOpen(true);
          trackEvent("partner_apply_open", { college: slug, programme, location: formId });
          onOpen?.();
        }}
      >
        {children}
      </button>
      {open && (
        <DialogShell label={`Apply to ${collegeName}`} onClose={() => setOpen(false)}>
          <QuickLeadForm
            heading={`Apply to ${collegeName}`}
            subheading={
              programme === "All programmes"
                ? "Share your name and mobile. A ProCounsel counsellor will help you with the application, free. Next, you get the application link."
                : `${programme}. Share your name and mobile. A ProCounsel counsellor will help you with the application, free. Next, you get the application link.`
            }
            intent={partnerApplicationIntent(collegeName, programme)}
            formId={formId}
            course="MBA"
            college={collegeName}
            compact
            submitLabel="Continue to apply"
            afterSubmit={
              <a
                href={target.url}
                target="_blank"
                rel={target.sponsored ? "sponsored noopener noreferrer" : "noopener noreferrer"}
                onClick={() =>
                  trackEvent("partner_apply_click", {
                    college: slug,
                    programme: target.sponsored ? programme : "official website",
                  })
                }
                className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#2F43F2] px-5 font-[Poppins] text-[14px] font-semibold text-white hover:bg-[#2335d0]"
              >
                {target.sponsored ? `Open the ${collegeName} application` : `Go to the ${collegeName} website`}
                <ExternalLink className="h-4 w-4" aria-hidden />
              </a>
            }
            className="border-0 shadow-none"
          />
        </DialogShell>
      )}
    </>
  );
}
