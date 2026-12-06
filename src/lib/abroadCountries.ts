import type { AbroadCountryId } from "@/data/abroadUniversities";
import { ABROAD_UNIVERSITY_COUNTS } from "@/data/abroadUniversityCounts";

/**
 * The countries with a "Universities we can help you apply to" page, and how
 * many universities each lists. Light on purpose (no university data), so the
 * main study-abroad page can link to them without loading the lists.
 */

export const UNIVERSITIES_PATH = "/study-abroad/universities";

export interface AbroadCountry {
  id: AbroadCountryId;
  /** "United Kingdom" */
  name: string;
  /** "UK": short form for titles and chips. */
  short: string;
  /** "the United Kingdom": the name inside a sentence ("universities in the United Kingdom"). */
  inSentence: string;
  /** "/study-abroad/universities/uk" */
  path: string;
  count: number;
}

export const ABROAD_COUNTRIES: AbroadCountry[] = (
  [
    { id: "uk", name: "United Kingdom", short: "UK", inSentence: "the United Kingdom" },
    { id: "usa", name: "United States", short: "USA", inSentence: "the United States" },
    { id: "australia", name: "Australia", short: "Australia", inSentence: "Australia" },
    { id: "ireland", name: "Ireland", short: "Ireland", inSentence: "Ireland" },
  ] as const
).map((c) => ({ ...c, path: `${UNIVERSITIES_PATH}/${c.id}`, count: ABROAD_UNIVERSITY_COUNTS[c.id] }));

export function abroadCountry(id: string | undefined): AbroadCountry | undefined {
  return ABROAD_COUNTRIES.find((c) => c.id === id);
}

/** Every university page route, for prerendering and the sitemap. */
export const ABROAD_UNIVERSITY_ROUTES = [UNIVERSITIES_PATH, ...ABROAD_COUNTRIES.map((c) => c.path)];

/**
 * Pages whose enquiries belong to the study-abroad desk (the admin panel's
 * Study Abroad Leads): every /study-abroad page. Site-wide forms (the Enquiry
 * pop-up, the chatbot) send there when used on one of these pages.
 */
export function isStudyAbroadPath(pathname: string): boolean {
  return pathname === "/study-abroad" || pathname.startsWith("/study-abroad/");
}

/** The destinations a visitor can pick in a short enquiry form. */
export const ABROAD_ENQUIRY_COUNTRIES = [
  "United Kingdom",
  "United States",
  "Canada",
  "Australia",
  "Germany",
  "Ireland",
  "New Zealand",
  "Dubai / UAE",
  "Not decided yet",
] as const;

