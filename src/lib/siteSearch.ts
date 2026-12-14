import MBA_ROUTES from "../../scripts/mba-routes.json";
import { COLLEGES_SNAPSHOT } from "@/data/contentSnapshot";
import { MBA_COLLEGE_CARDS } from "@/data/mbaCollegeCards";
import { COUNSELLING_CITIES } from "@/lib/counsellingCities";
import { INDIA_CAMPUSES } from "@/data/indiaCampuses";
import { indiaCampusPath } from "@/lib/indiaCampusRoutes.mjs";
import { DUBAI_CAMPUSES } from "@/data/dubaiCampuses";
import { dubaiCampusPath } from "@/lib/dubaiCampusRoutes.mjs";
import { MBA_CITIES, MBA_EXAMS, MBA_PERCENTILES, MBA_SPECIALISATIONS } from "@/lib/mbaRoutes.mjs";
import { buildDirectory, normalize, queryTokens, tokenMatches, type DirectorySource } from "@/lib/collegeDirectory";

/**
 * The site search (header and home hero): one index of the pages ProCounsel
 * actually has (colleges, exams, courses and admission tools/guides), searched
 * in the browser. Loaded only when someone searches (src/store/SearchStore.ts),
 * because the college data is too big for every page. Counsellors are searched
 * through the API, as before.
 *
 * Every URL here is a published page: hand-written entries are checked against
 * the sitemap's routes in src/test/siteSearch.test.ts, and generated MBA
 * entries are taken only from scripts/mba-routes.json (the published list).
 */

export type SiteCategory = "college" | "exam" | "course" | "admission";

export interface SiteEntry {
  title: string;
  subtitle: string;
  url: string;
  category: SiteCategory;
  /** Higher = shown earlier among equally good matches (hubs and main exam pages). */
  weight: number;
  logo?: string | null;
  /** Lower-case words searched by prefix. */
  words: string[];
}

export interface SiteHit extends SiteEntry {
  score: number;
}

export interface SiteGroup {
  category: SiteCategory;
  hits: SiteHit[];
  /** All matches in the category (hits holds the first few). */
  total: number;
}

// ---------------------------------------------------------------- hand-written pages

type Page = [title: string, subtitle: string, url: string, category: SiteCategory, keywords: string, weight?: number];

