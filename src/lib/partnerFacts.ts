import { MBA_COLLEGE_CARDS } from "@/data/mbaCollegeCards";
import { INDIA_CAMPUSES } from "@/data/indiaCampuses";
import { indiaCampusPath } from "@/lib/indiaCampusRoutes.mjs";
import { DUBAI_CAMPUSES } from "@/data/dubaiCampuses";
import { dubaiCampusPath } from "@/lib/dubaiCampusRoutes.mjs";
import type { LivePartner } from "@/lib/partnerLinks";

/**
 * What a partner card shows, for either kind of partner page: a verified MBA
 * college (src/data/mbaCollegeCards.ts) or an international university campus
 * in India (src/data/indiaCampuses.ts). A partner slug with neither page is
 * never shown, because every fact on the card must come from a verified page.
 */
export interface PartnerFacts {
  kind: "mba" | "campus" | "dubai";
  name: string;
  shortName: string;
  city: string | null;
  state: string | null;
  /** The ProCounsel page for the college. */
  href: string;
  website: string | null;
  /** First stat box. */
  feeLabel: string;
  feeValue: number | null;
  /** The fee as published in another currency ("AED 42,000/yr"); shown instead of feeValue. */
  feeText?: string | null;
  /** Second stat box. */
  courseLabel: string;
  courseValue: string;
  /** Pills: exams accepted (MBA) or study levels (campus). */
  tags: string[];
  deadline: string | null;
  /** The college's own logo, when the page has one (the admin panel's upload wins). */
  logo: string | null;
  /** The logo is white (shown on a dark tile). */
  logoOnDark: boolean;
  /** The logo is a wide wordmark, so its tile is wider than square. */
  logoWide: boolean;
}

const CAMPUS_BY_SLUG = new Map(INDIA_CAMPUSES.map((c) => [c.slug, c]));
const DUBAI_BY_SLUG = new Map(DUBAI_CAMPUSES.map((c) => [c.slug, c]));

/** ProCounsel's Dubai partner campuses: promoted first wherever partners are listed. */
export const isDubaiPartner = (slug: string) => DUBAI_BY_SLUG.has(slug);

export function partnerFacts(slug: string): PartnerFacts | null {
  const mba = MBA_COLLEGE_CARDS[slug];
  if (mba) {
    return {
      kind: "mba",
      name: mba.name,
      shortName: mba.shortName,
      city: mba.city,
      state: mba.state,
      href: `/mba-colleges/${slug}`,
      website: mba.website,
      feeLabel: "Total fee",
      feeValue: mba.fee,
      courseLabel: "Course",
      courseValue: mba.degree,
      tags: mba.exams,
      deadline: mba.deadline,
      logo: null,
      logoOnDark: false,
      logoWide: false,
    };
  }
  const dubai = DUBAI_BY_SLUG.get(slug);
  if (dubai) {
    const levels = [...new Set(dubai.programmes.map((p) => p.level))];
    return {
      kind: "dubai",
      name: dubai.name,
      shortName: dubai.shortName,
      city: dubai.city,
      state: "UAE",
      href: dubaiCampusPath(slug),
      website: dubai.website,
      feeLabel: "Fee from",
      feeValue: null,
      feeText: dubai.feeFrom ? `${dubai.feeFrom}/yr` : null,
      courseLabel: "Degree from",
      courseValue: dubai.degreeCountry,
      tags: levels.map((l) => (l === "UG" ? "Undergraduate" : "Postgraduate")),
      deadline: null,
      logo: dubai.logo,
      logoOnDark: false,
      logoWide: true,
    };
  }
  const campus = CAMPUS_BY_SLUG.get(slug);
  if (campus) {
    const levels = [...new Set(campus.programmes.map((p) => p.level))];
    return {
      kind: "campus",
      name: campus.name,
      shortName: campus.shortName,
      city: campus.city,
      state: campus.state,
      href: indiaCampusPath(slug),
      website: campus.website,
      feeLabel: "Fee from",
      feeValue: campusFeeFrom(campus),
      courseLabel: "Degree from",
      courseValue: campus.country,
      tags: levels.map((l) => (l === "UG" ? "Undergraduate" : "Postgraduate")),
      deadline: null,
      logo: campus.logo,
      logoOnDark: !!campus.logoOnDark,
      logoWide: !!campus.logo && !campus.logoSquare,
    };
  }
  return null;
}

/** The lowest published yearly fee (INR) of the campus's programmes, or null. */
export function campusFeeFrom(campus: (typeof INDIA_CAMPUSES)[number]): number | null {
  const fees = campus.programmes.map((p) => p.feePerYear).filter((f): f is number => typeof f === "number" && f > 0);
  return fees.length ? Math.min(...fees) : null;
}

export const lakh = (inr: number) => `₹${Number((inr / 100000).toFixed(2))} lakh`;

/** Lakh from ₹1 lakh up, otherwise the rupee amount ("₹6,350"), so small fees don't read as "₹0.06 lakh". */
export const rupees = (inr: number) => (inr >= 100000 ? lakh(inr) : `₹${inr.toLocaleString("en-IN")}`);

export function initialsOf(name: string): string {
  const caps = name.split(/\s+/).find((w) => /^[A-Z]{2,5}$/.test(w));
  if (caps) return caps;
  return name
    .split(/[\s.]+/)
    .filter((w) => w && !/^(of|and|the|for|&)$/i.test(w))
    .map((w) => w[0])
    .join("")
    .slice(0, 4)
    .toUpperCase();
}

/**
 * Partners whose college page exists: the Dubai campuses first (promoted),
 * then those with their own application link, then A–Z, with MBA colleges and
 * international campuses taking turns so the next cards show both kinds.
 */
export function sortPartners(list: LivePartner[]): LivePartner[] {
  const name = (p: LivePartner) => partnerFacts(p.slug)?.shortName ?? "";
  const sorted = list
    .filter((p) => partnerFacts(p.slug))
    .sort((a, b) => Number(a.applyLinks.length === 0) - Number(b.applyLinks.length === 0) || name(a).localeCompare(name(b)));
  const mba = sorted.filter((p) => partnerFacts(p.slug)!.kind === "mba");
  const campus = sorted.filter((p) => partnerFacts(p.slug)!.kind === "campus");
  const out: LivePartner[] = DUBAI_CAMPUSES.map((d) => sorted.find((p) => p.slug === d.slug)).filter((p): p is LivePartner => !!p);
  for (let i = 0; i < Math.max(mba.length, campus.length); i++) {
    if (mba[i]) out.push(mba[i]);
    if (campus[i]) out.push(campus[i]);
  }
  return out;
}

/**
 * Apply now: opens the short application form (name and mobile), then the
 * institute's own link when exactly one is set in the admin panel, or the
 * official website; with several links, the college page's programme list.
 * After the deadline: "Applications closed" (the same rules as the college page).
 */
