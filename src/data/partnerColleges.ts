/**
 * ProCounsel's tie-up (partner) institutes and their application links.
 *
 * Kept apart from the official data (src/data/mbaSnapshot.ts, generated from
 * procounsel-neet-api/data/mba): every fact on a college page still comes from
 * the institute's own documents; this file only adds the commercial part — the
 * "ProCounsel partner institute" label and the institute's own application
 * links (with the tracking parameters the institute gave us, so applications
 * are credited to ProCounsel). Links are rendered rel="sponsored".
 *
 * The team now manages partners and links in the admin panel (MBA → Partner
 * colleges), which the pages read live (src/lib/partnerLinks.ts). This file is
 * the fallback used when that API cannot be reached, and the list the admin
 * panel imported once to start from. A slug with no published college page
 * (an MBA college or an international campus, src/lib/partnerFacts.ts) is
 * ignored (the page itself needs verified data).
 */

export interface PartnerApplyLink {
  /** Button text, e.g. "Apply to the MBA" or the programme's official name. */
  label: string;
  url: string;
}

export interface PartnerPhoto {
  url: string;
  /** Shown under the photo and used as its alt text. */
  caption: string | null;
}

export interface PartnerCollege {
  applyLinks: PartnerApplyLink[];
  /** Official photos the institute gave ProCounsel (uploaded in the admin panel). */
  coverUrl?: string | null;
  logoUrl?: string | null;
  gallery?: PartnerPhoto[];
}

export const PARTNER_COLLEGES: Record<string, PartnerCollege> = {
  "indira-school-of-business-pune": { applyLinks: [] },
  "indira-isbs-pune": { applyLinks: [] },
  "iims-pune": { applyLinks: [] },
  "isme-atlas-mumbai": { applyLinks: [] },
  "dpu-gbsrc-pune": { applyLinks: [] },
  "pibm-pune": { applyLinks: [] },
  "iiebm-pune": { applyLinks: [] },
  "bvdu-imed-pune": { applyLinks: [] },
  "asbm-alard-pune": { applyLinks: [] },
  "akemi-business-school-pune": { applyLinks: [] },
  "riim-pune": { applyLinks: [] },
  "sbiims-pune": { applyLinks: [] },
  "lexicon-mile-pune": { applyLinks: [] },
  "iimhrd-pune": { applyLinks: [] },
  "ibs-mumbai": { applyLinks: [] },
  "ibs-pune": { applyLinks: [] },
  "universal-ai-university": { applyLinks: [] },
  // Partner campuses in Dubai (Dec 2026); profiles in src/data/dubaiCampuses.ts.
  "siu-dubai": { applyLinks: [] },
  "sp-jain-dubai": { applyLinks: [] },
  // International university campuses in India (Dec 2026); profiles in src/data/indiaCampuses.ts.
  "university-of-york-mumbai": { applyLinks: [] },
  "university-of-liverpool-bengaluru": { applyLinks: [] },
  "victoria-university-delhi-ncr": { applyLinks: [] },
  "illinois-tech-mumbai": { applyLinks: [] },
  "university-of-bristol-mumbai": { applyLinks: [] },
  "university-of-aberdeen-mumbai": { applyLinks: [] },
  // Course-wise links from Masters' Union (Dec 2026). Two had malformed tracking
  // parameters ("…mastersunion.org/utm_source=…" with no "?", and
  // "utm_medium-consultant"); they are corrected here so the credit survives.
  "masters-union-gurugram": {
    applyLinks: [
      {
        label: "PG Diploma: Rise General Management",
        url: "https://mastersunion.org/pgp-rise-general-management-apply-now?utm_source=offline&utm_medium=affiliate&utm_campaign=ProCounsel",
      },
      {
        label: "PG Diploma: Strategic Business Management (MasterCamp)",
        url: "https://mastercamp.org/strategic-business-management?utm_source=offline&utm_medium=consultant&utm_campaign=ProCounsel",
      },
      {
        label: "PG Diploma: Capital Markets & Trading",
        url: "https://mastersunion.org/trading-landing?utm_source=offline&utm_medium=consultant&utm_campaign=ProCounsel",
      },
      {
        label: "PG Programme: Entrepreneurship & Business Acceleration",
        url: "https://mastersunion.org/pgp-in-entrepreneurship-business-acceleration-apply-now?utm_source=offline&utm_medium=consultant&utm_campaign=ProCounsel",
      },
      {
        label: "PG Diploma: Owners & Promoters Management",
        url: "https://mastersunion.org/pgp-rise-opm-apply-now?utm_source=offline&utm_medium=StudyIn&utm_campaign=ProCounsel",
      },
      {
        label: "PG Certificate: Bharat",
        url: "https://mastersunion.org/pgp-bharat-apply-now?utm_source=offline&utm_medium=consultant&utm_campaign=ProCounsel",
      },
      {
        label: "PG Diploma: HR & Organisation Strategy",
        url: "https://mastersunion.org/pgp-human-resources-organisation-strategy?utm_source=offline&utm_medium=consultant&utm_campaign=ProCounsel",
      },
      {
        label: "PG Diploma: Four Nations",
        url: "https://fournationsmba.mastersunion.org/?utm_source=offline&utm_medium=consultant&utm_campaign=ProCounsel",
      },
      {
        label: "PG Diploma: Sports Management & Gaming",
        url: "https://mastersunion.org/pgp-sports-management-gaming-immersions?utm_source=offline&utm_medium=consultant&utm_campaign=ProCounsel",
      },
    ],
  },
};

export function partnerFor(slug: string): PartnerCollege | null {
  return PARTNER_COLLEGES[slug] ?? null;
}
