import { MBA_COLLEGE_CARDS } from "@/data/mbaCollegeCards";
import { INDIA_CAMPUSES } from "@/data/indiaCampuses";
import { indiaCampusPath } from "@/lib/indiaCampusRoutes.mjs";
import type { LivePartner } from "@/lib/partnerLinks";

/**
 * What a partner card shows, for either kind of partner page: a verified MBA
 * college (src/data/mbaCollegeCards.ts) or an international university campus
 * in India (src/data/indiaCampuses.ts). A partner slug with neither page is
 * never shown, because every fact on the card must come from a verified page.
 */
export interface PartnerFacts {
  kind: "mba" | "campus";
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
 * Partners whose college page exists: those with their own application link
 * first, then A–Z, with MBA colleges and international campuses taking turns
 * so the first few cards show both kinds.
 */
export function sortPartners(list: LivePartner[]): LivePartner[] {
  const name = (p: LivePartner) => partnerFacts(p.slug)?.shortName ?? "";
  const sorted = list
    .filter((p) => partnerFacts(p.slug))
    .sort((a, b) => Number(a.applyLinks.length === 0) - Number(b.applyLinks.length === 0) || name(a).localeCompare(name(b)));
  const mba = sorted.filter((p) => partnerFacts(p.slug)!.kind === "mba");
  const campus = sorted.filter((p) => partnerFacts(p.slug)!.kind === "campus");
  const out: LivePartner[] = [];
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
