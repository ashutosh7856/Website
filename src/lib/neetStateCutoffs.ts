import type { NEETCutoffRow } from "@/api/neetV2";

/**
 * Pure mapping between procounsel-neet-api's state-quota cut-off rows
 * (GET /api/v1/state-cutoffs, Maharashtra CAP rounds) and the round-wise row
 * model the NEET cut-off page renders (NEETCutoffRow).
 */

/** One row of GET /api/v1/state-cutoffs `items` (fields the page uses). */
export interface StateCutoffItem {
  year: number;
  state: string;
  round: string;
  /** Seat pool: the category ("OPEN", "SC"…) or the women's seats ("OPEN (W)"). */
  quota: string;
  category: string;
  course: string;
  collegeName: string;
  collegeCode?: string | null;
  openingRank?: number | null;
  closingRank: number | null;
  allottedRows?: number | null;
}

/** Page quota value for Maharashtra state quota (2026 only). */
export const MH_STATE_QUOTA = "MH_STATE";
export const MH_STATE_QUOTA_LABEL = "Maharashtra State Quota";
export const MH_STATE = "Maharashtra";

/** Categories that exist only in Maharashtra state counselling. */
export const MH_ONLY_CATEGORIES: { value: string; label: string }[] = [
  { value: "SEBC", label: "SEBC" },
  { value: "VJA", label: "VJ-A" },
  { value: "NTB", label: "NT-B" },
  { value: "NTC", label: "NT-C" },
  { value: "NTD", label: "NT-D" },
];

const MH_ONLY = new Set(MH_ONLY_CATEGORIES.map((c) => c.value));

export function isMhOnlyCategory(category: string): boolean {
  return MH_ONLY.has(category);
}

/** Page category code → state category: GN → OPEN, OBC-PH → PWD-OBC, SEBC as-is. */
export function toStateCategory(category: string): string {
  const pwd = /-PH$/i.test(category);
  const base = category.replace(/-PH$/i, "").toUpperCase();
  const state = base === "GN" ? "OPEN" : base;
  return pwd ? `PWD-${state}` : state;
}

/** State category → page category code: OPEN → GN, PWD-SC → SC-PH. */
export function fromStateCategory(category: string): string {
  const upper = category.trim().toUpperCase();
  const pwd = upper.startsWith("PWD-");
  const base = pwd ? upper.slice(4) : upper;
  const code = base === "OPEN" ? "GN" : base;
  return pwd ? `${code}-PH` : code;
}

/**
 * Maharashtra rounds in counselling order: R1–R3 → 1–3, stray vacancy rounds
 * SVR1–3 → 4–6, special stray SSVR1–5 → 7–11. Anything unknown sorts last.
 */
export function stateRoundNumber(round: string): number {
  const key = round.trim().toUpperCase().replace(/\s+/g, "");
  let m = /^R(\d+)$/.exec(key);
  if (m) return Number(m[1]);
  m = /^SVR(\d+)$/.exec(key);
  if (m) return 3 + Number(m[1]);
  m = /^SSVR(\d+)$/.exec(key);
  if (m) return 6 + Number(m[1]);
  return 99;
}

/** Column label for a state round key: 2 → "Round 2", 5 → "Stray 2", 7 → "Special stray 1". */
export function stateRoundLabel(round: number): string {
  if (round >= 1 && round <= 3) return `Round ${round}`;
  if (round >= 4 && round <= 6) return `Stray ${round - 3}`;
  if (round >= 7 && round <= 11) return `Special stray ${round - 6}`;
  return "Other";
}

/** True for women-only seat rows ("OPEN (W)", "SC (W)"). */
export function isWomenQuota(quota: string): boolean {
  return /\(W\)\s*$/i.test(quota);
}

/** Map one state row to the page model; null when it has no closing rank. */
export function stateItemToCutoffRow(item: StateCutoffItem): NEETCutoffRow | null {
  if (typeof item.closingRank !== "number" || item.closingRank <= 0) return null;
  const round = stateRoundNumber(item.round);
  return {
    college: item.collegeName.trim(),
    college_code: item.collegeCode ? String(item.collegeCode).trim() : undefined,
    state: "",
    type: "",
    quota: item.quota.trim(),
    category: fromStateCategory(item.category),
    year: item.year,
    round,
    round_label: stateRoundLabel(round),
    closing_rank: item.closingRank,
    opening_rank: typeof item.openingRank === "number" ? item.openingRank : null,
    closing_score: null,
    seats: 0,
    state_rank: null,
    category_rank: null,
    url: "",
  };
}

export function stateItemsToCutoffRows(items: StateCutoffItem[]): NEETCutoffRow[] {
  const out: NEETCutoffRow[] = [];
  for (const item of items) {
    const row = stateItemToCutoffRow(item);
    if (row) out.push(row);
  }
  return out;
}
