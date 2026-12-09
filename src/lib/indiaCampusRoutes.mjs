/**
 * International university campuses in India (/international-campuses and
 * /international-campuses/<slug>). Plain JS so scripts/site-routes.mjs (Node)
 * can prerender and list the same pages the app routes. The verified facts for
 * each campus are in src/data/indiaCampuses.ts; a test checks the two agree.
 */
export const INDIA_CAMPUSES_PATH = "/international-campuses";

export const INDIA_CAMPUS_SLUGS = Object.freeze([
  "university-of-york-mumbai",
  "university-of-liverpool-bengaluru",
  "victoria-university-delhi-ncr",
  "illinois-tech-mumbai",
  "university-of-bristol-mumbai",
  "university-of-aberdeen-mumbai",
]);

/** "/international-campuses/<slug>" */
export function indiaCampusPath(slug) {
  return `${INDIA_CAMPUSES_PATH}/${slug}`;
}

export const INDIA_CAMPUS_ROUTES = Object.freeze([INDIA_CAMPUSES_PATH, ...INDIA_CAMPUS_SLUGS.map(indiaCampusPath)]);
