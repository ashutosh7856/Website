import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useQuery } from "@tanstack/react-query";
import { academicApi } from "@/api/academic";
import { COLLEGES_SNAPSHOT } from "@/data/contentSnapshot";
import { MBA_COLLEGE_CARDS } from "@/data/mbaCollegeCards";
import { DUBAI_CAMPUSES } from "@/data/dubaiCampuses";
import { dubaiCampusPath } from "@/lib/dubaiCampusRoutes.mjs";
import type { AbroadCountryId } from "@/data/abroadUniversities";
import type { PartnerApplyLink } from "@/data/partnerColleges";
import { ABROAD_STRIP_UNIVERSITIES, MEDICAL_PARTNERS, type StripCollegeEntry } from "@/data/predictorPartners";
import { STRIP_MAX_SHOWN, engineeringCollegesFor, initialsOf } from "@/lib/predictorPartners";
import { abroadCountry, UNIVERSITIES_PATH } from "@/lib/abroadCountries";
import { trackEvent } from "@/lib/analytics";
import { usePartnerList } from "@/lib/partnerLinks";
import type { CollegeApiResponse } from "@/types/academic";

/**
 * The colleges a predictor page offers to apply to, one shape for every exam,
 * and the Apply control for each. Shared by the compact strip
 * (PredictorPartnerStrip, on the exam guides) and the card in each
 * predictor's hero (PredictorApplyCard), so both list the same colleges and
 * file the same leads.
 *
 * - mba (CAT / IIM tools): the partner campuses in Dubai first (promoted), then
 *   the partner MBA colleges (admin panel list with the campus cover and logo;
 *   bundled list as fallback). Apply opens the partner
 *   application form.
 * - jee / mhtcet: featured engineering colleges (GET /api/featured_colleges/all,
 *   seeded by COLLEGES_SNAPSHOT), those accepting the page's exam first. Apply
 *   opens the call-back form with the college, course and exam.
 * - neet: MEDICAL_PARTNERS (empty today: the free counselling call only).
 * - cuetug / cuetpg: no colleges (CUET admits to central and other
 *   universities, none of them partners): the free counselling call only.
 * - abroad: a few universities from the study-abroad lists; Apply opens the
 *   study-abroad application form.
 */

export type PredictorStripExam = "neet" | "jee" | "mhtcet" | "mba" | "abroad" | "cuetug" | "cuetpg";

/** Where a partner block sits on the page (sent with its analytics events). */
export type PartnerPlacement = "strip" | "hero";

export interface ExamCopy {
  title: string;
  subtitle: string;
  /** Heading and line of the card in a predictor's hero. */
  panelTitle: string;
  panelSubtitle: string;
  seeAll: { to: string; label: string } | null;
  /** Sent with call-back leads (interestedCourseName / interestedExamName). */
  course?: string;
  leadExam?: string;
}

