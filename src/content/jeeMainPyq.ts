import type { Faq } from "@/lib/mbaPublic";

/**
 * Copy for /jee-main-previous-year-papers: JEE Main Paper 1 (B.E./B.Tech) papers of 2026, 2025 and
 * 2024 by session, date and shift.
 *
 * Rules for this file (checked 13 Dec 2026):
 *  - paperUrl is set only where the official NTA question paper's real URL was seen on a public page
 *    (NTA's own sites refuse automated fetches). Never construct or guess one; a shift without a known
 *    URL is listed without a link. No answer keys or solutions are linked. As of 13 Dec 2026:
 *      April 2026: NTA's own copies on cdnbbsr.s3waas.gov.in, as linked from
 *        https://collegedunia.com/exams/jee-main/question-paper-2026
 *      Every other shift: NTA's papers re-hosted by Collegedunia ("Official-Question-Paper-PDF" files,
 *        not their re-typeset copies), linked from collegedunia.com/exams/jee-main/question-paper-2024,
 *        -2025 and -2026.
 *    Each file was opened: its first page reads "Question Paper Name: B Tech <date> Shift <n>" in NTA's
 *    format, and none contains answers.
 *  - difficulty is the overall level reported by coaching-institute analyses (see SOURCES). Where two
 *    analyses were a level apart the level between them is used; left out where they disagree more.
 *    toughest is set only when the analyses name the same subject.
 *  - Weightage: average questions per paper (out of 25 per subject) across the 2025 and 2026 shifts,
 *    kept only where at least two of these agree within about half a question: Sri Chaitanya's
 *    shift-by-shift counts for all 19 shifts of 2026 (summed and averaged), Careers360's 2026
 *    session totals, PW's 2025 session totals and CollegeDekho's Jan 2025 counts. NTA publishes
 *    no official weightage.
 *  - Pattern: 2021-2024 papers had 30 questions per subject (10 numerical, attempt any 5); from 2025
 *    it is 25 per subject with 5 compulsory numericals (NTA notice, Oct 2024, via Free Press Journal
 *    and PW). Reduced syllabus since 2024 (Careers360).
 */

export const JEE_MAIN_PYQ_PATH = "/jee-main-previous-year-papers";

/** When this page's copy was last checked against the sources. */
export const JEE_PYQ_UPDATED = { iso: "2026-12-13", label: "13 Dec 2026" };

export type Difficulty = "Easy" | "Easy to moderate" | "Moderate" | "Moderate to difficult" | "Difficult";

export interface PyqShift {
  /** YYYY-MM-DD */
  date: string;
  shift: 1 | 2;
  /** The official question paper PDF, only when its real public URL is known. */
  paperUrl?: string;
  difficulty?: Difficulty;
  toughest?: "Physics" | "Chemistry" | "Mathematics";
}

export interface PyqSession {
  name: string;
  note?: string;
  shifts: PyqShift[];
}

export interface PyqYear {
  year: number;
  intro: string;
  sessions: PyqSession[];
}

export const SHIFT_TIMES: Record<PyqShift["shift"], string> = {
  1: "9 am to 12 noon",
  2: "3 pm to 6 pm",
};

