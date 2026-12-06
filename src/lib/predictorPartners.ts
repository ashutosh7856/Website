import type { StripCollegeEntry } from "@/data/predictorPartners";
import { COLLEGE_COVERS } from "@/data/collegeCovers";
import type { CollegeApiResponse } from "@/types/academic";

/** Helpers for the predictor pages' "We help you get admission" strip. */

/** Colleges shown in the strip, at most. */
export const STRIP_MAX_SHOWN = 6;

/** "VJTI" from a name with an acronym in it, else up to three initials. */
export function initialsOf(name: string): string {
  const caps = name.split(/\s+/).find((w) => /^[A-Z]{2,5}$/.test(w));
  if (caps) return caps;
  return name
    .split(/[\s.,]+/)
    .filter((w) => w && !/^(of|and|the|for|&)$/i.test(w))
    .map((w) => w[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();
}

const EXAM_PATTERN: Record<"jee" | "mhtcet", RegExp> = {
  jee: /\bJEE\s*Main/i,
  mhtcet: /\bMHT[\s-]*CET\b/i,
};

/**
 * Engineering colleges from the featured list: those that list the page's exam
 * first, then by popularity; at most 6.
 */
export function engineeringCollegesFor(exam: "jee" | "mhtcet", colleges: CollegeApiResponse[]): StripCollegeEntry[] {
  return colleges
    .filter((c) => c.collegeId && c.collegeName)
    .map((c) => {
      const courses = (c.coursesOffered ?? []).map((x) => x.courseName ?? "").join(" ");
      const examNames = (c.coursesOffered ?? []).flatMap((x) => (x.examsAccepted ?? []).map((e) => (e.examName ?? "").trim()));
      const exams = examNames.join(" | ");
      return {
        c,
        examNames: examChips(examNames, EXAM_PATTERN[exam]),
        engineering: /engineering|b\.?\s?tech|m\.?\s?tech/i.test(courses),
        accepts: EXAM_PATTERN[exam].test(exams),
      };
    })
    .filter((r) => r.engineering)
    .sort((a, b) => Number(b.accepts) - Number(a.accepts) || (b.c.popularityCount ?? 0) - (a.c.popularityCount ?? 0))
    .slice(0, STRIP_MAX_SHOWN)
    .map(({ c, examNames }) => ({
      id: c.collegeId,
      exams: examNames,
      name: c.collegeName,
      place: c.collegesLocationCity || null,
      logoUrl: c.logoUrl && /^https:\/\//.test(c.logoUrl) ? c.logoUrl : null,
      coverUrl: COLLEGE_COVERS[c.collegeId] ?? null,
      href: `/college-details/${c.collegeId}`,
    }));
}


/** Up to 3 distinct exam names, the page's exam first. */
export function examChips(names: string[], first: RegExp): string[] {
  const seen = new Set<string>();
  const unique = names.filter((n) => {
    const k = n.toLowerCase();
    if (!n || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  return unique.sort((a, b) => Number(first.test(b)) - Number(first.test(a))).slice(0, 3);
}