export const PARTNER_COPY: Record<PredictorStripExam, ExamCopy> = {
  mba: {
    title: "We help you get admission",
    subtitle: "Applications are open at our partner colleges. We help you apply, free.",
    panelTitle: "Get admission help at these colleges",
    panelSubtitle: "Partner colleges in Dubai and India. We help you apply, free.",
    seeAll: { to: "/mba-colleges", label: "See all" },
    course: "MBA",
    leadExam: "CAT",
  },
  jee: {
    title: "We help you get admission",
    subtitle: "Engineering colleges across India. We help you apply, free.",
    panelTitle: "Get admission help at these colleges",
    panelSubtitle: "Engineering colleges across India. We help you apply, free.",
    seeAll: { to: "/colleges", label: "See all" },
    course: "Engineering (B.Tech)",
    leadExam: "JEE Main",
  },
  mhtcet: {
    title: "We help you get admission",
    subtitle: "Engineering colleges in Maharashtra. We help you apply, free.",
    panelTitle: "Get admission help at these colleges",
    panelSubtitle: "Engineering colleges in Maharashtra. We help you apply, free.",
    seeAll: { to: "/colleges", label: "See all" },
    course: "Engineering (B.Tech)",
    leadExam: "MHT-CET",
  },
  neet: {
    title: "We help you get admission",
    subtitle: "MBBS and BDS: we plan your college list, MCC and state rounds and choice filling, free.",
    // Shown while there are no medical partners (MEDICAL_PARTNERS is empty);
    // with partners the card lists them under "Get admission help at these colleges".
    panelTitle: "Free NEET counselling call",
    panelSubtitle: "Talk to a ProCounsel counsellor about your rank and your MBBS and BDS options.",
    seeAll: null,
    course: "Medical (MBBS/BDS)",
    leadExam: "NEET",
  },
  cuetug: {
    title: "We help you get admission",
    subtitle: "Plan your CUET UG universities and rounds, free.",
    panelTitle: "Free CUET UG counselling call",
    panelSubtitle: "Talk to a ProCounsel counsellor about your CUET UG subjects, universities and admission rounds.",
    seeAll: null,
    course: "Undergraduate admissions",
    leadExam: "CUET UG",
  },
  cuetpg: {
    title: "We help you get admission",
    subtitle: "Plan your CUET PG papers and universities, free.",
    panelTitle: "Free CUET PG counselling call",
    panelSubtitle: "Talk to a ProCounsel counsellor about your CUET PG papers, universities and admissions.",
    seeAll: null,
    course: "Postgraduate admissions",
    leadExam: "CUET PG",
  },
  abroad: {
    title: "We help you apply to universities abroad",
    subtitle: "Universities in the UK, USA, Australia and Ireland. We help you apply, free.",
    panelTitle: "Get help applying to these universities",
    panelSubtitle: "The UK, USA, Australia and Ireland. We help you apply, free.",
    seeAll: { to: UNIVERSITIES_PATH, label: "See all" },
  },
};

export type ApplyTarget =
  | { kind: "mba"; slug: string; fullName: string; applyLinks: PartnerApplyLink[]; website: string | null; deadline: string | null }
  | { kind: "lead"; college: StripCollegeEntry }
  | { kind: "abroad"; slug: string; country: AbroadCountryId };

export interface PartnerEntry {
  /** Stable id: React key and the analytics "college" value. */
  key: string;
  name: string;
  place: string | null;
  href: string;
  /** Initials (or a country code) when there is no logo. */
  mark: string;
  logoUrl: string | null;
  coverUrl: string | null;
  /** Exams the college admits through. */
  chips: string[];
  apply: ApplyTarget;
}

const ENGINEERING_SEED = COLLEGES_SNAPSHOT as unknown as CollegeApiResponse[];

