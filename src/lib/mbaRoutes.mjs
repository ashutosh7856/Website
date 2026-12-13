/**
 * The public MBA URL architecture, and the one rule that decides which of its
 * pages are published.
 *
 * Plain `.mjs` on purpose: the app (to decide whether a route renders or sends
 * the visitor up a level), scripts/generate-mba-snapshot.mjs (to write the
 * route list) and scripts/site-routes.mjs (prerender + sitemap) all import it,
 * and the build scripts run as bare Node. Types live in mbaRoutes.d.mts.
 *
 * The rule: a URL is published — prerendered, listed in the sitemap, linked —
 * only when the official data or the original content behind it exists. A
 * template with nothing verified to show never becomes a page. See
 * docs/MBA-SEO-BLUEPRINT.md for the keyword map behind every path here.
 */

export const MBA_PATHS = Object.freeze({
  counselling: "/mba-counselling",
  hub: "/mba-admission-2027",
  colleges: "/mba-colleges",
  iimCutoffs: "/mba-colleges/iim-cutoffs",
  exams: "/mba-entrance-exams",
  specialisations: "/mba-specialisations",
  resources: "/mba-resources",
  fees: "/mba-fees",
  placements: "/mba-placements",
  predictor: "/cat-college-predictor",
  scoreCalculator: "/cat-score-calculator",
  freeMocks: "/free-cat-mock-test",
  answerKey: "/cat-2026-answer-key",
  catResult: "/cat-2026-result",
  shortlists2027: "/iim-shortlists-2027",
  /** Guide for CAT percentiles 50 to 85 (src/pages/mba-public/CatPercentileOptions.tsx). */
  catPercentileOptions: "/mba-resources/cat-50-to-85-percentile-options",
  /** Every MBA entrance exam date after CAT 2026 on one timeline (src/pages/mba-public/MbaExamCalendar.tsx). */
  examCalendar: "/mba-resources/mba-exam-calendar-2027",
  percentilePredictor: "/cat-percentile-predictor",
  callPredictor: "/iim-call-predictor",
  shortlistingCriteria: "/mba-resources/iim-shortlisting-criteria",
  pyqPapers: "/cat-previous-year-papers",
  compare: "/mba-colleges/compare",
  roiCalculator: "/mba-fees-roi-calculator",
  deadlines: "/mba-admission-deadlines",
  eligibility: "/mba-eligibility",
  courses: "/mba-courses",
  mockInterview: "/mba-mock-interview",
});

/**
 * ProCounsel original full-length mocks published in the student app for exams other
 * than CAT (Admin panel, "MBA Content"), per exam. Updated by hand when a paper is
 * published: the public pages render from build-time data only. An exam with at least
 * one gets a /free-<exam>-mock-test page and the "Practise" links on its exam page.
 */
export const PUBLISHED_MOCKS = Object.freeze({ xat: 3, snap: 3, nmat: 3, cmat: 3 });

/** The public free-mock page of an exam: CAT keeps /free-cat-mock-test. */
export const freeMockPath = (id) => (id === "cat" ? MBA_PATHS.freeMocks : `/free-${id}-mock-test`);

export const collegePath = (slug) => `/mba-colleges/${slug}`;
export const percentilePath = (p) => `/mba-colleges/mba-colleges-at-${p}-percentile`;
export const cityPath = (slug) => `/mba-colleges-in/${slug}`;
export const examPath = (id) => `/mba-entrance-exams/${id}`;
export const specialisationPath = (slug) => `/mba-specialisations/${slug}`;
/** One IIM's interview-shortlisting formula, under its profile: /mba-colleges/iim-ahmedabad/shortlisting-criteria. */
export const shortlistingPath = (slug) => `/mba-colleges/${slug}/shortlisting-criteria`;

// ── College tab pages (/mba-colleges/<slug>/<tab>) ───────────────────────────

/**
 * One page per question students search a college for ("<college> fees",
 * "<college> cut-off", ...). A tab is published only when the college's
 * official data answers that question; an empty template never gets a URL.
 */
export const COLLEGE_TABS = Object.freeze([
  { id: "fees", label: "Courses & Fees" },
  { id: "cutoff", label: "Cut-off" },
  { id: "placements", label: "Placements" },
  { id: "admission", label: "Admission" },
]);

export const collegeTabPath = (slug, tab) => `/mba-colleges/${slug}/${tab}`;

