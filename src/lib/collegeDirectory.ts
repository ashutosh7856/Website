import { MBA_COLLEGE_CARDS, type MbaCollegeCard } from "@/data/mbaCollegeCards";
import { MBA_PROFILE_FOR_COLLEGE } from "@/lib/collegeProfileAlias.mjs";
import { NICKNAMES } from "@/lib/searchMatch";
import { LAW_COLLEGES, flagship, lawDegrees, type LawCollege } from "@/data/lawColleges";
import { lawCollegePath } from "@/lib/lawCollegeRoutes.mjs";

/**
 * One searchable list for /colleges: every verified MBA college page
 * (src/data/mbaCollegeCards.ts), every law college page
 * (src/data/lawColleges.ts), plus the directory colleges from the Java
 * backend (/college-details/:id). A directory college with an MBA profile
 * (collegeProfileAlias.mjs) appears once, as its MBA profile, with the
 * directory's logo. Every fact shown is a field of one of those two sources;
 * nothing is ranked or scored.
 */

export type Stream = "mba" | "engineering" | "law";

/** The directory fields this page reads (the API response and the build snapshot share them). */
export interface DirectorySource {
  collegeId: string;
  collegeName: string;
  collegesLocationCity?: string | null;
  collegesLocationState?: string | null;
  logoUrl?: string | null;
  establishedYear?: string | null;
  collegeType?: string | null;
  popularityCount?: number | null;
  coursesOffered?: { courseName?: string | null; examsAccepted?: { examName?: string | null }[] | null }[] | null;
}

export interface DirectoryCollege {
  /** "mba:<slug>" or "dir:<collegeId>". */
  key: string;
  name: string;
  shortName: string;
  city: string | null;
  state: string | null;
  href: string;
  stream: Stream;
  /** "MBA", "PGDM", "Engineering, M.Tech"… */
  degree: string;
  /** Government, Private or Deemed university (directory colleges only). */
  type: string | null;
  established: number | null;
  /** Flagship programme's total fee in INR (MBA and law pages, when published). */
  fee: number | null;
  exams: string[];
  logo: string | null;
  /** The MBA page slug, for partner lookup; null for directory-only colleges. */
  mbaSlug: string | null;
  /** Lower-case words searched by prefix. */
  words: string[];
}

// IIMN_MUMBAI is stored with the wrong city and founding year; IIM Nagpur is listed from its MBA page instead.
const HIDDEN = new Set(["IIMN_MUMBAI"]);
const TYPE_LABEL: Record<string, string> = { Govt: "Government", Pvt: "Private", Deemed: "Deemed university" };
/** Other names people search for a city. */
const CITY_ALIASES: Record<string, string[]> = {
  mumbai: ["bombay"],
  bengaluru: ["bangalore"],
  gurugram: ["gurgaon"],
  kolkata: ["calcutta"],
  chennai: ["madras"],
  "navi mumbai": ["mumbai", "bombay"],
  "new delhi": ["delhi", "ncr"],
  delhi: ["ncr"],
  noida: ["ncr", "delhi"],
};
const STREAM_WORDS: Record<Stream, string> = {
  mba: "mba pgdm management business school",
  engineering: "engineering btech b tech be technology",
  law: "law llb ballb bballb legal lawyer advocate",
};

