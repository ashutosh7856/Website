import { Suspense, lazy, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PartnerApplyTrigger } from "@/components/mba-public/PartnerApplyDialog";
import LeadDialog from "@/components/Revamp/home/LeadDialog";
import { IS_PRERENDER } from "@/lib/clientReady";
import {
  PARTNER_COPY,
  trackPartnerClick,
  type PartnerEntry,
  type PartnerPlacement,
  type PredictorStripExam,
} from "@/lib/predictorPartnerData";

/**
 * The Apply control, logo and cover shared by the exam-guide strip
 * (PredictorPartnerStrip) and the predictor hero card (PredictorApplyCard).
 * The colleges themselves come from src/lib/predictorPartnerData.ts.
 */

const AbroadApplyBySlug = lazy(() => import("./AbroadApplyBySlug"));

/* Compact (32px on screen, 44px hit area): the strip and the swipe row stay short on phones. */
export const APPLY_COMPACT_CLASS =
  "group/apply relative mt-1 inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-[#182452] px-3 font-[Poppins] text-[12px] font-semibold text-white transition-colors duration-150 after:absolute after:-inset-x-1 after:-inset-y-1.5 after:content-[''] hover:bg-[#22316B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#182452]/40 focus-visible:ring-offset-1";
export const CLOSED_COMPACT_CLASS =
  "mt-1 inline-flex h-8 shrink-0 items-center rounded-lg bg-slate-100 px-3 font-[Poppins] text-[12px] font-semibold text-slate-500";
/* Full width (the panel cards): the navy "Apply with ProCounsel" of the study-abroad pages. */
export const APPLY_SOLID_CLASS =
  "group/apply inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#182452] px-4 font-[Poppins] text-[14px] font-semibold text-white transition-colors duration-150 hover:bg-[#22316B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#182452]/40 focus-visible:ring-offset-2 active:bg-[#141E45]";
export const CLOSED_SOLID_CLASS =
  "inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-slate-100 px-4 font-[Poppins] text-[14px] font-semibold text-slate-500";

function Arrow({ size }: { size: "sm" | "md" }) {
  return (
    <ArrowRight
      className={`${size === "sm" ? "h-3 w-3" : "h-4 w-4"} shrink-0 transition-transform duration-150 ease-out group-hover/apply:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover/apply:translate-x-0`}
      aria-hidden
    />
  );
}

/**
 * The Apply control for one college: the partner application form (MBA), the
 * call-back form with the college, course and exam (engineering, medical), or
 * the study-abroad application form.
 */
export function PartnerApply({
  entry,
  exam,
  page,
  placement,
  size,
  label: text,
}: {
  entry: PartnerEntry;
  exam: PredictorStripExam;
  page: string;
  placement: PartnerPlacement;
  size: "compact" | "solid";
  /** Button text; "Apply" (compact) or "Apply with ProCounsel" (solid) by default. */
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const copy = PARTNER_COPY[exam];
  const cls = size === "compact" ? APPLY_COMPACT_CLASS : APPLY_SOLID_CLASS;
  const closedCls = size === "compact" ? CLOSED_COMPACT_CLASS : CLOSED_SOLID_CLASS;
  const label: ReactNode = (
    <>
      {text ?? (size === "compact" ? "Apply" : "Apply with ProCounsel")}
      <Arrow size={size === "compact" ? "sm" : "md"} />
    </>
  );
  const track = () => trackPartnerClick(exam, page, placement, entry.key, "apply");
  const target = entry.apply;

  if (target.kind === "mba") {
    const direct = target.applyLinks.length === 1 ? target.applyLinks[0] : null;
    if (target.applyLinks.length > 1 || (!direct && !target.website)) {
      return (
        <Link to={`${entry.href}#apply`} onClick={track} className={cls} aria-label={`Apply to ${entry.name}`}>
          {label}
        </Link>
      );
    }
    return (
      <PartnerApplyTrigger
        slug={target.slug}
        collegeName={target.fullName}
        programme={direct ? direct.label : "All programmes"}
        target={direct ? { url: direct.url, sponsored: true } : { url: target.website!, sponsored: false }}
        deadline={target.deadline}
        formId={`predictor_strip_${page}`}
        className={cls}
        closedClassName={closedCls}
        ariaLabel={`Apply to ${entry.name}`}
        onOpen={track}
      >
        {label}
      </PartnerApplyTrigger>
    );
  }

  if (target.kind === "abroad") {
    return (
      <>
        <button
          type="button"
          aria-haspopup="dialog"
          aria-label={`Get help applying to ${entry.name}`}
          className={cls}
          onClick={() => {
            setOpen(true);
            track();
          }}
        >
          {label}
        </button>
        {open && (
          <Suspense fallback={null}>
            <AbroadApplyBySlug slug={target.slug} country={target.country} onClose={() => setOpen(false)} />
          </Suspense>
        )}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`Apply to ${entry.name}`}
        className={cls}
        onClick={() => {
          setOpen(true);
          track();
        }}
      >
        {label}
      </button>
      {open && (
        <LeadDialog
          title={`Get admission help: ${entry.name}`}
          subheading="Share your name and mobile. A ProCounsel counsellor will call you about admission and help you apply, free."
          intent={`Predictor admission strip (${page}): wants admission to ${entry.name}`}
          formId={`predictor_strip_${page}`}
          course={copy.course}
          exam={copy.leadExam}
          college={entry.name}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

/** Logo, or the initials when there is none or it fails to load (e.g. a 403 from storage). */
export function PartnerLogo({ src, mark, size = 40 }: { src: string | null; mark: string; size?: number }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <span aria-hidden className="font-[Poppins] text-[11px] font-bold tracking-wide text-[#2F43F2]">
        {mark}
      </span>
    );
  }
  return (
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      onError={() => {
        if (!IS_PRERENDER) setFailed(true);
      }}
      className="max-h-full max-w-full object-contain p-1"
    />
  );
}

/**
 * The campus photo, or a designed fallback when there is none or it fails:
 * a quiet brand-tinted surface with the college's initials set large and
 * faint, so a card without a photo still looks finished and stays light.
 */
export function PartnerCover({ src, name, mark }: { src: string | null; name: string; mark: string }) {
  const [failed, setFailed] = useState(false);
  if (src && !failed) {
    return (
      <img
        src={src}
        alt={`${name} campus`}
        loading="lazy"
        decoding="async"
        onError={() => {
          if (!IS_PRERENDER) setFailed(true);
        }}
        className="h-full w-full object-cover"
      />
    );
  }
  return (
    <div aria-hidden className="flex h-full w-full items-center justify-end overflow-hidden bg-[linear-gradient(135deg,#F1F4FF_0%,#E4E9FB_100%)] px-5">
      <span className="font-[Poppins] text-[56px] font-semibold leading-none tracking-[-0.02em] text-[#182452]/[0.07]">{mark}</span>
    </div>
  );
}