/** The colleges to show for the page's exam, at most STRIP_MAX_SHOWN. Bundled data first, live data when it arrives. */
export function usePredictorPartners(exam: PredictorStripExam): PartnerEntry[] {
  const isMba = exam === "mba";
  const isEngineering = exam === "jee" || exam === "mhtcet";
  const partnerList = usePartnerList(isMba);
  // Same query as the home page's college list: the snapshot first (in the
  // prerendered HTML), then the live list.
  const { data } = useQuery({
    queryKey: ["revamp-colleges"],
    queryFn: () => academicApi.getColleges(),
    staleTime: 5 * 60 * 1000,
    initialData: ENGINEERING_SEED.length ? ENGINEERING_SEED : undefined,
    initialDataUpdatedAt: 0,
    retry: 1,
    enabled: isEngineering,
  });

  return useMemo<PartnerEntry[]>(() => {
    if (isMba) {
      const dubai: PartnerEntry[] = DUBAI_CAMPUSES.flatMap((d) => {
        const p = partnerList.find((x) => x.slug === d.slug);
        if (!p) return [];
        return [
          {
            key: d.slug,
            name: d.shortName,
            place: null,
            href: dubaiCampusPath(d.slug),
            mark: initialsOf(d.shortName),
            logoUrl: p.logoUrl ?? d.logo,
            coverUrl: p.coverUrl ?? d.cover,
            chips: d.courses.slice(0, 3),
            apply: { kind: "mba", slug: d.slug, fullName: d.name, applyLinks: p.applyLinks, website: d.admissionsUrl ?? d.website, deadline: null },
          },
        ];
      });
      const mba: PartnerEntry[] = partnerList
        .filter((p) => MBA_COLLEGE_CARDS[p.slug])
        .sort(
          (a, b) =>
            Number(a.applyLinks.length === 0) - Number(b.applyLinks.length === 0) ||
            MBA_COLLEGE_CARDS[a.slug].shortName.localeCompare(MBA_COLLEGE_CARDS[b.slug].shortName),
        )
        .slice(0, STRIP_MAX_SHOWN)
        .map((p) => {
          const card = MBA_COLLEGE_CARDS[p.slug];
          return {
            key: p.slug,
            name: card.shortName,
            place: card.city && !card.shortName.includes(card.city) ? card.city : null,
            href: `/mba-colleges/${p.slug}`,
            mark: initialsOf(card.shortName),
            logoUrl: p.logoUrl,
            coverUrl: p.coverUrl,
            chips: card.exams.slice(0, 3),
            apply: { kind: "mba", slug: p.slug, fullName: card.name, applyLinks: p.applyLinks, website: card.website, deadline: card.deadline },
          };
        });
      return [...dubai, ...mba].slice(0, STRIP_MAX_SHOWN);
    }
    const fromStrip = (c: StripCollegeEntry): PartnerEntry => ({
      key: c.id,
      name: c.name,
      place: c.place,
      href: c.href,
      mark: initialsOf(c.name),
      logoUrl: c.logoUrl,
      coverUrl: c.coverUrl ?? null,
      chips: c.exams ?? [],
      apply: { kind: "lead", college: c },
    });
    if (isEngineering) {
      const live = Array.isArray(data) ? engineeringCollegesFor(exam, data) : [];
      return (live.length ? live : engineeringCollegesFor(exam, ENGINEERING_SEED)).map(fromStrip);
    }
    if (exam === "neet") return MEDICAL_PARTNERS.slice(0, STRIP_MAX_SHOWN).map(fromStrip);
    if (exam === "cuetug" || exam === "cuetpg") return [];
    return ABROAD_STRIP_UNIVERSITIES.slice(0, STRIP_MAX_SHOWN).map((u) => {
      const country = abroadCountry(u.country);
      return {
        key: `${u.country}:${u.slug}`,
        name: u.name,
        place: country?.name ?? null,
        href: country ? `${country.path}/${u.slug}` : UNIVERSITIES_PATH,
        mark: country?.short ?? "",
        logoUrl: null,
        coverUrl: null,
        chips: [],
        apply: { kind: "abroad", slug: u.slug, country: u.country },
      };
    });
  }, [isMba, isEngineering, exam, partnerList, data]);
}

export function trackPartnerClick(
  exam: PredictorStripExam,
  page: string,
  placement: PartnerPlacement,
  college: string,
  target: "apply" | "college_page" | "see_all" | "counselling",
) {
  trackEvent("predictor_partner_strip_click", { exam, page, college, target, placement });
}

/** Records one impression of a partner block. */
/** Is the element (or an ancestor) display: none, i.e. a copy meant for another screen size? */
function isDisplayNone(el: HTMLElement): boolean {
  for (let n: HTMLElement | null = el; n; n = n.parentElement) {
    if (getComputedStyle(n).display === "none") return true;
  }
  return false;
}

export function usePartnerImpression(
  exam: PredictorStripExam,
  page: string,
  placement: PartnerPlacement,
  count: number,
  /** The card's element: a copy hidden at this screen size (display: none) is not counted as seen. */
  element?: RefObject<HTMLElement | null>,
) {
  const seen = useRef(false);
  useEffect(() => {
    if (seen.current) return;
    if (element?.current && isDisplayNone(element.current)) return;
    seen.current = true;
    trackEvent("predictor_partner_strip_view", { exam, page, colleges: count, placement });
  }, [exam, page, placement, count]);
}
