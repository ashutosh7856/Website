/**
 * Which pages show the partner college strip (PartnerPromoStrip) at the top
 * of the page, under the header: content and tool pages (blogs, exam guides,
 * answer keys, calculators, predictors, MBA and IIM pages, counselling and
 * college guides). Every one shows all partner colleges, Dubai campuses first.
 * Not the home page, /colleges or the Dubai pages, which list partners
 * already, nor account, test or dashboard pages.
 */
export type PartnerPromoMode = "full";

const FULL: RegExp[] = [
  /^\/[a-z0-9-]*answer-key$/,
  /^\/[a-z0-9-]*(calculator|predictor|cutoffs?|syllabus|previous-year-papers|result)$/,
  /^\/exams\/[^/]+$/,
  /^\/mba-without-cat$/,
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
  // The focused full-screen predictor keeps the whole screen for the tool.
  if (path === "/study-abroad/university-predictor") return null;
  if (FULL.some((r) => r.test(path))) return "full";
  return null;
}

/** Analytics id for the page: "blogs", "mba_colleges", ... */
export function partnerPromoPageId(pathname: string): string {
  const seg = pathname.split("/").filter(Boolean);
  const key = seg[0] === "admissions" && seg[1] ? seg[1] : (seg[0] ?? "home");
  return `band_${key.replace(/[^a-z0-9]+/gi, "_")}`;
}
