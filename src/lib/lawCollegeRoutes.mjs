/**
 * Law colleges (/law-colleges and /law-colleges/<slug>). Plain JS so
 * scripts/site-routes.mjs (Node) can prerender and list the same pages the app
 * routes. The verified facts for each college are in src/data/lawColleges.ts;
 * a test checks the two agree.
 */
export const LAW_COLLEGES_PATH = "/law-colleges";

export const LAW_COLLEGE_SLUGS = Object.freeze([
  "jindal-global-law-school",
  "manipal-law-school-bengaluru",
  "manipal-university-jaipur-faculty-of-law",
  "bits-law-school-mumbai",
  "nmims-kirit-p-mehta-school-of-law-mumbai",
  "glc-mumbai",
  "pravin-gandhi-college-of-law-mumbai",
  "rizvi-law-college-mumbai",
  "ils-law-college-pune",
  "des-navalmal-firodia-law-college-pune",
  "symbiosis-law-school-pune",
  "mnlu-mumbai",
  "mnlu-nagpur",
  "rmlnlu-lucknow",
  "nusrl-ranchi",
]);

/** "/law-colleges/<slug>" */
export function lawCollegePath(slug) {
  return `${LAW_COLLEGES_PATH}/${slug}`;
}

/** CLAT cut-offs: NLU-wise closing ranks from the Consortium's allotment lists (src/data/clatCutoffs2026.ts). */
export const CLAT_CUTOFF_PATH = "/clat-cutoff";

export const LAW_COLLEGE_ROUTES = Object.freeze([LAW_COLLEGES_PATH, ...LAW_COLLEGE_SLUGS.map(lawCollegePath), CLAT_CUTOFF_PATH]);