/** Published CAT cut-off records for a profile (cat-cutoffs/), any category. */
export function catCutoffRecordsFor(snapshot, slug) {
  return (snapshot?.catCutoffs ?? []).filter((set) => set.profileSlug === slug).flatMap((set) => set.records ?? []);
}

/** The tab ids a college's data supports, in display order. */
export function collegeTabsFor(snapshot, college) {
  if (!college) return [];
  const programs = college.programs ?? [];
  const has = {
    fees: programs.some((p) => p.feeTotal !== null && p.feeTotal !== undefined),
    cutoff:
      (college.cutoffs ?? []).length > 0 ||
      catCutoffRecordsFor(snapshot, college.slug).length > 0 ||
      (college.examCutoffs ?? []).length > 0,
    placements: programs.some((p) => p.medianSalary !== null && p.medianSalary !== undefined),
    // An admission page needs more than one line: the exams plus the steps or the dates.
    admission:
      (college.acceptedExams ?? []).length > 0 &&
      ((college.selectionProcess ?? []).length > 0 ||
        !!(college.keyDates && (college.keyDates.applicationDeadline || college.keyDates.applicationOpens || college.keyDates.examDate))),
  };
  return COLLEGE_TABS.filter((t) => has[t.id]).map((t) => t.id);
}

/** "mba-colleges-at-95-percentile" → 95; anything else → null. */
export function percentileFromSlug(slug) {
  const m = /^mba-colleges-at-(\d{2})-percentile$/.exec(String(slug ?? ""));
  return m ? Number(m[1]) : null;
}

// ── Percentile pages ─────────────────────────────────────────────────────────

/** Every percentile page the architecture allows, highest first. */
export const MBA_PERCENTILES = [99, 95, 90, 85, 80, 75, 70, 60];
/**
 * A band publishes when at least MIN_INSTITUTES_PER_BAND institutes — IIMs and
 * others — have a published General overall CAT figure at or below it. With
 * the data of Nov 2026 that is 99, 95, 90, 85 and 80; 70 and 60 stay
 * templates until enough institutes publish figures that low.
 */
export const PHASE1_PERCENTILES = [99, 95, 90, 80];
export const MIN_INSTITUTES_PER_BAND = 5;

// ── Entrance exams ───────────────────────────────────────────────────────────

/** Exam pages: CAT renders from cat_exam.json; the rest need exams/<id>.json. */
export const MBA_EXAMS = [
  { id: "cat", short: "CAT", name: "Common Admission Test" },
  { id: "xat", short: "XAT", name: "Xavier Aptitude Test" },
  { id: "snap", short: "SNAP", name: "Symbiosis National Aptitude Test" },
  { id: "nmat", short: "NMAT", name: "NMAT by GMAC" },
  { id: "cmat", short: "CMAT", name: "Common Management Admission Test" },
  { id: "mah-mba-cet", short: "MAH-MBA/MMS CET", name: "Maharashtra MBA/MMS Common Entrance Test" },
  { id: "mat", short: "MAT", name: "Management Aptitude Test" },
  { id: "gmat", short: "GMAT", name: "Graduate Management Admission Test" },
];

// ── Cities ───────────────────────────────────────────────────────────────────

/**
 * City pages. `aliases` are the spellings official sources use (NIRF prints
 * "Bengaluru" and "New Delhi"). Priority cities publish at
 * MIN_INSTITUTES_PRIORITY_CITY verified institutes, any other at
 * MIN_INSTITUTES_CITY.
 */
export const MBA_CITIES = [
  { slug: "pune", name: "Pune", aliases: ["pune"], priority: true },
  { slug: "mumbai", name: "Mumbai", aliases: ["mumbai", "navi mumbai"], priority: true },
  { slug: "bangalore", name: "Bangalore", aliases: ["bangalore", "bengaluru"], priority: true },
  { slug: "delhi", name: "Delhi", aliases: ["delhi", "new delhi"], priority: false },
  { slug: "chennai", name: "Chennai", aliases: ["chennai"], priority: false },
  { slug: "hyderabad", name: "Hyderabad", aliases: ["hyderabad"], priority: false },
  { slug: "kolkata", name: "Kolkata", aliases: ["kolkata"], priority: false },
  { slug: "ahmedabad", name: "Ahmedabad", aliases: ["ahmedabad"], priority: false },
  { slug: "lucknow", name: "Lucknow", aliases: ["lucknow"], priority: false },
  { slug: "bhubaneswar", name: "Bhubaneswar", aliases: ["bhubaneswar"], priority: false },
  { slug: "jaipur", name: "Jaipur", aliases: ["jaipur"], priority: false },
  { slug: "gurugram", name: "Gurugram", aliases: ["gurugram", "gurgaon"], priority: false },
  { slug: "noida", name: "Noida", aliases: ["noida", "greater noida"], priority: false },
  { slug: "indore", name: "Indore", aliases: ["indore"], priority: false },
  { slug: "nagpur", name: "Nagpur", aliases: ["nagpur"], priority: false },
];
export const MIN_INSTITUTES_PRIORITY_CITY = 3;
export const MIN_INSTITUTES_CITY = 5;

