import { useId, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, PhoneCall } from "lucide-react";
import LeadDialog from "@/components/Revamp/home/LeadDialog";
import { PartnerApply, PartnerLogo } from "./predictorPartnerEntries";
import {
  PARTNER_COPY,
  trackPartnerClick,
  usePartnerImpression,
  usePredictorPartners,
  type PartnerEntry,
  type PartnerPlacement,
  type PredictorStripExam,
} from "@/lib/predictorPartnerData";

/**
 * "We help you get admission": one compact row of colleges with an Apply
 * button each (cards scroll sideways on phones; at most 6 and a "See all"
 * link), at most ~170px tall on a phone so the content under it still starts
 * on the first screen.
 *
 * Used on the exam guides. The predictor pages show the same colleges in a
 * card in their hero instead (PredictorApplyCard). The colleges and the Apply
 * flows come from predictorPartnerEntries.
 *
 * Bundled data renders first (prerendered HTML has every college name and
 * link, no layout shift); live data replaces it when it arrives.
 */
export default function PredictorPartnerStrip({
  exam,
  page,
  className = "",
}: {
  exam: PredictorStripExam;
  /** Analytics / lead placement id, e.g. "jee_rank_predictor". */
  page: string;
  className?: string;
}) {
  const placement: PartnerPlacement = "strip";
  const entries = usePredictorPartners(exam);
  return (
    <StripShell
      exam={exam}
      page={page}
      placement={placement}
      count={entries.length}
      className={className}
      footer={entries.length === 0 ? <CounsellingCall exam={exam} page={page} placement={placement} /> : null}
    >
      {entries.length > 0 &&
        entries.map((e) => <CollegeCard key={e.key} entry={e} exam={exam} page={page} placement={placement} />)}
    </StripShell>
  );
}

function StripShell({
  exam,
  page,
  placement,
  count,
  className,
  children,
  footer,
}: {
  exam: PredictorStripExam;
  page: string;
  placement: PartnerPlacement;
  count: number;
  className: string;
  children?: ReactNode;
  footer?: ReactNode;
}) {
  const headingId = useId();
  const copy = PARTNER_COPY[exam];
  usePartnerImpression(exam, page, placement, count);

  return (
    <section
      aria-labelledby={headingId}
      data-testid="predictor-partner-strip"
      data-exam={exam}
      className={`rounded-2xl border border-[#E3E7F0] bg-white p-3 text-left shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-4 ${className}`}
    >
      <h2 id={headingId} className="font-[Poppins] text-[15px] font-semibold leading-snug text-[#0E1629] sm:text-[16px]">
        {copy.title}
      </h2>
      <div className="mt-1 flex items-center gap-3">
        <p className="min-w-0 flex-1 truncate text-[12px] leading-5 text-slate-600 sm:whitespace-normal sm:text-[13px]">{copy.subtitle}</p>
        {copy.seeAll && count > 0 && (
          <Link
            to={copy.seeAll.to}
            onClick={() => trackPartnerClick(exam, page, placement, "", "see_all")}
            className="relative inline-flex shrink-0 items-center gap-1 font-[Poppins] text-[13px] font-semibold text-[#2F43F2] after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[''] hover:underline"
          >
            {copy.seeAll.label}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        )}
      </div>
      {children && (
        <ul className="mt-3 flex snap-x gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">{children}</ul>
      )}
      {footer}
    </section>
  );
}

function CollegeCard({
  entry,
  exam,
  page,
  placement,
}: {
  entry: PartnerEntry;
  exam: PredictorStripExam;
  page: string;
  placement: PartnerPlacement;
}) {
  const onOpenPage = () => trackPartnerClick(exam, page, placement, entry.key, "college_page");
  return (
    <li className="w-[218px] shrink-0 snap-start lg:w-auto lg:min-w-[180px] lg:flex-1">
      <div className="flex h-full items-center gap-3 rounded-xl border border-[#EEF0F5] bg-[#FAFBFF] p-3">
        <Link
          to={entry.href}
          aria-hidden
          tabIndex={-1}
          onClick={onOpenPage}
          className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#EEF0F5] bg-white"
        >
          <PartnerLogo src={entry.logoUrl} mark={entry.mark} />
        </Link>
        <div className="min-w-0 flex-1">
          <Link
            to={entry.href}
            onClick={onOpenPage}
            title={entry.name}
            className="block truncate font-[Poppins] text-[13px] font-semibold leading-[18px] text-[#0E1629] hover:text-[#2F43F2]"
          >
            {entry.name}
          </Link>
          {entry.place && <p className="truncate text-[11.5px] leading-4 text-slate-500">{entry.place}</p>}
          <PartnerApply entry={entry} exam={exam} page={page} placement={placement} size="compact" />
        </div>
      </div>
    </li>
  );
}

/** No colleges to list: the free counselling call alone. */
export function CounsellingCall({ exam, page, placement }: { exam: PredictorStripExam; page: string; placement: PartnerPlacement }) {
  const [open, setOpen] = useState(false);
  const copy = PARTNER_COPY[exam];
  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setOpen(true);
          trackPartnerClick(exam, page, placement, "", "counselling");
        }}
        className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-[#2F43F2] px-4 font-[Poppins] text-[14px] font-semibold text-white transition-colors hover:bg-[#2335d0]"
      >
        <PhoneCall className="h-4 w-4" aria-hidden />
        Get a free counselling call
      </button>
      <span className="text-[12px] text-slate-500">Free, no login</span>
      {open && (
        <LeadDialog
          title={`Free ${copy.leadExam ?? ""} admission counselling`.replace(/\s+/g, " ")}
          subheading="Share your name and mobile. A ProCounsel counsellor will call you to plan your college list and admission, free."
          intent={`Predictor admission strip (${page}): ${copy.leadExam ?? exam} admission counselling`}
          formId={`predictor_strip_${page}`}
          course={copy.course}
          exam={copy.leadExam}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}
