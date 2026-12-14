import { useQuery } from "@tanstack/react-query";
import { API_CONFIG } from "@/api/config";
import { PARTNER_COLLEGES, partnerFor, type PartnerApplyLink, type PartnerCollege, type PartnerPhoto } from "@/data/partnerColleges";
import { INDIA_CAMPUS_SLUGS } from "@/lib/indiaCampusRoutes.mjs";
import { DUBAI_CAMPUS_SLUGS } from "@/lib/dubaiCampusRoutes.mjs";

/**
 * Partner (tie-up) colleges as the team manages them in the admin panel
 * (MBA → Partner colleges; backend GET /api/partnerColleges, Firestore
 * partnerColleges). When the API returns partners, its list is the whole
 * truth: a college that is not in it is not shown as a partner. When it
 * cannot be reached, returns an empty list, or during tests, the bundled list
 * in src/data/partnerColleges.ts is used instead, so the label and Apply
 * buttons never vanish on an outage or before the admin import.
 *
 * Exception: the international campuses in India (INDIA_CAMPUS_SLUGS) and the
 * Dubai campuses (DUBAI_CAMPUS_SLUGS), confirmed partners since Dec 2026, are always partners, from the bundled
 * list when the admin panel has no entry for them. An admin entry for a campus
 * replaces its bundled links and photos. The public API only lists shown
 * partners, so hiding a campus means removing it from ALWAYS_PARTNERS here.
 */

/** Partners whatever the admin list says (see above). */
const ALWAYS_PARTNERS: readonly string[] = [...DUBAI_CAMPUS_SLUGS, ...INDIA_CAMPUS_SLUGS];

function bundledEntry(slug: string): LivePartner | null {
  const p = partnerFor(slug);
  return p ? { slug, applyLinks: p.applyLinks, coverUrl: p.coverUrl ?? null, logoUrl: p.logoUrl ?? null, gallery: p.gallery ?? [] } : null;
}

export const PARTNER_LINKS_PATH = "/api/partnerColleges";
export const PARTNER_LINKS_QUERY_KEY = ["partner-colleges"] as const;

export interface LivePartner {
  slug: string;
  applyLinks: PartnerApplyLink[];
  coverUrl: string | null;
  logoUrl: string | null;
  gallery: PartnerPhoto[];
}

function isHttps(url: unknown): url is string {
  if (typeof url !== "string") return false;
  try {
    return new URL(url).protocol === "https:";
  } catch {
    return false;
  }
}

/** Keeps only well-formed entries and https links; anything else is dropped, never rendered. */
export function parseLivePartners(body: unknown): LivePartner[] {
  if (!Array.isArray(body)) throw new Error("partner list: not an array");
  const out: LivePartner[] = [];
  for (const row of body) {
    if (!row || typeof row !== "object") continue;
    const { slug, applyLinks, coverUrl, logoUrl, gallery } = row as {
      slug?: unknown;
      applyLinks?: unknown;
      coverUrl?: unknown;
      logoUrl?: unknown;
      gallery?: unknown;
    };
    if (typeof slug !== "string" || !slug) continue;
    const links = (Array.isArray(applyLinks) ? applyLinks : [])
      .filter((l): l is { label: string; url: string } => !!l && typeof l.label === "string" && l.label.trim() !== "" && isHttps(l.url))
      .map((l) => ({ label: l.label.trim(), url: l.url.trim() }));
    const photos = (Array.isArray(gallery) ? gallery : [])
      .filter((g): g is { url: string; caption?: unknown } => !!g && isHttps(g.url))
      .slice(0, 8)
      .map((g) => ({ url: g.url, caption: typeof g.caption === "string" && g.caption.trim() ? g.caption.trim() : null }));
    out.push({
      slug,
      applyLinks: links,
      coverUrl: isHttps(coverUrl) ? coverUrl : null,
      logoUrl: isHttps(logoUrl) ? logoUrl : null,
      gallery: photos,
    });
  }
  return out;
}

export async function fetchLivePartners(signal?: AbortSignal): Promise<LivePartner[]> {
  const base = API_CONFIG.baseUrl;
  if (!base) throw new Error("partner list: VITE_API_BASE_URL is not set");
  const res = await fetch(`${base.replace(/\/+$/, "")}${PARTNER_LINKS_PATH}`, { headers: { Accept: "application/json" }, signal });
  if (!res.ok) throw new Error(`partner list: HTTP ${res.status}`);
  return parseLivePartners(await res.json());
}

/**
 * The live entry when the admin panel has partners; otherwise the bundled one.
 * An empty live list means "not set up yet" (nothing imported), never "no
 * partners at all", so it must not hide every partner label.
 */
export function resolvePartner(slug: string, live: LivePartner[] | undefined): PartnerCollege | null {
  if (live && live.length > 0) {
    const hit = live.find((p) => p.slug === slug);
    if (hit) return { applyLinks: hit.applyLinks, coverUrl: hit.coverUrl, logoUrl: hit.logoUrl, gallery: hit.gallery };
    return ALWAYS_PARTNERS.includes(slug) ? partnerFor(slug) : null;
  }
  return partnerFor(slug);
}

export function usePartner(slug: string): PartnerCollege | null {
  const { data } = useQuery({
    queryKey: PARTNER_LINKS_QUERY_KEY,
    queryFn: ({ signal }) => fetchLivePartners(signal),
    staleTime: 5 * 60_000,
    retry: 1,
  });
  return resolvePartner(slug, data);
}

/**
 * Every partner, in the same way usePartner resolves one: the admin panel's
 * list when it has partners, else the bundled list.
 */
export function resolvePartnerList(live: LivePartner[] | undefined): LivePartner[] {
  if (live && live.length > 0) {
    const listed = new Set(live.map((p) => p.slug));
    const extra = ALWAYS_PARTNERS.filter((s) => !listed.has(s))
      .map(bundledEntry)
      .filter((p): p is LivePartner => p !== null);
    return [...live, ...extra];
  }
  return Object.entries(PARTNER_COLLEGES).map(([slug, p]) => ({
    slug,
    applyLinks: p.applyLinks,
    coverUrl: p.coverUrl ?? null,
    logoUrl: p.logoUrl ?? null,
    gallery: p.gallery ?? [],
  }));
}

export function usePartnerList(enabled = true): LivePartner[] {
  const { data } = useQuery({
    queryKey: PARTNER_LINKS_QUERY_KEY,
    queryFn: ({ signal }) => fetchLivePartners(signal),
    staleTime: 5 * 60_000,
    retry: 1,
    enabled,
  });
  return resolvePartnerList(data);
}
