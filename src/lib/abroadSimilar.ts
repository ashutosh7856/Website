import type { AbroadUniversity } from "@/data/abroadUniversities";
import { ABROAD_UNIVERSITIES } from "@/data/abroadUniversities";
import { universitiesIn } from "@/lib/abroadUniversities";
import { universityPath } from "@/lib/abroadUniversityView";
// Written by scripts/generate-abroad-snapshot.mjs (committed): the university
// pages that are indexable, i.e. the ones the sitemap lists.
import INDEXABLE_PATHS from "../../scripts/abroad-indexable.json";

const INDEXABLE = new Set<string>(INDEXABLE_PATHS as string[]);

const levelsOf = (u: Pick<AbroadUniversity, "levels">) => u.levels.filter((l) => l !== "All study levels");

/**
 * "Similar universities" for a university page: 4–6 others in the same country,
 * from the bundled list only, so the prerendered HTML and the hydrated page
 * always agree.
 *
 * Similar = shares the most study levels and ways in (direct, pathway, online,
 * India start). Among equally similar ones, the walk starts just after the
 * current university in the list order and wraps round, so every page links to
 * different neighbours and the links spread evenly across the country instead
 * of all pointing at the same few names. Only indexable pages are linked when
 * that list is available.
 */
export function similarUniversities(
  current: Pick<AbroadUniversity, "country" | "slug" | "levels" | "routes">,
  limit = 6,
): AbroadUniversity[] {
  const all = universitiesIn(current.country);
  const start = all.findIndex((u) => u.slug === current.slug);
  const ordered = start < 0 ? all : [...all.slice(start + 1), ...all.slice(0, start)];
  const pool = ordered.filter(
    (u) => u.slug !== current.slug && (INDEXABLE.size === 0 || INDEXABLE.has(universityPath(u))),
  );

  // Compare on the bundled entry when there is one (the API may add levels
  // after hydration; the list must not change between prerender and hydrate).
  const base = start >= 0 ? all[start] : current;
  const myLevels = new Set(levelsOf(base));
  const myRoutes = new Set(base.routes.map((r) => r.type));
  const score = (u: AbroadUniversity) =>
    levelsOf(u).filter((l) => myLevels.has(l)).length * 2 + u.routes.filter((r) => myRoutes.has(r.type)).length;

  // Stable: equal scores keep the wrap-around order.
  return pool
    .map((u, i) => ({ u, i, s: score(u) }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, limit)
    .map((x) => x.u);
}

const TITLE_SUFFIX = " | ProCounsel";
const TITLE_MAX = 60;

/**
 * The <title> for a university page, university name first and within 60
 * characters with the " | ProCounsel" suffix when the name allows: the longest
 * wording that fits, down to the bare name. A name shared by universities in
 * two countries (Northeastern University, UK and USA) gets the country, so the
 * two pages never share a title.
 */
export function abroadUniversityTitle(u: Pick<AbroadUniversity, "name" | "country">, countryShort: string): string {
  const shared = ABROAD_UNIVERSITIES.some((o) => o.name === u.name && o.country !== u.country);
  const name = shared ? `${u.name} (${countryShort})` : u.name;
  const options = [
    `${name}: Admission for Indian Students`,
    `${name}: Admission for Indians`,
    `${name} Admission`,
  ];
  return options.find((t) => t.length + TITLE_SUFFIX.length <= TITLE_MAX) ?? name;
}
