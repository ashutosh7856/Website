/**
 * Which pages show the partner college band (DubaiPartnerPromo) above the
 * footer: content and tool pages (blogs, exam guides, MBA and IIM pages,
 * calculators, counselling and college guides). Not the home page, the
 * predictors (they have their own partner card), /colleges or the Dubai pages,
 * which list partners already, nor account, test or dashboard pages.
 *
 * "dubai": the page already lists the other partner colleges, so the band
 * shows only the Dubai campuses.
 */
export type PartnerPromoMode = "full" | "dubai";

/** Pages with their own partner list or partner card. */
const DUBAI_ONLY: RegExp[] = [
  /^\/cat-2026-answer-key$/,
  /^\/cat-score-calculator$/,
  /^\/neet-cutoffs$/,
  /^\/exams\/[^/]+$/,
  /^\/mba-without-cat$/,
  /^\/mba-entrance-exams\/(?!cat$)[^/]+$/,
  /^\/mba-resources\/(?!iim-shortlisting-criteria$|cat-50-to-85-percentile-options$|mba-exam-calendar-2027$)[^/]+$/,
];

const FULL: RegExp[] = [
  /^\/admissions(\/blogs(\/.*)?|\/deadlines(\/.*)?)?$/,
  /^\/exams$/,
  /^\/mba-colleges(\/.*)?$/,
  /^\/mba-colleges-in\/[^/]+$/,
  /^\/mba-[a-z0-9-]+(\/.*)?$/,
  /^\/iim-shortlists-2027$/,
  /^\/cat-(2026-result|previous-year-papers)$/,
  /^\/(xat-2027|snap-2026)-answer-key$/,
  /^\/jee-main-[a-z0-9-]+$/,
  /^\/neet-counselling$/,
  /^\/mbbs-colleges$/,
  /^\/counselling(\/[^/]+)?$/,
  /^\/[a-z]+-counselling$/,
  /^\/free-[a-z0-9-]*mock-tests?$/,
  /^\/international-campuses(\/[^/]+)?$/,
  /^\/law-colleges(\/[^/]+)?$/,
  /^\/clat-cutoff$/,
  /^\/study-abroad(\/universities(\/.*)?)?$/,
  /^\/college-details\/[^/]+$/,
  /^\/mhtcet-option-form-filling$/,
];

export function partnerPromoMode(pathname: string): PartnerPromoMode | null {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (/predictor/.test(path)) return null;
  if (DUBAI_ONLY.some((r) => r.test(path))) return "dubai";
  if (FULL.some((r) => r.test(path))) return "full";
  return null;
}

/** Analytics id for the page: "blogs", "mba_colleges", ... */
export function partnerPromoPageId(pathname: string): string {
  const seg = pathname.split("/").filter(Boolean);
  const key = seg[0] === "admissions" && seg[1] ? seg[1] : (seg[0] ?? "home");
  return `band_${key.replace(/[^a-z0-9]+/gi, "_")}`;
}
