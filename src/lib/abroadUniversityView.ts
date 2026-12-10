import type { AbroadImage, AbroadRanking, AbroadTextSource, AbroadUniversityDetail, AbroadUniversitySummary } from "@/api/abroadUniversities";
import type { AbroadRoute, AbroadUniversity } from "@/data/abroadUniversities";
import { UNIVERSITIES_PATH, abroadCountry } from "@/lib/abroadCountries";
import { absoluteUrl } from "@/lib/siteUrl.mjs";

/**
 * What the university pages render: the bundled list entry (name, levels,
 * routes; enough for the Apply dialog) plus whatever the abroad-universities
 * API adds (photos, ranking, facts). Every field the API adds is optional, so
 * the pages look complete on the bundled list alone when the API is down.
 */
export interface AbroadUniversityView extends AbroadUniversity {
  city?: string | null;
  ranking?: AbroadRanking | null;
  coverImage?: AbroadImage | null;
  logoUrl?: string | null;
}

export interface AbroadUniversityDetailView extends AbroadUniversityView {
  description?: string | null;
  descriptionSource?: AbroadTextSource | null;
  website?: string | null;
  founded?: number | null;
  tuitionUsdApprox?: number | null;
  gallery: AbroadImage[];
}

/** /study-abroad/universities/<country>/<website slug> */
/**
 * Index a university page only when it has a description and data of our own
 * (a ranking or a tuition figure). Keep in step with isIndexableDetail in
 * scripts/abroad-universities.mjs, which decides the sitemap.
 */
export function isIndexableUniversity(u: { description?: string | null; ranking?: unknown; tuitionUsdApprox?: number | null }): boolean {
  return !!u.description?.trim() && (u.ranking != null || u.tuitionUsdApprox != null);
}

export function universityPath(u: Pick<AbroadUniversity, "country" | "slug">): string {
  return `${UNIVERSITIES_PATH}/${u.country}/${u.slug}`;
}

const isHttps = (url: string | null | undefined): url is string => typeof url === "string" && /^https:\/\//.test(url);

/**
 * Is the image safe to show? Our own uploads always are. Anything else
 * (Wikimedia Commons, another site) only with its credit and licence, which
 * the page then shows: that is the licence condition. An image missing them
 * is dropped rather than shown without attribution.
 */
export function displayableImage(image: AbroadImage | null | undefined): AbroadImage | null {
  if (!image || !isHttps(image.url)) return null;
  if (image.source === "upload") return image;
  return image.credit?.trim() && image.license?.trim() ? image : null;
}

/**
 * Commons author fields often carry wiki leftovers: "Name ( talk )",
 * "(User: Name )", signatures with "(UTC)" timestamps, "at English Wikipedia"
 * upload notes or a whole paragraph. Keep the person's name; the link on the
 * credit still opens the Commons page with the full original attribution.
 */
export function cleanCredit(raw: string): string {
  let s = raw.replace(/\s+/g, " ").trim();
  s = s.replace(/\(\s*User:\s*([^)]+?)\s*\)/gi, "$1");
  s = s.replace(/\(\s*talk\s*\)\s*(self)?/gi, "");
  s = s.replace(/\s*\d{1,2}:\d{2},\s*\d{1,2}\s+\w+\s+\d{4}\s*\(UTC\)/g, "");
  s = s.replace(/^\s*(?:The\s+)?original uploader was\s+(.+?)\s+at\s+\S+\s+Wiki\w*.*$/i, "$1");
  s = s.replace(/\.?\s*The original uploader was .*$/i, "");
  s = s.replace(/\s+at English Wiki\w*\b.*$/i, "");
  s = s.replace(/^\(\s*([^()]+?)\s*\)$/, "$1");
  s = s.replace(/,\s*releases all rights.*$/i, "");
  s = s.replace(/\s+/g, " ").replace(/^[\s,.;:—-]+|[\s,;:—-]+$/g, "").trim();
  if (s.length > 60) s = `${s.slice(0, 57).replace(/[\s,.;:]+\S*$/, "")}…`;
  return s || raw.trim().slice(0, 60);
}

/** Third-party images carry a visible "Photo: credit, licence" line. */
export function needsCredit(image: AbroadImage): boolean {
  return image.source !== "upload";
}

/** "QS World University Rankings" -> "QS"; "Times Higher Education ..." -> "THE". */
export function rankingSourceShort(source: string): string {
  if (/\bQS\b/i.test(source)) return "QS";
  if (/times higher education|\bTHE\b/i.test(source)) return "THE";
  if (/shanghai|academic ranking of world universities|\bARWU\b/i.test(source)) return "ARWU";
  if (/U\.?S\.? News/i.test(source)) return "US News";
  return source.length > 18 ? `${source.slice(0, 16).trim()}…` : source;
}

const SMALL_WORDS = new Set(["of", "the", "and", "at", "in", "for", "de", "&", "-"]);

/** "Trinity College Dublin" -> "TCD", "University of Exeter" -> "UE": the placeholder monogram. */
export function monogram(name: string): string {
  const letters = name
    .replace(/\(.*?\)/g, " ")
    .split(/[\s,/]+/)
    .filter((w) => w && !SMALL_WORDS.has(w.toLowerCase()))
    .map((w) => w.replace(/[^A-Za-z]/g, "").charAt(0).toUpperCase())
    .filter(Boolean);
  return letters.slice(0, 3).join("") || "U";
}

