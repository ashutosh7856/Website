import axios from "axios";
import { NEET_API_URL } from "@/api/neetApiBase";
import type { AbroadCountryId, AbroadLevel, AbroadRoute } from "@/data/abroadUniversities";

/**
 * Study-abroad universities with campus photos and facts, served by
 * procounsel-neet-api under /api/v1/abroad (contract: procounsel-neet-api
 * docs/api-reference.md, "Abroad universities"). The pages always have the
 * bundled list (src/data/abroadUniversities.ts) to fall back on, so every
 * function here simply throws on failure and the caller decides what to show.
 */
const ABROAD_BASE_URL = `${NEET_API_URL}/api/v1/abroad`;

const api = axios.create({ baseURL: ABROAD_BASE_URL, timeout: 12_000 });

export interface AbroadRanking {
  /** e.g. "QS World University Rankings" */
  source: string;
  rank: number;
  year: number;
}

export interface AbroadImage {
  url: string;
  /** A smaller copy (about 640px) for cards. */
  thumbUrl?: string | null;
  /** "wikimedia" | "upload" | "other". Anything but "upload" must show credit + license. */
  source?: string | null;
  credit?: string | null;
  license?: string | null;
  licenseUrl?: string | null;
  sourceUrl?: string | null;
  caption?: string | null;
  width?: number | null;
  height?: number | null;
}

export interface AbroadTextSource {
  name: string;
  url: string;
  license?: string | null;
  licenseUrl?: string | null;
}

export interface AbroadUniversitySummary {
  slug: string;
  /** The website's own slug (src/data/abroadUniversities.ts). */
  seedSlug: string;
  name: string;
  country: AbroadCountryId;
  countryName: string;
  city?: string | null;
  campuses: string[];
  levels: AbroadLevel[];
  routeTypes: AbroadRoute["type"][];
  ranking?: AbroadRanking | null;
  coverImage?: AbroadImage | null;
  logoUrl?: string | null;
}

export interface AbroadUniversityList {
  items: AbroadUniversitySummary[];
  total: number;
  nextCursor: string | null;
}

export interface AbroadUniversityDetail extends AbroadUniversitySummary {
  routes: AbroadRoute[];
  description?: string | null;
  descriptionSource?: AbroadTextSource | null;
  website?: string | null;
  founded?: number | null;
  tuitionUsdApprox?: number | null;
  gallery: AbroadImage[];
  logo?: AbroadImage | null;
  updatedAt?: string | null;
}

/** The API's page size cap. */
const PAGE_LIMIT = 100;
/** 465 universities today; stop well before a runaway cursor loop. */
const MAX_PAGES = 12;

function requireBase() {
  if (!NEET_API_URL) throw new Error("NEET API base URL is not configured");
}

/**
 * Every active university, optionally in one country, in the API's "featured"
 * order (ranked first, then those with a photo, then by name). Follows the
 * cursor until the list is complete, so a partial list is never shown.
 */
export async function fetchAbroadUniversities(
  country?: AbroadCountryId,
  signal?: AbortSignal,
): Promise<AbroadUniversitySummary[]> {
  requireBase();
  const items: AbroadUniversitySummary[] = [];
  let cursor: string | null = null;
  for (let page = 0; page < MAX_PAGES; page++) {
    const { data }: { data: AbroadUniversityList } = await api.get<AbroadUniversityList>("/universities", {
      params: { country, sort: "featured", limit: PAGE_LIMIT, ...(cursor ? { cursor } : {}) },
      signal,
    });
    if (!data || !Array.isArray(data.items)) throw new Error("Unexpected universities response");
    items.push(...data.items);
    cursor = data.nextCursor ?? null;
    if (!cursor) break;
  }
  return items;
}

/**
 * The first few universities of one country in "featured" order: one page, no
 * cursor. For pages that only show a handful (the main study-abroad page).
 */
export async function fetchFeaturedAbroadUniversities(
  country: AbroadCountryId,
  limit: number,
  signal?: AbortSignal,
): Promise<AbroadUniversitySummary[]> {
  requireBase();
  const { data } = await api.get<AbroadUniversityList>("/universities", {
    params: { country, sort: "featured", limit: Math.min(limit, PAGE_LIMIT) },
    signal,
  });
  if (!data || !Array.isArray(data.items)) throw new Error("Unexpected universities response");
  return data.items;
}

/** One university by the website's slug (seedSlug) and its country. Null when the API has no such university. */
export async function fetchAbroadUniversity(
  slug: string,
  country: AbroadCountryId,
  signal?: AbortSignal,
): Promise<AbroadUniversityDetail | null> {
  requireBase();
  try {
    const { data } = await api.get<AbroadUniversityDetail>(`/universities/${encodeURIComponent(slug)}`, {
      params: { country },
      signal,
    });
    if (!data || typeof data.name !== "string") throw new Error("Unexpected university response");
    return data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) return null;
    throw error;
  }
}
