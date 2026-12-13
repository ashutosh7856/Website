import type { Faq, HowToStep } from "@/lib/mbaPublic";
import type { FreeMockSlug } from "@/lib/freeMockRoutes.mjs";
import { FREE_MOCK_PAGES } from "@/lib/freeMockRoutes.mjs";
import { ADMISSION_YEAR } from "@/lib/admissionYear";
import { JEE_MAIN_SYLLABUS_PATH } from "@/content/jeeMainSyllabus";
import { JEE_MAIN_PYQ_PATH } from "@/content/jeeMainPyq";

/**
 * Copy for the free mock test pages (/free-jee-main-mock-test, /free-neet-mock-test).
 * The tests themselves come from procounsel-neet-api (data/mba/exams-config/<examId>.json and
 * data/mba/content/<paperId>/): keep the counts, timings and marking here in step with those files.
 * Questions, answers and solutions are never part of the site; the API sends them after login.
 */

export interface MockTestCard {
  /** API test id: "<paperId>-full" or "<paperId>-<section id lowercased>". */
  testId: string;
  name: string;
  kind: "full" | "subject";
  questions: number;
  minutes: number;
  marks: number;
  detail: string;
}

/** One paper's tests on the page: its full mock first, then a test per subject. */
export interface MockPaperCard {
  paperId: string;
  /** "Mock 01" */
  label: string;
  tests: [MockTestCard, ...MockTestCard[]];
}

export interface PatternRow {
  part: string;
  questions: string;
  marks: string;
}

export interface FreeMockContent {
  slug: FreeMockSlug;
  path: string;
  examId: string;
  /** "JEE Main" */
  name: string;
  fullName: string;
  guidePath: string;
  title: string;
  description: string;
  h1: string;
  answer: string;
  /** Every published paper, in order (FREE_MOCK_PAGES). */
  papers: MockPaperCard[];
  pattern: { intro: string; rows: PatternRow[]; notes: string[] };
  source: { label: string; url: string };
  coverage: { subject: string; chapters: string[] }[];
  /** A page listing the full syllabus, linked under the coverage. */
  syllabusPath?: string;
  /** A page of previous year papers, linked next to the syllabus. */
  pyqPath?: string;
  steps: HowToStep[];
  faqs: Faq[];
  related: { to: string; label: string }[];
  leadCourse: string;
  leadExam: string;
}

const Y = ADMISSION_YEAR;
const page = (slug: FreeMockSlug) => FREE_MOCK_PAGES.find((p) => p.slug === slug)!;

const JEE = page("jee-main");
const NEET = page("neet-ug");

const jeeSubject = (paperId: string, id: string, name: string): MockTestCard => ({
  testId: `${paperId}-${id}`,
  name: `${name} test`,
  kind: "subject",
  questions: 25,
  minutes: 60,
  marks: 100,
  detail: `All 25 ${name} questions of this mock (20 multiple choice, 5 numerical) on their own, in 60 minutes.`,
});

const neetSubject = (paperId: string, id: string, name: string): MockTestCard => ({
  testId: `${paperId}-${id}`,
  name: `${name} test`,
  kind: "subject",
  questions: 45,
  minutes: 45,
  marks: 180,
  detail: `All 45 ${name} questions of this mock on their own, in 45 minutes: a minute a question, as in the full paper.`,
});

/** Every JEE Main paper has the same shape: the 75-question Paper 1, then Physics, Chemistry and Maths. */
const JEE_PAPERS: MockPaperCard[] = JEE.papers.map(({ paperId, label }) => ({
  paperId,
  label,
  tests: [
    {
      testId: `${paperId}-full`,
      name: "Full mock test",
      kind: "full",
      questions: 75,
      minutes: 180,
      marks: 300,
      detail: "The complete Paper 1 in one sitting. Move freely between Physics, Chemistry and Maths, as in the real exam.",
    },
    jeeSubject(paperId, "phy", "Physics"),
    jeeSubject(paperId, "chem", "Chemistry"),
    jeeSubject(paperId, "math", "Mathematics"),
  ],
}));

