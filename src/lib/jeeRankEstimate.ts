import type { JEERankPredictionResponse } from "@/api/jee";
import { CANDIDATES } from "@/content/jeeMarksVsPercentile";
import { MAX_MARKS, percentileForMarks, rankFromPercentile, type PercentileRange } from "@/lib/jeeMarksPercentile";

/**
 * JEE Main rank estimate worked out in the browser, for when the rank service
 * doesn't answer (result day is its busiest day). Pure: no network.
 *
 * rank ≈ (100 − percentile) × candidates ÷ 100, with the Session 1 count in
 * src/content/jeeMarksVsPercentile.ts (13,04,653 appeared in 2026).
 * - Marks: the published marks → percentile rows give a percentile range; the
 *   rank range runs from the rank at its top to the rank at its bottom.
 * - Percentile: one percentile, so the range comes from the candidate count:
 *   the 2025 and 2026 Session 1 counts bound it.
 */

export interface JeeRankEstimate {
  percentile: PercentileRange;
  /** best = the smaller (better) rank, worst = the larger. */
  rank: { best: number; worst: number };
  /** The middle of the range, the one number to show. */
  estimatedRank: number;
}

export type JeeEstimateInput = { marks: number } | { percentile: number };

/** Estimated rank range for marks (0–300, rounded to a whole mark) or an NTA percentile (0–100), or null. */
export function estimateJeeRank(input: JeeEstimateInput, candidates: number = CANDIDATES.appeared): JeeRankEstimate | null {
  if ("marks" in input) {
    const { marks } = input;
    if (!Number.isFinite(marks) || marks < 0 || marks > MAX_MARKS) return null;
    const percentile = percentileForMarks(Math.round(marks));
    if (!percentile) return null;
    const best = rankFromPercentile(percentile.high, candidates);
    const worst = rankFromPercentile(percentile.low, candidates);
    return { percentile, rank: { best, worst }, estimatedRank: Math.round((best + worst) / 2) };
  }

  const { percentile } = input;
  if (!Number.isFinite(percentile) || percentile < 0 || percentile > 100) return null;
  const counts = [candidates, CANDIDATES.previous.appeared];
  const ranks = counts.map((count) => rankFromPercentile(percentile, count));
  const best = Math.min(...ranks);
  const worst = Math.max(...ranks);
  return {
    percentile: { low: percentile, high: percentile },
    rank: { best, worst },
    estimatedRank: rankFromPercentile(percentile, candidates),
  };
}

/**
 * The estimate in the rank predictor's result shape, so the page renders it
 * exactly like a server answer. No confidence label: the page hides it when empty.
 */
export function estimateAsRankPrediction(marks: number, shiftLevel: string): JEERankPredictionResponse | null {
  const estimate = estimateJeeRank({ marks });
  if (!estimate) return null;
  return {
    marks,
    shift_level: shiftLevel,
    percentile_range: [estimate.percentile.low, estimate.percentile.high],
    estimated_rank: estimate.estimatedRank,
    rank_range: [estimate.rank.best, estimate.rank.worst],
    confidence: "",
  };
}
