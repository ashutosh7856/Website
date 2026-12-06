import { useState, type ReactNode } from "react";
import { BellRing, ExternalLink, FileText } from "lucide-react";
import QuickLeadForm from "@/components/leads/QuickLeadForm";
import DialogShell from "@/components/Revamp/home/DialogShell";

/**
 * Low-friction lead hooks for college and exam pages: "Get updates" and
 * "Brochure". Each opens the short name-and-mobile form (no login) and files an
 * MBA lead with what the student asked for. The brochure is the institute's
 * or exam body's own document, linked after the form; we never host it.
 */

const BUTTON =
  "inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-[13.5px] font-semibold text-slate-800 hover:border-[#2F43F2] hover:text-[#2F43F2] cursor-pointer";

function HookButton({
  label,
  icon,
  heading,
  subheading,
  intent,
  formId,
  exam,
  college,
  after,
}: {
  label: string;
  icon: ReactNode;
  heading: string;
  subheading: string;
  intent: string;
  formId: string;
  exam?: string;
  college?: string;
  after?: { url: string; label: string } | null;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={BUTTON} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        {icon}
        {label}
      </button>
      {open && (
        <DialogShell label={heading} onClose={() => setOpen(false)}>
          <QuickLeadForm
            heading={heading}
            subheading={subheading}
            intent={intent}
            formId={formId}
            course="MBA"
            exam={exam}
            college={college}
            compact
            submitLabel={after ? "Continue" : "Get updates"}
            afterSubmit={
              after ? (
                <a
                  href={after.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#2F43F2] px-5 font-[Poppins] text-[14px] font-semibold text-white hover:bg-[#2335d0]"
                >
                  {after.label}
                  <ExternalLink className="h-4 w-4" aria-hidden />
                </a>
              ) : null
            }
            className="border-0 shadow-none"
          />
        </DialogShell>
      )}
    </>
  );
}

/** "Get updates" and, when an official brochure exists, "Brochure", for one college or exam. */
export function LeadHooks({
  name,
  kind,
  slug,
  exam,
  brochure,
}: {
  /** "IIM Ahmedabad" or "XAT". */
  name: string;
  kind: "college" | "exam";
  slug: string;
  exam?: string;
  brochure: { url: string; title: string } | null;
}) {
  const college = kind === "college" ? name : undefined;
  return (
    <div className="flex flex-wrap gap-2">
      <HookButton
        label="Get updates"
        icon={<BellRing className="h-4 w-4" aria-hidden />}
        heading={kind === "college" ? `Get ${name} admission updates` : `Get ${name} exam updates`}
        subheading={
          kind === "college"
            ? "Application dates, cut-offs and interview calls: a ProCounsel counsellor will keep you posted and call you back. Free, no login."
            : "Registration, admit card, result and cut-off dates: a ProCounsel counsellor will keep you posted and call you back. Free, no login."
        }
        intent={`Get updates: ${name}`}
        formId={`${kind}_updates_${slug}`}
        exam={exam}
        college={college}
      />
      {brochure && (
        <HookButton
          label="Brochure"
          icon={<FileText className="h-4 w-4" aria-hidden />}
          heading={kind === "college" ? `${name} admission brochure` : `${name} information bulletin`}
          subheading="Share your name and mobile and open the official document. A ProCounsel counsellor can also walk you through it. Free, no login."
          intent={`Brochure: ${name}`}
          formId={`${kind}_brochure_${slug}`}
          exam={exam}
          college={college}
          after={{ url: brochure.url, label: kind === "college" ? "Open the official brochure" : "Open the official bulletin" }}
        />
      )}
    </div>
  );
}