export function normalize(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function wordsOf(parts: (string | null | undefined)[]): string[] {
  return [...new Set(parts.filter(Boolean).flatMap((p) => normalize(p!).split(" ")).filter(Boolean))];
}

/** "Veermata Jijabai Technological Institute" -> "vjti", so acronyms find the college. */
function acronym(name: string): string {
  return name
    .split(/[\s.,()-]+/)
    .filter((w) => w && /^[A-Za-z]/.test(w) && !/^(of|and|the|for|in|at)$/i.test(w))
    .map((w) => w[0])
    .join("")
    .toLowerCase();
}

function cityAliases(city: string | null): string[] {
  return city ? CITY_ALIASES[normalize(city)] ?? [] : [];
}

function fromMbaCard(slug: string, c: MbaCollegeCard, logo: string | null, extraWords: string[] = []): DirectoryCollege {
  return {
    key: `mba:${slug}`,
    name: c.name,
    shortName: c.shortName,
    city: c.city,
    state: c.state,
    href: `/mba-colleges/${slug}`,
    stream: "mba",
    degree: c.degree,
    type: null,
    established: null,
    fee: c.fee,
    exams: c.exams,
    logo,
    mbaSlug: slug,
    words: wordsOf([c.name, c.shortName, c.city, c.state, c.degree, ...c.exams, STREAM_WORDS.mba, acronym(c.name), acronym(c.shortName), slug.replace(/-/g, " "), ...cityAliases(c.city), ...extraWords]),
  };
}

function fromLawCollege(c: LawCollege): DirectoryCollege {
  const degree = lawDegrees(c);
  return {
    key: `law:${c.slug}`,
    name: c.name,
    shortName: c.shortName,
    city: c.city,
    state: c.state,
    href: lawCollegePath(c.slug),
    stream: "law",
    degree,
    type: c.typeLabel,
    established: c.established,
    fee: flagship(c).feeTotal,
    exams: c.exams,
    logo: c.logo,
    mbaSlug: null,
    words: wordsOf([c.name, c.shortName, c.city, c.state, degree, c.typeLabel, ...c.exams, STREAM_WORDS.law, acronym(c.name), acronym(c.shortName), c.slug.replace(/-/g, " "), ...cityAliases(c.city), ...c.aliases]),
  };
}

function fromDirectory(d: DirectorySource): DirectoryCollege {
  const courses = (d.coursesOffered ?? []).map((x) => x.courseName ?? "").join(" ");
  const stream: Stream = /engineering|b\.?\s?tech|m\.?\s?tech|\bm\.?e\b/i.test(courses) ? "engineering" : "mba";
  const exams = [...new Set((d.coursesOffered ?? []).flatMap((x) => (x.examsAccepted ?? []).map((e) => (e.examName ?? "").trim())).filter(Boolean))];
  const degree = stream === "engineering" ? (/m\.?\s?tech|\bm\.?e\b/i.test(courses) ? "Engineering, M.Tech" : "Engineering") : "MBA / PGDM";
  const city = d.collegesLocationCity?.trim() || null;
  const type = d.collegeType ? TYPE_LABEL[d.collegeType] ?? d.collegeType : null;
  const year = Number(d.establishedYear);
  return {
    key: `dir:${d.collegeId}`,
    name: d.collegeName,
    shortName: d.collegeName,
    city,
    state: d.collegesLocationState?.trim() || null,
    href: `/college-details/${d.collegeId}`,
    stream,
    degree,
    type,
    established: Number.isInteger(year) && year > 1800 ? year : null,
    fee: null,
    exams,
    logo: d.logoUrl || null,
    mbaSlug: null,
    words: wordsOf([d.collegeName, city, d.collegesLocationState, degree, type, ...exams, STREAM_WORDS[stream], acronym(d.collegeName), d.collegeId.split("_")[0], ...(NICKNAMES[d.collegeId] ?? []), ...cityAliases(city)]),
  };
}

/** Every college once: MBA pages (with a directory logo where one exists), law pages, then directory-only colleges. */
export function buildDirectory(directory: DirectorySource[]): DirectoryCollege[] {
  const logoForSlug = new Map<string, string>();
  // The directory record's id and nicknames ("SJIMR", "spjain") still find its MBA profile.
  const wordsForSlug = new Map<string, string[]>();
  const directoryOnly: DirectoryCollege[] = [];
  for (const d of directory) {
    if (!d?.collegeId || !d.collegeName || HIDDEN.has(d.collegeId)) continue;
    const slug = (MBA_PROFILE_FOR_COLLEGE as Record<string, string>)[d.collegeId];
    if (slug && MBA_COLLEGE_CARDS[slug]) {
      if (d.logoUrl) logoForSlug.set(slug, d.logoUrl);
      wordsForSlug.set(slug, [d.collegeId.split("_")[0], ...(NICKNAMES[d.collegeId] ?? [])]);
      continue;
    }
    directoryOnly.push(fromDirectory(d));
  }
  const mba = Object.entries(MBA_COLLEGE_CARDS).map(([slug, c]) => fromMbaCard(slug, c, logoForSlug.get(slug) ?? null, wordsForSlug.get(slug)));
  return [...mba, ...LAW_COLLEGES.map(fromLawCollege), ...directoryOnly];
}

// ---------------------------------------------------------------- search and filters

export type StreamFilter = "all" | "partners" | Stream;
export type FeeBand = "" | "lt5" | "5to10" | "10to20" | "gt20";
export type SortKey = "featured" | "name" | "fee-asc" | "fee-desc";

export interface DirectoryFilters {
  q: string;
  stream: StreamFilter;
  state: string;
  exam: string;
  fee: FeeBand;
  sort: SortKey;
}

export const DEFAULT_FILTERS: DirectoryFilters = { q: "", stream: "all", state: "", exam: "", fee: "", sort: "featured" };

export const FEE_BANDS: { value: Exclude<FeeBand, "">; label: string; min: number; max: number }[] = [
  { value: "lt5", label: "Under ₹5 lakh", min: 0, max: 500000 },
  { value: "5to10", label: "₹5–10 lakh", min: 500000, max: 1000000 },
  { value: "10to20", label: "₹10–20 lakh", min: 1000000, max: 2000000 },
  { value: "gt20", label: "Over ₹20 lakh", min: 2000000, max: Infinity },
];

/** Words that only describe the search ("best MBA colleges in Pune"); dropped unless nothing else is left. */
const FILLER = new Set(["in", "at", "for", "the", "of", "near", "me", "best", "top", "list", "college", "colleges", "india", "and", "a", "an"]);

export function queryTokens(query: string): string[] {
  const all = normalize(query).split(" ").filter(Boolean);
  const meaningful = all.filter((t) => !FILLER.has(t));
  return meaningful.length ? meaningful : all;
}

/** A search word matches a word it starts, or a word it extends by a plural/short suffix ("cutoffs" finds "cutoff"). */
export function tokenMatches(token: string, word: string): boolean {
  return word.startsWith(token) || (word.length >= 3 && token.startsWith(word) && token.length - word.length <= 2);
}

/** Every search word must start some word of the college (so "cat" finds CAT, not "education"). */
export function matchesQuery(c: DirectoryCollege, q: string): boolean {
  return queryTokens(q).every((t) => c.words.some((w) => tokenMatches(t, w)));
}

/** 0: the name starts with the search, 1: a word of the name does, 2: anything else. */
function queryRank(c: DirectoryCollege, q: string): number {
  const n = normalize(q);
  if (!n) return 0;
  if (normalize(c.shortName).startsWith(n) || normalize(c.name).startsWith(n)) return 0;
  const first = n.split(" ")[0];
  return wordsOf([c.name, c.shortName]).some((w) => w.startsWith(first)) ? 1 : 2;
}

export function filterColleges(all: DirectoryCollege[], f: DirectoryFilters, partners: ReadonlySet<string>): DirectoryCollege[] {
  const band = FEE_BANDS.find((b) => b.value === f.fee);
  const isPartner = (c: DirectoryCollege) => !!c.mbaSlug && partners.has(c.mbaSlug);
  const items = all.filter(
    (c) =>
      (f.stream === "all" || (f.stream === "partners" ? isPartner(c) : c.stream === f.stream)) &&
      (!f.state || c.state === f.state) &&
      (!f.exam || c.exams.includes(f.exam)) &&
      (!band || (c.fee !== null && c.fee >= band.min && c.fee < band.max)) &&
      matchesQuery(c, f.q),
  );
  const byName = (a: DirectoryCollege, b: DirectoryCollege) => a.shortName.localeCompare(b.shortName);
  const fee = (c: DirectoryCollege, missing: number) => c.fee ?? missing;
  const sorters: Record<SortKey, (a: DirectoryCollege, b: DirectoryCollege) => number> = {
    // Best name match when searching, then partner colleges, then A–Z. Not a ranking.
    featured: (a, b) => queryRank(a, f.q) - queryRank(b, f.q) || Number(isPartner(b)) - Number(isPartner(a)) || byName(a, b),
    name: byName,
    "fee-asc": (a, b) => fee(a, Infinity) - fee(b, Infinity) || byName(a, b),
    "fee-desc": (a, b) => fee(b, -1) - fee(a, -1) || byName(a, b),
  };
  return [...items].sort(sorters[f.sort]);
}

/** Filter options with counts, most common first (states and exams). */
export function optionsOf(all: DirectoryCollege[], pick: (c: DirectoryCollege) => string[]): { value: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const c of all) for (const v of new Set(pick(c))) if (v) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts.entries()].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
}
