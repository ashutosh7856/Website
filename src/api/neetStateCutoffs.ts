import axios from "axios";
import { NEET_API_URL } from "@/api/neetApiBase";
import type { NEETCutoffRow } from "@/api/neetV2";
import {
  MH_STATE,
  stateItemsToCutoffRows,
  toStateCategory,
  type StateCutoffItem,
} from "@/lib/neetStateCutoffs";

/**
 * State-quota NEET UG cut-offs (Maharashtra CAP rounds) served by
 * procounsel-neet-api under /api/v1/state-cutoffs.
 */
const client = axios.create({ baseURL: `${NEET_API_URL}/api/v1`, timeout: 30000 });

const PAGE_SIZE = 500; // the API's maximum `limit`
const MAX_PAGES = 12;

export interface StateCutoffsResponse {
  total: number;
  limit: number;
  offset: number;
  items: StateCutoffItem[];
}

export interface StateCutoffQuery {
  state?: string;
  year: number;
  /** Page category code (GN, OBC-PH, SEBC…); converted to OPEN / PWD-OBC. */
  category?: string;
  course?: string;
  college?: string;
}

function params(q: StateCutoffQuery, offset: number) {
  const p: Record<string, string | number> = {
    state: q.state ?? MH_STATE,
    year: q.year,
    limit: PAGE_SIZE,
    offset,
  };
  if (q.category && q.category !== "All") p.category = toStateCategory(q.category);
  if (q.course) p.course = q.course;
  if (q.college?.trim()) p.college_name = q.college.trim();
  return p;
}

/** Every state-quota row for the filters (all rounds), mapped to the page's row model. */
export async function getStateRoundCutoffs(q: StateCutoffQuery): Promise<NEETCutoffRow[]> {
  try {
    const first = await client.get<StateCutoffsResponse>("/state-cutoffs", { params: params(q, 0) });
    const items = [...(first.data.items ?? [])];
    const total = Math.min(first.data.total ?? items.length, PAGE_SIZE * MAX_PAGES);
    const offsets: number[] = [];
    for (let o = PAGE_SIZE; o < total; o += PAGE_SIZE) offsets.push(o);
    const rest = await Promise.all(
      offsets.map((o) => client.get<StateCutoffsResponse>("/state-cutoffs", { params: params(q, o) })),
    );
    for (const r of rest) items.push(...(r.data.items ?? []));
    return stateItemsToCutoffRows(items);
  } catch {
    throw new Error("Couldn't load the cut-offs. Please try again.");
  }
}
