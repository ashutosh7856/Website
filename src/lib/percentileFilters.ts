import { MBA_SNAPSHOT } from "@/data/mbaSnapshot";
import { ALL_COLLEGES, getInstitute, type PercentileRow } from "@/lib/mbaPublic";

/**
 * Client-side filters for the "MBA colleges at N percentile" pages. The page
 * always renders (and prerenders) the full list; these narrow it in the
 * browser only. Every fact comes from the build-time snapshot: a row whose fee,
 * median salary or state we do not hold is never dropped as a mismatch — it is
 * set aside as "unknown" so the page can list it separately.
 */

export type InstituteType = "all" | "iim" | "other";
export type FeeBand = "any" | "under-10" | "10-20" | "20-25" | "25-plus";
export type SalaryBand = "any" | "under-15" | "15-25" | "25-plus";

export interface PercentileFilters {
  type: InstituteType;
  fee: FeeBand;
  salary: SalaryBand;
  /** "" = any state. */
  state: string;
}

export const DEFAULT_FILTERS: PercentileFilters = { type: "all", fee: "any", salary: "any", state: "" };

const LAKH = 100_000;

interface Band<T extends string> {
  id: T;
  label: string;
  /** Inclusive lower bound, INR. */
  min: number;
  /** Exclusive upper bound, INR. */
  max: number;
}

/**
 * Total programme fee. Our IIM and top-private fees cluster at ₹18–27 L, so the
 * bands split that cluster rather than lump it into one "₹20 L+" bucket.
 */
export const FEE_BANDS: Band<Exclude<FeeBand, "any">>[] = [
  { id: "under-10", label: "Under ₹10 L", min: 0, max: 10 * LAKH },
  { id: "10-20", label: "₹10–20 L", min: 10 * LAKH, max: 20 * LAKH },
  { id: "20-25", label: "₹20–25 L", min: 20 * LAKH, max: 25 * LAKH },
  { id: "25-plus", label: "₹25 L+", min: 25 * LAKH, max: Infinity },
];

/** Median salary, INR per annum. */
export const SALARY_BANDS: Band<Exclude<SalaryBand, "any">>[] = [
  { id: "under-15", label: "Under ₹15 L", min: 0, max: 15 * LAKH },
  { id: "15-25", label: "₹15–25 L", min: 15 * LAKH, max: 25 * LAKH },
  { id: "25-plus", label: "₹25 L+", min: 25 * LAKH, max: Infinity },
];

export const TYPE_OPTIONS: { id: InstituteType; label: string }[] = [
  { id: "all", label: "All" },
  { id: "iim", label: "IIMs only" },
  { id: "other", label: "Non-IIM" },
];

/** What we hold about a row's institute and programme, for filtering. */
export interface RowFacts {
  city: string | null;
  state: string | null;
  feeTotal: number | null;
  medianSalary: number | null;
  medianSalaryYear: number | null;
}

export type FilterField = "fee" | "salary" | "state";

const inBand = <T extends string>(bands: Band<T>[], id: T, value: number) => {
  const band = bands.find((b) => b.id === id);
  return !!band && value >= band.min && value < band.max;
};

export const isFiltered = (f: PercentileFilters): boolean =>
  f.type !== DEFAULT_FILTERS.type || f.fee !== DEFAULT_FILTERS.fee || f.salary !== DEFAULT_FILTERS.salary || f.state !== DEFAULT_FILTERS.state;

export interface FilterResult<T> {
  /** Rows that match every active filter. */
  shown: T[];
  /** Rows that match every filter we can check, but miss a figure an active filter needs. */
  unknown: { row: T; missing: FilterField[] }[];
}

/**
 * Pure: split rows into those that match and those we cannot judge. A row that
 * fails any filter it has data for is excluded; a row missing the data for an
 * active filter (and passing the rest) is "unknown", never excluded.
 */
