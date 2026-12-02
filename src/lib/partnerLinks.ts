import { useQuery } from "@tanstack/react-query";
import { API_CONFIG } from "@/api/config";
import { partnerFor, type PartnerApplyLink, type PartnerCollege } from "@/data/partnerColleges";

/**
 * Partner (tie-up) colleges as the team manages them in the admin panel
 * (MBA → Partner colleges; backend GET /api/partnerColleges, Firestore
 * partnerColleges). When the API answers, its list is the whole truth: a
 * college that is not in it is not shown as a partner. When it cannot be
 * reached (or during tests), the bundled list in src/data/partnerColleges.ts
 * is used instead, so the label and Apply buttons never vanish on an outage.
 */

export const PARTNER_LINKS_PATH = "/api/partnerColleges";
export const PARTNER_LINKS_QUERY_KEY = ["partner-colleges"] as const;

export interface LivePartner {
  slug: string;
  applyLinks: PartnerApplyLink[];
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
    const { slug, applyLinks } = row as { slug?: unknown; applyLinks?: unknown };
    if (typeof slug !== "string" || !slug) continue;
    const links = (Array.isArray(applyLinks) ? applyLinks : [])
      .filter((l): l is { label: string; url: string } => !!l && typeof l.label === "string" && l.label.trim() !== "" && isHttps(l.url))
      .map((l) => ({ label: l.label.trim(), url: l.url.trim() }));
    out.push({ slug, applyLinks: links });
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

/** The live entry when the API answered; otherwise the bundled one. */
export function resolvePartner(slug: string, live: LivePartner[] | undefined): PartnerCollege | null {
  if (live) {
    const hit = live.find((p) => p.slug === slug);
    return hit ? { applyLinks: hit.applyLinks } : null;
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
