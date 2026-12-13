/**
 * JEE Main exam-season pages: the Session 1 admit card and city slip, the
 * answer key, the marks vs percentile guide, the score calculator and the
 * shift-wise percentile predictor. Plain JS so
 * scripts/site-routes.mjs (Node) can prerender and list the same public pages
 * the app routes.
 */
export const JEE_ADMIT_CARD_PATH = "/jee-main-2027-admit-card";
export const JEE_ANSWER_KEY_PATH = "/jee-main-2027-answer-key";
export const JEE_MARKS_PERCENTILE_PATH = "/jee-main-marks-vs-percentile";
export const JEE_SCORE_CALCULATOR_PATH = "/jee-main-score-calculator";
export const JEE_SHIFT_PERCENTILE_PATH = "/jee-main-shift-wise-percentile-predictor";

export const JEE_RESULT_ROUTES = Object.freeze([
  JEE_ADMIT_CARD_PATH,
  JEE_ANSWER_KEY_PATH,
  JEE_MARKS_PERCENTILE_PATH,
  JEE_SCORE_CALCULATOR_PATH,
  JEE_SHIFT_PERCENTILE_PATH,
]);