// ── Specialisations ──────────────────────────────────────────────────────────

/**
 * Specialisation pages. `match` is tested (lower-case substring) against the
 * specialisations an institute's official data lists and its programme names.
 * A page publishes once MIN_COLLEGES_PER_SPECIALISATION verified institutes
 * offer it — the page's job is to list them.
 */
export const MBA_SPECIALISATIONS = [
  { slug: "finance", name: "Finance", match: ["finance", "financial", "banking"] },
  { slug: "marketing", name: "Marketing", match: ["marketing"] },
  { slug: "human-resource-management", name: "Human Resource Management", short: "HR", match: ["human resource", "hrm", "people management"] },
  { slug: "business-analytics", name: "Business Analytics", short: "Analytics", match: ["analytics", "data science"] },
  { slug: "operations-management", name: "Operations Management", short: "Operations", match: ["operations"] },
  { slug: "supply-chain-management", name: "Supply Chain Management", short: "Supply Chain", match: ["supply chain", "logistics"] },
  { slug: "international-business", name: "International Business", short: "Intl Business", match: ["international business", "global business"] },
  { slug: "information-technology", name: "IT and Systems Management", short: "IT & Systems", match: ["information technology", "information systems", "it and systems", "systems management"] },
  { slug: "entrepreneurship", name: "Entrepreneurship", match: ["entrepreneurship", "family business"] },
  { slug: "agribusiness-management", name: "Agribusiness Management", short: "Agribusiness", match: ["agri-business", "agribusiness", "agri business"] },
];
export const MIN_COLLEGES_PER_SPECIALISATION = 3;

// ── Guides ───────────────────────────────────────────────────────────────────

/**
 * Original guides whose copy is written (src/content/mbaGuides.ts). A guide is
 * listed here in the same change that adds its copy; src/test/mbaRoutes.test.ts
 * pins the two lists together. Paths are final URLs.
 */
export const MBA_GUIDE_PATHS = [
  "/mba-without-cat",
  "/mba-resources/mba-vs-pgdm",
  "/mba-resources/how-to-choose-mba-college",
  "/mba-resources/what-is-mba",
  "/mba-resources/cat-vs-xat-vs-snap-vs-nmat",
  "/mba-resources/mba-without-work-experience",
  "/mba-resources/government-vs-private-mba-colleges",
  "/mba-resources/mba-admission-process",
  "/mba-resources/is-mba-worth-it",
  "/mba-resources/mba-after-bcom",
  "/mba-resources/mba-after-engineering",
  "/mba-resources/mba-after-bba",
  "/mba-resources/how-to-get-into-iim",
  "/mba-resources/good-cat-percentile",
  "/mba-resources/mba-scholarships",
  "/mba-resources/mba-interview-preparation",
  // Exam-preparation guides (src/content/mbaPrepGuides.ts).
  "/mba-resources/cat-preparation-strategy",
  "/mba-resources/cat-syllabus",
  "/mba-resources/cat-varc-preparation",
  "/mba-resources/cat-dilr-preparation",
  "/mba-resources/cat-quant-preparation",
  "/mba-resources/cat-preparation-for-working-professionals",
  "/mba-resources/cat-preparation-without-coaching",
  "/mba-resources/cat-exam-day-strategy",
  "/mba-resources/xat-preparation",
  "/mba-resources/snap-preparation",
  "/mba-resources/nmat-preparation",
  // Interview guides (src/content/mbaInterviewGuides.ts).
  "/mba-resources/how-to-prepare-for-gdpi-after-cat",
  "/mba-resources/tell-me-about-yourself-mba-interview",
  "/mba-resources/why-mba-interview-answer",
  "/mba-resources/iim-calls-with-low-academics",
  // Question bank, WAT topics and CAP explainer (src/content/mbaWatPiGuides.ts).
  "/mba-resources/mba-interview-questions",
  "/mba-resources/wat-topics-2027",
  "/mba-resources/iim-cap-2027",
  // After the exam (src/content/mbaCatResultGuides.ts).
  "/mba-resources/cat-response-sheet",
];

