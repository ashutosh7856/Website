import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronRight } from "lucide-react";
import type { JeeFaq, JeeToolCopy } from "@/content/jeePredictors";
import { engineeringCollegesAccepting } from "@/lib/examGuideColleges";
import { JEE_PAGES, chanceTier, josaaQuota, type ChanceTier, type JeeCrumb, type JosaaQuotaKind } from "@/lib/jeeTools";

/**
 * Shared pieces of the JEE Main tools (rank and college predictor): the page
 * header, form controls, chance labels, the explanation sections, FAQs and
 * links to the other JEE pages. Brand blue for actions, navy for figures,
 * slate for everything else.
 */

/* ------------------------------------------------------------- header */

/** One width for the hero and everything under it, so their edges line up. */
export const JEE_CONTAINER_CLASS = "mx-auto max-w-6xl px-4 sm:px-6 lg:px-10";

export function JeeHero({
  crumbs,
  title,
  lead,
  aside,
  asideOnPhones = true,
}: {
  crumbs: JeeCrumb[];
  title: string;
  lead: string;
  aside?: ReactNode;
  /** false: the aside shows from lg up only (the page repeats it after the tool for phones). */
  asideOnPhones?: boolean;
}) {
  return (
    <section className="border-b border-[#E3E7F0] bg-white">
      <div className={`${JEE_CONTAINER_CLASS} pb-8 pt-5 sm:pb-10 sm:pt-7`}>
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[13px] text-slate-500 lg:mb-8">
          {crumbs.map((c, i) => (
            <span key={c.name} className="inline-flex items-center gap-1.5">
              {i > 0 && <ChevronRight className="h-3.5 w-3.5" aria-hidden />}
              {c.to ? (
                <Link to={c.to} className="hover:text-[#2F43F2]">
                  {c.name}
                </Link>
              ) : (
                <span className="font-medium text-slate-700" aria-current="page">
                  {c.name}
                </span>
              )}
            </span>
          ))}
        </nav>
        <div className="lg:grid lg:grid-cols-2 lg:items-center lg:gap-12">
          <div className="min-w-0">
            <h1 className="mt-5 max-w-3xl font-[Poppins] text-[28px] font-semibold leading-tight tracking-[-0.01em] text-[#0E1629] sm:text-[36px] lg:mt-0">
              {title}
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-7 text-slate-600 sm:text-[16px]">{lead}</p>
          </div>
          {aside && <div className={`mt-6 min-w-0 lg:mt-0 ${asideOnPhones ? "" : "hidden lg:block"}`}>{aside}</div>}
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- form */

export const JEE_INPUT_CLASS =
  "h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-[16px] tabular-nums text-[#0E1629] placeholder:text-slate-400 transition-colors duration-150 hover:border-slate-400 focus:border-[#2F43F2] focus:outline-none focus:ring-2 focus:ring-[#2F43F2]/15 aria-[invalid=true]:border-red-400";
export const JEE_SELECT_CLASS =
  "h-12 data-[size=default]:h-12 w-full cursor-pointer rounded-xl border-slate-300 bg-white px-4 text-[15px] text-[#0E1629] hover:border-slate-400 focus:border-[#2F43F2] focus:ring-2 focus:ring-[#2F43F2]/15";
export const JEE_PRIMARY_CLASS =
  "inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#2F43F2] px-6 font-[Poppins] text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-[#2335d0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F43F2]/40 focus-visible:ring-offset-2 active:bg-[#1f2fbd] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500";

export function JeeField({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  /** Only where a student needs it to fill the field correctly. */
  hint?: string;
  error?: string | null;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[14px] font-medium text-slate-800">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-[13px] text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-[13px] text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/**
 * The submit button as a grid cell: on wide screens it sits in the last
 * column, level with the fields beside it (an empty label line above it).
 */
export function JeeSubmitCell({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <span aria-hidden className="mb-2 hidden text-[14px] font-medium lg:block">
        &nbsp;
      </span>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------ results */

const TIER_STYLE: Record<ChanceTier, { label: string; badge: string; dot: string }> = {
  safe: { label: "Safe", badge: "bg-emerald-50 text-emerald-800 ring-emerald-200", dot: "bg-emerald-500" },
  moderate: { label: "Moderate", badge: "bg-amber-50 text-amber-800 ring-amber-200", dot: "bg-amber-500" },
  reach: { label: "Reach", badge: "bg-slate-100 text-slate-700 ring-slate-200", dot: "bg-slate-400" },
};

export function ChanceBadge({ chance }: { chance: string }) {
  const tier = chanceTier(chance);
  const style = tier ? TIER_STYLE[tier] : null;
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[12.5px] font-medium ring-1 ring-inset ${
        style ? style.badge : "bg-slate-100 text-slate-700 ring-slate-200"
      }`}
    >
      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${style ? style.dot : "bg-slate-400"}`} />
      {style ? style.label : chance}
    </span>
  );
}

const QUOTA_STYLE: Record<JosaaQuotaKind, string> = {
  home: "bg-[#EEF0FE] text-[#2F43F2] ring-[#2F43F2]/15",
  other: "bg-slate-50 text-slate-600 ring-slate-200",
  "all-india": "bg-slate-50 text-slate-600 ring-slate-200",
};

/** The seat's quota (Home State, Other State, All India); nothing for a quota it doesn't know. */
export function QuotaBadge({ quota }: { quota?: string | null }) {
  const q = josaaQuota(quota);
  if (!q) return null;
  return (
    <span className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-[12px] font-medium ring-1 ring-inset ${QUOTA_STYLE[q.kind]}`}>
      {q.label}
    </span>
  );
}

/** The three bands in one quiet line above a result list. */
export function ChanceLegend() {
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-slate-500">
      {(Object.keys(TIER_STYLE) as ChanceTier[]).map((t) => (
        <span key={t} className="inline-flex items-center gap-1.5">
          <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${TIER_STYLE[t].dot}`} />
          <span className="font-medium text-slate-700">{TIER_STYLE[t].label}</span>
          {t === "safe" ? "high chance" : t === "moderate" ? "a close call" : "a stretch"}
        </span>
      ))}
    </p>
  );
}

