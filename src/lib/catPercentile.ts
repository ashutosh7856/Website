/**
 * CAT percentile ESTIMATES for /cat-percentile-predictor.
 *
 * There is no official score-to-percentile table: the IIMs publish percentiles
 * only with the result, after normalising scores across the three sessions.
 * These anchors are published analyses of real past scorecards (see
 * PERCENTILE_SOURCES), combined into one table. The tool shows a RANGE, never
 * a single number, and every surface says it is an estimate.
 */

export type PredictorSection = "VARC" | "DILR" | "QA";
export const PREDICTOR_SECTIONS: PredictorSection[] = ["VARC", "DILR", "QA"];

/** Questions per section in CAT 2024 and 2025 (3 marks each). */
export const SECTION_QUESTIONS: Record<PredictorSection, number> = { VARC: 24, DILR: 22, QA: 22 };
export const SECTION_MAX: Record<PredictorSection, number> = { VARC: 72, DILR: 66, QA: 66 };
export const TOTAL_MAX = 204;

/** One anchor: the score needed for a percentile, overall and per section. */
export interface PercentileAnchor {
  percentile: number;
  overall: number;
  VARC: number;
  DILR: number;
  QA: number;
}

/**
 * Scaled score at each percentile: the average of CAT 2024 and CAT 2025 (same
 * 68-question pattern), rounded, from scorecard-based analyses (sources below;
 * Careers360's list of real 2025 topper scorecards agrees). The 70th
 * percentile row rests mostly on 2025 alone. Highest percentile first.
 */
export const PERCENTILE_ANCHORS: PercentileAnchor[] = [
  { percentile: 99.9, overall: 119, VARC: 54, DILR: 44, QA: 41 },
  { percentile: 99.5, overall: 98, VARC: 46, DILR: 37, QA: 34 },
  { percentile: 99, overall: 90, VARC: 42, DILR: 34, QA: 30 },
  { percentile: 98, overall: 80, VARC: 38, DILR: 30, QA: 27 },
  { percentile: 97, overall: 74, VARC: 35, DILR: 28, QA: 25 },
  { percentile: 95, overall: 66, VARC: 31, DILR: 24, QA: 20 },
  { percentile: 90, overall: 55, VARC: 25, DILR: 20, QA: 16 },
  { percentile: 85, overall: 47, VARC: 21, DILR: 17, QA: 13 },
  { percentile: 80, overall: 41, VARC: 19, DILR: 14, QA: 11 },
  { percentile: 70, overall: 30, VARC: 16, DILR: 9, QA: 7 },
];

export interface PercentileSource {
  title: string;
  url: string;
}
export const PERCENTILE_SOURCES: PercentileSource[] = [
  { title: "Cracku: CAT score vs percentile 2026, 2025, 2024", url: "https://cracku.in/cat-score-vs-percentile-2026/" },
  { title: "Cracku: CAT score vs percentile 2024", url: "https://cracku.in/cat-score-vs-percentile-2024/" },
  { title: "InsideIIM: CAT 2024 score vs percentile", url: "https://insideiim.com/score-vs-percentile/2025/cat-2024" },
  { title: "iQuanta: CAT score vs percentile, 5-year trend", url: "https://www.iquanta.in/blog/cat-score-vs-percentile-trend/" },
  {
    title: "Careers360: CAT 2025 toppers and scorecards",
    url: "https://www.careers360.com/mba/articles/cat-2025-toppers-12-score-100-percentile-26-at-9999-non-engineers-lead-cat-results-stats-analysis-latest-updates",
  },
];

type Column = "overall" | PredictorSection;

/**
 * ± marks around a score that the range covers: how far the 2024 and 2025
 * figures for the same percentile moved apart (VARC was stable; DILR moved most).
 */
export const SCORE_SPREAD: Record<Column, number> = { overall: 4, VARC: 2, DILR: 4, QA: 3 };

/**
 * Percentile for a score in one column, by straight-line interpolation between
 * anchors. Above the top anchor it is capped there; below the bottom anchor it
 * returns null ("below the lowest anchor").
 */
export function percentileFor(score: number, column: Column, anchors: PercentileAnchor[] = PERCENTILE_ANCHORS): number | null {
  const pts = anchors
    .map((a) => ({ s: a[column], p: a.percentile }))
    .filter((x) => Number.isFinite(x.s))
    .sort((a, b) => a.s - b.s);
  if (pts.length === 0) return null;
  const first = pts[0];
  const last = pts[pts.length - 1];
  if (score < first.s) return null;
  if (score >= last.s) return last.p;
  for (let i = 1; i < pts.length; i++) {
    const lo = pts[i - 1];
    const hi = pts[i];
    if (score <= hi.s) {
      if (hi.s === lo.s) return hi.p;
      return lo.p + ((score - lo.s) / (hi.s - lo.s)) * (hi.p - lo.p);
    }
  }
  return last.p;
}

export interface PercentileRange {
  /** Lower and upper estimate; null low = below the lowest anchor. */
  low: number | null;
  high: number | null;
  /** True when the score is at or past the top anchor. */
  capped: boolean;
}

export function percentileRange(score: number, column: Column, spread = SCORE_SPREAD[column], anchors = PERCENTILE_ANCHORS): PercentileRange {
  const top = Math.max(...anchors.map((a) => a[column]));
  return {
    low: percentileFor(score - spread, column, anchors),
    high: percentileFor(score + spread, column, anchors),
    capped: score >= top,
  };
}

const LOWEST = () => Math.min(...PERCENTILE_ANCHORS.map((a) => a.percentile));
const HIGHEST = () => Math.max(...PERCENTILE_ANCHORS.map((a) => a.percentile));

/** "96.2", "99.5": one decimal, never 100. */
export function formatPercentile(p: number): string {
  return Math.min(p, 99.99).toFixed(p >= 99 ? 2 : 1).replace(/\.?0+$/, "");
}

/** "about 95.1 to 97.8", "99.9+", "below 50". */
export function describeRange(r: PercentileRange): string {
  if (r.capped) return `${formatPercentile(HIGHEST())}+`;
  if (r.high === null) return `below ${LOWEST()}`;
  if (r.low === null) return `below ${LOWEST()} to ${formatPercentile(r.high)}`;
  if (r.high >= HIGHEST()) return `${formatPercentile(r.low)} to ${formatPercentile(HIGHEST())}+`;
  return `${formatPercentile(r.low)} to ${formatPercentile(r.high)}`;
}

/** Whole marks between -max/3 and max (all wrong to all right); null for blanks or junk. */
export function cleanScore(raw: string, max: number): number | null {
  const t = raw.trim();
  if (t === "" || !/^-?\d{1,3}(\.\d)?$/.test(t)) return null;
  const n = Number(t);
  if (n > max || n < -Math.ceil(max / 3)) return null;
  return n;
}

/** Bucket for analytics, e.g. "95-99". */
export function percentileBucket(p: number | null): string {
  if (p === null) return "below";
  if (p >= 99) return "99+";
  if (p >= 95) return "95-99";
  if (p >= 90) return "90-95";
  if (p >= 80) return "80-90";
  return "below-80";
}
