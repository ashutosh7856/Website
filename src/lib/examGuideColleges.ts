import { COLLEGES_SNAPSHOT, type CollegeSnapshotItem } from "@/data/contentSnapshot";
import { mbaProfilePathFor } from "@/lib/collegeProfileAlias.mjs";

/**
 * Colleges on our directory (/college-details/<id>) that accept an exam, for
 * the "Colleges that accept …" section of the exam guides. Read from the
 * bundled snapshot, so the links are in the prerendered HTML.
 */

export interface ExamCollegeLink {
  id: string;
  name: string;
  place: string;
  /** The college's canonical page: its MBA profile when it has one, else the directory page. */
  href: string;
}

const ENGINEERING = /engineering|b\.?\s?tech|m\.?\s?tech|technology/i;

/** Directory colleges with an engineering course that lists `examId`, most popular first. */
export function engineeringCollegesAccepting(
  examId: string,
  colleges: CollegeSnapshotItem[] = COLLEGES_SNAPSHOT,
): ExamCollegeLink[] {
  return colleges
    .filter((c) =>
      (c.coursesOffered ?? []).some(
        (course) =>
          ENGINEERING.test(course.courseName ?? "") &&
          (course.examsAccepted ?? []).some((e) => e.examId === examId),
      ),
    )
    .sort((a, b) => (b.popularityCount ?? 0) - (a.popularityCount ?? 0))
    .map((c) => ({
      id: c.collegeId,
      name: c.collegeName,
      place: [c.collegesLocationCity, c.collegesLocationState].filter(Boolean).join(", "),
      href: mbaProfilePathFor(c.collegeId) ?? `/college-details/${c.collegeId}`,
    }));
}

/** Directory exam ids per exam guide. NEET and JEE Advanced colleges are not on the directory. */
export const DIRECTORY_EXAM_IDS: Record<string, string | undefined> = {
  "jee-main": "JEE_MAIN",
  "mht-cet": "MHT_CET",
};

/** Exam guide pages for the exam ids a directory college lists (college page → exam page links). */
export const EXAM_GUIDE_FOR_EXAM_ID: Record<string, { label: string; to: string }> = {
  JEE_MAIN: { label: "JEE Main exam guide", to: "/exams/jee-main" },
  MHT_CET: { label: "MHT-CET exam guide", to: "/exams/mht-cet" },
  CAT: { label: "CAT exam guide", to: "/mba-entrance-exams/cat" },
};
