/**
 * JEE Main result-season pages: the Session 1 answer key and the marks vs
 * percentile guide. Plain JS so scripts/site-routes.mjs (Node) can prerender
 * and list the same public pages the app routes.
 */
export const JEE_ANSWER_KEY_PATH = "/jee-main-2027-answer-key";
export const JEE_MARKS_PERCENTILE_PATH = "/jee-main-marks-vs-percentile";

export const JEE_RESULT_ROUTES = Object.freeze([JEE_ANSWER_KEY_PATH, JEE_MARKS_PERCENTILE_PATH]);
