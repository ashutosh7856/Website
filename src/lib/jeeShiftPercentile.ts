import { CANDIDATES, PERCENTILE_2026 } from "@/content/jeeMarksVsPercentile";
import { JEE_SHIFT_SESSIONS, type JeeShift, type ShiftPoint } from "@/content/jeeShiftPercentile";
import { MAX_MARKS, percentileForMarks, rankFromPercentile, type PercentileRange } from "@/lib/jeeMarksPercentile";

/**
 * Marks → estimated percentile and rank for one JEE Main shift, for
 * /jee-main-shift-wise-percentile-predictor. Pure functions over the
 * published points in src/content/jeeShiftPercentile.ts.
 *
 * Inside a shift's points, the estimate is bracketed by them: the highest
 * percentile the marks surely reached and the lowest they surely did not.
 * Beyond the shift's top or bottom point, the overall 2026 curve
 * (src/content/jeeMarksVsPercentile.ts) is used, slid so it meets the shift at
 * that point (above the top) or stretched to it from 0 marks (below the
 * bottom). Negative totals sit below the lowest published figure (0 marks).
 */

export const MIN_MARKS = -75;

export interface ShiftEstimate {
  marks: number;
  percentile: PercentileRange;
  /** True when the marks are below every published figure: show "below {high}". */
  below: boolean;
  /** best = rank at the high percentile, worst = rank at the low one. */
  rank: { best: number; worst: number };
}

/** Whole marks from −75 to 300 (a typed "−" or "-" both work), or null. */
export function parseMarks(input: string | number): number | null {
  const text = String(input).trim().replace(/^[−–]/, "-");
  if (!/^-?\d{1,3}$/.test(text)) return null;
  const marks = Number(text);
  if (marks < MIN_MARKS || marks > MAX_MARKS) return null;
  return Object.is(marks, -0) ? 0 : marks;
}

/** The percentile 0 marks reached at the bottom of the overall table: everything below it is "below". */
const FLOOR = percentileForMarks(0)!.low;

function withRank(marks: number, percentile: PercentileRange, below: boolean, candidates: number): ShiftEstimate {
  return {
    marks,
    percentile,
    below,
    rank: { best: rankFromPercentile(percentile.high, candidates), worst: rankFromPercentile(percentile.low, candidates) },
  };
}

/** "I don't know my shift": the overall 2025–2026 table, as on /jee-main-marks-vs-percentile. */
export function overallEstimate(marks: number, candidates: number = CANDIDATES.appeared): ShiftEstimate | null {
  if (!Number.isInteger(marks) || marks < MIN_MARKS || marks > MAX_MARKS) return null;
  if (marks < 0) return withRank(marks, { low: 0, high: FLOOR }, true, candidates);
  const range = percentileForMarks(marks);
  return range ? withRank(marks, range, false, candidates) : null;
}

/** The overall 2026 range for marks 0–300; marks the 2026 rows skip sit between their neighbours. */
function overall2026(marks: number): PercentileRange {
  const m = Math.max(0, Math.min(MAX_MARKS, Math.round(marks)));
  const at = (x: number) => percentileForMarks(x, [PERCENTILE_2026]);
  const own = at(m);
  if (own) return own;
  let below = m - 1;
  while (below >= 0 && !at(below)) below--;
  let above = m + 1;
  while (above <= MAX_MARKS && !at(above)) above++;
  const low = below >= 0 ? at(below)!.high : 0;
  const high = above <= MAX_MARKS ? at(above)!.low : 100;
  return { low, high: Math.max(low, high) };
}

/** Marks at which the overall 2026 curve reaches a percentile (middle of where it crosses). */
function overallMarksAt(p: number): number {
  let from: number | null = null;
  let to: number | null = null;
  for (let m = 0; m <= MAX_MARKS; m++) {
    const r = overall2026(m);
    if (from === null && r.high >= p) from = m;
    if (to === null && r.low >= p) to = m;
  }
  return ((from ?? MAX_MARKS) + (to ?? MAX_MARKS)) / 2;
}

const mid = (p: ShiftPoint) => (p.minMarks + p.maxMarks) / 2;

/** One shift: marks → percentile and rank ranges. */
export function shiftEstimate(shift: JeeShift, marks: number, candidates: number = CANDIDATES.appeared): ShiftEstimate | null {
  if (!Number.isInteger(marks) || marks < MIN_MARKS || marks > MAX_MARKS) return null;
  const points = [...shift.points].sort((a, b) => b.percentile - a.percentile);
  const top = points[0];
  const bottom = points[points.length - 1];

  const reached = points.filter((p) => p.maxMarks <= marks);
  const missed = points.filter((p) => p.minMarks > marks);
  let low: number | null = reached.length ? Math.max(...reached.map((p) => p.percentile)) : null;
  let high: number | null = missed.length ? Math.min(...missed.map((p) => p.percentile)) : null;

  if (high === null) {
    // At or above the shift's top point: the overall curve, slid to meet it.
    const est = overall2026(marks + overallMarksAt(top.percentile) - mid(top));
    low = Math.max(low ?? 0, est.low);
    high = Math.min(100, Math.max(est.high, low));
  }
  if (low === null) {
    // Below the shift's bottom point: the overall curve stretched so it meets
    // the shift there and still starts at 0 marks (a slide would push 0 marks
    // far off the published figure in a very hard or easy shift).
    if (marks < 0) return withRank(marks, { low: 0, high: Math.min(FLOOR, high) }, true, candidates);
    const est = overall2026((marks * overallMarksAt(bottom.percentile)) / mid(bottom));
    high = Math.min(est.high, high);
    low = Math.min(est.low, high);
  }
  return withRank(marks, { low, high }, false, candidates);
}

export type PaperLevel = "tougher" | "average" | "easier";

/**
 * How a shift's paper compared with the rest of its session, from the marks
 * it needed for 99 percentile: 5+ fewer than the session's middle shift =
 * tougher, 5+ more = easier.
 */
export function paperLevel(shift: JeeShift): PaperLevel {
  const session = JEE_SHIFT_SESSIONS.find((s) => s.session === shift.session)!;
  const at99 = (s: JeeShift) => {
    const p = s.points.find((x) => x.percentile === 99);
    return p ? mid(p) : NaN;
  };
  const all = session.shifts.map(at99).filter((n) => !Number.isNaN(n)).sort((a, b) => a - b);
  const median = all.length % 2 ? all[(all.length - 1) / 2] : (all[all.length / 2 - 1] + all[all.length / 2]) / 2;
  const diff = at99(shift) - median;
  if (diff <= -5) return "tougher";
  if (diff >= 5) return "easier";
  return "average";
}

export const PAPER_LEVEL_LABEL: Record<PaperLevel, string> = {
  tougher: "Tougher than most",
  average: "About average",
  easier: "Easier than most",
};

/** "167" or "176–180" marks for a point. */
export function formatPointMarks(p: ShiftPoint): string {
  return p.minMarks === p.maxMarks ? String(p.minMarks) : `${p.minMarks}–${p.maxMarks}`;
}

/** "Wed, 21 Jan · Shift 1" */
export function shiftLabel(shift: JeeShift): string {
  return `${shift.weekday}, ${shift.day} · Shift ${shift.shift}`;
}

export function findShift(id: string): JeeShift | undefined {
  return JEE_SHIFT_SESSIONS.flatMap((s) => s.shifts).find((s) => s.id === id);
}
