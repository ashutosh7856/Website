/**
 * Search-result title and description for a /college-details/ page.
 *
 * The college record carries no fee or cut-off, so the numbers a title can
 * honestly show are the NAAC grade and the NIRF rank (with its year). Every
 * figure is checked before it is shown; a field that does not parse is left
 * out rather than guessed.
 */

/** Characters left for the title once PageSEO appends " | ProCounsel". */
export const TITLE_BUDGET = 47;

const NAAC_GRADES = new Set(["A++", "A+", "A", "B++", "B+", "B", "C"]);

/** "A+" when the field holds a real NAAC grade ("NA", "", "Applied" do not). */
export function naacGrade(value: string | null | undefined): string | null {
  const grade = (value ?? "").trim().toUpperCase();
  return NAAC_GRADES.has(grade) ? grade : null;
}

export interface NirfRank {
  /** "101-150" for a band, "73" for a rank. */
  rank: string;
  isBand: boolean;
  category: "Engineering" | "Management" | "Pharmacy" | null;
  year: number | null;
}

const RANK_IN_TEXT =
  /(?<!\d)(\d{1,3})(?!\d)\s*(?:[-–]\s*(\d{1,3})(?!\d))?(?:st|nd|rd|th)?(?:\s+band)?\s*(?:in\s+(?:the\s+)?)?\(?\s*(Engineering|Management|Pharmacy|Universit(?:y|ies)|Overall)?/gi;

/**
 * The NIRF rank in the free-text nirfOverallRank field, e.g.
 * "101-150 band (Engineering, 2023)", "ranked 73rd (Engineering, NIRF 2023)",
 * "5th in Pharmacy, 25th in Engineering by NIRF (2023)". Null for "NA", for
 * other rankings (IIRF and the like) and for a parent university's rank.
 */
export function parseNirf(value: string | null | undefined): NirfRank | null {
  const text = (value ?? "").trim();
  if (!text || /^n\.?a\.?$/i.test(text)) return null;
  if (/\b(IIRF|QS|Outlook|India Today|THE|Times|Week)\b/.test(text)) return null;
  const year = Number(text.match(/\b(20\d{2})\b/)?.[1]) || null;
  const ranks = [...text.matchAll(RANK_IN_TEXT)]
    .map((m) => {
      const low = Number(m[1]);
      const high = m[2] ? Number(m[2]) : null;
      const cat = (m[3] ?? "").toLowerCase();
      return { low, high, cat };
    })
    .filter(({ low, high }) => low >= 1 && low <= 300 && (high === null || (high > low && high <= 300)));
  if (!ranks.length) return null;
  const pick = ranks.find((r) => r.cat === "engineering") ?? ranks[0];
  if (/^universit|^overall/.test(pick.cat)) return null;
  const category =
    pick.cat === "engineering" ? "Engineering" : pick.cat === "management" ? "Management" : pick.cat === "pharmacy" ? "Pharmacy" : null;
  return {
    rank: pick.high ? `${pick.low}-${pick.high}` : String(pick.low),
    isBand: pick.high !== null,
    category,
    year: year && year >= 2016 && year <= 2100 ? year : null,
  };
}

/** True when every letter of the acronym is, in order, a word initial of the name (VJTI, COEP). */function isInitialsOf(acronym: string, name: string): boolean {
  const initials = name
    .split(/[\s.&-]+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase())
    .join("");
  // First and last words both covered: "IIM" is not short for "Indian Institute
  // of Management Nagpur", nor "ISB" for "International School of Business & Media".
  if (!initials || acronym[0] !== initials[0] || acronym.at(-1) !== initials.at(-1)) return false;
  let i = 0;
  for (const ch of initials) if (ch === acronym[i]) i += 1;
  return i === acronym.length;
}

/**
 * The short name the college's own write-up uses: the acronym it gives in
 * brackets ("Dwarkadas J. Sanghvi College of Engineering (DJSCE)"), else a
 * capitalised word that spells the name's initials ("VJTI Mumbai is ...").
 * Null if the write-up has neither.
 */
export function shortNameFrom(collegeInfo: string | null | undefined, name = ""): string | null {
  const text = (collegeInfo ?? "").replace(/<[^>]*>/g, " ").replace(/&[a-z]+;/gi, " ").slice(0, 400);
  const m = text.match(/\(([A-Z][A-Za-z.&-]{1,9})\)/);
  // An acronym, not a word in brackets: at least two capitals, no long lowercase run.
  if (m && (m[1].match(/[A-Z]/g) ?? []).length >= 2 && !/[a-z]{3,}/.test(m[1])) return m[1];
  if (!name) return null;
  const bare = [...text.matchAll(/\b([A-Z]{3,7})\b/g)].map((x) => x[1]).find((w) => isInitialsOf(w, name));
  return bare ?? null;
}

/** "MHT-CET", "JEE Main": exam names as students type them. */
export function examLabel(name: string): string {
  const n = name.trim();
  if (/^MHT[\s-]?CET$/i.test(n)) return "MHT-CET";
  if (/^MAH[\s-]?(MBA[\s/]*)?CET$/i.test(n)) return "MAH-CET";
  return n;
}

export interface CollegeSerpFacts {
  name: string;
  city?: string | null;
  collegeInfo?: string | null;
  naacGrade?: string | null;
  nirfOverallRank?: string | null;
  establishedYear?: string | null;
  /** examName values from the colleges list (coursesOffered[].examsAccepted). */
  exams?: string[];
  hasImportantDates?: boolean;
  admissionYear: number;
}

function labels(f: CollegeSerpFacts): string[] {
  const name = f.name.trim();
  const city = (f.city ?? "").trim();
  const short = shortNameFrom(f.collegeInfo, name);
  const withCity = (n: string) => (city && !n.toLowerCase().includes(city.toLowerCase()) ? `${n} ${city}` : n);
  const out = short ? [withCity(short), short, name] : [name];
  return [...new Set(out)];
}

function nirfText(n: NirfRank): string {
  const rank = n.isBand ? n.rank : `#${n.rank}`;
  return n.year ? `NIRF ${rank} (${n.year})` : `NIRF ${rank}`;
}

/**
 * The longest title that fits a SERP (≤ 47 characters + " | ProCounsel").
 * Labels go short name + city, short name, full name; the figures are tried
 * before the words, so the first title that fits carries the most numbers.
 */
export function collegeDetailsTitle(f: CollegeSerpFacts): string {
  const naac = naacGrade(f.naacGrade);
  const nirf = parseNirf(f.nirfOverallRank);
  const nirfT = nirf ? nirfText(nirf) : null;
  const y = f.admissionYear;
  const all = labels(f);
  const withNumbers = (l: string) => [
    ...(naac && nirfT ? [`${l}: NAAC ${naac}, ${nirfT}`] : []),
    ...(nirfT ? [`${l}: ${nirfT}, Admission ${y}`, `${l}: ${nirfT}`] : []),
    ...(naac ? [`${l}: NAAC ${naac}, Admission ${y}`, `${l}: NAAC ${naac}`] : []),
  ];
  const words = (l: string) => [`${l}: Admission ${y}, Courses & Exams`, `${l} Admission ${y}`, l];
  for (const build of [withNumbers, words]) {
    for (const l of all) {
      const fitting = build(l).find((t) => t.length <= TITLE_BUDGET);
      if (fitting) return fitting;
    }
  }
  return all[all.length - 1];
}

function listJoin(items: string[], conjunction: "and" | "or" = "and"): string {
  return items.length <= 1 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} ${conjunction} ${items[items.length - 1]}`;
}

/** Longest meta description we write; Google shows roughly this much. */
export const DESCRIPTION_BUDGET = 160;

/**
 * One sentence of facts and a reason to click, or null when the record has
 * none of the facts (the page then keeps its write-up as the description).
 * Facts are added in order of interest while the sentence stays within
 * DESCRIPTION_BUDGET; the first one always goes in.
 */
export function collegeDetailsDescription(f: CollegeSerpFacts): string | null {
  const naac = naacGrade(f.naacGrade);
  const nirf = parseNirf(f.nirfOverallRank);
  const exams = [...new Set((f.exams ?? []).map(examLabel).filter(Boolean))];
  const est = /^(1[89]\d{2}|20[0-2]\d)$/.test((f.establishedYear ?? "").trim()) ? f.establishedYear!.trim() : null;
  const facts = [
    nirf
      ? `NIRF${nirf.year ? ` ${nirf.year}` : ""}${nirf.category ? ` ${nirf.category}` : ""} ${nirf.isBand ? "band" : "rank"} ${nirf.rank}`
      : null,
    naac ? `NAAC ${naac}` : null,
    exams.length ? `admission via ${listJoin(exams.slice(0, 3), "or")}` : null,
    est ? `since ${est}` : null,
  ].filter((x): x is string => x !== null);
  if (!facts.length) return null;

  const name = f.name.trim();
  const short = shortNameFrom(f.collegeInfo, name);
  const city = (f.city ?? "").trim();
  const subject = `${short ?? name}${city && !(short ?? name).toLowerCase().includes(city.toLowerCase()) ? ` ${city}` : ""}`;
  const reason = f.hasImportantDates
    ? `See ${f.admissionYear} admission dates and courses, and talk to a counsellor.`
    : `See courses and ${f.admissionYear} admission details, and talk to a counsellor.`;
  const build = (n: number) => `${subject}: ${facts.slice(0, n).join(", ")}. ${reason}`;
  let n = 1;
  while (n < facts.length && build(n + 1).length <= DESCRIPTION_BUDGET) n += 1;
  return build(n);
}