const PAGES: Page[] = [
  // Exams
  ["NEET UG", "Exam guide: pattern, eligibility, dates", "/exams/neet-ug", "exam", "neet ug medical mbbs bds nta exam", 12],
  ["JEE Main", "Exam guide: pattern, eligibility, dates", "/exams/jee-main", "exam", "jee main engineering btech nta nit iiit exam", 13],
  ["JEE Main syllabus", "Physics, Chemistry and Maths units and topics", "/jee-main-syllabus", "exam", "jee main syllabus chapters chapter wise topics pdf deleted removed physics chemistry maths", 12],
  ["JEE Main previous year papers", "2026, 2025 and 2024 papers by shift, with chapter weightage", "/jee-main-previous-year-papers", "exam", "jee main previous year question papers pyq pyqs past papers shift wise pdf 2026 2025 2024 chapter weightage", 12],
  ["JEE Advanced", "Exam guide: pattern, eligibility, dates", "/exams/jee-advanced", "exam", "jee advanced engineering iit btech exam", 12],
  ["MHT-CET", "Exam guide: pattern, eligibility, dates", "/exams/mht-cet", "exam", "mht cet mhtcet maharashtra engineering pharmacy exam", 11],
  ["CLAT", "Answer key, pattern, eligibility, NLUs", "/exams/clat", "exam", "clat common law admission test law llb nlu nlus consortium answer key exam", 12],
  ["CLAT cut-off 2026", "NLU-wise closing ranks, every category", "/clat-cutoff", "exam", "clat cutoff cut off closing rank ranks nlu nlus nlsiu nalsar category allotment list round", 11],
  ["MH-CET Law", "2027 dates, pattern, eligibility, CAP", "/exams/mh-cet-law", "exam", "mh cet law mhcet mahcet maharashtra cet llb 5 year 3 year law entrance cap cet cell", 11],
  ["CUET UG", "Exam guide: pattern, eligibility, dates", "/exams/cuet-ug", "exam", "cuet ug common university entrance test nta central university du delhi exam", 12],
  ["CUET PG", "Exam guide: dates, pattern, eligibility", "/exams/cuet-pg", "exam", "cuet pg common university entrance test nta postgraduate masters central university exam", 11],
  ["All entrance exams", "NEET, JEE, MHT-CET and more", "/exams", "exam", "entrance exams list neet jee mht cet", 6],
  ["MBA entrance exams", "CAT, XAT, SNAP, NMAT, CMAT and more", "/mba-entrance-exams", "exam", "mba entrance exams management pgdm cat xat snap nmat cmat", 7],
  ["COMEDK UGET", "Counselling guide for COMEDK", "/comedk-counselling", "exam", "comedk uget karnataka engineering counselling", 6],
  ["WBJEE", "Counselling guide for WBJEE", "/wbjee-counselling", "exam", "wbjee west bengal engineering counselling", 6],
  ["SRMJEEE", "Counselling guide for SRMJEEE", "/srmjeee-counselling", "exam", "srmjeee srm engineering counselling", 6],
  ["MET (Manipal)", "Counselling guide for MET", "/met-counselling", "exam", "met manipal entrance test engineering counselling", 6],

  // Courses
  ["MBA / PGDM courses", "Programmes, duration and how to choose", "/mba-courses", "course", "mba pgdm pgpm mms management postgraduate pg course", 10],
  ["MBA specialisations", "Finance, marketing, HR, analytics and more", "/mba-specialisations", "course", "mba specialisation specialization pg", 7],
  ["MBBS and BDS colleges", "Medical colleges through NEET", "/mbbs-colleges", "course", "mbbs bds medical doctor ug neet course colleges", 9],
  ["Engineering (B.Tech / B.E.)", "Engineering admission counselling", "/engineering-counselling", "course", "engineering btech b tech be ug course jee", 8],
  ["Medical courses (MBBS, BDS)", "Medical admission counselling", "/medical-counselling", "course", "medical mbbs bds ayush ug course neet", 8],
  ["Law (LLB, BA LLB, BBA LLB)", "Law admission counselling", "/law-counselling", "course", "law llb ba llb bba llb integrated ug pg course clat", 8],
  ["Study abroad", "Universities in the UK, USA, Australia and Ireland", "/study-abroad", "course", "study abroad overseas foreign university ug pg masters", 5],

  // Admissions: predictors, cut-offs, deadlines, fees, counselling
  ["College predictors", "All rank and college predictors", "/predictors", "admission", "predictor predictors rank college", 8],
  ["NEET rank predictor", "Estimate your NEET rank from marks", "/neet-rank-predictor", "admission", "neet rank predictor marks medical", 8],
  ["NEET college predictor", "Medical colleges you can get with your rank", "/neet-college-predictor", "admission", "neet college predictor mbbs medical rank", 8],
  ["NEET cut-offs", "Closing ranks by college and category", "/neet-cutoffs", "admission", "neet cutoff cut off closing rank mbbs medical", 9],
  ["NEET counselling", "MCC and state counselling explained", "/neet-counselling", "admission", "neet counselling mcc state quota mbbs medical admission", 9],
  ["JEE rank predictor", "Estimate your JEE Main rank", "/jee-rank-predictor", "admission", "jee main rank predictor percentile engineering", 8],
  ["JEE college predictor", "NITs, IIITs and GFTIs for your rank", "/jee-college-predictor", "admission", "jee college predictor nit iiit josaa engineering", 8],
  ["JEE counselling (JoSAA)", "Choice filling and seat allotment", "/jee-counselling", "admission", "jee counselling josaa csab choice filling engineering admission", 9],
  ["MHT-CET college predictor", "Maharashtra engineering colleges for your percentile", "/mhtcet-college-predictor", "admission", "mht cet mhtcet college predictor maharashtra engineering", 8],
  ["MHT-CET counselling (CAP)", "Maharashtra CAP rounds explained", "/mht-cet-counselling", "admission", "mht cet mhtcet counselling cap rounds maharashtra admission", 9],
  ["MHT-CET option form filling", "Order your CAP choices", "/mhtcet-option-form-filling", "admission", "mht cet mhtcet option form filling cap choice", 7],
  ["CAT college predictor", "MBA colleges for your CAT percentile", "/cat-college-predictor", "admission", "cat college predictor mba iim percentile", 9],
  ["CAT percentile predictor", "Estimate your percentile from your score", "/cat-percentile-predictor", "admission", "cat percentile predictor score mba", 9],
  ["CAT score calculator", "Score from your response sheet", "/cat-score-calculator", "admission", "cat score calculator response sheet marks mba", 9],
  ["CAT 2026 answer key", "Memory-based questions, solutions, official key", "/cat-2026-answer-key", "admission", "cat 2026 answer key solutions official key mba", 10],
  ["CAT 2026 result", "Result date, scorecard and what to do next", "/cat-2026-result", "admission", "cat 2026 result scorecard percentile mba", 10],
  ["CAT 50 to 85 percentile options", "Colleges in your band, other exams and next steps", "/mba-resources/cat-50-to-85-percentile-options", "admission", "cat percentile 50 55 60 65 70 75 80 85 low good mba colleges options what to do retake", 8],
  ["MBA exam calendar 2027", "XAT, SNAP, NMAT, MAT and CMAT dates, and what to do next", "/mba-resources/mba-exam-calendar-2027", "admission", "mba entrance exams 2027 dates exam calendar schedule xat snap nmat mat cmat mah cet result dates planner", 9],
  ["IIM call predictor", "Which IIMs may shortlist you", "/iim-call-predictor", "admission", "iim call predictor shortlist cat mba", 9],
  ["IIM shortlists 2027", "Shortlist and interview call tracker", "/iim-shortlists-2027", "admission", "iim shortlists 2027 interview calls tracker cat mba", 8],
  ["IIM cut-offs", "CAT cut-offs of every IIM", "/mba-colleges/iim-cutoffs", "admission", "iim cutoff cut off cat percentile mba", 9],
  ["CAT counselling", "MBA admission help after CAT", "/cat-counselling", "admission", "cat counselling mba admission iim", 8],
  ["XAT counselling", "MBA admission help after XAT", "/xat-counselling", "admission", "xat counselling mba admission xlri", 7],
  ["XAT 2027 answer key", "Response sheet, answer key status and score calculator", "/xat-2027-answer-key", "admission", "xat answer key 2027 response sheet score calculator percentile result date xlri", 9],
  ["MBA admission 2027", "Exams, dates, colleges and the process", "/mba-admission-2027", "admission", "mba admission 2027 process cat pgdm", 10],
  ["MBA admission deadlines", "Application last dates of MBA colleges", "/mba-admission-deadlines", "admission", "mba admission deadlines last date application form", 9],
  ["MBA eligibility", "Who can apply to MBA programmes", "/mba-eligibility", "admission", "mba eligibility criteria graduation percentage", 8],
  ["MBA fees", "Fees of MBA colleges compared", "/mba-fees", "admission", "mba fees fee structure cost pgdm", 9],
  ["MBA fees and ROI calculator", "Fees against expected salary", "/mba-fees-roi-calculator", "admission", "mba fees roi calculator loan salary", 7],
  ["MBA placements", "Placement reports of MBA colleges", "/mba-placements", "admission", "mba placements salary package", 8],
  ["MBA scholarships", "Scholarships for MBA students", "/mba-resources/mba-scholarships", "admission", "mba scholarship scholarships financial aid", 9],
  ["MBA counselling", "Free counselling for MBA admission", "/mba-counselling", "admission", "mba counselling admission pgdm", 8],
  ["Compare MBA colleges", "Fees, cut-offs and placements side by side", "/mba-colleges/compare", "admission", "compare mba colleges vs", 7],
  ["Free CAT mock test", "Full-length CAT mock", "/free-cat-mock-test", "admission", "free cat mock test practice", 7],
  ["Free XAT mock test", "Full-length XAT mock with solutions", "/free-xat-mock-test", "admission", "free xat mock test practice xlri", 7],
  ["SNAP 2026 answer key", "Test-wise key status, score calculator, result date", "/snap-2026-answer-key", "admission", "snap 2026 answer key score calculator result date percentile symbiosis test 1 2 3", 9],
  ["Free SNAP mock test", "Full-length SNAP mock with solutions", "/free-snap-mock-test", "admission", "free snap mock test practice symbiosis", 7],
  ["Free NMAT mock test", "Full-length NMAT mock with solutions", "/free-nmat-mock-test", "admission", "free nmat mock test practice nmims", 7],
  ["Free CMAT mock test", "Full-length CMAT mock with solutions", "/free-cmat-mock-test", "admission", "free cmat mock test practice", 7],
  ["JEE Main 2027 admit card", "City intimation slip and admit card dates, exam-day rules", "/jee-main-2027-admit-card", "admission", "jee main admit card 2027 city intimation slip exam city slip hall ticket download session 1", 9],
  ["JEE Main 2027 answer key", "Session 1 shift-wise key, objections and score", "/jee-main-2027-answer-key", "admission", "jee main answer key 2027 session 1 shift wise response sheet objection challenge", 9],
  ["JEE Main marks vs percentile", "Percentile and rank for your marks", "/jee-main-marks-vs-percentile", "admission", "jee main marks vs percentile rank calculator 2027", 9],
  ["JEE Main score calculator", "Marks, percentile and rank from your answers", "/jee-main-score-calculator", "admission", "jee main score calculator marks calculator 2027 response sheet correct wrong", 9],
  ["JEE Main shift-wise percentile predictor", "Percentile and rank for your marks in your shift", "/jee-main-shift-wise-percentile-predictor", "admission", "jee main shift wise percentile predictor marks vs percentile shift 1 shift 2 normalisation 2027 session", 9],
  ["Free JEE Main mock test", "Three full-length JEE Main mocks with solutions", "/free-jee-main-mock-test", "admission", "free jee main mock test online practice paper", 9],
  ["Free NEET mock test", "Two full-length NEET mocks with solutions", "/free-neet-mock-test", "admission", "free neet mock test online practice paper ug", 9],
  ["Free mock tests", "JEE Main, NEET and CAT mocks", "/free-mock-tests", "admission", "free mock test online practice test series", 8],
  ["CAT previous year papers", "Past CAT papers with solutions", "/cat-previous-year-papers", "admission", "cat previous year papers pyq question paper", 7],
  ["MBA mock interview", "Practise your PI with AI", "/mba-mock-interview", "admission", "mba mock interview pi gd wat", 6],
  ["Admission deadlines", "Upcoming application last dates", "/admissions/deadlines", "admission", "admission deadlines last date application form dates", 9],
  ["Engineering counselling", "Free counselling for engineering admission", "/engineering-counselling", "admission", "engineering counselling admission btech", 7],
  ["Medical counselling", "Free counselling for medical admission", "/medical-counselling", "admission", "medical counselling admission mbbs neet", 7],
  ["Law counselling", "Free counselling for law admission", "/law-counselling", "admission", "law counselling admission llb clat", 7],
  ["Career counselling", "Choose a career and course", "/career-counselling", "admission", "career counselling guidance after 12th", 7],
  ["Admission counselling", "Talk to a ProCounsel counsellor", "/counselling", "admission", "admission counselling counsellor help", 6],
  ["All colleges", "Search and filter every college", "/colleges", "college", "colleges college directory list", 8],
  ["MBA colleges", "Every MBA college with fees and cut-offs", "/mba-colleges", "college", "mba colleges pgdm b school management list", 9],
  ["Study abroad universities", "UK, USA, Australia and Ireland", "/study-abroad/universities", "college", "abroad universities uk usa australia ireland foreign", 5],
  ["Law colleges in India", "BA LLB, LLB and LLM: fees, seats, CLAT and MH-CET Law", "/law-colleges", "college", "law llb ballb bballb llm legal colleges college clat mh cet mhcet nlu nlus national university universities", 8],
  ["Colleges in Dubai", "SIU Dubai and SP Jain Dubai: courses, fees, admission", "/dubai-colleges", "college", "dubai uae study in dubai symbiosis siu sp jain spjain spj abroad campus campuses colleges universities bba mba", 9],
  ["International campuses in India", "UK, US and Australian universities in India", "/international-campuses", "college", "international foreign global university universities campus campuses india uk usa australia branch", 7],
];

