import axios from "axios";
import { NEET_API_URL } from "@/api/neetApiBase";
import type { NEETCutoffRow } from "@/api/neetV2";
import { mccItemsToCutoffRows, toMccCategory, type MccCutoffItem } from "@/lib/neetMcc";

/**
 * MCC (All India Quota) NEET UG cut-offs served by procounsel-neet-api under
 * /api/v1/mcc (base URL from VITE_NEET_COUNSELLING_API_URL, see neetApiBase.ts).
 * The older round-cutoffs source in neetV2.ts covers 2022–2025; MCC_YEAR and
 * later come from here.
 */
const MCC_BASE_URL = `${NEET_API_URL}/api/v1/mcc`;

const client = axios.create({ baseURL: MCC_BASE_URL, timeout: 30000 });

/** Counselling year served by this API on the cut-off page. */
export const MCC_YEAR = 2026;

const PAGE_SIZE = 500; // the API's maximum `limit`
const MAX_PAGES = 12;

export interface MccCutoffsResponse {
  total: number;
  limit: number;
  offset: number;
  items: MccCutoffItem[];
}

export interface MccCutoffQuery {
  year?: number;
  /** Page category code (GN, OBC-PH…); converted to MCC's OPEN / "OBC PwD". */
  category?: string;
  quota?: string;
  course?: string;
  college?: string;
}

function params(q: MccCutoffQuery, offset: number) {
  const p: Record<string, string | number> = {
    year: q.year ?? MCC_YEAR,
    limit: PAGE_SIZE,
    offset,
  };
  if (q.category && q.category !== "All") p.category = toMccCategory(q.category);
  if (q.quota && q.quota !== "All") p.quota = q.quota;
  if (q.course) p.course = q.course;
  if (q.college?.trim()) p.college_name = q.college.trim();
  return p;
}

/**
 * Every MCC row for the filters (all rounds), mapped to the page's row model.
 * The API pages at 500 rows; the first call says how many more to fetch.
 */
export async function getMccRoundCutoffs(q: MccCutoffQuery): Promise<NEETCutoffRow[]> {
  try {
    const first = await client.get<MccCutoffsResponse>("/cutoffs", { params: params(q, 0) });
    const items = [...(first.data.items ?? [])];
    const total = Math.min(first.data.total ?? items.length, PAGE_SIZE * MAX_PAGES);
    const offsets: number[] = [];
    for (let o = PAGE_SIZE; o < total; o += PAGE_SIZE) offsets.push(o);
    const rest = await Promise.all(
      offsets.map((o) => client.get<MccCutoffsResponse>("/cutoffs", { params: params(q, o) })),
    );
    for (const r of rest) items.push(...(r.data.items ?? []));
    return mccItemsToCutoffRows(items);
  } catch {
    throw new Error("Couldn't load the cut-offs. Please try again.");
  }
}
