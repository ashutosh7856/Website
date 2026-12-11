/**
 * The public free-mock pages for exams other than CAT (/free-<exam>-mock-test).
 *
 * The per-mock figures mirror the ProCounsel papers in procounsel-neet-api
 * (data/mba/content/pc-<exam>-mock-NN) and the timing and marking mirror its
 * exams-config (the official pattern). How many mocks are live comes from
 * PUBLISHED_MOCKS in src/lib/mbaRoutes.mjs. Dates and the official marking
 * wording come from the exam's own data in the MBA snapshot.
 */
import { BUILD_DATE } from "@/lib/clientReady";
import type { Faq, HowToStep } from "@/lib/mbaPublic";

export type FreeMockExamId = "xat" | "snap" | "nmat" | "cmat";

export interface ExamMockFacts {
  examId: FreeMockExamId;
  /** The cycle students are preparing for, as of the build. */
  cycle: number;
  /** Questions and minutes in one full ProCounsel mock. */
  questions: number;
  minutes: number;
  /** Sections and question counts of one mock, in the order the student meets them. */
  sections: { name: string; questions: number; minutes: number | null }[];
  /** How the mock is timed, in one sentence. */
  timing: string;
  /** Sectional tests that come with every full mock, if the official timing allows any. */
  sectionalsPerMock: number;
  sectionalsText: string | null;
  /** How the practice score is worked out. */
  scoring: string;
  /** Matches the exam-day rows in the exam's official dates. */
  examDayLabel: RegExp;
  tips: HowToStep[];
  faqs: Faq[];
}

/** SNAP has three test dates (the last on 26 Dec 2026), NMAT a window to 20 Dec 2026. */
const SNAP_CYCLE = BUILD_DATE > "2026-12-26" ? 2027 : 2026;
const NMAT_CYCLE = BUILD_DATE > "2026-12-20" ? 2027 : 2026;