// ---------------------------------------------------------------- generated pages

const PUBLISHED = new Set<string>(MBA_ROUTES as string[]);
const TAB_LABEL: Record<string, string> = {
  fees: "fees",
  cutoff: "cut-off",
  placements: "placements",
  admission: "admission",
  "shortlisting-criteria": "shortlisting criteria",
};
const TAB_WORDS: Record<string, string> = {
  fees: "fees fee structure cost",
  cutoff: "cutoff cut off percentile",
  placements: "placements salary package",
  admission: "admission process eligibility",
  "shortlisting-criteria": "shortlisting criteria shortlist",
};
const ACRONYMS = new Set(["mba", "pgdm", "cat", "xat", "snap", "nmat", "cmat", "gmat", "mat", "iim", "iims", "gdpi", "pi", "wat", "gd", "vs", "bba", "bcom", "varc", "dilr", "cap"]);

/** "/mba-resources/mba-vs-pgdm" -> "MBA vs PGDM". */
function titleFromSlug(slug: string): string {
  const words = slug.split("-").map((w) => (ACRONYMS.has(w) ? (w === "vs" ? "vs" : w.toUpperCase()) : w));
  const text = words.join(" ").replace("IIMS", "IIMs");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Adjacent words joined too, so "cutoff", "mhtcet" and "jeemain" find "cut-off", "MHT-CET" and "JEE Main". */
function wordsOf(...parts: (string | null | undefined)[]): string[] {
  const out = new Set<string>();
  for (const part of parts) {
    if (!part) continue;
    const list = normalize(part).split(" ").filter(Boolean);
    list.forEach((w, i) => {
      out.add(w);
      if (i > 0) out.add(list[i - 1] + w);
    });
  }
  return [...out];
}

function entry(title: string, subtitle: string, url: string, category: SiteCategory, keywords: string, weight = 5, logo: string | null = null): SiteEntry {
  // The subtitle is only shown: its words ("Fees, cut-offs and exams accepted") made unrelated pages match.
  return { title, subtitle, url, category, weight, logo, words: wordsOf(title, keywords) };
}

function generated(): SiteEntry[] {
  const out: SiteEntry[] = [];
  for (const e of MBA_EXAMS) {
    const url = `/mba-entrance-exams/${e.id}`;
    if (PUBLISHED.has(url)) out.push(entry(e.short, `${e.name}: pattern, dates, colleges`, url, "exam", `${e.id.replace(/-/g, " ")} mba entrance exam`, e.id === "cat" ? 12 : 9));
  }
  for (const c of MBA_CITIES) {
    const url = `/mba-colleges-in/${c.slug}`;
    if (PUBLISHED.has(url)) out.push(entry(`MBA colleges in ${c.name}`, "Fees, cut-offs and exams accepted", url, "college", `mba pgdm ${c.aliases.join(" ")}`, 9));
  }
  for (const p of MBA_PERCENTILES) {
    const url = `/mba-colleges/mba-colleges-at-${p}-percentile`;
    if (PUBLISHED.has(url)) out.push(entry(`MBA colleges at ${p} percentile`, "Colleges whose published cut-off fits your CAT percentile", url, "admission", `cat percentile ${p} mba colleges cutoff`, 6));
  }
  for (const s of MBA_SPECIALISATIONS) {
    const url = `/mba-specialisations/${s.slug}`;
    if (PUBLISHED.has(url)) out.push(entry(`MBA in ${s.name}`, "Colleges offering this specialisation", url, "course", `mba pgdm specialisation ${s.short ?? ""} ${s.match.join(" ")}`, 6));
  }
  for (const url of PUBLISHED) {
    const guide = url.match(/^\/mba-resources\/([a-z0-9-]+)$/) ?? url.match(/^\/(mba-without-cat)$/);
    if (guide && !PAGES.some((p) => p[2] === url)) out.push(entry(titleFromSlug(guide[1]), "MBA guide", url, "admission", "mba guide", 4));
    const tab = url.match(/^\/mba-colleges\/([a-z0-9-]+)\/([a-z-]+)$/);
    const card = tab ? MBA_COLLEGE_CARDS[tab[1]] : undefined;
    if (tab && card && TAB_LABEL[tab[2]]) {
      out.push(entry(`${card.shortName} ${TAB_LABEL[tab[2]]}`, [card.city, card.state].filter(Boolean).join(", "), url, "admission", `${card.name} ${TAB_WORDS[tab[2]]} mba`, 3));
    }
  }
  for (const c of DUBAI_CAMPUSES) {
    out.push(
      entry(
        c.shortName,
        `Dubai · ${c.courses.join(", ")}`,
        dubaiCampusPath(c.slug),
        "college",
        `${c.name} ${c.parentUniversity} dubai uae study in dubai partner ${c.slug.replace(/-/g, " ")} ${c.programmes.map((p) => p.name).join(" ")}`,
        9,
        c.logo,
      ),
    );
  }
  for (const c of INDIA_CAMPUSES) {
    out.push(
      entry(
        c.shortName,
        `${c.city} · India campus of ${c.parentUniversity}`,
        indiaCampusPath(c.slug),
        "college",
        `${c.name} ${c.parentUniversity} ${c.city} ${c.state} international foreign university campus india ${c.programmes.map((p) => p.name).join(" ")}`,
        7,
        c.logo,
      ),
    );
  }
  for (const c of COUNSELLING_CITIES) {
    out.push(entry(`Admission counselling in ${c.city}`, `${c.state} · engineering, medical, MBA`, `/counselling/${c.slug}`, "admission", `counselling counsellor admission ${(c.aliases ?? []).join(" ")}`, 4));
  }
  return out;
}

/** Colleges: verified MBA pages plus the directory (the live list when the page has it, else the build snapshot). */
function collegeEntries(directory: DirectorySource[]): SiteEntry[] {
  return buildDirectory(directory).map((c) => ({
    title: c.shortName,
    subtitle: [[c.city, c.state].filter(Boolean).join(", "), c.degree].filter(Boolean).join(" · "),
    url: c.href,
    category: "college" as const,
    weight: 5,
    logo: c.logo,
    words: [...new Set([...c.words, ...wordsOf(c.name)])],
  }));
}

let PAGES_INDEX: SiteEntry[] | null = null;
let COLLEGES: { source: DirectorySource[]; entries: SiteEntry[] } | null = null;

export function siteIndex(directory?: DirectorySource[] | null): SiteEntry[] {
  PAGES_INDEX ??= [...PAGES.map(([t, s, u, c, k, w]) => entry(t, s, u, c, k, w)), ...generated()];
  const source = directory?.length ? directory : (COLLEGES_SNAPSHOT as unknown as DirectorySource[]);
  if (COLLEGES?.source !== source) COLLEGES = { source, entries: collegeEntries(source) };
  return [...PAGES_INDEX, ...COLLEGES.entries];
}

// ---------------------------------------------------------------- search

function scoreOf(e: SiteEntry, tokens: string[], nq: string): number {
  const title = normalize(e.title);
  const titleWords = wordsOf(e.title);
  let s: number;
  if (title === nq) s = 100;
  else if (title.startsWith(nq)) s = 85;
  else if (tokens.every((t) => titleWords.some((w) => tokenMatches(t, w)))) s = 65;
  else s = 40;
  return s + e.weight;
}

const CATEGORY_ORDER: SiteCategory[] = ["college", "exam", "course", "admission"];
export const GROUP_LIMIT: Record<SiteCategory, number> = { college: 6, exam: 4, course: 3, admission: 5 };

/** Matches grouped by category, best group first. Every search word must start a word of the entry. */
export function searchSite(query: string, entries: SiteEntry[] = siteIndex()): SiteGroup[] {
  const tokens = queryTokens(query);
  if (!tokens.length) return [];
  const nq = normalize(query);
  const hits: SiteHit[] = [];
  for (const e of entries) {
    if (tokens.every((t) => e.words.some((w) => tokenMatches(t, w)))) hits.push({ ...e, score: scoreOf(e, tokens, nq) });
  }
  const seen = new Set<string>();
  const unique = hits
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
    .filter((h) => (seen.has(h.category + h.url) ? false : (seen.add(h.category + h.url), true)));
  return CATEGORY_ORDER.map((category) => {
    const all = unique.filter((h) => h.category === category);
    return { category, hits: all.slice(0, GROUP_LIMIT[category]), total: all.length };
  })
    .filter((g) => g.total > 0)
    .sort((a, b) => b.hits[0].score - a.hits[0].score || CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category));
}