/** Keep the bundled routes (they name the pathway provider), limited to the route types the API still lists. */
function routesFor(staticU: AbroadUniversity | undefined, routeTypes: AbroadRoute["type"][], fallback?: AbroadRoute[]): AbroadRoute[] {
  if (fallback && fallback.length) return fallback;
  const types = routeTypes.length ? routeTypes : staticU?.routes.map((r) => r.type) ?? ["direct"];
  const fromStatic = staticU?.routes.filter((r) => types.includes(r.type)) ?? [];
  const missing = types.filter((t) => !fromStatic.some((r) => r.type === t));
  return [...fromStatic, ...missing.map((type) => ({ type, via: null, levels: [] }))];
}

function staticKey(country: string, slug: string) {
  return `${country}/${slug}`;
}

function fromSummary(s: AbroadUniversitySummary, staticU: AbroadUniversity | undefined): AbroadUniversityView {
  return {
    slug: s.seedSlug || s.slug,
    name: s.name || staticU?.name || s.slug,
    country: s.country,
    campuses: s.campuses?.length ? s.campuses : staticU?.campuses ?? [],
    levels: s.levels?.length ? s.levels : staticU?.levels ?? [],
    routes: routesFor(staticU, s.routeTypes ?? []),
    city: s.city ?? null,
    ranking: s.ranking ?? null,
    coverImage: displayableImage(s.coverImage),
    logoUrl: isHttps(s.logoUrl) ? s.logoUrl : null,
  };
}

/**
 * The API's list joined to the bundled one by the website slug. The API's set
 * and order win (an admin can hide a university); each entry keeps the
 * bundled routes so the Apply dialog still names the pathway provider.
 */
export function mergeSummaries(api: AbroadUniversitySummary[], statics: AbroadUniversity[]): AbroadUniversityView[] {
  const byKey = new Map(statics.map((u) => [staticKey(u.country, u.slug), u]));
  const seen = new Set<string>();
  const out: AbroadUniversityView[] = [];
  for (const s of api) {
    if (!s || !s.country || !(s.seedSlug || s.slug)) continue;
    const view = fromSummary(s, byKey.get(staticKey(s.country, s.seedSlug || s.slug)));
    const key = staticKey(view.country, view.slug);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(view);
  }
  return out;
}

/** A bundled entry on its own (the API is down or does not know it). */
export function staticDetail(u: AbroadUniversity): AbroadUniversityDetailView {
  return { ...u, gallery: [] };
}

/** One university's page: API detail on top of the bundled entry; either may be missing. */
export function mergeDetail(
  detail: AbroadUniversityDetail | null | undefined,
  staticU: AbroadUniversity | undefined,
): AbroadUniversityDetailView | null {
  if (!detail) return staticU ? staticDetail(staticU) : null;
  const base = fromSummary(detail, staticU);
  const cover = base.coverImage;
  const gallery = (detail.gallery ?? [])
    .map(displayableImage)
    .filter((img): img is AbroadImage => img !== null && img.url !== cover?.url)
    .slice(0, 8);
  return {
    ...base,
    routes: routesFor(staticU, detail.routeTypes ?? [], detail.routes),
    description: detail.description?.trim() || null,
    descriptionSource: detail.descriptionSource && isHttps(detail.descriptionSource.url) ? detail.descriptionSource : null,
    website: detail.website && /^https?:\/\//.test(detail.website) ? detail.website : null,
    founded: detail.founded ?? null,
    tuitionUsdApprox: detail.tuitionUsdApprox ?? null,
    gallery,
  };
}

export type UniversitySort = "featured" | "name";

/** Ranked first (best rank first), then those with a photo, then A to Z: the API's "featured" order. */
export function sortUniversities<T extends AbroadUniversityView>(list: T[], sort: UniversitySort): T[] {
  const byName = (a: T, b: T) => a.name.localeCompare(b.name);
  if (sort === "name") return [...list].sort(byName);
  return [...list].sort((a, b) => {
    const ra = a.ranking?.rank ?? Infinity;
    const rb = b.ranking?.rank ?? Infinity;
    if (ra !== rb) return ra - rb;
    const pa = a.coverImage ? 0 : 1;
    const pb = b.coverImage ? 0 : 1;
    if (pa !== pb) return pa - pb;
    return byName(a, b);
  });
}

/** "about US$28,000 a year" */
export function formatTuition(usd: number): string {
  return `about US$${Math.round(usd).toLocaleString("en-US")} a year`;
}

/** schema.org BreadcrumbList for a university page trail. */
export function breadcrumbLd(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
  };
}

/** Where it is: "Dublin, Ireland" (city from the API), else the first campuses, else the country. */
export function placeLine(u: AbroadUniversityView): string {
  const country = abroadCountry(u.country)?.short ?? u.country;
  const place = u.city || u.campuses.slice(0, 2).join(" · ");
  return place ? `${place}, ${country}` : country;
}