export const JEE_PYQ_YEARS: PyqYear[] = [
  {
    year: 2026,
    intro: "19 Paper 1 shifts in the current pattern: 75 compulsory questions, 25 per subject with 5 numerical answers each.",
    sessions: [
      {
        name: "January session",
        note: "Toughest shift in the analyses: 23 January, Shift 2.",
        shifts: [
          { date: "2026-01-21", shift: 1, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2026/1792410733_JEE-Main-2026-Paper-1-B-E-B-Tech-Jan-21-Shift-1-Official-Question-Paper-PDF.pdf", difficulty: "Moderate", toughest: "Mathematics" },
          { date: "2026-01-21", shift: 2, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2026/1792410733_JEE-Main-2026-Paper-1-B-E-B-Tech-Jan-21-Shift-2-Official-Question-Paper-PDF.pdf", difficulty: "Moderate to difficult", toughest: "Mathematics" },
          { date: "2026-01-22", shift: 1, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2026/1792410734_JEE-Main-2026-Paper-1-B-E-B-Tech-Jan-22-Shift-1-Official-Question-Paper-PDF.pdf", difficulty: "Moderate" },
          { date: "2026-01-22", shift: 2, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2026/1792410734_JEE-Main-2026-Paper-1-B-E-B-Tech-Jan-22-Shift-2-Official-Question-Paper-PDF.pdf", difficulty: "Moderate to difficult", toughest: "Mathematics" },
          { date: "2026-01-23", shift: 1, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2026/1792410735_JEE-Main-2026-Paper-1-B-E-B-Tech-Jan-23-Shift-1-Official-Question-Paper-PDF.pdf", difficulty: "Moderate" },
          { date: "2026-01-23", shift: 2, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2026/1792410736_JEE-Main-2026-Paper-1-B-E-B-Tech-Jan-23-Shift-2-Official-Question-Paper-PDF.pdf", difficulty: "Difficult" },
          { date: "2026-01-24", shift: 1, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2026/1792410736_JEE-Main-2026-Paper-1-B-E-B-Tech-Jan-24-Shift-1-Official-Question-Paper-PDF.pdf", difficulty: "Moderate", toughest: "Mathematics" },
          { date: "2026-01-24", shift: 2, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2026/1792410737_JEE-Main-2026-Paper-1-B-E-B-Tech-Jan-24-Shift-2-Official-Question-Paper-PDF.pdf", difficulty: "Moderate" },
          { date: "2026-01-28", shift: 1, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2026/1792410737_JEE-Main-2026-Paper-1-B-E-B-Tech-Jan-28-Shift-1-Official-Question-Paper-PDF.pdf", difficulty: "Moderate to difficult", toughest: "Mathematics" },
          { date: "2026-01-28", shift: 2, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2026/1792410738_JEE-Main-2026-Paper-1-B-E-B-Tech-Jan-28-Shift-2-Official-Question-Paper-PDF.pdf", difficulty: "Easy to moderate" },
        ],
      },
      {
        name: "April session",
        note: "Toughest shift in the analyses: 6 April, Shift 1. 8 April had an afternoon shift only.",
        shifts: [
          { date: "2026-04-02", shift: 1, paperUrl: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/04/202604092096865379.pdf", difficulty: "Moderate", toughest: "Mathematics" },
          { date: "2026-04-02", shift: 2, paperUrl: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/04/20260409481957146.pdf", difficulty: "Moderate", toughest: "Mathematics" },
          { date: "2026-04-04", shift: 1, paperUrl: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/04/202604091916616339.pdf", difficulty: "Moderate to difficult" },
          { date: "2026-04-04", shift: 2, paperUrl: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/04/20260409432593766.pdf", difficulty: "Moderate", toughest: "Mathematics" },
          { date: "2026-04-05", shift: 1, paperUrl: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/04/20260409828731207.pdf", difficulty: "Moderate", toughest: "Mathematics" },
          { date: "2026-04-05", shift: 2, paperUrl: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/04/20260409829414602.pdf", difficulty: "Moderate" },
          { date: "2026-04-06", shift: 1, paperUrl: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/04/202604092007095665.pdf", difficulty: "Moderate to difficult", toughest: "Mathematics" },
          { date: "2026-04-06", shift: 2, paperUrl: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/04/20260409725707538.pdf", difficulty: "Moderate", toughest: "Mathematics" },
          { date: "2026-04-08", shift: 2, paperUrl: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/04/20260409932754345.pdf", difficulty: "Moderate", toughest: "Mathematics" },
        ],
      },
    ],
  },
  {
    year: 2025,
    intro: "19 Paper 1 shifts, the first year of the current 75-question pattern with no choice in the numerical questions.",
    sessions: [
      {
        name: "January session",
        note: "Toughest shift in the analyses: 28 January, Shift 1.",
        shifts: [
          { date: "2025-01-22", shift: 1, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2025/1792410742_JEE-Main-2025-Paper-1-B-E-B-Tech-Jan-22-Shift-1-Official-Question-Paper-PDF.pdf", difficulty: "Easy to moderate" },
          { date: "2025-01-22", shift: 2, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2025/1792410742_JEE-Main-2025-Paper-1-B-E-B-Tech-Jan-22-Shift-2-Official-Question-Paper-PDF.pdf", difficulty: "Moderate", toughest: "Mathematics" },
          { date: "2025-01-23", shift: 1, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2025/1792410743_JEE-Main-2025-Paper-1-B-E-B-Tech-Jan-23-Shift-1-Official-Question-Paper-PDF.pdf", difficulty: "Moderate" },
          { date: "2025-01-23", shift: 2, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2025/1792410744_JEE-Main-2025-Paper-1-B-E-B-Tech-Jan-23-Shift-2-Official-Question-Paper-PDF.pdf", difficulty: "Easy to moderate" },
          { date: "2025-01-24", shift: 1, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2025/1792410744_JEE-Main-2025-Paper-1-B-E-B-Tech-Jan-24-Shift-1-Official-Question-Paper-PDF.pdf", difficulty: "Moderate" },
          { date: "2025-01-24", shift: 2, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2025/1792410745_JEE-Main-2025-Paper-1-B-E-B-Tech-Jan-24-Shift-2-Official-Question-Paper-PDF.pdf", difficulty: "Moderate", toughest: "Mathematics" },
          { date: "2025-01-28", shift: 1, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2025/1792410745_JEE-Main-2025-Paper-1-B-E-B-Tech-Jan-28-Shift-1-Official-Question-Paper-PDF.pdf", difficulty: "Difficult" },
          { date: "2025-01-28", shift: 2, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2025/1792410746_JEE-Main-2025-Paper-1-B-E-B-Tech-Jan-28-Shift-2-Official-Question-Paper-PDF.pdf", difficulty: "Moderate to difficult", toughest: "Mathematics" },
          { date: "2025-01-29", shift: 1, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2025/1792410746_JEE-Main-2025-Paper-1-B-E-B-Tech-Jan-29-Shift-1-Official-Question-Paper-PDF.pdf", difficulty: "Easy to moderate" },
          { date: "2025-01-29", shift: 2, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2025/1792410747_JEE-Main-2025-Paper-1-B-E-B-Tech-Jan-29-Shift-2-Official-Question-Paper-PDF.pdf", difficulty: "Moderate" },
        ],
      },
      {
        name: "April session",
        note: "Toughest shift in the analyses: 3 April, Shift 2. 8 April had an afternoon shift only.",
        shifts: [
          { date: "2025-04-02", shift: 1, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2025/1792410747_JEE-Main-2025-Paper-1-B-E-B-Tech-Apr-2-Shift-1-Official-Question-Paper-PDF.pdf", difficulty: "Moderate", toughest: "Chemistry" },
          { date: "2025-04-02", shift: 2, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2025/1792410748_JEE-Main-2025-Paper-1-B-E-B-Tech-Apr-2-Shift-2-Official-Question-Paper-PDF.pdf", difficulty: "Moderate", toughest: "Chemistry" },
          { date: "2025-04-03", shift: 1, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2025/1792410749_JEE-Main-2025-Paper-1-B-E-B-Tech-Apr-3-Shift-1-Official-Question-Paper-PDF.pdf", difficulty: "Easy to moderate", toughest: "Mathematics" },
          { date: "2025-04-03", shift: 2, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2025/1792410749_JEE-Main-2025-Paper-1-B-E-B-Tech-Apr-3-Shift-2-Official-Question-Paper-PDF.pdf", difficulty: "Difficult", toughest: "Chemistry" },
          { date: "2025-04-04", shift: 1, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2025/1792410750_JEE-Main-2025-Paper-1-B-E-B-Tech-Apr-4-Shift-1-Official-Question-Paper-PDF.pdf", difficulty: "Moderate to difficult", toughest: "Mathematics" },
          { date: "2025-04-04", shift: 2, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2025/1792410750_JEE-Main-2025-Paper-1-B-E-B-Tech-Apr-4-Shift-2-Official-Question-Paper-PDF.pdf", difficulty: "Moderate to difficult", toughest: "Mathematics" },
          { date: "2025-04-07", shift: 1, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2025/1792410751_JEE-Main-2025-Paper-1-B-E-B-Tech-Apr-7-Shift-1-Official-Question-Paper-PDF.pdf", difficulty: "Moderate", toughest: "Mathematics" },
          { date: "2025-04-07", shift: 2, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2025/1792410751_JEE-Main-2025-Paper-1-B-E-B-Tech-Apr-7-Shift-2-Official-Question-Paper-PDF.pdf", difficulty: "Easy to moderate", toughest: "Mathematics" },
          { date: "2025-04-08", shift: 2, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2025/1792410752_JEE-Main-2025-Paper-1-B-E-B-Tech-Apr-8-Shift-2-Official-Question-Paper-PDF.pdf", difficulty: "Moderate to difficult" },
        ],
      },
    ],
  },
  {
    year: 2024,
    intro: "20 Paper 1 shifts on the reduced syllabus. Each subject had 30 questions, 10 of them numerical, of which you attempted 5.",
    sessions: [
      {
        name: "January session",
        note: "Toughest shift in the analyses: 1 February, Shift 1.",
        shifts: [
          { date: "2024-01-27", shift: 1, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2024/1792410752_JEE-Main-2024-Paper-1-B-E-B-Tech-Jan-27-Shift-1-Official-Question-Paper-PDF.pdf", difficulty: "Easy to moderate" },
          { date: "2024-01-27", shift: 2, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2024/1792410753_JEE-Main-2024-Paper-1-B-E-B-Tech-Jan-27-Shift-2-Official-Question-Paper-PDF.pdf", difficulty: "Moderate", toughest: "Mathematics" },
          { date: "2024-01-29", shift: 1, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2024/1792410753_JEE-Main-2024-Paper-1-B-E-B-Tech-Jan-29-Shift-1-Official-Question-Paper-PDF.pdf", difficulty: "Easy to moderate" },
          { date: "2024-01-29", shift: 2, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2024/1792410754_JEE-Main-2024-Paper-1-B-E-B-Tech-Jan-29-Shift-2-Official-Question-Paper-PDF.pdf", difficulty: "Easy to moderate" },
          { date: "2024-01-30", shift: 1, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2024/1792410755_JEE-Main-2024-Paper-1-B-E-B-Tech-Jan-30-Shift-1-Official-Question-Paper-PDF.pdf", difficulty: "Moderate" },
          { date: "2024-01-30", shift: 2, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2024/1792410755_JEE-Main-2024-Paper-1-B-E-B-Tech-Jan-30-Shift-2-Official-Question-Paper-PDF.pdf", difficulty: "Moderate" },
          { date: "2024-01-31", shift: 1, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2024/1792410756_JEE-Main-2024-Paper-1-B-E-B-Tech-Jan-31-Shift-1-Official-Question-Paper-PDF.pdf", difficulty: "Moderate", toughest: "Mathematics" },
          { date: "2024-01-31", shift: 2, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2024/1792410757_JEE-Main-2024-Paper-1-B-E-B-Tech-Jan-31-Shift-2-Official-Question-Paper-PDF.pdf", difficulty: "Moderate" },
          { date: "2024-02-01", shift: 1, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2024/1792410757_JEE-Main-2024-Paper-1-B-E-B-Tech-Feb-1-Shift-1-Official-Question-Paper-PDF.pdf", difficulty: "Moderate to difficult", toughest: "Mathematics" },
          { date: "2024-02-01", shift: 2, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2024/1792410758_JEE-Main-2024-Paper-1-B-E-B-Tech-Feb-1-Shift-2-Official-Question-Paper-PDF.pdf", difficulty: "Moderate" },
        ],
      },
      {
        name: "April session",
        note: "Toughest shift in the analyses: 8 April, Shift 2, widely called the hardest paper of the year.",
        shifts: [
          { date: "2024-04-04", shift: 1, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2024/1792410758_JEE-Main-2024-Paper-1-B-E-B-Tech-Apr-4-Shift-1-Official-Question-Paper-PDF.pdf", difficulty: "Moderate", toughest: "Mathematics" },
          { date: "2024-04-04", shift: 2, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2024/1792410759_JEE-Main-2024-Paper-1-B-E-B-Tech-Apr-4-Shift-2-Official-Question-Paper-PDF.pdf", difficulty: "Moderate", toughest: "Mathematics" },
          { date: "2024-04-05", shift: 1, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2024/1792410760_JEE-Main-2024-Paper-1-B-E-B-Tech-Apr-5-Shift-1-Official-Question-Paper-PDF.pdf", difficulty: "Moderate", toughest: "Mathematics" },
          { date: "2024-04-05", shift: 2, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2024/1792410760_JEE-Main-2024-Paper-1-B-E-B-Tech-Apr-5-Shift-2-Official-Question-Paper-PDF.pdf", difficulty: "Moderate", toughest: "Mathematics" },
          { date: "2024-04-06", shift: 1, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2024/1792410761_JEE-Main-2024-Paper-1-B-E-B-Tech-Apr-6-Shift-1-Official-Question-Paper-PDF.pdf", difficulty: "Moderate", toughest: "Mathematics" },
          { date: "2024-04-06", shift: 2, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2024/1792410762_JEE-Main-2024-Paper-1-B-E-B-Tech-Apr-6-Shift-2-Official-Question-Paper-PDF.pdf", toughest: "Mathematics" },
          { date: "2024-04-08", shift: 1, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2024/1792410763_JEE-Main-2024-Paper-1-B-E-B-Tech-Apr-8-Shift-1-Official-Question-Paper-PDF.pdf", difficulty: "Moderate", toughest: "Mathematics" },
          { date: "2024-04-08", shift: 2, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2024/1792410763_JEE-Main-2024-Paper-1-B-E-B-Tech-Apr-8-Shift-2-Official-Question-Paper-PDF.pdf", difficulty: "Difficult", toughest: "Physics" },
          { date: "2024-04-09", shift: 1, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2024/1792410764_JEE-Main-2024-Paper-1-B-E-B-Tech-Apr-9-Shift-1-Official-Question-Paper-PDF.pdf", difficulty: "Moderate" },
          { date: "2024-04-09", shift: 2, paperUrl: "https://image-static.collegedunia.com/public/questions/jee-main/2024/1792410764_JEE-Main-2024-Paper-1-B-E-B-Tech-Apr-9-Shift-2-Official-Question-Paper-PDF.pdf", difficulty: "Moderate" },
        ],
      },
    ],
  },
];

export const JEE_PYQ_WEIGHTAGE = {
  basis:
    "Average number of questions per paper, out of 25 per subject, across the January and April shifts of 2025 and 2026, from coaching-institute analyses of every shift. Only chapters where at least two analyses agree are listed.",
  note:
    "These are averages: a single shift can have more or fewer questions from a chapter, and some chapters not listed here still get a question in most papers. NTA does not publish chapter weightage.",
  subjects: [
    {
      name: "Physics",
      rows: [
        { chapter: "Optics (ray and wave)", questions: "3" },
        { chapter: "Electrostatics", questions: "2 to 2.5" },
        { chapter: "Properties of Solids and Liquids", questions: "2" },
        { chapter: "Modern Physics (Dual Nature, Atoms and Nuclei)", questions: "2" },
        { chapter: "Rotational Motion", questions: "1.5" },
        { chapter: "Oscillations and Waves", questions: "1.5" },
        { chapter: "Electromagnetic Induction and AC", questions: "1.5" },
        { chapter: "Current Electricity", questions: "1 to 1.5" },
        { chapter: "Magnetic Effects of Current and Magnetism", questions: "1 to 1.5" },
        { chapter: "Units and Measurements", questions: "1 to 1.5" },
        { chapter: "Thermodynamics", questions: "1" },
        { chapter: "Electronic Devices", questions: "1" },
        { chapter: "Kinematics", questions: "1" },
      ],
    },
    {
      name: "Chemistry",
      rows: [
        { chapter: "Coordination Compounds", questions: "2" },
        { chapter: "Organic Compounds Containing Oxygen", questions: "2" },
        { chapter: "Basic Principles of Organic Chemistry", questions: "1.5 to 2.5" },
        { chapter: "Equilibrium", questions: "1.5" },
        { chapter: "Chemical Kinetics", questions: "1.5" },
        { chapter: "Redox Reactions and Electrochemistry", questions: "1.5" },
        { chapter: "Atomic Structure", questions: "1.5" },
        { chapter: "Hydrocarbons", questions: "1 to 1.5" },
        { chapter: "Organic Compounds Containing Nitrogen", questions: "1 to 1.5" },
        { chapter: "Chemical Thermodynamics", questions: "1 to 1.5" },
        { chapter: "Solutions", questions: "1 to 1.5" },
        { chapter: "Chemical Bonding and Molecular Structure", questions: "1 to 1.5" },
        { chapter: "d- and f-Block Elements", questions: "1 to 1.5" },
        { chapter: "Some Basic Concepts in Chemistry", questions: "1" },
        { chapter: "Biomolecules", questions: "1" },
        { chapter: "Haloalkanes and Haloarenes", questions: "1" },
      ],
    },
    {
      name: "Mathematics",
      rows: [
        { chapter: "Coordinate Geometry", questions: "3.5 to 4" },
        { chapter: "Integral Calculus", questions: "3" },
        { chapter: "Limits, Continuity and Differentiability", questions: "2" },
        { chapter: "Complex Numbers and Quadratic Equations", questions: "2" },
        { chapter: "Statistics and Probability", questions: "2" },
        { chapter: "Sets, Relations and Functions", questions: "1.5 to 2" },
        { chapter: "Matrices and Determinants", questions: "1.5 to 2" },
        { chapter: "Sequence and Series", questions: "1.5" },
        { chapter: "Vector Algebra", questions: "1.5" },
        { chapter: "Three Dimensional Geometry", questions: "1.5" },
        { chapter: "Trigonometry", questions: "1.5" },
        { chapter: "Permutations and Combinations", questions: "1" },
        { chapter: "Binomial Theorem", questions: "1 to 1.5" },
        { chapter: "Differential Equations", questions: "1 to 1.5" },
      ],
    },
  ],
};

export const JEE_PYQ_HOW_TO: { title: string; body: string }[] = [
  {
    title: "Start with 2024 onward",
    body: "NTA reduced the syllabus for 2024, so papers from 2023 and earlier include chapters that are no longer tested, such as States of Matter, Surface Chemistry and Mathematical Reasoning. Skip those questions if you use older papers.",
  },
  {
    title: "Sit each paper as a real exam",
    body: "Give yourself exactly 3 hours, in one sitting, with no notes. The papers from 2025 and 2026 are in today's pattern of 75 compulsory questions, so they are the closest practice to the real thing.",
  },
  {
    title: "Adjust 2024 papers to the new pattern",
    body: "2024 papers have 10 numerical questions per subject, of which you had to attempt 5. Attempt any 5 to copy the old exam, or all 10 for extra practice, but keep to 3 hours.",
  },
  {
    title: "Mark your attempt before you check it",
    body: "Score yourself at +4 for a correct answer and −1 for a wrong one, then see how many marks you lost to wrong answers. Cutting careless mistakes is usually the fastest way to a higher percentile.",
  },
  {
    title: "Go back to the chapters, not just the questions",
    body: "List every question you got wrong or skipped by chapter. Chapters that keep coming up, and carry high weightage in the table above, are where revision pays most.",
  },
  {
    title: "Switch to mocks once the papers run out",
    body: "After 2024 to 2026, a fresh full-length mock tells you more than a paper you have already seen. Alternate mocks with revision of your weak chapters in the last weeks.",
  },
];

export const JEE_PYQ_CONTENT = {
  title: "JEE Main Previous Year Papers 2026, 2025, 2024",
  description:
    "JEE Main 2026, 2025 and 2024 Paper 1 papers by session, date and shift, with official question papers, each shift's difficulty and chapter weightage.",
  h1: "JEE Main Previous Year Question Papers: 2026, 2025 and 2024",
  answer:
    "JEE Main is held in many shifts each year, and every shift has its own paper. Below are all the Paper 1 (B.E./B.Tech) shifts of 2026, 2025 and 2024 by session and date, with the official NTA question paper for each one, how difficult each shift was reported to be, and which chapters get the most questions.",
};

export const JEE_PYQ_FAQS: Faq[] = [
  {
    q: "Where can I download JEE Main previous year question papers?",
    a: "Every shift listed on this page links to NTA's question paper for that shift as a PDF, for all the Paper 1 shifts of 2026, 2025 and 2024. NTA itself releases each session's question papers with the provisional answer key on jeemain.nta.nic.in.",
  },
  {
    q: "Are JEE Main previous year papers enough to prepare?",
    a: "No. There are only about 19 Paper 1 shifts a year, and they show you the level and the pattern, but you also need to finish the syllabus and practise with fresh full-length mocks. Use the papers to find weak chapters and get used to the 3-hour format.",
  },
  {
    q: "How many shifts does JEE Main have in a year?",
    a: "In 2026 Paper 1 was held in 19 shifts: 10 in January (two a day on five days) and 9 in April. Each shift has a different question paper, and NTA normalises scores across shifts into percentiles.",
  },
  {
    q: "Which year's JEE Main papers should I solve first?",
    a: "Start with 2026 and 2025. They follow the current pattern of 75 compulsory questions and the reduced syllabus. 2024 papers use the reduced syllabus too but had 10 numerical questions per subject, of which 5 were to be attempted.",
  },
  {
    q: "Are questions repeated in JEE Main?",
    a: "Exact repeats are rare, but the same concepts and question types come up again and again, which is why previous year papers are so useful. The chapters that carry the most questions are listed in the weightage table on this page.",
  },
  {
    q: "Which chapters have the highest weightage in JEE Main?",
    a: "Across the 2025 and 2026 shifts, Coordinate Geometry (about 3.5 to 4 questions) and Integral Calculus (about 3) led Mathematics, Optics (about 3) led Physics, and Coordination Compounds and Organic Compounds Containing Oxygen (about 2 each) led Chemistry.",
  },
  {
    q: "Do pre-2024 JEE Main papers still help?",
    a: "Yes, for practice on the chapters that are still in the syllabus. NTA removed several chapters from 2024, such as Communication Systems, States of Matter, Surface Chemistry and Mathematical Reasoning, so skip questions on those.",
  },
];

export const JEE_PYQ_SOURCES: { title: string; url: string }[] = [
  {
    title: "Sri Chaitanya: JEE Main 2026 January vs April, Physics chapter-wise analysis",
    url: "https://srichaitanya.net/wp-content/uploads/2026/04/JEE-Main-2026_January-Vs-April_Physics.pdf",
  },
  {
    title: "Sri Chaitanya: JEE Main 2026 January vs April, Chemistry chapter-wise analysis",
    url: "https://srichaitanya.net/wp-content/uploads/2026/04/JEE-Main-2026_January-Vs-April_Chemistry.pdf",
  },
  {
    title: "Sri Chaitanya: JEE Main 2026 January vs April, Mathematics chapter-wise analysis",
    url: "https://srichaitanya.net/wp-content/uploads/2026/04/JEE-Main-2026_January-Vs-April_Mathematics.pdf",
  },
  {
    title: "Careers360: JEE Main 2026 toughest shift, January session analysis",
    url: "https://news.careers360.com/jee-main-2026-toughest-shift-january-morning-evening-overall-be-btech-paper-1-2-analysis-easiest-shifts-ncert-class-11-syllabus",
  },
  { title: "Vedantu: hardest shift in JEE Main 2026 session 1", url: "https://www.vedantu.com/jee-main/which-is-the-hardest-shift-in-jee-main-2026-session-1" },
  { title: "Vedantu: hardest shift in JEE Main 2026 session 2", url: "https://www.vedantu.com/jee-main/which-is-the-hardest-shift-in-jee-main-2026-session-2" },
  { title: "PW: JEE Main 2026 session 2 analysis", url: "https://www.pw.live/iit-jee/exams/jee-main-session-2-analysis-2026" },
  { title: "Matrix: JEE Main 2026 session 2 paper analysis, all shifts", url: "https://www.matrixedu.in/blog/jee-main-2026-session-2-paper-analysis-all-shifts/" },
  { title: "PW: toughest shift of JEE Main 2025 session 1", url: "https://www.pw.live/iit-jee/exams/toughest-shift-of-jee-main-2025-session-1" },
  { title: "PW: toughest shift in JEE Main 2025 session 2", url: "https://www.pw.live/iit-jee/exams/toughest-shift-in-jee-main-2025-session-2" },
  { title: "CollegeDekho: toughest shift in JEE Main January 2024", url: "https://collegedekho.com/news/toughest-shift-in-jee-main-january-2024-session-1-49376" },
  { title: "PW: JEE Main 2024 exam analysis", url: "https://www.pw.live/iit-jee/exams/jee-main-2024-exam-analysis" },
  { title: "PW: toughest shift of JEE Main 2024 session 2", url: "https://www.pw.live/iit-jee/exams/toughest-shift-of-jee-main-2024-session-2" },
  {
    title: "Careers360: JEE Main 2024 April 8 shift 2 analysis",
    url: "https://news.careers360.com/jee-main-2024-april-8-exam-analysis-shift-2-paper-1-toughest-year-physics-lengthy/amp",
  },
  { title: "Careers360: JEE Main chapter-wise weightage", url: "https://engineering.careers360.com/articles/jee-main-chapter-wise-weightage" },
  { title: "PW: JEE Main chapter-wise weightage", url: "https://www.pw.live/iit-jee/exams/jee-main-chapter-wise-weightage" },
  {
    title: "CollegeDekho: Physics chapter-wise questions in JEE Main 2025 session 1",
    url: "https://www.collegedekho.com/news/physics-chapter-wise-number-of-questions-asked-in-jee-main-2025-session-1-64603",
  },
  {
    title: "Careers360: JEE Main 2024 syllabus reduced, list of removed topics",
    url: "https://news.careers360.com/jee-main-2024-syllabus-reduced-list-of-removed-topics",
  },
  {
    title: "Free Press Journal: JEE Main 2025 paper pattern change",
    url: "https://www.freepressjournal.in/education/jee-main-2025-major-change-in-paper-pattern-check-now-vs-before-comparison",
  },
];
