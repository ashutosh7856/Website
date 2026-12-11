/**
 * JEE Main Paper 1 marks vs percentile, for /jee-main-marks-vs-percentile and
 * its calculator (helpers in src/lib/jeeMarksPercentile.ts).
 *
 * NTA DOES NOT PUBLISH A MARKS-TO-PERCENTILE TABLE. It publishes percentiles
 * only, shift by shift, after normalisation. The rows below are education
 * sites' analyses of past results, copied as published (no row is ours):
 *
 * - 2026: Careers360, "JEE Main Marks vs Percentile vs Rank", 2026 in-depth
 *   table (engineering.careers360.com/articles/jee-main-marks-vs-percentile),
 *   read 11 Dec 2026. Its marks ranges skip 269–270 and overlap at 291–292,
 *   as published.
 * - 2025: Vedantu, "JEE Main Marks vs Percentile 2025"
 *   (vedantu.com/jee-main/jee-main-marks-vs-percentile-2025) and the 2025
 *   rows on the same Careers360 page agree figure for figure. Published only
 *   for 100 marks and above. Their 161–180 row prints 99.782472 as its top,
 *   which repeats the 180–200 row's top; the top used here is that row's
 *   bottom (99.573193, the published figure at 180 marks).
 *
 * Other sites (Physics Wallah's "expected" 2026 table, a university blog's
 * copy of an older table) disagree with these by up to a percentile at the
 * same marks and are not used. Treat every figure as approximate: a
 * candidate's real percentile depends on how hard their own shift was.
 *
 * Candidate counts (Paper 1, B.E./B.Tech, Session 1) as reported from NTA's
 * result notes by Careers360 and others:
 * - 2026: 13,55,293 registered, 13,04,653 appeared (result 16 Feb 2026).
 * - 2025: 13,11,544 registered, 12,58,136 appeared.
 */

export interface PercentileRow {
  /** Lowest and highest marks (out of 300) the row covers, inclusive. */
  minMarks: number;
  maxMarks: number;
  /** Percentile at the bottom and the top of the marks range. */
  low: number;
  high: number;
}

export interface PercentileYear {
  year: number;
  rows: PercentileRow[];
}

const r = (maxMarks: number, minMarks: number, high: number, low: number): PercentileRow => ({ minMarks, maxMarks, low, high });

export const PERCENTILE_2026: PercentileYear = {
  year: 2026,
  rows: [
    r(300, 291, 100, 99.999),
    r(292, 280, 99.99890732, 99.99617561),
    r(279, 271, 99.99417236, 99.99153171),
    r(268, 259, 99.99034797, 99.97687156),
    r(258, 250, 99.97413985, 99.95228621),
    r(249, 240, 99.95028296, 99.91549924),
    r(239, 230, 99.91395128, 99.87060821),
    r(229, 220, 99.86150253, 99.78191884),
    r(219, 210, 99.77499852, 99.69159044),
    r(209, 200, 99.68494329, 99.57503767),
    r(199, 190, 99.56019541, 99.40858575),
    r(189, 180, 99.39319714, 99.17311273),
    r(179, 170, 99.1567225, 98.87981861),
    r(169, 160, 98.85149993, 98.52824811),
    r(159, 150, 98.49801724, 98.09290531),
    r(149, 140, 98.07460288, 97.54301298),
    r(139, 130, 97.4927496, 96.87838902),
    r(129, 120, 96.80927687, 96.0687115),
    r(119, 110, 95.983027, 95.05625037),
    r(109, 100, 94.96737888, 93.8020333),
    r(99, 90, 93.67910655, 92.21882783),
    r(89, 80, 92.05811248, 90.27631202),
    r(79, 70, 90.0448455, 87.51810893),
    r(69, 60, 87.33654157, 83.89085926),
    r(59, 50, 83.5119717, 78.35114254),
    r(49, 40, 77.81927947, 69.5797271),
    r(39, 30, 68.80219265, 56.09102043),
    r(29, 20, 54.01037138, 36.58463962),
    r(19, 10, 35.2885364, 18.16647924),
    r(9, 0, 17.14582299, 5.71472799),
  ],
};

export const PERCENTILE_2025: PercentileYear = {
  year: 2025,
  rows: [
    r(300, 300, 100, 100),
    r(280, 271, 99.997394, 99.994681),
    r(270, 260, 99.994681, 99.98878),
    r(259, 241, 99.988551, 99.956404),
    r(240, 222, 99.956364, 99.901123),
    r(222, 201, 99.901123, 99.795063),
    r(200, 180, 99.782472, 99.573193),
    r(180, 161, 99.573193, 99.239937),
    r(160, 141, 99.239937, 98.732389),
    r(140, 119, 98.7322, 96.978108),
    r(119, 100, 96.978108, 96.06485),
  ],
};

export const PERCENTILE_YEARS: PercentileYear[] = [PERCENTILE_2026, PERCENTILE_2025];

/** Session 1 Paper 1 candidates who appeared: the count the rank estimate uses (the latest year). */
export const CANDIDATES = {
  appeared: 1304653,
  label: "13,04,653",
  session: "JEE Main 2026 Session 1",
  previous: { appeared: 1258136, label: "12,58,136", session: "JEE Main 2025 Session 1" },
};

/** The marks bands of the page's table (the calculator uses the exact marks). */
export const MARKS_BANDS: { min: number; max: number }[] = [
  { min: 280, max: 300 },
  { min: 260, max: 279 },
  { min: 240, max: 259 },
  { min: 220, max: 239 },
  { min: 200, max: 219 },
  { min: 180, max: 199 },
  { min: 160, max: 179 },
  { min: 140, max: 159 },
  { min: 120, max: 139 },
  { min: 100, max: 119 },
  { min: 80, max: 99 },
  { min: 60, max: 79 },
  { min: 40, max: 59 },
  { min: 20, max: 39 },
  { min: 0, max: 19 },
];

export const UPDATED = { iso: "2026-12-11", label: "11 Dec 2026" };

export const TITLE = "JEE Main Marks vs Percentile 2027 and Rank";
export const DESCRIPTION =
  "JEE Main marks vs percentile for 2027, estimated from the 2025 and 2026 results: a marks-to-percentile table, the rank formula and a calculator for your marks.";
export const H1 = "JEE Main Marks vs Percentile 2027 (based on 2025 & 2026)";
