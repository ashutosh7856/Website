import type { ReactNode } from "react";
import {
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  FileCheck2,
  Handshake,
  IndianRupee,
  MapPin,
  PhoneCall,
  TrendingUp,
  Users,
} from "lucide-react";
import QuickLeadForm from "@/components/leads/QuickLeadForm";
import {
  Byline,
  Cite,
  Container,
  Crumbs,
  VerifiedNote,
} from "@/components/mba-public/MbaPublicUi";
import type { OfficialSource } from "@/api/mba";
import type { PartnerApplyLink, PartnerPhoto } from "@/data/partnerColleges";
import type { Crumb } from "@/lib/mbaPublic";
import { applicationsClosed } from "@/lib/partnerApply";
import { PartnerApplyTrigger } from "@/components/mba-public/PartnerApplyDialog";

/**
 * The visual layer of a partner (tie-up) college page: cover photo and logo,
 * key numbers, programme cards, a selection timeline, approvals, a photo
 * gallery and a sticky Apply bar on phones. Every figure still comes from the
 * page's verified data; photos are the institute's own, uploaded by the team.
 */

/** "IIMS" from "IIMS Pune"; "MU" from "Masters' Union" — for the cover and logo placeholders. */
function initials(shortName: string): string {
  const words = shortName
    .replace(/[^A-Za-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  const caps = words.find((w) => /^[A-Z]{2,6}$/.test(w));
  if (caps) return caps;
  return words
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

const APPLY_CLASS = {
  primary:
    "inline-flex items-center gap-2 rounded-xl bg-[#2F43F2] px-5 py-3 text-[14px] font-semibold text-white shadow-sm hover:bg-[#2335d0]",
  bar: "inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#2F43F2] px-4 py-3 text-[14px] font-semibold text-white",
  small:
    "inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#2F43F2] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[#2335d0]",
} as const;

const CLOSED_CLASS = {
  primary: "inline-flex items-center rounded-xl bg-slate-100 px-5 py-3 text-[14px] font-semibold text-slate-500",
  bar: "inline-flex flex-1 items-center justify-center rounded-xl bg-slate-100 px-4 py-3 text-[14px] font-semibold text-slate-500",
  small: "inline-flex shrink-0 items-center rounded-lg bg-slate-100 px-3.5 py-2 text-[13px] font-semibold text-slate-500",
} as const;

/**
 * Apply for one programme: our short form first (the lead reaches the MBA
 * desk), then the institute's own application link (rel="sponsored").
 */
export function PartnerApplyButton({
  college,
  collegeName,
  link,
  label,
  deadline,
  variant = "small",
}: {
  college: string;
  collegeName: string;
  link: PartnerApplyLink;
  label: string;
  deadline?: string | null;
  variant?: "primary" | "small" | "bar";
}) {
  return (
    <PartnerApplyTrigger
      slug={college}
      collegeName={collegeName}
      programme={link.label}
      target={{ url: link.url, sponsored: true }}
      deadline={deadline}
      formId={`partner_profile_${variant}`}
      className={APPLY_CLASS[variant]}
      closedClassName={CLOSED_CLASS[variant]}
      ariaLabel={`${label}: ${link.label}`}
    >
      {label}
      <ArrowRight className="h-3.5 w-3.5" aria-hidden />
    </PartnerApplyTrigger>
  );
}

/**
 * The page's main Apply action. One application link: the form, then that
 * link. Several: jump to the per-programme list. None yet: the form, then the
 * official website (not rel="sponsored").
 */
function ApplyNow({
  slug,
  collegeName,
  applyLinks,
  website,
  deadline,
  variant,
}: {
  slug: string;
  collegeName: string;
  applyLinks: PartnerApplyLink[];
  website: string | null;
  deadline: string | null;
  variant: "primary" | "bar";
}) {
  if (applyLinks.length === 1) {
    return (
      <PartnerApplyButton college={slug} collegeName={collegeName} link={applyLinks[0]} label="Apply now" deadline={deadline} variant={variant} />
    );
  }
  if (applyLinks.length > 1 && !applicationsClosed(deadline)) {
    return (
      <a href="#apply" className={APPLY_CLASS[variant]}>
        Apply now
        <ArrowRight className="h-4 w-4" aria-hidden />
      </a>
    );
  }
  if (!website && applyLinks.length === 0) return null;
  return (
    <PartnerApplyTrigger
      slug={slug}
      collegeName={collegeName}
      programme="All programmes"
      target={{ url: website ?? applyLinks[0].url, sponsored: !website }}
      deadline={deadline}
      formId={`partner_profile_${variant}`}
      className={APPLY_CLASS[variant]}
      closedClassName={CLOSED_CLASS[variant]}
    >
      Apply now
      <ArrowRight className="h-4 w-4" aria-hidden />
    </PartnerApplyTrigger>
  );
}

export function PartnerHero({
  crumbs,
  slug,
  shortName,
  fullName,
  location,
  title,
  answer,
  updated,
  coverUrl,
  logoUrl,
  applyLinks,
  website,
  deadline,
  leadFormId,
  actions,
}: {
  crumbs: Crumb[];
  slug: string;
  shortName: string;
  fullName: string;
  location: string;
  title: string;
  answer: ReactNode;
  updated: string;
  coverUrl: string | null;
  logoUrl: string | null;
  applyLinks: PartnerApplyLink[];
  /** Official website: where "Apply now" goes until an application link is added. */
  website: string | null;
  /** keyDates.applicationDeadline: Apply turns into "Applications closed" after it. */
  deadline: string | null;
  leadFormId: string;
  /** Secondary actions (counsellor, compare, official site). */
  actions: ReactNode;
}) {
  const mark = initials(shortName);
  return (
    <section className="border-b border-slate-200 bg-white">
      <Container className="pb-9 pt-6 md:pb-12 md:pt-8">
        <Crumbs items={crumbs} />
        <div className="relative mt-5">
          <div className="relative h-[190px] overflow-hidden rounded-3xl sm:h-[260px] lg:h-[320px]">
            {coverUrl ? (
              <img
                src={coverUrl}
                alt={`${fullName} campus`}
                className="h-full w-full object-cover"
                width={1600}
                height={700}
                fetchPriority="high"
                decoding="async"
              />
            ) : (
              <div
                aria-hidden
                className="flex h-full w-full items-center justify-end bg-gradient-to-br from-[#16206b] via-[#2F43F2] to-[#6f7cff] pr-6 sm:pr-12"
              >
                <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:22px_22px]" />
                <span className="relative select-none font-[Poppins] text-[88px] font-bold leading-none text-white/15 sm:text-[150px]">
                  {mark}
                </span>
              </div>
            )}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/55 to-transparent" />
            <div className="absolute left-4 right-4 top-4 flex flex-wrap items-center gap-2 sm:bottom-5 sm:left-[148px] sm:top-auto">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3 py-1 text-[12px] font-semibold text-white shadow">
                <Handshake className="h-3.5 w-3.5" aria-hidden />
                ProCounsel partner
              </span>
              {location && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-[12px] font-medium text-slate-800">
                  <MapPin className="h-3.5 w-3.5" aria-hidden />
                  {location}
                </span>
              )}
            </div>
          </div>
          <div className="absolute -bottom-9 left-4 flex h-[76px] w-[76px] items-center justify-center overflow-hidden rounded-2xl bg-white shadow-lg ring-4 ring-white sm:-bottom-11 sm:left-6 sm:h-[108px] sm:w-[108px]">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={`${shortName} logo`}
                className="h-full w-full object-contain p-1.5"
                width={216}
                height={216}
              />
            ) : (
              <span className="font-[Poppins] text-[22px] font-bold text-[#2F43F2] sm:text-[30px]">
                {mark}
              </span>
            )}
          </div>
        </div>

        <div className="mt-12 sm:mt-14 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-10">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2F43F2]">
              {fullName}
            </p>
            <h1 className="mt-2 max-w-3xl font-[Poppins] text-[27px] font-semibold leading-tight sm:text-[34px]">
              {title}
            </h1>
            <div className="mt-4 max-w-3xl text-[15px] leading-7 text-slate-700">
              {answer}
            </div>
            <Byline className="mt-4" updated={updated} />
            <VerifiedNote className="ml-0 mt-1 sm:ml-4 sm:mt-0" />
            <p className="mt-4 flex max-w-3xl items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-[13px] leading-6 text-emerald-900">
              <Handshake className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <span>
                <strong className="font-semibold">
                  ProCounsel partner institute.
                </strong>{" "}
                We work with {shortName} and can help you apply. The facts on
                this page still come only from the institute&rsquo;s own
                documents.
              </span>
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <ApplyNow slug={slug} collegeName={fullName} applyLinks={applyLinks} website={website} deadline={deadline} variant="primary" />
              {actions}
            </div>
          </div>
          <aside
            id="partner-help"
            aria-label={`Get help applying to ${shortName}`}
            className="mt-6 scroll-mt-24 lg:mt-0"
          >
            <QuickLeadForm
              intent={`${shortName} admission enquiry`}
              course="MBA"
              exam="CAT"
              formId={leadFormId}
              heading={`Get help applying to ${shortName}`}
              subheading="A ProCounsel counsellor will call you back about eligibility, fees and the application. Free, no login needed."
            />
          </aside>
        </div>
      </Container>
    </section>
  );
}

