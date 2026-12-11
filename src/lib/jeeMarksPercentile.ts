import {
  CANDIDATES,
  MARKS_BANDS,
  PERCENTILE_YEARS,
  type PercentileRow,
  type PercentileYear,
} from "@/content/jeeMarksVsPercentile";

/**
 * Marks → estimated percentile and rank for /jee-main-marks-vs-percentile.
 * Pure functions over the published rows in src/content/jeeMarksVsPercentile.ts.
 *
 * For a given mark, each year's rows that include it bound the percentile (a
 * mark on the edge of two rows is held by both, so the bounds are intersected).
 * The estimate is the union of those ranges across years: always a range,
 * never one number.
 */

export const MAX_MARKS = 300;

export interface PercentileRange {
  low: number;
  high: number;
}

export interface MarksEstimate {
  marks: number;
  percentile: PercentileRange;
  /** best = rank at the high percentile, worst = rank at the low one. */
  rank: { best: number; worst: number };
}

/** The percentile range one year's rows give for an exact mark, or null if no row covers it. */
function yearRange(year: PercentileYear, marks: number): PercentileRange | null {
  const rows = year.rows.filter((row: PercentileRow) => row.minMarks <= marks && marks <= row.maxMarks);
  if (rows.length === 0) return null;
  const low = Math.max(...rows.map((row) => row.low));
  const high = Math.min(...rows.map((row) => row.high));
  if (low <= high) return { low, high };
  // Rows that disagree at a shared edge: keep everything they say.
  return { low: Math.min(...rows.map((row) => row.low)), high: Math.max(...rows.map((row) => row.high)) };
}

/** Estimated percentile range for exact marks (0–300) across the past years, or null. */
export function percentileForMarks(marks: number, years: PercentileYear[] = PERCENTILE_YEARS): PercentileRange | null {
  if (!Number.isInteger(marks) || marks < 0 || marks > MAX_MARKS) return null;
  const ranges = years.map((y) => yearRange(y, marks)).filter((x): x is PercentileRange => x !== null);
  if (ranges.length === 0) return null;
  return { low: Math.min(...ranges.map((x) => x.low)), high: Math.max(...ranges.map((x) => x.high)) };
}

/** rank ≈ (100 − percentile) × candidates ÷ 100, never below 1. */
export function rankFromPercentile(percentile: number, candidates: number = CANDIDATES.appeared): number {
  return Math.max(1, Math.round(((100 - percentile) * candidates) / 100));
}

/** The calculator: marks typed by the student → percentile and rank ranges, or null if not 0–300. */
export function estimateFromMarks(input: string | number, candidates: number = CANDIDATES.appeared): MarksEstimate | null {
  const text = String(input).trim();
  if (!/^\d{1,3}$/.test(text)) return null;
  const marks = Number(text);
  const percentile = percentileForMarks(marks);
  if (!percentile) return null;
  return {
    marks,
    percentile,
    rank: { best: rankFromPercentile(percentile.high, candidates), worst: rankFromPercentile(percentile.low, candidates) },
  };
}

export interface BandEstimate {
  min: number;
  max: number;
  percentile: PercentileRange;
  rank: { best: number; worst: number };
}

/** One table row per marks band: from the bottom mark's low to the top mark's high. */
export function bandEstimates(candidates: number = CANDIDATES.appeared): BandEstimate[] {
  return MARKS_BANDS.flatMap((band) => {
    const bottom = percentileForMarks(band.min);
    const top = percentileForMarks(band.max);
    if (!bottom || !top) return [];
    const percentile = { low: bottom.low, high: top.high };
    return [
      {
        ...band,
        percentile,
        rank: { best: rankFromPercentile(percentile.high, candidates), worst: rankFromPercentile(percentile.low, candidates) },
      },
    ];
  });
}

/**
 * A percentile for display, rounded outwards so the shown range never claims
 * more than the data: the low end down, the high end up; 3 decimals from 99.9.
 */
export function formatPercentile(p: number, end: "low" | "high"): string {
  const decimals = p >= 99.9 ? 3 : 2;
  const f = 10 ** decimals;
  const v = end === "low" ? Math.floor(p * f + 1e-9) / f : Math.ceil(p * f - 1e-9) / f;
  if (v >= 100) return "100";
  return v.toFixed(decimals);
}

export function formatPercentileRange(r: PercentileRange): string {
  const low = formatPercentile(r.low, "low");
  const high = formatPercentile(r.high, "high");
  return low === high ? low : `${low}–${high}`;
}

export function formatRank(n: number): string {
  return n.toLocaleString("en-IN");
}

export function formatRankRange(rank: { best: number; worst: number }): string {
  return rank.best === rank.worst ? formatRank(rank.best) : `${formatRank(rank.best)}–${formatRank(rank.worst)}`;
}

/**
 * The marks band in which a percentile was reached: `from` = the lowest marks
 * whose range can reach it, `to` = the lowest marks whose whole range clears it.
 */
export function marksForPercentile(target: number): { from: number; to: number } | null {
  let from: number | null = null;
  let to: number | null = null;
  for (let m = 0; m <= MAX_MARKS; m++) {
    const r = percentileForMarks(m);
    if (!r) continue;
    if (from === null && r.high >= target) from = m;
    if (to === null && r.low >= target) to = m;
  }
  return from === null || to === null ? null : { from, to };
}
