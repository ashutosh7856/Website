import type { NEETCutoffRow } from "@/api/neetV2";

/**
 * Pure mapping between procounsel-neet-api's MCC cut-off rows
 * (GET /api/v1/mcc/cutoffs) and the round-wise row model the NEET cut-off
 * page already renders (NEETCutoffRow, from the older options/round-cutoffs
 * source). MCC rows carry no state, college type, closing score or seats, so
 * those come back empty and the page hides them for MCC years.
 */

/** One row of GET /api/v1/mcc/cutoffs `items` (fields the page uses). */
export interface MccCutoffItem {
  year: number;
  round: string;
  quota: string;
  category: string;
  course: string;
  collegeName: string;
  openingRank?: number | null;
  closingRank: number | null;
}

/** MCC rounds in counselling order; the number is the page's round key. */
const ROUND_ORDER: Record<string, number> = {
  r1: 1,
  r2: 2,
  r3: 3,
  stray: 4,
  "special stray": 5,
  r6: 6,
};

const ROUND_LABELS: Record<number, string> = {
  1: "Round 1",
  2: "Round 2",
  3: "Round 3",
  4: "Stray",
  5: "Special Stray",
  6: "Round 6",
};

/** "R2" → 2, "Stray" → 4, "Special Stray" → 5; unknown "R7" → 7; anything else → 99. */
export function mccRoundNumber(round: string): number {
  const key = round.trim().toLowerCase().replace(/\s+/g, " ");
  if (key in ROUND_ORDER) return ROUND_ORDER[key];
  const m = /^r(?:ound)?\s*(\d+)$/.exec(key);
  return m ? Number(m[1]) : 99;
}

/** Column label for an MCC round key: 1 → "Round 1", 4 → "Stray". */
export function mccRoundLabel(round: number): string {
  return ROUND_LABELS[round] ?? `Round ${round}`;
}

/** Page category code → MCC category: GN → OPEN, OBC-PH → OBC PwD. */
export function toMccCategory(category: string): string {
  const pwd = /-PH$/i.test(category);
  const base = category.replace(/-PH$/i, "").toUpperCase();
  const mcc = base === "GN" ? "OPEN" : base;
  return pwd ? `${mcc} PwD` : mcc;
}

/** MCC category → page category code: OPEN → GN, "SC PwD" → SC-PH. */
export function fromMccCategory(category: string): string {
  const trimmed = category.trim();
  const pwd = /\s*pwd$/i.test(trimmed);
  const base = trimmed.replace(/\s*pwd$/i, "").toUpperCase();
  const code = base === "OPEN" ? "GN" : base;
  return pwd ? `${code}-PH` : code;
}

/** Map one MCC row to the page model; null when it has no closing rank. */
export function mccItemToCutoffRow(item: MccCutoffItem): NEETCutoffRow | null {
  if (typeof item.closingRank !== "number" || item.closingRank <= 0) return null;
  const round = mccRoundNumber(item.round);
  return {
    college: item.collegeName.trim(),
    state: "",
    type: "",
    quota: item.quota,
    category: fromMccCategory(item.category),
    year: item.year,
    round,
    round_label: mccRoundLabel(round),
    closing_rank: item.closingRank,
    opening_rank: typeof item.openingRank === "number" ? item.openingRank : null,
    closing_score: null,
    seats: 0,
    state_rank: null,
    category_rank: null,
    url: "",
  };
}

export function mccItemsToCutoffRows(items: MccCutoffItem[]): NEETCutoffRow[] {
  const out: NEETCutoffRow[] = [];
  for (const item of items) {
    const row = mccItemToCutoffRow(item);
    if (row) out.push(row);
  }
  return out;
}

/** MCC quotas offered on the page, with the names students know them by. */
export const MCC_QUOTAS: { value: string; label: string }[] = [
  { value: "AIQ", label: "All India Quota" },
  { value: "Open Seat Quota", label: "AIIMS, JIPMER, BHU & AMU" },
  { value: "Self-Financed Merit Seat", label: "Deemed universities" },
  { value: "DELHI UNIVERSITY QUOTA", label: "Delhi University quota" },
  { value: "IP UNIVERSITY QUOTA", label: "IP University quota" },
  { value: "EMPLOYEES STATE INSURANCE SCHEME(ESI)", label: "ESIC (insured persons)" },
  { value: "NON-RESIDENT INDIAN", label: "NRI quota" },
];

export const MCC_COURSES = ["MBBS", "BDS"] as const;

export function mccQuotaLabel(value: string): string {
  return MCC_QUOTAS.find((q) => q.value === value)?.label ?? value;
}
