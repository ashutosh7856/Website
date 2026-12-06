import { Suspense, lazy, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, PhoneCall } from "lucide-react";
import { academicApi } from "@/api/academic";
import { PartnerApplyTrigger } from "@/components/mba-public/PartnerApplyDialog";
import LeadDialog from "@/components/Revamp/home/LeadDialog";
import { COLLEGES_SNAPSHOT } from "@/data/contentSnapshot";
import { MBA_COLLEGE_CARDS } from "@/data/mbaCollegeCards";
import type { AbroadCountryId } from "@/data/abroadUniversities";
import { ABROAD_STRIP_UNIVERSITIES, MEDICAL_PARTNERS, type StripCollegeEntry } from "@/data/predictorPartners";
import { STRIP_MAX_SHOWN as MAX_SHOWN, engineeringCollegesFor, initialsOf } from "@/lib/predictorPartners";
import { abroadCountry, UNIVERSITIES_PATH } from "@/lib/abroadCountries";
import { trackEvent } from "@/lib/analytics";
import { IS_PRERENDER } from "@/lib/clientReady";
import { usePartnerList } from "@/lib/partnerLinks";
import type { CollegeApiResponse } from "@/types/academic";

const AbroadApplyBySlug = lazy(() => import("./AbroadApplyBySlug"));

/**
 * "We help you get admission": the first block under the hero of every
 * predictor page, above the tool, so a visitor who came for a prediction sees
 * at once that ProCounsel gets students admitted. One compact row (cards
 * scroll sideways on phones; at most 6 and a "See all" link), at most ~170px
 * tall on a phone so the form still starts on the first screen.
 *
 * Colleges by exam:
 * - mba (CAT / IIM tools): the partner colleges (admin panel list, bundled
 *   list as fallback). Apply opens the partner application form (MBA lead).
 * - jee / mhtcet: featured engineering colleges (GET /api/featured_colleges/all,
 *   seeded by COLLEGES_SNAPSHOT), those accepting the page's exam first.
 *   Apply opens the call-back form with the college, course and exam.
 * - neet: MEDICAL_PARTNERS (src/data/predictorPartners.ts). Empty today, so
 *   the strip offers the free counselling call only.
 * - abroad: a few universities from the study-abroad lists; Apply opens the
 *   study-abroad application form (study-abroad desk).
 *
 * Bundled data renders first (prerendered HTML has every college name and
 * link, no layout shift); live data replaces it when it arrives. Never on the
 * home page or hub pages (src/test/predictorPartnerStrip.test.tsx).
 */

export type PredictorStripExam = "neet" | "jee" | "mhtcet" | "mba" | "abroad";

interface ExamCopy {
  title: string;
  subtitle: string;
  seeAll: { to: string; label: string } | null;
  /** Sent with call-back leads (interestedCourseName / interestedExamName). */
  course?: string;
  leadExam?: string;
}

const COPY: Record<PredictorStripExam, ExamCopy> = {
  mba: {
    title: "We help you get admission",
    subtitle: "Applications are open at our partner colleges. We help you apply, free.",
    seeAll: { to: "/mba-colleges", label: "See all" },
    course: "MBA",
    leadExam: "CAT",
  },
  jee: {
    title: "We help you get admission",
    subtitle: "Engineering colleges across India. We help you apply, free.",
    seeAll: { to: "/colleges", label: "See all" },
    course: "Engineering (B.Tech)",
    leadExam: "JEE Main",
  },
  mhtcet: {
    title: "We help you get admission",
    subtitle: "Engineering colleges in Maharashtra. We help you apply, free.",
    seeAll: { to: "/colleges", label: "See all" },
    course: "Engineering (B.Tech)",
    leadExam: "MHT-CET",
  },
  neet: {
    title: "We help you get admission",
    subtitle: "MBBS and BDS: we plan your college list, MCC and state rounds and choice filling, free.",
    seeAll: null,
    course: "Medical (MBBS/BDS)",
    leadExam: "NEET",
  },
  abroad: {
    title: "We help you apply to universities abroad",
    subtitle: "Universities in the UK, USA, Australia and Ireland. We help you apply, free.",
    seeAll: { to: UNIVERSITIES_PATH, label: "See all" },
  },
};

