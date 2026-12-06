import type { AbroadCountryId } from "@/data/abroadUniversities";

/**
 * Colleges shown in the "We help you get admission" strip at the top of the
 * predictor pages (src/components/predictors/PredictorPartnerStrip.tsx), for
 * the exams whose colleges are not managed elsewhere:
 *
 * - MBA (CAT / IIM tools): the partner list from the admin panel
 *   (src/lib/partnerLinks.ts), not this file.
 * - JEE / MHT-CET: the featured engineering colleges (GET
 *   /api/featured_colleges/all, seeded by COLLEGES_SNAPSHOT), not this file.
 * - NEET: MEDICAL_PARTNERS below.
 * - Study abroad: ABROAD_STRIP_UNIVERSITIES below.
 */

export interface StripCollegeEntry {
  /** Stable id, used as the React key and in analytics. */
  id: string;
  name: string;
  /** "Pune, Maharashtra"; null hides the line. */
  place: string | null;
  /** https logo; null shows the college's initials. */
  logoUrl: string | null;
  /** The college's own page on this site. */
  href: string;
  /** Exams the college admits through, e.g. "JEE Main" (shown as chips). */
  exams?: string[];
  /** https campus photo; null shows the designed fallback. */
  coverUrl?: string | null;
}

/**
 * ProCounsel's medical (MBBS / BDS) partner colleges. Empty until the first
 * tie-up: the NEET pages then show only the free counselling call. Add an
 * entry here and every NEET predictor lists it, with an Apply button that files
 * a NEET lead for that college.
 */
export const MEDICAL_PARTNERS: StripCollegeEntry[] = [];

/**
 * Well-known universities from the study-abroad university lists
 * (src/data/abroadUniversities.ts), one or two per country. Slug and country
 * together identify a university there (some slugs repeat across countries);
 * src/test/predictorPartnerStrip.test.tsx checks every entry still exists.
 */
export const ABROAD_STRIP_UNIVERSITIES: { slug: string; country: AbroadCountryId; name: string }[] = [
  { slug: "university-of-leeds", country: "uk", name: "University of Leeds" },
  { slug: "arizona-state-university", country: "usa", name: "Arizona State University" },
  { slug: "the-university-of-queensland", country: "australia", name: "The University of Queensland" },
  { slug: "trinity-college-dublin", country: "ireland", name: "Trinity College Dublin" },
  { slug: "university-of-glasgow", country: "uk", name: "University of Glasgow" },
  { slug: "northeastern-university", country: "usa", name: "Northeastern University" },
];