export const EXAM_MOCKS: Record<FreeMockExamId, ExamMockFacts> = {
  xat: {
    examId: "xat",
    cycle: 2027,
    questions: 95,
    minutes: 180,
    sections: [
      { name: "Verbal Ability and Logical Reasoning", questions: 26, minutes: null },
      { name: "Decision Making", questions: 21, minutes: null },
      { name: "Quantitative Aptitude and Data Interpretation", questions: 28, minutes: null },
      { name: "General Knowledge (Part 2)", questions: 20, minutes: 10 },
    ],
    timing:
      "Part 1 (Verbal Ability and Logical Reasoning, Decision Making, and Quantitative Aptitude and Data Interpretation) shares one 170-minute timer and you move freely between its three sections; then General Knowledge has its own 10 minutes.",
    sectionalsPerMock: 1,
    sectionalsText: "A 10-minute General Knowledge sectional with each mock, timed like XAT's Part 2.",
    scoring:
      "Part 1 is marked +1 for a correct answer and −0.25 for a wrong one, with −0.10 for every unanswered question after the first 12. General Knowledge is +1 with no negative marking and is shown separately, because XLRI uses it only in its own final selection.",
    examDayLabel: /XAT 2027 exam/i,
    tips: [
      {
        name: "Sit Part 1 as one block",
        text: "Practise splitting the 170 minutes yourself. A common plan is to start with Decision Making, then Verbal and Logical Reasoning, then Quantitative Aptitude, but fix your order in mocks, not on exam day.",
      },
      {
        name: "Watch the unanswered penalty",
        text: "After 12 unanswered questions each one costs 0.10. Check how many you left blank in every mock and whether an educated guess would have paid.",
      },
      {
        name: "Review Decision Making carefully",
        text: "For every Decision Making question, read why the keyed option is better than the one you chose. The reasoning, not the topic, repeats in the real paper.",
      },
      {
        name: "Do the GK part too",
        text: "General Knowledge does not count in the XAT score most institutes use, but XLRI uses it. Ten minutes of GK practice in every mock is enough.",
      },
    ],
    faqs: [
      {
        q: "Is there negative marking in the XAT mock?",
        a: "Yes, the same as XAT: −0.25 for a wrong answer in Part 1, and −0.10 for each unanswered question after the first 12. General Knowledge has no negative marking.",
      },
      {
        q: "Can I move between sections in the XAT mock?",
        a: "Yes, within Part 1. Its three sections share one 170-minute timer, as in XAT, so you can answer them in any order. General Knowledge opens after Part 1 and has its own 10 minutes.",
      },
    ],
  },
  snap: {
    examId: "snap",
    cycle: SNAP_CYCLE,
    questions: 60,
    minutes: 60,
    sections: [
      { name: "General English", questions: 10, minutes: null },
      { name: "Analytical & Logical Reasoning", questions: 20, minutes: null },
      { name: "Quantitative, Data Interpretation & Data Sufficiency", questions: 20, minutes: null },
      { name: "Ethics, Morality and Values", questions: 10, minutes: null },
    ],
    timing: "One 60-minute timer for the whole test, with no sectional time limits: attempt the sections in any order, as in SNAP.",
    sectionalsPerMock: 0,
    sectionalsText: null,
    scoring: "+1 for a correct answer, −0.25 for a wrong one (25% negative marking) and 0 for an unanswered question.",
    examDayLabel: /^SNAP 0\d/i,
    tips: [
      {
        name: "Practise speed",
        text: "SNAP gives one minute a question. Note how many questions you attempted and how long the slowest ones took; skipping a slow question early is a skill to practise.",
      },
      {
        name: "Pick your section order",
        text: "There is no sectional timer, so decide your order in mocks. Many students do the 10 General English and 10 Ethics questions first because they are quick.",
      },
      {
        name: "Count the negative marks",
        text: "Each wrong answer costs a quarter mark. Check how many marks you lost to guesses and whether skipping would have scored more.",
      },
    ],
    faqs: [
      {
        q: "Is there negative marking in the SNAP mock?",
        a: "Yes, the same as SNAP: a wrong answer costs 0.25 marks (25% of a correct answer). Unanswered questions score 0.",
      },
      {
        q: "Can I take the SNAP mock between my SNAP attempts?",
        a: "Yes. SNAP is held up to three times a cycle and, if you take more than one, your higher score is used, so a mock between attempts helps you fix what went wrong in the last one.",
      },
    ],
  },
  nmat: {
    examId: "nmat",
    cycle: NMAT_CYCLE,
    questions: 108,
    minutes: 120,
    sections: [
      { name: "Language Skills", questions: 36, minutes: 28 },
      { name: "Quantitative Skills", questions: 36, minutes: 52 },
      { name: "Logical Reasoning", questions: 36, minutes: 40 },
    ],
    timing:
      "You choose the section order before you start, as in NMAT. Each section has its own timer (Language Skills 28, Quantitative Skills 52, Logical Reasoning 40 minutes), unused time does not carry over, and you cannot go back to a section.",
    sectionalsPerMock: 3,
    sectionalsText: "Three sectional tests with each mock (Language Skills, Quantitative Skills and Logical Reasoning), each with its NMAT time limit.",
    scoring:
      "1 mark per correct answer and no negative marking. The real NMAT is computer-adaptive and reports scaled scores (12–120 a section, 36–360 in all); this mock is not adaptive, so it shows a raw practice score.",
    examDayLabel: /Exam delivery window/i,
    tips: [
      {
        name: "Try different section orders",
        text: "NMAT lets you choose the order. Take mocks in two or three orders and keep the one where your total is highest.",
      },
      {
        name: "Answer every question",
        text: "There is no negative marking, so never leave a question blank. Guess when the timer is about to run out.",
      },
      {
        name: "Respect each section's clock",
        text: "Unused time does not carry over, so practise finishing each section inside its own limit, especially the 28-minute Language Skills section.",
      },
    ],
    faqs: [
      {
        q: "Is there negative marking in the NMAT mock?",
        a: "No, the same as NMAT. Answer every question, even with a guess.",
      },
      {
        q: "Does the mock give my NMAT scaled score?",
        a: "No. The real NMAT is computer-adaptive and scales each section to 12–120. This mock uses fixed questions, so it shows a raw score (correct answers) per section, which is what you need to track progress.",
      },
    ],
  },
  cmat: {
    examId: "cmat",
    cycle: 2027,
    questions: 100,
    minutes: 180,
    sections: [
      { name: "Quantitative Techniques and Data Interpretation", questions: 20, minutes: null },
      { name: "Logical Reasoning", questions: 20, minutes: null },
      { name: "Language Comprehension", questions: 20, minutes: null },
      { name: "General Awareness", questions: 20, minutes: null },
      { name: "Innovation & Entrepreneurship", questions: 20, minutes: null },
    ],
    timing: "One 180-minute timer for the whole test, with no sectional time limits, so you can answer the five sections in any order, as in CMAT.",
    sectionalsPerMock: 0,
    sectionalsText: null,
    scoring: "+4 for a correct answer, −1 for a wrong one and 0 for an unanswered question, out of 400.",
    examDayLabel: /CMAT 2027/i,
    tips: [
      {
        name: "Bank the quick sections",
        text: "General Awareness and Innovation & Entrepreneurship take far less time than Quantitative Techniques. Many students do them first and keep the most time for quant and reasoning.",
      },
      {
        name: "Guess only when you can eliminate",
        text: "A wrong answer costs 1 mark against 4 for a right one. Guessing pays when you can rule out two options, not blind.",
      },
      {
        name: "Use the full three hours",
        text: "CMAT is long. Sit every mock for the full 180 minutes to build the stamina for the real test.",
      },
    ],
    faqs: [
      {
        q: "Is there negative marking in the CMAT mock?",
        a: "Yes, the same as CMAT: +4 for a correct answer and −1 for a wrong one. Unanswered questions score 0.",
      },
      {
        q: "Does the CMAT mock have the Innovation & Entrepreneurship section?",
        a: "Yes. Every mock has all five CMAT sections with 20 questions each, including Innovation & Entrepreneurship.",
      },
    ],
  },
};

export const FREE_MOCK_EXAMS = Object.keys(EXAM_MOCKS) as FreeMockExamId[];