export interface KeyStat {
  label: string;
  value: string;
  hint?: string | null;
  icon: "fee" | "seats" | "salary" | "exams" | "deadline";
}

const STAT_ICONS = {
  fee: IndianRupee,
  seats: Users,
  salary: TrendingUp,
  exams: FileCheck2,
  deadline: CalendarClock,
};

export function KeyStats({
  stats,
  label,
}: {
  stats: KeyStat[];
  label: string;
}) {
  if (!stats.length) return null;
  return (
    <section aria-label={label}>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {stats.map((s) => {
          const Icon = STAT_ICONS[s.icon];
          return (
            <li
              key={s.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF0FF] text-[#2F43F2]">
                <Icon className="h-4.5 w-4.5" aria-hidden />
              </span>
              <p className="mt-3 text-[12px] font-medium uppercase tracking-wide text-slate-500">
                {s.label}
              </p>
              <p className="mt-0.5 font-[Poppins] text-[19px] font-semibold leading-snug text-[#0E1629] sm:text-[21px]">
                {s.value}
              </p>
              {s.hint && (
                <p className="mt-1 text-[12px] leading-5 text-slate-500">
                  {s.hint}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export interface ProgrammeCardData {
  code: string;
  name: string;
  duration: string | null;
  fee: string | null;
  feeNote: string | null;
  seats: number | null;
  salary: string | null;
  salaryNote: string | null;
  sources: OfficialSource[];
}

export function ProgrammeCards({
  programmes,
}: {
  programmes: ProgrammeCardData[];
}) {
  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {programmes.map((p) => (
        <li
          key={p.code}
          className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5"
        >
          <h3 className="font-[Poppins] text-[16px] font-semibold leading-snug text-[#0E1629]">
            {p.name}
          </h3>
          {p.duration && (
            <p className="mt-1.5">
              <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-[12px] font-medium text-slate-700">
                {p.duration}
              </span>
            </p>
          )}
          <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
            <div>
              <dt className="text-[11.5px] font-medium uppercase tracking-wide text-slate-500">
                Total fee
              </dt>
              <dd className="mt-0.5 font-[Poppins] text-[17px] font-semibold text-[#0E1629]">
                {p.fee ?? "Not published"}
              </dd>
            </div>
            <div>
              <dt className="text-[11.5px] font-medium uppercase tracking-wide text-slate-500">
                Seats
              </dt>
              <dd className="mt-0.5 font-[Poppins] text-[17px] font-semibold text-[#0E1629]">
                {p.seats ?? "Not published"}
              </dd>
            </div>
            {p.salary && (
              <div className="col-span-2">
                <dt className="text-[11.5px] font-medium uppercase tracking-wide text-slate-500">
                  Median salary
                </dt>
                <dd className="mt-0.5 font-[Poppins] text-[17px] font-semibold text-[#0E1629]">
                  {p.salary}
                </dd>
              </div>
            )}
          </dl>
          {(p.feeNote || p.salaryNote) && (
            <details className="group mt-3 text-[12.5px] leading-5 text-slate-600">
              <summary className="cursor-pointer select-none font-medium text-[#2F43F2]">
                Fee and placement details
              </summary>
              {p.feeNote && <p className="mt-2">{p.feeNote}</p>}
              {p.salaryNote && <p className="mt-2">{p.salaryNote}</p>}
            </details>
          )}
          {p.sources.length > 0 && (
            <div className="mt-auto space-y-0.5 pt-3">
              {p.sources.map((s) => (
                <p key={s.url + s.title}>
                  <Cite source={s} />
                </p>
              ))}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

export function SelectionTimeline({
  stages,
}: {
  stages: {
    stage: number;
    name: string;
    weightage: string | null;
    detail: string | null;
  }[];
}) {
  return (
    <ol className="relative space-y-4 pl-0">
      {stages.map((st, i) => (
        <li key={st.stage} className="relative flex gap-4">
          <div className="flex flex-col items-center">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2F43F2] font-[Poppins] text-[14px] font-semibold text-white">
              {i + 1}
            </span>
            {i < stages.length - 1 && (
              <span aria-hidden className="mt-1 w-0.5 flex-1 bg-[#C9CEFF]" />
            )}
          </div>
          <div className="min-w-0 flex-1 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-[Poppins] text-[15px] font-semibold text-[#0E1629]">
                {st.name}
              </h3>
              {st.weightage && (
                <span className="rounded-full bg-[#EEF0FF] px-2.5 py-0.5 text-[12px] font-semibold text-[#2F43F2]">
                  {st.weightage}
                </span>
              )}
            </div>
            {st.detail && (
              <p className="mt-1.5 text-[13.5px] leading-6 text-slate-600">
                {st.detail}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function ApprovalCards({
  items,
}: {
  items: {
    label: string;
    value: string;
    note: string | null;
    source: OfficialSource;
  }[];
}) {
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {items.map((a) => (
        <li
          key={a.label}
          className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-4"
        >
          <BadgeCheck
            className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
            aria-hidden
          />
          <div className="min-w-0">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-slate-500">
              {a.label}
            </p>
            <p className="mt-0.5 text-[14px] font-medium leading-6 text-[#0E1629]">
              {a.value}
            </p>
            {a.note && (
              <p className="mt-1 text-[12.5px] leading-5 text-slate-500">
                {a.note}
              </p>
            )}
            <p className="mt-1">
              <Cite source={a.source} />
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function PhotoGallery({
  photos,
  collegeName,
}: {
  photos: PartnerPhoto[];
  collegeName: string;
}) {
  if (!photos.length) return null;
  return (
    <ul className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
      {photos.map((ph, i) => (
        <li key={ph.url} className="w-[78%] shrink-0 snap-start sm:w-auto">
          <figure className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <img
              src={ph.url}
              alt={
                ph.caption
                  ? `${collegeName}: ${ph.caption}`
                  : `${collegeName} photo ${i + 1}`
              }
              loading="lazy"
              decoding="async"
              width={800}
              height={600}
              className="aspect-[4/3] w-full object-cover"
            />
            {ph.caption && (
              <figcaption className="px-3 py-2 text-[13px] font-medium text-slate-700">
                {ph.caption}
              </figcaption>
            )}
          </figure>
        </li>
      ))}
    </ul>
  );
}

/** Phones only: Apply and a callback, always in reach. */
export function StickyApplyBar({
  slug,
  shortName,
  collegeName,
  applyLinks,
  website,
  deadline,
}: {
  slug: string;
  shortName: string;
  collegeName: string;
  applyLinks: PartnerApplyLink[];
  website: string | null;
  deadline: string | null;
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-[0_-4px_16px_rgba(15,23,42,0.08)] backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-xl gap-2 pr-[76px] sm:pr-[84px]">
        <ApplyNow slug={slug} collegeName={collegeName} applyLinks={applyLinks} website={website} deadline={deadline} variant="bar" />
        <a
          href="#partner-help"
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-[14px] font-semibold text-slate-800"
          aria-label={`Get a free call about ${shortName}`}
        >
          <PhoneCall className="h-4 w-4" aria-hidden />
          Free call
        </a>
      </div>
    </div>
  );
}