/** Loading placeholder in the shape of the result it stands for. */
export function SkeletonBlock({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`animate-pulse rounded-md bg-slate-200/70 motion-reduce:animate-none ${className}`} />;
}

/**
 * The prediction didn't come back: say so plainly, keep the inputs, offer a
 * retry and the phone number. `title` and `children` replace the default
 * heading and message.
 */
export function PredictionError({
  onRetry,
  busy,
  title = "We couldn't work this out just now",
  children,
}: {
  onRetry: () => void;
  busy: boolean;
  title?: string;
  children?: ReactNode;
}) {
  return (
    <div role="alert" className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:p-6">
      <h2 className="font-[Poppins] text-[17px] font-semibold text-amber-950">{title}</h2>
      {children ?? (
        <p className="mt-1.5 max-w-xl text-[14px] leading-6 text-amber-900">
          Your inputs are still here. Try again in a minute, or call{" "}
          <a href="tel:+917004789484" className="font-medium underline underline-offset-2">
            +91 70047 89484
          </a>{" "}
          and a counsellor will work it out with you.
        </p>
      )}
      <button
        type="button"
        onClick={onRetry}
        disabled={busy}
        className="mt-4 inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-amber-300 bg-white px-4 font-[Poppins] text-[14px] font-semibold text-amber-950 transition-colors hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-60"
      >
        Try again
      </button>
    </div>
  );
}

/* ------------------------------------------------------------ content */

export function JeeSection({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28">
      <h2 className="font-[Poppins] text-[21px] font-semibold leading-snug text-[#0E1629] sm:text-[24px]">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** How the tool works and how to read it: short, useful sections under the tool. */
export function JeeHowItWorks({ copy }: { copy: JeeToolCopy }) {
  return (
    <div className="space-y-10">
      {copy.how.map((h) => (
        <JeeSection key={h.heading} title={h.heading}>
          <div className="max-w-[68ch] space-y-4 text-[15.5px] leading-7 text-slate-700">
            {h.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </JeeSection>
      ))}
    </div>
  );
}

export function JeeFaqList({ faqs }: { faqs: JeeFaq[] }) {
  return (
    <JeeSection id="faq" title="Frequently asked questions">
      <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
        {faqs.map((f) => (
          <div key={f.q} className="p-5 sm:p-6">
            <h3 className="font-[Poppins] text-[16px] font-semibold leading-snug text-[#0E1629]">{f.q}</h3>
            <p className="mt-2 text-[15px] leading-7 text-slate-700">{f.a}</p>
          </div>
        ))}
      </div>
    </JeeSection>
  );
}

/** Colleges on the site that accept JEE Main, most visited first (from the bundled directory, so in the prerendered HTML). */
const JEE_MAIN_COLLEGES = engineeringCollegesAccepting("JEE_MAIN").slice(0, 8);

export function JeeRelatedLinks({ current }: { current: string }) {
  const pages = JEE_PAGES.filter((p) => p.to !== current);
  return (
    <JeeSection id="more-jee" title="More for JEE Main students">
      <ul className="grid gap-3 sm:grid-cols-2">
        {pages.map((p) => (
          <li key={p.to}>
            <Link
              to={p.to}
              className="group flex h-full items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3.5 transition-colors duration-150 hover:border-[#2F43F2]/40"
            >
              <span className="min-w-0">
                <span className="block font-[Poppins] text-[15px] font-semibold text-[#0E1629] group-hover:text-[#2F43F2]">{p.label}</span>
                <span className="block text-[13.5px] text-slate-500">{p.detail}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#2F43F2] motion-reduce:transition-none" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      {JEE_MAIN_COLLEGES.length > 0 && (
        <>
          <h3 className="mt-8 font-[Poppins] text-[16px] font-semibold text-[#0E1629]">Colleges that accept JEE Main</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {JEE_MAIN_COLLEGES.map((c) => (
              <li key={c.id}>
                <Link
                  to={c.href}
                  className="inline-flex min-h-11 items-center rounded-lg border border-slate-200 bg-white px-3 text-[14px] text-slate-700 transition-colors duration-150 hover:border-[#2F43F2]/40 hover:text-[#2F43F2]"
                >
                  {c.name}
                </Link>
              </li>
            ))}
            <li>
              <Link
                to="/colleges"
                className="inline-flex min-h-11 items-center gap-1 rounded-lg px-3 text-[14px] font-semibold text-[#2F43F2] hover:underline"
              >
                All colleges
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </li>
          </ul>
        </>
      )}
    </JeeSection>
  );
}

/** The content column under a JEE tool: how it works, FAQs, links. */
export function JeeToolContent({ copy }: { copy: JeeToolCopy }) {
  return (
    <div className="mt-16 space-y-14">
      <JeeHowItWorks copy={copy} />
      <JeeFaqList faqs={copy.faqs} />
      <JeeRelatedLinks current={copy.path} />
    </div>
  );
}
