import { useQuery } from "@tanstack/react-query";
import {
  fetchFeaturedAbroadUniversities,
  type AbroadImage,
  type AbroadUniversitySummary,
} from "@/api/abroadUniversities";
import type { AbroadCountryId } from "@/data/abroadUniversities";
import { ABROAD_COUNTRIES } from "@/lib/abroadCountries";
import { displayableImage } from "@/lib/abroadUniversityView";
import { ABROAD_UNIVERSITIES_STATIC_PATH, withStaticFallback } from "@/lib/staticContent";

/**
 * Campus photos for the main study-abroad page: one cover per country and a
 * few featured universities. Deliberately light: it never imports the bundled
 * university list (190 KB), asks the API for the first few universities of
 * each country, and keeps only what the page shows, so the data the prerender
 * saves with /study-abroad stays small. When the API fails (always during the
 * prerender) it reads the same-origin snapshot the university pages use.
 *
 * Everything here is an extra: the page's copy, links and lead form render
 * without it, and the cards fall back to a plain brand surface.
 */

export interface ShowcaseUniversity {
  slug: string;
  name: string;
  country: AbroadCountryId;
  city: string | null;
  coverImage: AbroadImage;
}

export interface AbroadShowcase {
  /** The first university with a photo in each country, for its country card. */
  covers: Partial<Record<AbroadCountryId, ShowcaseUniversity>>;
  featured: ShowcaseUniversity[];
}

const PER_COUNTRY = 8;
const FEATURED = 4;

function withPhoto(s: AbroadUniversitySummary): ShowcaseUniversity | null {
  const image = displayableImage(s?.coverImage);
  if (!image || typeof s.name !== "string") return null;
  return { slug: s.seedSlug || s.slug, name: s.name, country: s.country, city: s.city ?? null, coverImage: image };
}

/** One cover per country, then featured universities taken in turn from each country. */
export function pickShowcase(all: AbroadUniversitySummary[]): AbroadShowcase {
  const byCountry = ABROAD_COUNTRIES.map((c) =>
    all
      .filter((u) => u?.country === c.id)
      .map(withPhoto)
      .filter((u): u is ShowcaseUniversity => u !== null)
      .slice(0, PER_COUNTRY),
  );
  const covers: AbroadShowcase["covers"] = {};
  ABROAD_COUNTRIES.forEach((c, i) => {
    if (byCountry[i][0]) covers[c.id] = byCountry[i][0];
  });
  const featured: ShowcaseUniversity[] = [];
  for (let round = 1; round < PER_COUNTRY && featured.length < FEATURED; round++) {
    for (const list of byCountry) {
      if (list[round] && featured.length < FEATURED) featured.push(list[round]);
    }
  }
  return { covers, featured };
}

async function loadShowcase(signal: AbortSignal): Promise<AbroadShowcase> {
  const all = await withStaticFallback<AbroadUniversitySummary[]>(
    async () => (await Promise.all(ABROAD_COUNTRIES.map((c) => fetchFeaturedAbroadUniversities(c.id, PER_COUNTRY, signal)))).flat(),
    ABROAD_UNIVERSITIES_STATIC_PATH,
  );
  return pickShowcase(Array.isArray(all) ? all : []);
}

const EMPTY: AbroadShowcase = { covers: {}, featured: [] };

export function useAbroadShowcase(): AbroadShowcase {
  const { data } = useQuery({
    queryKey: ["abroad-showcase"],
    queryFn: ({ signal }) => loadShowcase(signal),
    staleTime: 5 * 60_000,
  });
  return data ?? EMPTY;
}
