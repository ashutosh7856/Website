/**
 * The exam guide pages (/exams and /exams/<slug>): NEET UG, JEE Main, JEE
 * Advanced, MHT-CET, CLAT, MH-CET Law, CUET UG and CUET PG. CAT already has its own guide at
 * /mba-entrance-exams/cat, which the hub links to instead of duplicating.
 *
 * Plain JS so scripts/site-routes.mjs (Node) can import the same list the app
 * routes and links from. The copy for each page is in src/content/examGuides.ts.
 */
export const EXAMS_HUB_PATH = "/exams";

export const EXAM_GUIDE_SLUGS = Object.freeze(["neet-ug", "jee-main", "jee-advanced", "mht-cet", "clat", "mh-cet-law", "cuet-ug", "cuet-pg"]);

/** "/exams/<slug>" */
export function examGuidePath(slug) {
  return `${EXAMS_HUB_PATH}/${slug}`;
}

export const EXAM_GUIDE_ROUTES = Object.freeze([EXAMS_HUB_PATH, ...EXAM_GUIDE_SLUGS.map(examGuidePath)]);
