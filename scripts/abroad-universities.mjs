import { readFileSync } from "node:fs";
import path from "node:path";

/**
 * The study-abroad university list for Node scripts (sitemap, prerender,
 * snapshot). The source of truth is src/data/abroadUniversities.ts, written by
 * scripts/build-abroad-universities.py; its array is plain JSON inside a TS
 * file, so it is read here as text rather than duplicated.
 *
 * Page URL: /study-abroad/universities/<country>/<slug>, the same as
 * universityPath() in src/lib/abroadUniversityView.ts.
 */

export const ABROAD_DATA_DIR = "public/data/abroad";
/** Paths of the university pages that are indexable (see isIndexableDetail). */
export const ABROAD_INDEXABLE_PATH = "scripts/abroad-indexable.json";

export function abroadUniversityPath(country, slug) {
  return `/study-abroad/universities/${country}/${slug}`;
}

/**
 * Same rule as the page (isIndexableUniversity in src/lib/abroadUniversityView.ts):
 * a university page is indexed only once it has a description AND data of our
 * own on top of it, a ranking or a tuition figure. A Wikipedia excerpt with a
 * city and a founding year is the same text Google already has from Wikipedia;
 * hundreds of those pages read as thin copies and drag down the whole site.
 * The pages stay live for visitors either way.
 */
export function isIndexableDetail(detail) {
  const described = typeof detail?.description === "string" && detail.description.trim().length > 0;
  const ownData = detail?.ranking != null || detail?.tuitionUsdApprox != null;
  return described && ownData;
}

/** [{ slug, name, country, ... }] from the bundled list; [] when the file cannot be read. */
export function readStaticAbroadUniversities(root = process.cwd()) {
  try {
    const source = readFileSync(path.resolve(root, "src/data/abroadUniversities.ts"), "utf8");
    const match = source.match(/export const ABROAD_UNIVERSITIES: AbroadUniversity\[\] = (\[[\s\S]*?\n\]);/);
    if (!match) return [];
    const list = JSON.parse(match[1]);
    return Array.isArray(list)
      ? list.filter((u) => u && typeof u.slug === "string" && typeof u.country === "string" && /^[a-z0-9-]+$/.test(u.slug))
      : [];
  } catch {
    return [];
  }
}

/** Every university page, from the bundled list: all of them are prerendered. */
export function abroadUniversityRoutes(root = process.cwd()) {
  return readStaticAbroadUniversities(root).map((u) => abroadUniversityPath(u.country, u.slug));
}

/** The indexable subset, written by scripts/generate-abroad-snapshot.mjs; [] when it has not run. */
export function indexableAbroadUniversityRoutes(root = process.cwd()) {
  try {
    const list = JSON.parse(readFileSync(path.resolve(root, ABROAD_INDEXABLE_PATH), "utf8"));
    if (!Array.isArray(list)) return [];
    const known = new Set(abroadUniversityRoutes(root));
    return list.filter((p) => typeof p === "string" && known.has(p));
  } catch {
    return [];
  }
}