export function filterRows<T extends { isIim: boolean }>(
  rows: T[],
  factsOf: (row: T) => RowFacts,
  f: PercentileFilters,
): FilterResult<T> {
  const shown: T[] = [];
  const unknown: FilterResult<T>["unknown"] = [];
  for (const row of rows) {
    if (f.type === "iim" && !row.isIim) continue;
    if (f.type === "other" && row.isIim) continue;
    const facts = factsOf(row);
    const missing: FilterField[] = [];
    if (f.fee !== "any") {
      if (facts.feeTotal === null) missing.push("fee");
      else if (!inBand(FEE_BANDS, f.fee, facts.feeTotal)) continue;
    }
    if (f.salary !== "any") {
      if (facts.medianSalary === null) missing.push("salary");
      else if (!inBand(SALARY_BANDS, f.salary, facts.medianSalary)) continue;
    }
    if (f.state) {
      if (facts.state === null) missing.push("state");
      else if (facts.state !== f.state) continue;
    }
    if (missing.length) unknown.push({ row, missing });
    else shown.push(row);
  }
  return { shown, unknown };
}

// ── Query string (read after mount only; never during render) ───────────────

const FEE_IDS = new Set<string>(FEE_BANDS.map((b) => b.id));
const SALARY_IDS = new Set<string>(SALARY_BANDS.map((b) => b.id));
const TYPE_IDS = new Set<string>(["iim", "other"]);

/** Filters from a query string; unknown or invalid values fall back to the default. */
export function filtersFromSearch(search: string, states: readonly string[]): PercentileFilters {
  const q = new URLSearchParams(search);
  const type = q.get("type") ?? "";
  const fee = q.get("fee") ?? "";
  const salary = q.get("salary") ?? "";
  const state = q.get("state") ?? "";
  return {
    type: TYPE_IDS.has(type) ? (type as InstituteType) : "all",
    fee: FEE_IDS.has(fee) ? (fee as FeeBand) : "any",
    salary: SALARY_IDS.has(salary) ? (salary as SalaryBand) : "any",
    state: states.includes(state) ? state : "",
  };
}

/** The query string for these filters, keeping any other params (utm_*, etc.). */
export function filtersToSearch(f: PercentileFilters, current: string): string {
  const q = new URLSearchParams(current);
  const set = (key: string, value: string, fallback: string) => (value === fallback ? q.delete(key) : q.set(key, value));
  set("type", f.type, "all");
  set("fee", f.fee, "any");
  set("salary", f.salary, "any");
  set("state", f.state, "");
  const s = q.toString();
  return s ? `?${s}` : "";
}

// ── Facts from the snapshot ───────────────────────────────────────────────────

/**
 * City → state, from every profile and NIRF row in the snapshot, kept only
 * when all of them agree. Lets a cut-off set that has a city but no profile
 * be placed in a state without typing anything in by hand.
 */
const CITY_STATE: ReadonlyMap<string, string> = (() => {
  const seen = new Map<string, Set<string>>();
  const add = (city: string | null | undefined, state: string | null | undefined) => {
    if (!city || !state) return;
    const key = city.trim().toLowerCase();
    if (!seen.has(key)) seen.set(key, new Set());
    seen.get(key)!.add(state.trim());
  };
  for (const c of ALL_COLLEGES) add(c.city, c.state);
  for (const n of MBA_SNAPSHOT.nirf?.rankings ?? []) add(n.city, n.state);
  const out = new Map<string, string>();
  for (const [city, states] of seen) if (states.size === 1) out.set(city, [...states][0]);
  return out;
})();

/** Fee, median salary, city and state for one percentile row, or null where we hold none. */
export function rowFacts(row: PercentileRow): RowFacts {
  const [prefix, code] = row.key.split(":");
  const inst = row.slug ? getInstitute(row.slug) : undefined;
  const set = inst ? undefined : MBA_SNAPSHOT.catCutoffs.find((s) => s.slug === prefix);
  const programme = inst ? (inst.programs.find((p) => p.code === code) ?? (inst.programs.length === 1 ? inst.programs[0] : undefined)) : undefined;
  const city = inst?.city ?? set?.city ?? null;
  const state = inst?.state ?? (city ? (CITY_STATE.get(city.trim().toLowerCase()) ?? null) : null);
  return {
    city,
    state,
    feeTotal: programme?.feeTotal ?? null,
    medianSalary: programme?.medianSalary ?? null,
    medianSalaryYear: programme?.medianSalaryYear ?? null,
  };
}

/** "₹17.9 L" — compact, for a table's meta line and filter chips. */
export function formatLakhShort(value: number): string {
  return `₹${Number((value / LAKH).toFixed(1)).toString()} L`;
}