const NEET_PAPERS: MockPaperCard[] = NEET.papers.map(({ paperId, label }) => ({
  paperId,
  label,
  tests: [
    {
      testId: `${paperId}-full`,
      name: "Full mock test",
      kind: "full",
      questions: 180,
      minutes: 180,
      marks: 720,
      detail: "The complete paper in one 3-hour sitting. Move freely between the four subjects, as in the real exam.",
    },
    neetSubject(paperId, "phy", "Physics"),
    neetSubject(paperId, "chem", "Chemistry"),
    neetSubject(paperId, "bot", "Botany"),
    neetSubject(paperId, "zoo", "Zoology"),
  ],
}));

export const FREE_MOCKS: FreeMockContent[] = [
  {
    slug: "jee-main",
    path: JEE.path,
    examId: JEE.examId,
    name: "JEE Main",
    fullName: "Joint Entrance Examination (Main), Paper 1 (B.E./B.Tech.)",
    guidePath: "/exams/jee-main",
    title: `Free JEE Main Mock Test ${Y} with Solutions`,
    description: `Take three free full-length JEE Main ${Y} mock tests online: 75 questions in 3 hours with +4/−1 marking, plus Physics, Chemistry and Maths tests, step-by-step solutions and your score.`,
    h1: `Free JEE Main Mock Test ${Y}`,
    answer:
      "Take three full-length JEE Main Paper 1 mocks online for free, each with 75 questions in 3 hours: 25 each in Physics, Chemistry and Mathematics (20 multiple choice and 5 numerical answers per subject), marked +4 for a correct answer and −1 for a wrong one. Each mock also comes as a separate timed test for every subject, with your score by subject the moment you submit and a step-by-step solution for every question. The questions are ProCounsel originals written in the JEE Main pattern, not NTA papers.",
    papers: JEE_PAPERS,
    pattern: {
      intro: "Every full mock follows the JEE Main Paper 1 (B.E./B.Tech.) pattern NTA has used in recent sessions.",
      rows: [
        { part: "Physics (20 MCQ + 5 numerical)", questions: "25", marks: "100" },
        { part: "Chemistry (20 MCQ + 5 numerical)", questions: "25", marks: "100" },
        { part: "Mathematics (20 MCQ + 5 numerical)", questions: "25", marks: "100" },
        { part: "Total (3 hours)", questions: "75", marks: "300" },
      ],
      notes: [
        "Every question is compulsory.",
        "+4 for a correct answer, −1 for a wrong one and 0 for a question you leave, for numerical answers as well as multiple choice.",
        "Numerical answers are typed in as a number; in these mocks every numerical answer is a whole number.",
      ],
    },
    source: { label: "NTA JEE (Main) official website", url: "https://jeemain.nta.nic.in/" },
    syllabusPath: JEE_MAIN_SYLLABUS_PATH,
    pyqPath: JEE_MAIN_PYQ_PATH,
    coverage: [
      {
        subject: "Physics",
        chapters: [
          "Units and measurements",
          "Kinematics and laws of motion",
          "Work, energy and power",
          "Rotational motion",
          "Gravitation",
          "Properties of solids and liquids",
          "Thermodynamics and kinetic theory",
          "Oscillations and waves",
          "Electrostatics",
          "Current electricity",
          "Magnetic effects of current",
          "Electromagnetic induction and AC",
          "Electromagnetic waves",
          "Ray and wave optics",
          "Dual nature, atoms and nuclei",
          "Electronic devices",
          "Experimental skills",
        ],
      },
      {
        subject: "Chemistry",
        chapters: [
          "Mole concept",
          "Atomic structure",
          "Chemical bonding",
          "Thermodynamics",
          "Solutions",
          "Equilibrium",
          "Redox and electrochemistry",
          "Chemical kinetics",
          "Periodicity",
          "p-block elements",
          "d- and f-block elements",
          "Coordination compounds",
          "General organic chemistry",
          "Hydrocarbons",
          "Haloalkanes",
          "Alcohols, phenols, carbonyls and acids",
          "Amines",
          "Biomolecules",
          "Practical chemistry",
        ],
      },
      {
        subject: "Mathematics",
        chapters: [
          "Sets, relations and functions",
          "Complex numbers and quadratic equations",
          "Matrices and determinants",
          "Permutations and combinations",
          "Binomial theorem",
          "Sequences and series",
          "Limits, continuity and differentiability",
          "Integral calculus",
          "Differential equations",
          "Coordinate geometry",
          "Three-dimensional geometry",
          "Vector algebra",
          "Statistics and probability",
          "Trigonometry",
        ],
      },
    ],
    steps: [
      { name: "Sit it like the real exam", text: "Take the full mock in one 3-hour sitting at the time of your JEE Main shift, with no breaks, notes or phone. Decide beforehand which subject you take first and how long you give each." },
      { name: "Read the result by subject", text: "Look at attempts, accuracy and marks in Physics, Chemistry and Maths separately. Many wrong answers mean you are guessing; few attempts with high accuracy mean you can attempt more." },
      { name: "Review every question", text: "Read the solution for each wrong, skipped and slow question, including the ones you got right by luck, and note the chapter." },
      { name: "Fix one weakness, then retest", text: "Revise the weakest chapters, then take that subject's test to check the change before your next full mock." },
    ],
    faqs: [
      {
        q: "Is this JEE Main mock test really free?",
        a: "Yes. Both full-length mocks, their Physics, Chemistry and Maths tests, your results and every solution are free. You only need a free ProCounsel account, so your answers and timer can be saved while you take the test.",
      },
      {
        q: "Does the mock follow the latest JEE Main pattern?",
        a: "Yes. It follows the Paper 1 pattern of recent sessions: 75 compulsory questions in 3 hours, 25 each in Physics, Chemistry and Mathematics (20 multiple choice and 5 numerical in each), +4 for a correct answer and −1 for a wrong one, including numerical answers. NTA confirms the pattern for each session in its information bulletin.",
      },
      {
        q: "What is the difference between Mock 01, Mock 02 and Mock 03?",
        a: "They are three separate papers with different questions, all in the same JEE Main pattern and marking. Take them in order: after each one, review it and work on your weak chapters, then take the next to see whether your score has moved.",
      },
      {
        q: "Are these questions from past JEE Main papers?",
        a: "No. Every question is an original written by ProCounsel to the JEE Main syllabus and pattern. They are not NTA papers or official material, and each one has a full worked solution.",
      },
      {
        q: "How are numerical answer questions marked?",
        a: "You type a number instead of choosing an option. A correct answer earns 4 marks and a wrong one loses 1, as in JEE Main now. Leaving it blank scores 0.",
      },
      {
        q: "Can I stop the test and come back later?",
        a: "If your connection drops or you close the tab, open the test again and you continue where you were, with your answers saved. The clock keeps running in the meantime, as it would in the exam hall, so take the mock when you have the full time.",
      },
      {
        q: "What do I see after I submit?",
        a: "Your total out of 300, marks and accuracy in each subject, time spent per question, how you compare with other ProCounsel students who took the same test, and the correct answer with a step-by-step solution for every question.",
      },
      {
        q: "Will my mock score tell me my JEE Main percentile?",
        a: "No. The mock shows how you did on our questions; JEE Main percentiles are calculated by NTA from each shift's scores. Once you have your percentile, the free JEE rank and college predictors show your likely rank and the NITs, IIITs and GFTIs within reach.",
      },
    ],
    related: [
      { to: "/exams/jee-main", label: `JEE Main ${Y} exam guide` },
      { to: "/jee-rank-predictor", label: "JEE Main rank predictor" },
      { to: "/jee-college-predictor", label: "JEE Main college predictor" },
      { to: "/exams/jee-advanced", label: "JEE Advanced guide" },
      { to: "/exams/mht-cet", label: "MHT-CET guide" },
    ],
    leadCourse: "Engineering Counselling",
    leadExam: "JEE Main",
  },
  {
    slug: "neet-ug",
    path: NEET.path,
    examId: NEET.examId,
    name: "NEET UG",
    fullName: "National Eligibility cum Entrance Test (Undergraduate)",
    guidePath: "/exams/neet-ug",
    title: `Free NEET Mock Test ${Y} with Solutions`,
    description: `Take two free full-length NEET ${Y} mock tests online: 180 questions in 3 hours for 720 marks with +4/−1 marking, plus Physics, Chemistry, Botany and Zoology tests and solutions.`,
    h1: `Free NEET Mock Test ${Y}`,
    answer:
      "Take two full-length NEET UG mocks online for free, each with 180 compulsory multiple-choice questions in 3 hours for 720 marks, 45 each in Physics, Chemistry, Botany and Zoology, marked +4 for a correct answer and −1 for a wrong one. You also get a separate timed test for each subject, your score by subject the moment you submit, and an explanation for every question. The questions are ProCounsel originals based on the NCERT syllabus, not NTA papers.",
    papers: NEET_PAPERS,
    pattern: {
      intro: "Every full mock follows the NEET UG pattern NTA has used in recent years.",
      rows: [
        { part: "Physics", questions: "45", marks: "180" },
        { part: "Chemistry", questions: "45", marks: "180" },
        { part: "Biology: Botany", questions: "45", marks: "180" },
        { part: "Biology: Zoology", questions: "45", marks: "180" },
        { part: "Total (3 hours)", questions: "180", marks: "720" },
      ],
      notes: [
        "All 180 questions are compulsory multiple choice with one correct option.",
        "+4 for a correct answer, −1 for a wrong one and 0 for a question you leave.",
        "The real NEET is a pen-and-paper test; this mock is online, so practise marking answers as carefully as you would fill the OMR sheet.",
      ],
    },
    source: { label: "NTA NEET (UG) official website", url: "https://neet.nta.nic.in/" },
    coverage: [
      {
        subject: "Physics",
        chapters: [
          "Units and measurement",
          "Motion and laws of motion",
          "Work, energy and power",
          "Rotational motion",
          "Gravitation",
          "Properties of solids and fluids",
          "Thermal physics and thermodynamics",
          "Oscillations and waves",
          "Electrostatics and capacitance",
          "Current electricity",
          "Magnetism",
          "Electromagnetic induction and AC",
          "Optics",
          "Dual nature, atoms and nuclei",
          "Semiconductor electronics",
        ],
      },
      {
        subject: "Chemistry",
        chapters: [
          "Basic concepts and atomic structure",
          "Periodicity and chemical bonding",
          "Thermodynamics and equilibrium",
          "Redox, solutions and electrochemistry",
          "Chemical kinetics",
          "p-, d- and f-block elements",
          "Coordination compounds",
          "General organic chemistry",
          "Hydrocarbons and haloalkanes",
          "Alcohols, phenols, carbonyls and acids",
          "Amines and biomolecules",
          "Salt analysis",
        ],
      },
      {
        subject: "Botany",
        chapters: [
          "Biological classification and plant kingdom",
          "Morphology and anatomy of flowering plants",
          "Cell, cell cycle and cell division",
          "Photosynthesis and respiration",
          "Plant growth and development",
          "Sexual reproduction in flowering plants",
          "Principles of inheritance and variation",
          "Molecular basis of inheritance",
          "Microbes in human welfare",
          "Organisms, populations and ecosystems",
          "Biodiversity and conservation",
        ],
      },
      {
        subject: "Zoology",
        chapters: [
          "Animal kingdom",
          "Structural organisation in animals",
          "Biomolecules",
          "Breathing, body fluids and circulation",
          "Excretion",
          "Locomotion and movement",
          "Neural and chemical coordination",
          "Human reproduction and reproductive health",
          "Evolution",
          "Human health and disease",
          "Biotechnology and its applications",
        ],
      },
    ],
    steps: [
      { name: "Sit it like the real exam", text: "Take the full mock in one 3-hour sitting in the afternoon, when NEET is usually held, with no breaks, notes or phone. Pick a subject order first: many students start with Biology to bank time for Physics." },
      { name: "Read the result by subject", text: "Look at attempts, accuracy and marks in Physics, Chemistry, Botany and Zoology separately. With −1 for a wrong answer, a high count of wrong answers costs real marks." },
      { name: "Review every question against NCERT", text: "Read the explanation for each wrong, skipped and slow question and find the NCERT line it comes from." },
      { name: "Fix one weakness, then retest", text: "Revise the weakest chapters, then take that subject's test to check the change before your next full mock." },
    ],
    faqs: [
      {
        q: "Is this NEET mock test really free?",
        a: "Yes. The full-length mock, the Physics, Chemistry, Botany and Zoology tests, your results and every explanation are free. You only need a free ProCounsel account, so your answers and timer can be saved while you take the test.",
      },
      {
        q: "Does the mock follow the latest NEET UG pattern?",
        a: "Yes. It follows the pattern of recent years: 180 compulsory multiple-choice questions in 3 hours for 720 marks, 45 each in Physics, Chemistry, Botany and Zoology, with +4 for a correct answer and −1 for a wrong one. NTA confirms the pattern each year in the NEET UG information bulletin.",
      },
      {
        q: "Are these questions from past NEET papers?",
        a: "No. Every question is an original written by ProCounsel to the NEET UG syllabus, closely following the NCERT Class 11 and 12 textbooks. They are not NTA papers or official material.",
      },
      {
        q: "Is NEET taken online like this mock?",
        a: "No. NEET UG has been a pen-and-paper test with an OMR answer sheet in recent years. The online mock gives you the same questions, timing and marking, and scores you instantly; practise marking every answer deliberately, as you would on the OMR sheet.",
      },
      {
        q: "Can I stop the test and come back later?",
        a: "If your connection drops or you close the tab, open the test again and you continue where you were, with your answers saved. The clock keeps running in the meantime, as it would in the exam hall, so take the mock when you have the full time.",
      },
      {
        q: "What do I see after I submit?",
        a: "Your total out of 720, marks and accuracy in each subject, time spent per question, how you compare with other ProCounsel students who took the same test, and the correct answer with an explanation for every question.",
      },
      {
        q: "Will my mock score tell me my NEET rank?",
        a: "No. The mock shows how you did on our questions; NEET ranks come from NTA's result. Once you have your NEET score, the free NEET rank predictor, college predictor and cut-off pages show where you could get a seat.",
      },
    ],
    related: [
      { to: "/exams/neet-ug", label: `NEET UG ${Y} exam guide` },
      { to: "/neet-rank-predictor", label: "NEET rank predictor" },
      { to: "/neet-college-predictor", label: "NEET college predictor" },
      { to: "/neet-cutoffs", label: "NEET cut-offs" },
      { to: "/mbbs-colleges", label: "MBBS colleges in India" },
    ],
    leadCourse: "Medical (MBBS/BDS)",
    leadExam: "NEET UG",
  },
];

export function freeMock(slug: FreeMockSlug): FreeMockContent {
  return FREE_MOCKS.find((m) => m.slug === slug)!;
}

/** A short line for links to an exam's mocks: "2 full mocks of 75 questions, with solutions". */
export function mockCountLine(m: FreeMockContent): string {
  const full = m.papers[0].tests[0];
  return m.papers.length > 1
    ? `${m.papers.length} full mocks of ${full.questions} questions, with solutions`
    : `${full.questions} questions with solutions`;
}