// ── Helpers over the snapshot ────────────────────────────────────────────────

const norm = (s) =>
  String(s ?? "")
    .toLowerCase()
    .replace(/[`'’.,()]/g, " ")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** Every institute with a published profile: IIMs first, then other colleges. */
export function profileColleges(snapshot) {
  return [...(snapshot.institutes ?? []), ...(snapshot.colleges ?? [])];
}

/** The city slug an official city name belongs to, or null. */
export function citySlugFor(cityName) {
  const n = norm(cityName);
  if (!n) return null;
  const hit = MBA_CITIES.find((c) => c.aliases.some((a) => n === a || n.startsWith(`${a} `)));
  return hit ? hit.slug : null;
}

/**
 * The NIRF row for a profiled institute: explicit `slug` or NIRF id first,
 * then an exact normalised name match, then same city + one name containing
 * the other (NIRF prints "Indian Institute of Management" for IIM Nagpur).
 */
export function nirfRowFor(snapshot, college) {
  const rows = snapshot.nirf?.rankings ?? [];
  const bySlug = rows.find(
    (r) =>
      (r.slug && r.slug === college.slug) ||
      (r.nirfInstituteId && college.nirfInstituteId && r.nirfInstituteId === college.nirfInstituteId),
  );
  if (bySlug) return bySlug;
  const name = norm(college.name);
  const exact = rows.find((r) => norm(r.name) === name);
  if (exact) return exact;
  const city = citySlugFor(college.city) ?? norm(college.city);
  return (
    rows.find((r) => {
      const rCity = citySlugFor(r.city) ?? norm(r.city);
      if (!city || rCity !== city) return false;
      const rn = norm(r.name);
      return rn.length > 10 && (name.includes(rn) || rn.includes(name));
    }) ?? null
  );
}

/**
 * Institutes in a city: every profiled institute there plus every NIRF-ranked
 * one not already profiled. Each entry is { name, slug|null, nirf|null }.
 */
export function institutesInCity(snapshot, citySlug) {
  const out = [];
  const usedNirf = new Set();
  for (const c of profileColleges(snapshot)) {
    if (citySlugFor(c.city) !== citySlug) continue;
    const nirf = nirfRowFor(snapshot, c);
    if (nirf) usedNirf.add(nirf);
    out.push({ name: c.name, slug: c.slug, nirf });
  }
  for (const r of snapshot.nirf?.rankings ?? []) {
    if (usedNirf.has(r) || citySlugFor(r.city) !== citySlug) continue;
    out.push({ name: r.name, slug: null, nirf: r });
  }
  return out;
}

/**
 * A city publishes when enough verified institutes are there: profiles + NIRF
 * rows, or — for Maharashtra — institutes in the official MBA/MMS CAP cut-off
 * list (snapshot.capMeta.cityCounts).
 */
export function publishedCities(snapshot) {
  return MBA_CITIES.filter((c) => {
    const min = c.priority ? MIN_INSTITUTES_PRIORITY_CITY : MIN_INSTITUTES_CITY;
    const cap = snapshot.capMeta?.cityCounts?.[c.slug] ?? 0;
    return institutesInCity(snapshot, c.slug).length >= min || cap >= MIN_INSTITUTES_CITY;
  }).map((c) => c.slug);
}

/**
 * The specialisation page a name belongs to ("Finance", "HR", "Business
 * Analytics" → slug): exact slug/name/short first, then the `match` terms.
 * Used for the specialisations.json sidecar (scripts/generate-mba-snapshot.mjs).
 */
export function specialisationSlugFor(name) {
  const n = String(name ?? "").trim().toLowerCase();
  if (!n) return null;
  const exact = MBA_SPECIALISATIONS.find(
    (s) => s.slug === n.replace(/[^a-z0-9]+/g, "-") || s.name.toLowerCase() === n || (s.short ?? "").toLowerCase() === n,
  );
  if (exact) return exact.slug;
  return MBA_SPECIALISATIONS.find((s) => s.match.some((m) => n.includes(m)))?.slug ?? null;
}

/**
 * Institutes whose official data lists the specialisation: the profile's own
 * specialisations / programme names, or a sourced entry in the
 * specialisations.json sidecar (snapshot.specialisationListings) that links
 * to the profile.
 */
export function collegesOffering(snapshot, specSlug) {
  const spec = MBA_SPECIALISATIONS.find((s) => s.slug === specSlug);
  if (!spec) return [];
  const viaSidecar = new Set(
    (snapshot.specialisationListings ?? []).filter((l) => l.spec === specSlug && l.profileSlug).map((l) => l.profileSlug),
  );
  return profileColleges(snapshot).filter((c) => {
    if (viaSidecar.has(c.slug)) return true;
    const listed = [...(c.specialisations ?? []), ...(c.programs ?? []).map((p) => p.name)].map((s) =>
      String(s).toLowerCase(),
    );
    return listed.some((s) => spec.match.some((m) => s.includes(m)));
  });
}

/** Sidecar entries for institutes without a profile page (listed, not linked). */
export function unprofiledOffering(snapshot, specSlug) {
  return (snapshot.specialisationListings ?? []).filter((l) => l.spec === specSlug && !l.profileSlug);
}

export function publishedSpecialisations(snapshot) {
  return MBA_SPECIALISATIONS.filter(
    (s) =>
      collegesOffering(snapshot, s.slug).length + unprofiledOffering(snapshot, s.slug).length >=
      MIN_COLLEGES_PER_SPECIALISATION,
  ).map((s) => s.slug);
}

// ── Admission deadlines ──────────────────────────────────────────────────────

/**
 * The 2027-intake admissions cycle: from the first CAT/XAT 2026 registrations
 * (July 2026) to the latest programme start (August 2027). Dates outside it,
 * and events an exam body labels for the 2026-27 academic year, belong to
 * another intake and are not listed.
 */
export const INTAKE_2027_WINDOW = Object.freeze({ from: "2026-07-01", to: "2027-08-31" });
export const MIN_DEADLINE_ROWS = 5;

const COLLEGE_DATE_FIELDS = [
  ["applicationOpens", "Applications open"],
  ["applicationDeadline", "Application deadline"],
  ["examDate", "Entrance exam date"],
];

const inIntakeWindow = (date) => {
  const day = date.length === 7 ? `${date}-01` : date;
  return day >= INTAKE_2027_WINDOW.from && day <= INTAKE_2027_WINDOW.to;
};

/**
 * Every dated, sourced 2027-intake admission event: institutes' application
 * windows (colleges/ keyDates) and the exam bodies' own dates (exams/ keyDates).
 * Rows without an exact day or month, or without an official source, never
 * appear. Sorted by date.
 */
export function deadlineRows(snapshot) {
  const rows = [];
  for (const c of profileColleges(snapshot)) {
    const kd = c.keyDates;
    if (!kd?.source?.url) continue;
    for (const [field, event] of COLLEGE_DATE_FIELDS) {
      const date = kd[field];
      if (!/^\d{4}-\d{2}(-\d{2})?$/.test(String(date ?? "")) || !inIntakeWindow(date)) continue;
      rows.push({
        id: `${c.slug}-${field}`,
        kind: "college",
        name: c.shortName,
        slug: c.slug,
        event,
        date,
        precision: date.length === 10 ? "day" : "month",
        exams: c.acceptedExams ?? [],
        tentative: kd.tentative === true,
        note: kd.notes ?? null,
        source: kd.source,
      });
    }
  }
  for (const exam of snapshot.exams ?? []) {
    (exam.dates ?? []).forEach((d, i) => {
      if (!d?.iso || !d.source?.url || !inIntakeWindow(d.iso) || /2026-27/.test(d.label)) return;
      rows.push({
        id: `${exam.id}-${i}`,
        kind: "exam",
        name: exam.shortName,
        slug: exam.id,
        event: d.label,
        date: d.iso,
        precision: "day",
        exams: [exam.id],
        tentative: d.tentative === true,
        note: d.note ?? null,
        source: d.source,
      });
    });
  }
  return rows.sort((a, b) => a.date.localeCompare(b.date) || a.name.localeCompare(b.name));
}

/** Exams whose official data states an eligibility rule (for /mba-eligibility). */
export function examsWithEligibility(snapshot) {
  return (snapshot.exams ?? []).filter((e) => (e.facts ?? []).some((f) => f.label === "Eligibility"));
}

/** Exam pages with data: CAT from cat_exam.json, others from exams/<id>.json. */
export function publishedExams(snapshot) {
  const have = new Set((snapshot.exams ?? []).map((e) => e.id));
  return MBA_EXAMS.filter((e) => (e.id === "cat" ? Boolean(snapshot.catExam) : have.has(e.id))).map((e) => e.id);
}

/** Exams (other than CAT) with published mocks and an exam page: each gets a free-mock page. */
export function publishedFreeMockExams(snapshot) {
  const have = new Set(publishedExams(snapshot));
  return Object.keys(PUBLISHED_MOCKS).filter((id) => PUBLISHED_MOCKS[id] > 0 && have.has(id) && id !== "cat");
}

/**
 * The one General, non-PwD overall figure an institute is placed in a band by:
 * its latest batch (from 2025-27 on), the all-gender (or male/default) row,
 * the lowest stage figure published for that batch. Null when it publishes no
 * current overall figure.
 */
/** Figures for batches starting before this year are too old to place anyone in a band. */
export const OLDEST_BAND_BATCH_YEAR = 2025;

export function bandFigure(records, category = "General") {
  const startYear = (r) => Number(/(\d{4})/.exec(String(r.policyBatch ?? r.label ?? ""))?.[1] ?? 0);
  const general = (records ?? []).filter(
    (r) =>
      r.category === category &&
      !r.pwd &&
      r.overall !== null &&
      r.overall !== undefined &&
      startYear(r) >= OLDEST_BAND_BATCH_YEAR,
  );
  if (general.length === 0) return null;
  const batchOf = (r) => String(r.policyBatch ?? r.label ?? "");
  const latest = general.map(batchOf).sort().pop();
  const rows = general.filter((r) => batchOf(r) === latest);
  const plain = rows.filter((r) => !r.gender || r.gender === "Male");
  return Math.min(...(plain.length ? plain : rows).map((r) => r.overall));
}

/**
 * Every institute with a band figure: profiles (IIM policies, colleges/) and
 * cat-cutoffs/ sets, one entry per institute (a set that belongs to a profile
 * with its own figures is not counted twice).
 */
export function bandInstitutes(snapshot) {
  const out = new Map();
  for (const c of profileColleges(snapshot)) {
    const f = bandFigure(c.cutoffs);
    if (f !== null) out.set(c.slug, { slug: c.slug, overall: f, isIim: (snapshot.institutes ?? []).includes(c) });
  }
  for (const set of snapshot.catCutoffs ?? []) {
    const key = set.profileSlug ?? set.slug;
    if (out.has(key)) continue;
    const f = bandFigure(set.records);
    if (f !== null) out.set(key, { slug: key, overall: f, isIim: false });
  }
  return [...out.values()];
}

export function bandCount(snapshot, p) {
  return bandInstitutes(snapshot).filter((x) => x.overall <= p).length;
}

/** Institutes whose band figure is between 50 and 85 (the CAT 50 to 85 percentile guide). */
export function midBandInstituteCount(snapshot) {
  return bandInstitutes(snapshot).filter((x) => x.overall >= 50 && x.overall <= 85).length;
}

export function publishedPercentiles(snapshot) {
  return MBA_PERCENTILES.filter((p) => bandCount(snapshot, p) >= MIN_INSTITUTES_PER_BAND);
}

/** Profiles: every IIM in programs/ and every validated college in colleges/. */
export function publishedCollegeSlugs(snapshot) {
  return profileColleges(snapshot).map((c) => c.slug);
}

const MIN_FIGURES_FOR_TABLE = 5;

// ── IIM shortlisting formulas (composite/) ───────────────────────────────────

/**
 * IIMs whose official policy publishes a shortlisting formula (status published
 * or previous_policy, with at least one part). An IIM whose policy names the
 * factors but gives no weights (not_published) gets no page of its own; the hub
 * lists it and says so.
 */
export function publishedShortlistingSlugs(snapshot) {
  const iims = new Set((snapshot.institutes ?? []).map((i) => i.slug));
  return (snapshot.composite ?? [])
    .filter((c) => iims.has(c.slug) && c.status !== "not_published" && (c.parts ?? []).length > 0)
    .map((c) => c.slug);
}

/** The hub and the call predictor need most IIMs covered to be worth a page. */
export const MIN_SHORTLISTING_POLICIES = 10;

/**
 * Every public MBA URL to prerender and list, in a stable order. /mba-counselling
 * is not here: it is a counselling category page and is listed with those.
 */
export function mbaPublishedRoutes(snapshot) {
  if (!snapshot || !Array.isArray(snapshot.institutes) || snapshot.institutes.length === 0) return [];
  const colleges = profileColleges(snapshot);
  const exams = publishedExams(snapshot);
  const specs = publishedSpecialisations(snapshot);
  const withFee = colleges.filter((c) => c.programs?.some((p) => p.feeTotal !== null)).length;
  const withSalary = colleges.filter((c) => c.programs?.some((p) => p.medianSalary !== null)).length;
  const shortlisting = publishedShortlistingSlugs(snapshot);
  const shortlistingLive = shortlisting.length >= MIN_SHORTLISTING_POLICIES;

  return [
    MBA_PATHS.hub,
    MBA_PATHS.predictor,
    // Both render from cat_exam.json (marking scheme, pattern), which every snapshot has.
    ...(snapshot.catExam ? [MBA_PATHS.scoreCalculator, MBA_PATHS.freeMocks] : []),
    // Describe the student app's XAT / SNAP / NMAT / CMAT mocks; the pattern comes from the exam's data.
    ...publishedFreeMockExams(snapshot).map(freeMockPath),
    // Memory-based questions and our solutions (src/content/cat2026AnswerKey.ts); no data dependency.
    MBA_PATHS.answerKey,
    // Result status and the IIM shortlist tracker (src/content/cat2026Result.ts, iimShortlists2027.ts):
    // official dates and the IIMs' own policies; no data dependency beyond the IIMs above.
    MBA_PATHS.catResult,
    MBA_PATHS.shortlists2027,
    // Lists the institutes whose published CAT figure is between 50 and 85: needs a band's worth of them.
    ...(midBandInstituteCount(snapshot) >= MIN_INSTITUTES_PER_BAND ? [MBA_PATHS.catPercentileOptions] : []),
    // The exam planner dates its steps from exams/<id>.json and the CAT result tracker: needs a few exams' dates.
    ...(exams.length >= 3 ? [MBA_PATHS.examCalendar] : []),
    MBA_PATHS.percentilePredictor,
    // Describes the app's AI mock interview (src/pages/mba/MbaLiveInterview.tsx); no data dependency.
    MBA_PATHS.mockInterview,
    // The call predictor and the formula pages read composite/ (each IIM's own shortlisting formula).
    ...(shortlistingLive ? [MBA_PATHS.callPredictor] : []),
    // Lists the actual CAT papers in content/ (identity and pattern only, never questions).
    ...((snapshot.pyqPapers ?? []).length > 0 ? [MBA_PATHS.pyqPapers] : []),
    // The ROI calculator prefills from official fees and medians.
    ...(withFee >= MIN_FIGURES_FOR_TABLE && withSalary >= 1 ? [MBA_PATHS.roiCalculator] : []),
    ...(deadlineRows(snapshot).length >= MIN_DEADLINE_ROWS ? [MBA_PATHS.deadlines] : []),
    ...(examsWithEligibility(snapshot).length >= 3 ? [MBA_PATHS.eligibility] : []),
    ...(colleges.length >= MIN_FIGURES_FOR_TABLE ? [MBA_PATHS.courses] : []),
    MBA_PATHS.colleges,
    ...(colleges.length >= 2 ? [MBA_PATHS.compare] : []),
    MBA_PATHS.iimCutoffs,
    ...publishedPercentiles(snapshot).map(percentilePath),
    ...publishedCollegeSlugs(snapshot).map(collegePath),
    ...colleges.flatMap((c) => collegeTabsFor(snapshot, c).map((tab) => collegeTabPath(c.slug, tab))),
    ...(shortlistingLive ? shortlisting.map(shortlistingPath) : []),
    ...publishedCities(snapshot).map(cityPath),
    MBA_PATHS.exams,
    ...exams.map(examPath),
    ...(specs.length > 0 ? [MBA_PATHS.specialisations, ...specs.map(specialisationPath)] : []),
    ...(withFee >= MIN_FIGURES_FOR_TABLE ? [MBA_PATHS.fees] : []),
    ...(withSalary >= MIN_FIGURES_FOR_TABLE ? [MBA_PATHS.placements] : []),
    MBA_PATHS.resources,
    ...(shortlistingLive ? [MBA_PATHS.shortlistingCriteria] : []),
    ...MBA_GUIDE_PATHS,
  ];
}
