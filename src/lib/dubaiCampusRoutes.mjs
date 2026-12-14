/**
 * ProCounsel's partner campuses in Dubai (/dubai-colleges and
 * /dubai-colleges/<slug>). Plain JS so scripts/site-routes.mjs (Node) can
 * prerender and list the same pages the app routes. The verified facts are in
 * src/data/dubaiCampuses.ts; a test checks the two agree.
 */
export const DUBAI_CAMPUSES_PATH = "/dubai-colleges";

export const DUBAI_CAMPUS_SLUGS = Object.freeze(["siu-dubai", "sp-jain-dubai"]);

/** "/dubai-colleges/<slug>" */
export function dubaiCampusPath(slug) {
  return `${DUBAI_CAMPUSES_PATH}/${slug}`;
}

export const DUBAI_CAMPUS_ROUTES = Object.freeze([DUBAI_CAMPUSES_PATH, ...DUBAI_CAMPUS_SLUGS.map(dubaiCampusPath)]);