/* Compact on screen (32px) with a 44px hit area: the strip must stay short on phones. */
const APPLY_CLASS =
  "group/apply relative mt-1 inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-[#182452] px-3 font-[Poppins] text-[12px] font-semibold text-white transition-colors duration-150 after:absolute after:-inset-x-1 after:-inset-y-1.5 after:content-[''] hover:bg-[#22316B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#182452]/40 focus-visible:ring-offset-1";
const CLOSED_CLASS =
  "mt-1 inline-flex h-8 shrink-0 items-center rounded-lg bg-slate-100 px-3 font-[Poppins] text-[12px] font-semibold text-slate-500";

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
  switch (exam) {
    case "mba":
      return <MbaStrip page={page} className={className} />;
    case "jee":
    case "mhtcet":
      return <EngineeringStrip exam={exam} page={page} className={className} />;
    case "neet":
      return <NeetStrip page={page} className={className} />;
    case "abroad":
      return <AbroadStrip page={page} className={className} />;
  }
}

/* ------------------------------------------------------------------ shell */

function StripShell({
  exam,
  page,
  count,
  className,
  children,
  footer,
}: {
  exam: PredictorStripExam;
  page: string;
  /** Colleges listed (for the impression event). */
  count: number;
  className: string;
  children?: ReactNode;
  footer?: ReactNode;
}) {
  const headingId = useId();
  const copy = COPY[exam];
  const seen = useRef(false);
  useEffect(() => {
    if (seen.current) return;
    seen.current = true;
    trackEvent("predictor_partner_strip_view", { exam, page, colleges: count });
  }, [exam, page, count]);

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
            onClick={() => trackEvent("predictor_partner_strip_click", { exam, page, college: "", target: "see_all" })}
            className="relative inline-flex shrink-0 items-center gap-1 font-[Poppins] text-[13px] font-semibold text-[#2F43F2] after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[''] hover:underline"
          >
            {copy.seeAll.label}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        )}
      </div>
      {children && (
        <ul className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">{children}</ul>
      )}
      {footer}
    </section>
  );
}

function CollegeCard({
  name,
  place,
  href,
  mark,
  logoUrl,
  onOpenPage,
  apply,
}: {
  name: string;
  place: string | null;
  href: string;
  /** Initials (or a country code) when there is no logo. */
  mark: string;
  logoUrl: string | null;
  onOpenPage: () => void;
  apply: ReactNode;
}) {
  return (
    <li className="w-[218px] shrink-0 lg:w-auto lg:min-w-[180px] lg:flex-1">
      <div className="flex h-full items-center gap-3 rounded-xl border border-[#EEF0F5] bg-[#FAFBFF] p-3">
        <Link
          to={href}
          aria-hidden
          tabIndex={-1}
          onClick={onOpenPage}
          className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#EEF0F5] bg-white"
        >
          <Logo src={logoUrl} mark={mark} />
        </Link>
        <div className="min-w-0 flex-1">
          <Link
            to={href}
            onClick={onOpenPage}
            title={name}
            className="block truncate font-[Poppins] text-[13px] font-semibold leading-[18px] text-[#0E1629] hover:text-[#2F43F2]"
          >
            {name}
          </Link>
          {place && <p className="truncate text-[11.5px] leading-4 text-slate-500">{place}</p>}
          {apply}
        </div>
      </div>
    </li>
  );
}

/** Logo, or the initials when there is none or it fails to load (e.g. a 403 from storage). */
function Logo({ src, mark }: { src: string | null; mark: string }) {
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
      width={40}
      height={40}
      loading="lazy"
      decoding="async"
      onError={() => {
        if (!IS_PRERENDER) setFailed(true);
      }}
      className="max-h-full max-w-full object-contain p-1"
    />
  );
}

/* -------------------------------------------------------- call-back lead */

/**
 * Apply for one college (engineering / medical): the site's call-back form
 * (QuickLeadForm → captureLead) with the college, course and exam; the page
 * path goes into the lead remarks.
 */
function CollegeLeadApply({ exam, page, college }: { exam: PredictorStripExam; page: string; college: StripCollegeEntry }) {
  const [open, setOpen] = useState(false);
  const copy = COPY[exam];
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`Apply to ${college.name}`}
        className={APPLY_CLASS}
        onClick={() => {
          setOpen(true);
          trackEvent("predictor_partner_strip_click", { exam, page, college: college.id, target: "apply" });
        }}
      >
        Apply
        <ArrowRight className="h-3 w-3 transition-transform duration-150 group-hover/apply:translate-x-0.5 motion-reduce:group-hover/apply:translate-x-0" aria-hidden />
      </button>
      {open && (
        <LeadDialog
          title={`Get admission help: ${college.name}`}
          subheading="Share your name and mobile. A ProCounsel counsellor will call you about admission and help you apply, free."
          intent={`Predictor admission strip (${page}): wants admission to ${college.name}`}
          formId={`predictor_strip_${page}`}
          course={copy.course}
          exam={copy.leadExam}
          college={college.name}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

/* --------------------------------------------------------------------- MBA */

function MbaStrip({ page, className }: { page: string; className: string }) {
  const partnerList = usePartnerList();
  const partners = useMemo(
    () =>
      partnerList
        .filter((p) => MBA_COLLEGE_CARDS[p.slug])
        .sort(
          (a, b) =>
            Number(a.applyLinks.length === 0) - Number(b.applyLinks.length === 0) ||
            MBA_COLLEGE_CARDS[a.slug].shortName.localeCompare(MBA_COLLEGE_CARDS[b.slug].shortName),
        )
        .slice(0, MAX_SHOWN),
    [partnerList],
  );
  if (!partners.length) return null;

  return (
    <StripShell exam="mba" page={page} count={partners.length} className={className}>
      {partners.map((p) => {
        const card = MBA_COLLEGE_CARDS[p.slug];
        const href = `/mba-colleges/${p.slug}`;
        const direct = p.applyLinks.length === 1 ? p.applyLinks[0] : null;
        const track = (target: "apply" | "college_page") =>
          trackEvent("predictor_partner_strip_click", { exam: "mba", page, college: p.slug, target });
        const apply =
          p.applyLinks.length > 1 || (!direct && !card.website) ? (
            <Link to={`${href}#apply`} onClick={() => track("apply")} className={APPLY_CLASS} aria-label={`Apply to ${card.shortName}`}>
              Apply
              <ArrowRight className="h-3 w-3 transition-transform duration-150 group-hover/apply:translate-x-0.5 motion-reduce:group-hover/apply:translate-x-0" aria-hidden />
            </Link>
          ) : (
            <PartnerApplyTrigger
              slug={p.slug}
              collegeName={card.name}
              programme={direct ? direct.label : "All programmes"}
              target={direct ? { url: direct.url, sponsored: true } : { url: card.website!, sponsored: false }}
              deadline={card.deadline}
              formId={`predictor_strip_${page}`}
              className={APPLY_CLASS}
              closedClassName={CLOSED_CLASS}
              ariaLabel={`Apply to ${card.shortName}`}
              onOpen={() => track("apply")}
            >
              Apply
              <ArrowRight className="h-3 w-3 transition-transform duration-150 group-hover/apply:translate-x-0.5 motion-reduce:group-hover/apply:translate-x-0" aria-hidden />
            </PartnerApplyTrigger>
          );
        return (
          <CollegeCard
            key={p.slug}
            name={card.shortName}
            place={card.city && !card.shortName.includes(card.city) ? card.city : null}
            href={href}
            mark={initialsOf(card.shortName)}
            logoUrl={p.logoUrl}
            onOpenPage={() => track("college_page")}
            apply={apply}
          />
        );
      })}
    </StripShell>
  );
}

/* ------------------------------------------------------------- engineering */

const ENGINEERING_SEED = COLLEGES_SNAPSHOT as unknown as CollegeApiResponse[];

function EngineeringStrip({ exam, page, className }: { exam: "jee" | "mhtcet"; page: string; className: string }) {
  // Same query as the home page's college list: the snapshot first (in the
  // prerendered HTML), then the live list.
  const { data } = useQuery({
    queryKey: ["revamp-colleges"],
    queryFn: () => academicApi.getColleges(),
    staleTime: 5 * 60 * 1000,
    initialData: ENGINEERING_SEED.length ? ENGINEERING_SEED : undefined,
    initialDataUpdatedAt: 0,
    retry: 1,
  });
  const colleges = useMemo(() => {
    const live = Array.isArray(data) ? engineeringCollegesFor(exam, data) : [];
    return live.length ? live : engineeringCollegesFor(exam, ENGINEERING_SEED);
  }, [data, exam]);
  if (!colleges.length) return <CallOnlyStrip exam={exam} page={page} className={className} />;

  return (
    <StripShell exam={exam} page={page} count={colleges.length} className={className}>
      {colleges.map((c) => (
        <CollegeCard
          key={c.id}
          name={c.name}
          place={c.place}
          href={c.href}
          mark={initialsOf(c.name)}
          logoUrl={c.logoUrl}
          onOpenPage={() => trackEvent("predictor_partner_strip_click", { exam, page, college: c.id, target: "college_page" })}
          apply={<CollegeLeadApply exam={exam} page={page} college={c} />}
        />
      ))}
    </StripShell>
  );
}

/* -------------------------------------------------------------------- NEET */

function NeetStrip({ page, className }: { page: string; className: string }) {
  const colleges = MEDICAL_PARTNERS.slice(0, MAX_SHOWN);
  if (!colleges.length) return <CallOnlyStrip exam="neet" page={page} className={className} />;
  return (
    <StripShell exam="neet" page={page} count={colleges.length} className={className} footer={<CounsellingCall exam="neet" page={page} />}>
      {colleges.map((c) => (
        <CollegeCard
          key={c.id}
          name={c.name}
          place={c.place}
          href={c.href}
          mark={initialsOf(c.name)}
          logoUrl={c.logoUrl}
          onOpenPage={() => trackEvent("predictor_partner_strip_click", { exam: "neet", page, college: c.id, target: "college_page" })}
          apply={<CollegeLeadApply exam="neet" page={page} college={c} />}
        />
      ))}
    </StripShell>
  );
}

/** No colleges to list: the strip is the free counselling call alone. */
function CallOnlyStrip({ exam, page, className }: { exam: PredictorStripExam; page: string; className: string }) {
  return <StripShell exam={exam} page={page} count={0} className={className} footer={<CounsellingCall exam={exam} page={page} />} />;
}

function CounsellingCall({ exam, page }: { exam: PredictorStripExam; page: string }) {
  const [open, setOpen] = useState(false);
  const copy = COPY[exam];
  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setOpen(true);
          trackEvent("predictor_partner_strip_click", { exam, page, college: "", target: "counselling" });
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

/* ------------------------------------------------------------ study abroad */

function AbroadStrip({ page, className }: { page: string; className: string }) {
  const [applying, setApplying] = useState<{ slug: string; country: AbroadCountryId } | null>(null);
  const universities = ABROAD_STRIP_UNIVERSITIES.slice(0, MAX_SHOWN);
  return (
    <StripShell
      exam="abroad"
      page={page}
      count={universities.length}
      className={className}
      footer={
        applying && (
          <Suspense fallback={null}>
            <AbroadApplyBySlug slug={applying.slug} country={applying.country} onClose={() => setApplying(null)} />
          </Suspense>
        )
      }
    >
      {universities.map((u) => {
        const country = abroadCountry(u.country);
        const key = `${u.country}:${u.slug}`;
        return (
          <CollegeCard
            key={key}
            name={u.name}
            place={country?.name ?? null}
            href={country ? `${country.path}/${u.slug}` : UNIVERSITIES_PATH}
            mark={country?.short ?? ""}
            logoUrl={null}
            onOpenPage={() => trackEvent("predictor_partner_strip_click", { exam: "abroad", page, college: key, target: "college_page" })}
            apply={
              <button
                type="button"
                aria-haspopup="dialog"
                aria-label={`Get help applying to ${u.name}`}
                className={APPLY_CLASS}
                onClick={() => {
                  setApplying({ slug: u.slug, country: u.country });
                  trackEvent("predictor_partner_strip_click", { exam: "abroad", page, college: key, target: "apply" });
                }}
              >
                Apply
                <ArrowRight className="h-3 w-3 transition-transform duration-150 group-hover/apply:translate-x-0.5 motion-reduce:group-hover/apply:translate-x-0" aria-hidden />
              </button>
            }
          />
        );
      })}
    </StripShell>
  );
}
