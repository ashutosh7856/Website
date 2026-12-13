import { EXAM_DATES } from "@/data/homeExams";
import { JEE_MAIN_SYLLABUS_PATH } from "@/content/jeeMainSyllabus";
import { JEE_MAIN_PYQ_PATH } from "@/content/jeeMainPyq";
import { ADMISSION_YEAR } from "@/lib/admissionYear";
import type { ExamGuideSlug } from "@/lib/examGuideRoutes.mjs";
import type { PredictorStripExam } from "@/lib/predictorPartnerData";
import { BUILD_DATE } from "@/lib/clientReady";
import { CLAT_CUTOFFS_2026, CLAT_CUTOFF_YEAR } from "@/data/clatCutoffs2026";

/**
 * Copy for the exam guide pages (/exams/<slug>). One record per exam; the page
 * component (src/pages/exams/ExamGuidePage.tsx) renders every field, and the
 * FAQs are published as FAQPage schema from the same list.
 *
 * Editorial rules, the same as the counselling pages:
 * - Never a date that is not in our data. Announced dates come from
 *   src/data/homeExams.ts (EXAM_DATES, checked against the official sites) or
 *   are quoted from an official notice that the date row links to (CLAT,
 *   CUET PG); everything else is the usual timeline in words, labelled as
 *   such, with a link to the official site.
 * - Pattern and eligibility describe recent years ("In recent years"); the
 *   page links the official site once, in a single short line, rather than
 *   repeating disclaimers in the copy.
 * - No invented cut-offs, fees, seat counts or admission promises.
 */

export interface GuideLink {
  label: string;
  to: string;
  detail?: string;
}

export interface GuideFaq {
  q: string;
  a: string;
}

export interface ExamGuide {
  slug: ExamGuideSlug;
  /** "NEET UG" */
  name: string;
  /** "National Eligibility cum Entrance Test (Undergraduate)" */
  fullName: string;
  /** Which "We help you get admission" strip to show (PredictorPartnerStrip); none for exams without one. */
  strip?: PredictorStripExam;
  /** Law colleges with a ProCounsel profile that accept this test (src/data/lawColleges.ts exam name). */
  lawExam?: string;
  /** Lead fields: the course and exam the callback is about. */
  leadCourse: string;
  leadExam: string;
  conductedBy: string;
  officialSite: { label: string; url: string };
  /** Browser title (the site name is appended) and meta description. */
  title: string;
  description: string;
  h1: string;
  /** The direct answer under the H1. */
  answer: string;
  overview: string[];
  /** Label / value rows for the key facts table. */
  facts: { label: string; value: string }[];
  eligibility: { intro: string; points: string[] };
  pattern: {
    intro: string;
    rows: { part: string; questions: string; marks: string }[];
    notes: string[];
  };
  /** A page listing the full syllabus, linked under the pattern. */
  syllabusPath?: string;
  /** A page of previous year papers, linked next to the syllabus. */
  pyqPath?: string;
  dates: {
    /**
     * Announced dates: from EXAM_DATES, or quoted from an official notice
     * linked in `source`. Empty when nothing is announced.
     */
    announced: { event: string; when: string; source?: string }[];
    /** The usual timeline, in words, when dates are not announced. */
    usual: string[];
  };
  acceptedBy: string[];
  cutoffs: string[];
  /** Predictors, cut-off tools and counselling pages for this exam. */
  tools: GuideLink[];
  faqs: GuideFaq[];
  /** Counselling and guide pages on this site for after the exam. */
  related: GuideLink[];
  /** When this guide was last checked, if later than the shared date on the page. */
  updated?: { iso: string; label: string };
}

const Y = ADMISSION_YEAR;

/** The announced dates we hold for an exam, from EXAM_DATES (homeExams.ts). */
function announced(name: string): { event: string; when: string }[] {
  const entry = EXAM_DATES.find((e) => e.name === name);
  if (!entry || !entry.start) return [];
  return [{ event: `${name} exam`, when: entry.long }];
}

const JEE_MAIN_DATES = announced(`JEE Main ${Y}`);

// CLAT and CUET PG name their cycle, so these stay fixed rather than following ADMISSION_YEAR.
const CLAT = "CLAT 2027";
const CLAT_EXAM_DAY = "Sunday, 6 December 2026";
/**
 * The objection window closes at 10 am IST on 11 December 2026. BUILD_DATE is
 * the build's UTC day, so deploy after 10 am IST on the 11th for the "closed"
 * wording (the prerendered HTML is fixed at build time).
 */
const CLAT_OBJECTIONS_OPEN = BUILD_DATE < "2026-12-11";
const CLAT_TOP = CLAT_CUTOFFS_2026.slice(0, 3)
  .map((e) => `${e.generalFinal} at ${e.nlu}`)
  .join(", ");
const CLAT_OBJECTIONS = "10 am, 9 December 2026 to 10 am, 11 December 2026";
const CUET_PG_DAYS = "2–5, 8–9, 12, 15–19, 24–25 and 29–31 March 2027";

/**
 * MH-CET Law: the State CET Cell's tentative schedule for CET 2027 (press note,
 * 16 November 2026) and its 2026-27 information brochures for the 5-year and
 * 3-year LLB CET (pattern, eligibility, fees).
 */
const MHCET_LAW_NOTICE = "https://cetcell.mahacet.org/wp-content/uploads/2026/11/DATES-OF-COMMENCEMENT-OF-MAHA-CET-2027-16-NOV-2026.pdf";
const MHCET_LAW_5_FIRST = "28–29 March 2027";
const MHCET_LAW_5_SECOND = "24 May 2027";
const MHCET_LAW_3 = "4–5 May 2027";

export const EXAM_GUIDES: ExamGuide[] = [
  {
    slug: "neet-ug",
    name: "NEET UG",
    fullName: "National Eligibility cum Entrance Test (Undergraduate)",
    strip: "neet",
    leadCourse: "Medical (MBBS/BDS)",
    leadExam: "NEET UG",
    conductedBy: "National Testing Agency (NTA)",
    officialSite: { label: "neet.nta.nic.in", url: "https://neet.nta.nic.in/" },
    title: `NEET UG ${Y}: Exam Pattern, Eligibility, Dates & Colleges`,
    description: `NEET UG ${Y} explained: who can apply, the exam pattern and marking, the usual timeline, MBBS and BDS colleges that admit through NEET, cut-offs and free NEET rank and college predictors.`,
    h1: `NEET UG ${Y}: Exam Pattern, Eligibility, Dates and Colleges`,
    answer: `NEET UG is the single national entrance test for MBBS, BDS and AYUSH courses in India, conducted by the National Testing Agency (NTA). In recent years it has been a 3-hour pen-and-paper test of 180 compulsory questions in Physics, Chemistry and Biology, for 720 marks, with 4 marks for a correct answer and 1 deducted for a wrong one. NEET UG ${Y} dates are not announced yet: check neet.nta.nic.in.`,
    overview: [
      "Every MBBS and BDS seat in India, in government, private and deemed universities, AIIMS and JIPMER included, is filled on NEET UG scores. AYUSH courses (BAMS, BHMS, BUMS, BSMS) use NEET too. There is no other entrance test for these courses.",
      "Your NEET score is only the first step. Seats are allotted in counselling: the Medical Counselling Committee (MCC) runs the 15% All India Quota and the central and deemed universities, and each state runs its own counselling for the 85% state quota and its private colleges. Many students are eligible for both, which is why the order of your choices matters as much as your rank.",
    ],
    facts: [
      { label: "Conducted by", value: "National Testing Agency (NTA)" },
      { label: "Courses", value: "MBBS, BDS, BAMS, BHMS, BUMS, BSMS and other courses that use NEET" },
      { label: "Mode", value: "Pen and paper (OMR answer sheet), in recent years" },
      { label: "Duration", value: "3 hours (180 minutes) in recent years" },
      { label: "Questions and marks", value: "180 compulsory questions, 720 marks, in recent years" },
      { label: "Marking", value: "+4 for a correct answer, −1 for a wrong one, 0 for unanswered" },
      { label: "How often", value: "Once a year" },
      { label: "Official site", value: "neet.nta.nic.in" },
    ],
    eligibility: {
      intro:
        "The rules are set by the National Medical Commission. In recent years they have been:",
      points: [
        "Age: at least 17 years on 31 December of the year of admission. There is no upper age limit at present.",
        "Qualification: Class 12 (or equivalent) passed, or appearing in the year of the exam, with Physics, Chemistry, Biology/Biotechnology and English.",
        "Class 12 marks: at least 50% in Physics, Chemistry and Biology together for General candidates, 45% for General-PwD and 40% for SC, ST and OBC candidates.",
        "To qualify in NEET itself you need at least the 50th percentile (General), 45th (General-PwD) or 40th (SC, ST, OBC). Qualifying makes you eligible for counselling; it is not a seat.",
        "There is no limit on the number of attempts at present.",
      ],
    },
    pattern: {
      intro: "The pattern in recent years:",
      rows: [
        { part: "Physics", questions: "45", marks: "180" },
        { part: "Chemistry", questions: "45", marks: "180" },
        { part: "Biology (Botany 45 + Zoology 45)", questions: "90", marks: "360" },
        { part: "Total", questions: "180", marks: "720" },
      ],
      notes: [
        "All questions are multiple choice with one correct option, and all are compulsory.",
        "A correct answer earns 4 marks; a wrong answer costs 1 mark; an unanswered question scores 0.",
        "The syllabus is set by the National Medical Commission and is based on Class 11 and 12 Physics, Chemistry and Biology.",
        "The exam is offered in English, Hindi and several regional languages.",
      ],
    },
    dates: {
      announced: announced(`NEET UG ${Y}`),
      usual: [
        "Registration on neet.nta.nic.in usually opens around February and runs for about a month.",
        "The exam is usually held on one day in early May, in a single afternoon shift.",
        "The provisional answer key usually follows within a few weeks, and the result has usually been declared in June.",
        "MCC and state counselling usually begin in July or August, with several rounds running into the autumn.",
      ],
    },
    acceptedBy: [
      "NEET UG is accepted for every MBBS and BDS seat in India: government medical colleges, private colleges, deemed universities and central institutions such as AIIMS and JIPMER. AYUSH colleges (BAMS, BHMS, BUMS, BSMS) also admit on NEET scores.",
      "Seats are allotted through counselling: MCC for the 15% All India Quota in government colleges and for deemed and central universities, and the state counselling authority for the 85% state quota and private colleges in that state.",
    ],
    cutoffs: [
      "There are two kinds of NEET cut-off. The qualifying cut-off (a percentile) decides who is eligible for counselling. The closing rank of each college, round and category decides who actually gets a seat there, and that changes every year.",
      "Our NEET cut-off tool lists round-wise closing ranks and scores for MBBS and BDS colleges, All India and state quota, for every category from recent years. Use it with the college predictor to see where your rank has been admitted before.",
    ],
    tools: [
      { label: "NEET rank predictor", to: "/neet-rank-predictor", detail: "Your expected All-India rank from your marks" },
      { label: "NEET college predictor", to: "/neet-college-predictor", detail: "MBBS and BDS colleges for your rank" },
      { label: "NEET cut-offs", to: "/neet-cutoffs", detail: "Round-wise closing ranks by college" },
      { label: "NEET state counselling", to: "/neet-counselling", detail: "MCC and every state's authority" },
      { label: "MBBS colleges in India", to: "/mbbs-colleges", detail: "Colleges and seats state by state" },
    ],
    faqs: [
      {
        q: `When is NEET UG ${Y}?`,
        a: `NTA has not announced the NEET UG ${Y} date yet. In recent years the exam has been held on one day in early May, with registration around February. Check neet.nta.nic.in for the official notice.`,
      },
      {
        q: "How many questions are there in NEET UG, and is there negative marking?",
        a: "In recent years NEET UG has had 180 compulsory questions for 720 marks: 45 in Physics, 45 in Chemistry and 90 in Biology. A correct answer earns 4 marks and a wrong answer costs 1 mark.",
      },
      {
        q: "Is there an age limit or attempt limit for NEET UG?",
        a: "You must be at least 17 years old on 31 December of the year of admission. There is no upper age limit and no limit on attempts at present; check the current information bulletin in case the rules change.",
      },
      {
        q: "Which colleges accept NEET UG?",
        a: "Every MBBS and BDS college in India, including AIIMS, JIPMER, government, private and deemed universities, plus AYUSH colleges. Seats are allotted through MCC counselling (All India Quota, deemed and central universities) and state counselling (state quota and private colleges).",
      },
      {
        q: "What NEET score do I need for a government MBBS seat?",
        a: "There is no fixed score: it depends on your category, state, the quota and the year. Look up recent closing ranks for the colleges you want in our NEET cut-off tool, then check your options with the NEET college predictor.",
      },
      {
        q: "Does ProCounsel help with NEET counselling?",
        a: "Yes. Our medical counsellors help you understand MCC and state counselling, build your choice list and avoid common mistakes. The call is free; admission decisions are always made by the counselling authority and the college.",
      },
    ],
    related: [
      { label: "Medical counselling", to: "/medical-counselling" },
      { label: "NEET state counselling guide", to: "/neet-counselling" },
      { label: "Admission deadlines", to: "/admissions/deadlines" },
      { label: "All free predictors", to: "/predictors" },
    ],
  },
  {
    slug: "jee-main",
    name: "JEE Main",
    fullName: "Joint Entrance Examination (Main)",
    strip: "jee",
    leadCourse: "Engineering Counselling",
    leadExam: "JEE Main",
    conductedBy: "National Testing Agency (NTA)",
    officialSite: { label: "jeemain.nta.nic.in", url: "https://jeemain.nta.nic.in/" },
    title: `JEE Main ${Y}: Exam Dates, Pattern, Eligibility & Colleges`,
    description: `JEE Main ${Y}: session dates as announced by NTA, eligibility, the Paper 1 pattern and marking, NITs, IIITs and other colleges that admit through JEE Main, cut-offs and free JEE predictors.`,
    h1: `JEE Main ${Y}: Exam Dates, Pattern, Eligibility and Colleges`,
    answer: `JEE Main is the national engineering entrance test conducted by NTA in two sessions a year. Its Paper 1 (B.E./B.Tech) is the route into NITs, IIITs and other centrally funded institutes through JoSAA, and the qualifying test for JEE Advanced.${JEE_MAIN_DATES.length ? ` NTA has announced Session 1 of JEE Main ${Y} for ${JEE_MAIN_DATES[0].when.replace(/^Session 1: /, "")}.` : ` JEE Main ${Y} dates are not announced yet: check jeemain.nta.nic.in.`}`,
    overview: [
      "JEE Main has three papers: Paper 1 for B.E./B.Tech, Paper 2A for B.Arch and Paper 2B for B.Planning. This guide is about Paper 1, which most students take.",
      "It is held in two sessions, usually in January and April. You can take one or both; if you take both, your better NTA score counts for the rank list.",
      "Your JEE Main rank decides your options in JoSAA counselling for NITs, IIITs and GFTIs, and many state counselling processes and private universities also use it. Students who clear the cut-off can register for JEE Advanced, the route into the IITs.",
    ],
    facts: [
      { label: "Conducted by", value: "National Testing Agency (NTA)" },
      { label: "Sessions", value: "Two a year, usually January and April" },
      { label: "Mode", value: "Computer-based test" },
      { label: "Duration", value: "3 hours (Paper 1)" },
      { label: "Questions and marks", value: "75 questions, 300 marks (Paper 1, recent sessions)" },
      { label: "Marking", value: "+4 for a correct answer, −1 for a wrong one, 0 for unanswered" },
      { label: "Result", value: "NTA score (percentile); All India Rank after the last session" },
      { label: "Official site", value: "jeemain.nta.nic.in" },
    ],
    eligibility: {
      intro: "In recent years:",
      points: [
        "Qualification: Class 12 (or equivalent) passed, or appearing in the year of the exam. For B.E./B.Tech admission, Physics and Mathematics are compulsory, with one of Chemistry, Biology, Biotechnology or a technical vocational subject.",
        "Attempts: JEE Main can be taken in the year of passing Class 12 and the next two years, so in three consecutive years, with both sessions in each year.",
        "Age: there is no age limit for JEE Main; the institutes' own rules apply at admission.",
        "For NITs, IIITs and GFTIs through JoSAA you also need at least 75% in Class 12 (65% for SC and ST), or to be in the top 20 percentile of your board.",
      ],
    },
    pattern: {
      intro: "Paper 1 (B.E./B.Tech) in recent sessions:",
      rows: [
        { part: "Physics (20 MCQ + 5 numerical)", questions: "25", marks: "100" },
        { part: "Chemistry (20 MCQ + 5 numerical)", questions: "25", marks: "100" },
        { part: "Mathematics (20 MCQ + 5 numerical)", questions: "25", marks: "100" },
        { part: "Total", questions: "75", marks: "300" },
      ],
      notes: [
        "Every question is compulsory. There is no longer a choice of numerical questions.",
        "A correct answer earns 4 marks and a wrong answer costs 1 mark, for numerical questions as well as multiple choice.",
        "Scores are normalised across shifts and reported as NTA percentiles.",
      ],
    },
    syllabusPath: JEE_MAIN_SYLLABUS_PATH,
    pyqPath: JEE_MAIN_PYQ_PATH,
    dates: {
      announced: JEE_MAIN_DATES,
      usual: [
        "Session 1 is usually held in late January, with registration from about November.",
        "Session 2 is usually held in April, with its own registration window after the Session 1 result.",
        "The final NTA scores and All India Ranks usually come out in late April, followed by JEE Advanced registration for those who qualify.",
        "JoSAA counselling for NITs, IIITs and GFTIs usually begins in June, after the JEE Advanced result.",
      ],
    },
    acceptedBy: [
      "Through JoSAA (and CSAB special rounds), JEE Main ranks fill B.Tech seats at the National Institutes of Technology (NITs), Indian Institutes of Information Technology (IIITs) and other Government Funded Technical Institutes (GFTIs).",
      "Several states fill some or all of their engineering seats on JEE Main ranks, and many private universities accept JEE Main scores for admission or scholarships. Each college publishes which exams it accepts.",
    ],
    cutoffs: [
      "JEE Main has two kinds of cut-off. The qualifying cut-off (a percentile, by category) decides who can register for JEE Advanced. The JoSAA opening and closing ranks decide which institute and branch you can get, and they change every year and every round.",
      "Use our JEE Main rank predictor to turn your expected marks into an expected rank, then the JEE Main college predictor (marks or percentile) to see the NITs, IIITs and GFTIs that rank reached in JoSAA 2026.",
    ],
    tools: [
      { label: "JEE Main rank predictor", to: "/jee-rank-predictor", detail: "Your expected rank from your marks" },
      { label: "JEE Main college predictor", to: "/jee-college-predictor", detail: "NITs, IIITs and GFTIs by marks or percentile" },
      { label: "JEE Main 2027 admit card", to: "/jee-main-2027-admit-card", detail: "City slip and admit card dates, what to carry" },
      { label: "JEE Main 2027 answer key", to: "/jee-main-2027-answer-key", detail: "Session 1 shift-wise key and objections" },
      { label: "JEE Main marks vs percentile", to: "/jee-main-marks-vs-percentile", detail: "Percentile and rank for your marks" },
      { label: "JEE Main score calculator", to: "/jee-main-score-calculator", detail: "Marks, percentile and rank from your answers" },
      { label: "JEE Main shift-wise percentile predictor", to: "/jee-main-shift-wise-percentile-predictor", detail: "Percentile for your marks in your own shift" },
      { label: "JEE counselling guide", to: "/jee-counselling", detail: "JoSAA, CSAB and state counselling" },
      { label: "Engineering colleges", to: "/colleges", detail: "Verified college profiles" },
    ],
    faqs: [
      {
        q: `When is JEE Main ${Y}?`,
        a: JEE_MAIN_DATES.length
          ? `NTA has announced Session 1 of JEE Main ${Y} for ${JEE_MAIN_DATES[0].when.replace(/^Session 1: /, "")}. Session 2 is usually held in April. Check jeemain.nta.nic.in for the latest notice and your admit card.`
          : `NTA has not announced JEE Main ${Y} dates yet. Session 1 is usually held in late January and Session 2 in April. Check jeemain.nta.nic.in for the official notice.`,
      },
      {
        q: "How many questions are there in JEE Main Paper 1?",
        a: "In recent sessions Paper 1 has had 75 compulsory questions for 300 marks: 25 each in Physics, Chemistry and Mathematics (20 multiple choice and 5 numerical in each). A correct answer earns 4 marks and a wrong answer costs 1 mark.",
      },
      {
        q: "How many times can I take JEE Main?",
        a: "In three consecutive years (the year you pass Class 12 and the next two), with up to two sessions in each year. Your better session score counts.",
      },
      {
        q: "Is 75% in Class 12 required for JEE Main?",
        a: "Not to sit the exam. It is needed for admission to NITs, IIITs and GFTIs through JoSAA: at least 75% in Class 12 (65% for SC and ST), or a place in the top 20 percentile of your board.",
      },
      {
        q: "Which colleges can I get through JEE Main?",
        a: "NITs, IIITs and GFTIs through JoSAA and CSAB, engineering colleges in states that use JEE Main ranks, and many private universities. Our JEE college predictor shows the NITs, IIITs and GFTIs your rank reached in JoSAA 2026.",
      },
      {
        q: "What is the difference between JEE Main and JEE Advanced?",
        a: "JEE Main is the national test for NITs, IIITs and GFTIs, open to every eligible student. JEE Advanced is the IIT entrance test, open only to the top JEE Main candidates.",
      },
    ],
    related: [
      { label: "JEE Advanced guide", to: "/exams/jee-advanced" },
      { label: "JEE counselling", to: "/jee-counselling" },
      { label: "Engineering counselling", to: "/engineering-counselling" },
      { label: "All free predictors", to: "/predictors" },
    ],
  },
  {
    slug: "jee-advanced",
    name: "JEE Advanced",
    fullName: "Joint Entrance Examination (Advanced)",
    strip: "jee",
    leadCourse: "Engineering Counselling",
    leadExam: "JEE Advanced",
    conductedBy: "One of the IITs, in rotation, for the Joint Admission Board",
    officialSite: { label: "jeeadv.ac.in", url: "https://jeeadv.ac.in/" },
    title: `JEE Advanced ${Y}: Eligibility, Exam Pattern, Dates & IITs`,
    description: `JEE Advanced ${Y}: who can register after JEE Main, the two-paper format, attempt and age rules, the usual timeline, and how IIT seats are allotted through JoSAA.`,
    h1: `JEE Advanced ${Y}: Eligibility, Exam Pattern, Dates and IITs`,
    answer: `JEE Advanced is the entrance test for the IITs. Only the top candidates in JEE Main Paper 1 can register. It has two compulsory 3-hour papers, each covering Physics, Chemistry and Mathematics, and IIT seats are then allotted on JEE Advanced ranks through JoSAA. JEE Advanced ${Y} dates are not announced yet: check jeeadv.ac.in.`,
    overview: [
      "JEE Advanced is organised each year by one of the IITs, in rotation, on behalf of the Joint Admission Board. That IIT publishes the information brochure, the syllabus and the dates on jeeadv.ac.in.",
      "The exam is known for changing its question types and marking from year to year, so past papers are good practice but not a guide to the exact format. Both papers are compulsory, and your rank comes from the total of the two.",
      "IIT seats are allotted through JoSAA, together with NIT, IIIT and GFTI seats (which use JEE Main ranks), so most students fill one choice list covering both.",
    ],
    facts: [
      { label: "Organised by", value: "One of the IITs each year, for the Joint Admission Board" },
      { label: "Who can register", value: "Top JEE Main Paper 1 candidates (about 2.5 lakh in recent years)" },
      { label: "Papers", value: "Two compulsory papers, 3 hours each" },
      { label: "Subjects", value: "Physics, Chemistry and Mathematics in each paper" },
      { label: "Mode", value: "Computer-based test" },
      { label: "Question types and marking", value: "Change from year to year; set out in that year's brochure and paper" },
      { label: "Admission", value: "IITs through JoSAA" },
      { label: "Official site", value: "jeeadv.ac.in" },
    ],
    eligibility: {
      intro: "In recent years:",
      points: [
        "JEE Main: you must be among the top candidates in JEE Main Paper 1 (B.E./B.Tech), about 2.5 lakh in recent years, split by category.",
        "Attempts: a limited number of attempts in consecutive years (two in recent years). Check the brochure for your year.",
        "Age: a cut-off date of birth (born on or after 1 October of the year 25 years before the exam in recent years), with five years' relaxation for SC, ST and PwD candidates.",
        "Class 12: for IIT admission, at least 75% in Class 12 (65% for SC, ST and PwD), or a place in the top 20 percentile of your board.",
        "Candidates who have already accepted an IIT seat are generally not eligible again.",
      ],
    },
    pattern: {
      intro: "The format in recent years:",
      rows: [
        { part: "Paper 1: Physics, Chemistry, Mathematics", questions: "Varies by year", marks: "Varies by year" },
        { part: "Paper 2: Physics, Chemistry, Mathematics", questions: "Varies by year", marks: "Varies by year" },
      ],
      notes: [
        "Both papers are compulsory and 3 hours long; your rank is based on the total of both.",
        "Questions mix single-correct and multiple-correct choices, numerical answers and matching types, with partial and negative marking for some types. The mix changes every year.",
        "You need a minimum in each subject as well as in total to be included in the rank list.",
      ],
    },
    dates: {
      announced: announced(`JEE Advanced ${Y}`),
      usual: [
        "Registration usually opens shortly after the final JEE Main result, around late April or early May.",
        "The exam is usually held on a Sunday in late May or early June, with Paper 1 in the morning and Paper 2 in the afternoon.",
        "The result usually comes out in early June, and JoSAA counselling for IITs, NITs, IIITs and GFTIs begins straight after.",
      ],
    },
    acceptedBy: [
      "JEE Advanced ranks are used for B.Tech, BS and dual-degree seats at all the Indian Institutes of Technology (IITs), allotted through JoSAA.",
      "A few other institutes (for example IISc Bengaluru, the IISERs and IIST) also consider JEE Advanced ranks through their own admission processes. Each institute's site has the details.",
    ],
    cutoffs: [
      "There are two kinds of JEE Advanced cut-off: the minimum subject and total marks to get a rank at all, and the JoSAA opening and closing ranks for each IIT, branch and category, which change every year and round.",
      "Our JEE tools work on JEE Main ranks: use them to see your NIT, IIIT and GFTI options, which go into the same JoSAA choice list as the IITs.",
    ],
    tools: [
      { label: "JEE Main college predictor", to: "/jee-college-predictor", detail: "NIT, IIIT and GFTI options for your JEE Main rank" },
      { label: "JEE Main rank predictor", to: "/jee-rank-predictor", detail: "Your JEE Main rank from your marks" },
      { label: "JEE counselling guide", to: "/jee-counselling", detail: "JoSAA choice filling, round by round" },
      { label: "JEE Main guide", to: "/exams/jee-main", detail: "The qualifying exam" },
    ],
    faqs: [
      {
        q: `When is JEE Advanced ${Y}?`,
        a: `The JEE Advanced ${Y} date is not announced yet. In recent years the exam has been held on a Sunday in late May or early June, after the JEE Main results. Check jeeadv.ac.in for the official schedule.`,
      },
      {
        q: "Who can take JEE Advanced?",
        a: "Only the top candidates in JEE Main Paper 1 (about 2.5 lakh in recent years, by category) who also meet the age, attempt and Class 12 rules in that year's information brochure.",
      },
      {
        q: "How many attempts are allowed for JEE Advanced?",
        a: "A limited number in consecutive years: two in recent years. The brochure for your year is the final word.",
      },
      {
        q: "What is the JEE Advanced exam pattern?",
        a: "Two compulsory 3-hour computer-based papers, each with Physics, Chemistry and Mathematics. The number and types of questions and the marking scheme change every year.",
      },
      {
        q: "How are IIT seats allotted?",
        a: "Through JoSAA, on your JEE Advanced rank, category and choices. JoSAA also allots NIT, IIIT and GFTI seats on JEE Main ranks, so one choice list covers all of them.",
      },
    ],
    related: [
      { label: "JEE Main guide", to: "/exams/jee-main" },
      { label: "JEE counselling", to: "/jee-counselling" },
      { label: "Engineering counselling", to: "/engineering-counselling" },
      { label: "All free predictors", to: "/predictors" },
    ],
  },
  {
    slug: "mht-cet",
    name: "MHT-CET",
    fullName: "Maharashtra Common Entrance Test",
    strip: "mhtcet",
    leadCourse: "Engineering Counselling",
    leadExam: "MHT CET",
    conductedBy: "State Common Entrance Test Cell, Maharashtra",
    officialSite: { label: "cetcell.mahacet.org", url: "https://cetcell.mahacet.org/" },
    title: `MHT-CET ${Y}: Exam Pattern, Eligibility, Dates & Colleges`,
    description: `MHT-CET ${Y} (PCM) explained: eligibility, the paper pattern and marking, the usual timeline, engineering colleges in Maharashtra that admit through CAP, cut-offs and a free MHT-CET college predictor.`,
    h1: `MHT-CET ${Y}: Exam Pattern, Eligibility, Dates and Colleges`,
    answer: `MHT-CET is Maharashtra's entrance test for engineering, pharmacy and agriculture degrees, conducted by the State CET Cell. The PCM group has two papers: Mathematics (50 questions, 100 marks) and Physics with Chemistry (100 questions, 100 marks), 90 minutes each, with no negative marking. Seats are then allotted through CAP counselling. MHT-CET ${Y} dates are not announced yet: check cetcell.mahacet.org.`,
    overview: [
      "MHT-CET is held in two groups: PCM (Physics, Chemistry, Mathematics) for engineering and technology, and PCB (Physics, Chemistry, Biology) for pharmacy, agriculture and allied courses. Students who want both take both groups.",
      "The test runs over several days and shifts, so scores are normalised and reported as percentiles. Your percentile, category and home-university status then decide your CAP options.",
      "Engineering seats in Maharashtra are filled through the Centralised Admission Process (CAP) run by the CET Cell. Most seats are for Maharashtra candidates; the All India seats can be filled through MHT-CET or JEE Main.",
    ],
    facts: [
      { label: "Conducted by", value: "State Common Entrance Test Cell, Maharashtra" },
      { label: "Groups", value: "PCM (engineering) and PCB (pharmacy, agriculture and allied)" },
      { label: "Mode", value: "Computer-based test, over several days and shifts" },
      { label: "Duration", value: "180 minutes for PCM (two papers of 90 minutes)" },
      { label: "Questions and marks", value: "150 questions, 200 marks (PCM)" },
      { label: "Negative marking", value: "None" },
      { label: "Result", value: "Normalised percentile" },
      { label: "Official site", value: "cetcell.mahacet.org" },
    ],
    eligibility: {
      intro: "For B.E./B.Tech admission through CAP, in recent years:",
      points: [
        "Class 12 (HSC or equivalent) passed, or appearing, with Physics and Mathematics compulsory and one of Chemistry, Biotechnology, Biology or a technical vocational subject, and English.",
        "At least 45% in those subjects together (40% for backward-class, EWS and PwD candidates from Maharashtra).",
        "A score in MHT-CET (or, for the All India seats, JEE Main).",
        "There is no age limit. Maharashtra, All India and minority seats have their own domicile and document rules, set out in the CET Cell's information brochure each year.",
      ],
    },
    pattern: {
      intro: "The PCM group in recent years:",
      rows: [
        { part: "Paper 1: Mathematics (2 marks a question)", questions: "50", marks: "100" },
        { part: "Paper 2: Physics (1 mark a question)", questions: "50", marks: "50" },
        { part: "Paper 2: Chemistry (1 mark a question)", questions: "50", marks: "50" },
        { part: "Total", questions: "150", marks: "200" },
      ],
      notes: [
        "Each paper is 90 minutes; Mathematics and Physics-with-Chemistry are timed separately.",
        "All questions are multiple choice and there is no negative marking, so attempt every question.",
        "Questions follow the Maharashtra State Board syllabus, with roughly 20% from Class 11 and 80% from Class 12.",
      ],
    },
    dates: {
      announced: announced(`MHT-CET ${Y}`),
      usual: [
        "Registration on the CET Cell portal usually opens around the start of the year and runs for several weeks.",
        "The PCM and PCB groups are usually held in April and May, over several days and shifts.",
        "The result has usually been declared in June.",
        "CAP registration, the merit lists and the option form usually follow from late June or July, with several CAP rounds.",
      ],
    },
    acceptedBy: [
      "MHT-CET percentiles are used for B.E./B.Tech seats at government, aided and private unaided engineering colleges across Maharashtra, through CAP rounds, including well-known institutes such as COEP Technological University and VJTI.",
      "Some institutes, including deemed and private universities, run their own admissions and may accept MHT-CET, JEE Main or their own test. Each college publishes which exams it accepts.",
    ],
    cutoffs: [
      "MHT-CET cut-offs are the CAP closing percentiles, published by the CET Cell for every college, branch, category and round. They change every year and every round, so treat past years as a guide, not a promise.",
      "Our MHT-CET college predictor shows the colleges and branches your percentile has reached in recent CAP rounds, and our option form service helps you order them before you lock your choices.",
    ],
    tools: [
      { label: "MHT-CET college predictor", to: "/mhtcet-college-predictor", detail: "Colleges and branches for your percentile" },
      { label: "MHT-CET option form help", to: "/mhtcet-option-form-filling", detail: "Your CAP choice list, reviewed" },
      { label: "MHT-CET counselling guide", to: "/mht-cet-counselling", detail: "CAP rounds step by step" },
      { label: "Engineering colleges", to: "/colleges", detail: "Verified college profiles" },
    ],
    faqs: [
      {
        q: `When is MHT-CET ${Y}?`,
        a: `The MHT-CET ${Y} dates are not announced yet. In recent years the PCM and PCB groups have been held in April and May over several days, with registration from around the start of the year. Check cetcell.mahacet.org for the official schedule.`,
      },
      {
        q: "Is there negative marking in MHT-CET?",
        a: "No. MHT-CET has no negative marking, so it is worth attempting every question.",
      },
      {
        q: "What is the MHT-CET PCM exam pattern?",
        a: "Two papers of 90 minutes each: Mathematics with 50 questions at 2 marks each (100 marks), and Physics and Chemistry with 50 questions each at 1 mark (100 marks). 150 questions and 200 marks in total.",
      },
      {
        q: "Can I get admission in Maharashtra through JEE Main instead of MHT-CET?",
        a: "Only for the All India seats, and at institutes that run their own admissions. Most CAP seats for Maharashtra candidates are filled on MHT-CET percentiles.",
      },
      {
        q: "What MHT-CET percentile do I need for a good college?",
        a: "It depends on the college, branch, category, home university and round, and closing percentiles change every year. Check recent CAP closing percentiles in our MHT-CET college predictor.",
      },
      {
        q: "Does ProCounsel help with the CAP option form?",
        a: "Yes. Our counsellors review your option form and help you order colleges and branches before you lock it. Admission decisions are always made through CAP and by the college.",
      },
    ],
    related: [
      { label: "MHT-CET counselling", to: "/mht-cet-counselling" },
      { label: "Engineering counselling", to: "/engineering-counselling" },
      { label: "JEE Main guide", to: "/exams/jee-main" },
      { label: "All free predictors", to: "/predictors" },
    ],
  },
  {
    slug: "clat",
    name: "CLAT",
    fullName: "Common Law Admission Test",
    lawExam: "CLAT",
    leadCourse: "Law",
    leadExam: "CLAT",
    conductedBy: "Consortium of National Law Universities",
    officialSite: { label: "consortiumofnlus.ac.in", url: "https://consortiumofnlus.ac.in/clat-2027/" },
    title: `${CLAT}: Answer Key, Exam Pattern, Eligibility, NLUs`,
    description: `${CLAT} explained: the provisional answer key and objections, exam pattern and marking, eligibility, the 26 National Law Universities that admit through CLAT, counselling, and other law colleges that accept CLAT.`,
    h1: `${CLAT}: Answer Key, Exam Pattern, Eligibility and NLUs`,
    answer: `CLAT is the entrance test for the 5-year integrated LLB and the LLM at 26 National Law Universities, run by the Consortium of NLUs. ${CLAT} was held on ${CLAT_EXAM_DAY} as a 2-hour pen-and-paper test of 120 questions, with 0.25 marks deducted for each wrong answer. ${
      CLAT_OBJECTIONS_OPEN
        ? `The provisional answer keys are out, and objections can be raised from ${CLAT_OBJECTIONS} through the CLAT login.`
        : `The provisional answer keys are out and the objection window (${CLAT_OBJECTIONS}) has closed; the final answer key and the result are awaited, with no date announced yet.`
    }`,
    updated: { iso: "2026-12-10", label: "10 Dec 2026" },
    overview: [
      "The Consortium of National Law Universities runs one test, CLAT, for admission to the 5-year integrated LLB (UG) and the 1-year LLM (PG) at its 26 member NLUs, from NLSIU Bengaluru and NALSAR Hyderabad to the newer NLUs. Several private law schools also accept CLAT scores in their own admission process.",
      "Your CLAT score is only the first step. NLU seats are allotted through the Consortium's centralised counselling, round by round, using your rank, category, domicile and the order in which you list the NLUs. NRI, NRI-sponsored and foreign-national seats are not allotted by the Consortium; those go to each NLU directly.",
    ],
    facts: [
      { label: "Conducted by", value: "Consortium of National Law Universities" },
      { label: "Courses", value: "5-year integrated LLB (UG) and LLM (PG) at 26 NLUs" },
      { label: "Mode", value: "Offline: pen and paper, with an OMR answer sheet" },
      { label: "Duration", value: "2 hours, 2 pm to 4 pm (2 hours 40 minutes for eligible PwD candidates)" },
      { label: "Questions and marks", value: "120 multiple-choice questions, 1 mark each (120 marks)" },
      { label: "Marking", value: "+1 for a correct answer, −0.25 for a wrong one, 0 for unanswered" },
      { label: `Application fee (${CLAT})`, value: "₹4,000 (General, OBC); ₹3,500 (SC, ST, BPL, PwD)" },
      { label: "How often", value: "Once a year" },
      { label: "Official site", value: "consortiumofnlus.ac.in" },
    ],
    eligibility: {
      intro: `The Consortium's rules for ${CLAT}:`,
      points: [
        "UG (5-year LLB): Class 12 or equivalent passed with at least 45% marks, or 40% for SC, ST and PwD candidates. Students taking Class 12 in the year of admission may apply but must show they passed at admission.",
        "PG (LLM): an LL.B. degree or equivalent with at least 50% marks, or 45% for SC, ST and PwD candidates. Final-year students may apply.",
        "There is no upper age limit for UG or PG.",
        "Indian nationals, NRIs, PIOs and OCI card holders may take CLAT. Foreign nationals cannot; they apply to the NLUs directly.",
      ],
    },
    pattern: {
      intro: `${CLAT} UG paper (question booklet, Set A). The Consortium's format gives each section a range, for example 28 to 32 questions for Legal Reasoning.`,
      rows: [
        { part: "English Language", questions: "24", marks: "24" },
        { part: "Current Affairs, including General Knowledge", questions: "28", marks: "28" },
        { part: "Legal Reasoning", questions: "32", marks: "32" },
        { part: "Logical Reasoning", questions: "24", marks: "24" },
        { part: "Quantitative Techniques", questions: "12", marks: "12" },
        { part: "Total", questions: "120", marks: "120" },
      ],
      notes: [
        "Every question is multiple choice and carries 1 mark. A wrong answer costs 0.25 marks; an unanswered question scores 0.",
        "Ties are broken by the higher Legal Reasoning (legal aptitude) score, then by age (older first), then by a computerised draw of lots.",
        "The LLM paper also has 120 multiple-choice questions in 2 hours, on Constitutional Law and other areas of law such as Jurisprudence, Contract, Torts, Criminal Law and Company Law. There is no essay section.",
      ],
    },
    dates: {
      announced: [
        { event: `${CLAT} exam (held)`, when: CLAT_EXAM_DAY, source: "https://consortiumofnlus.ac.in/clat-2027/notifications/Press_Release_CLAT_2027.pdf" },
        { event: "Provisional answer keys and question booklets published", when: "9 December 2026, 10 am", source: "https://s3.ap-south-1.amazonaws.com/files2027.consortiumofnlus.ac.in/sites/consortiumofnlus.ac.in/entity-uploads/notification/attachment/Attachment_e45ec3b79ed04b9889e77c41536e429c_84196.pdf" },
        { event: "Objections to the answer key (₹500 each, refunded if upheld)", when: CLAT_OBJECTIONS, source: "https://s3.ap-south-1.amazonaws.com/files2027.consortiumofnlus.ac.in/sites/consortiumofnlus.ac.in/entity-uploads/notification/attachment/Attachment_e45ec3b79ed04b9889e77c41536e429c_84196.pdf" },
      ],
      usual: [
        "The Consortium has not announced the dates of the final answer key or the result yet; both are published on consortiumofnlus.ac.in.",
        "Its FAQ says counselling will be held in December or January. Registration dates, the counselling fee and the number of rounds are not announced yet.",
        "NLU seats are offered in provisional allotment lists over several rounds. In recent cycles, candidates paid a counselling fee (adjusted against the university fee) and chose to freeze, float or exit after each allotment.",
      ],
    },
    acceptedBy: [
      "All 26 National Law Universities in the Consortium admit through CLAT: NLSIU Bengaluru, NALSAR Hyderabad, NLIU Bhopal, WBNUJS Kolkata, NLU Jodhpur, HNLU Raipur, GNLU Gandhinagar, RMLNLU Lucknow, RGNUL Punjab, CNLU Patna, NUALS Kochi, NLU Odisha, NUSRL Ranchi, NLUJA Assam, DSNLU Visakhapatnam, TNNLU Tiruchirappalli, MNLU Mumbai, MNLU Nagpur, MNLU Chhatrapati Sambhajinagar, HPNLU Shimla, DNLU Jabalpur, DBRANLU Sonepat, NLU Tripura, RPNLU Prayagraj, IIULER Goa and NLU Meghalaya.",
      "Private law schools set their own process, and several of them accept a CLAT score. These law colleges on ProCounsel accept CLAT, with verified fees and seats on each profile:",
    ],
    cutoffs: [
      "CLAT cut-offs are the closing ranks in each NLU's allotment lists, which the Consortium publishes round by round during counselling. They depend on your category, domicile, the NLU and the round, and they change every year.",
      `Our CLAT cut-off page lists the ${CLAT_CUTOFF_YEAR} closing ranks at ${new Set(CLAT_CUTOFFS_2026.map((e) => e.nlu)).size} NLUs, for General and every category, from the Consortium's own allotment lists. The General closing ranks in the final list were ${CLAT_TOP}.`,
      "ProCounsel does not publish a CLAT rank or college predictor. A counsellor can help you read the allotment lists and order your NLU preferences.",
    ],
    tools: [
      { label: "CLAT cut-offs 2026", to: "/clat-cutoff", detail: "NLU-wise closing ranks, every category" },
      { label: "Law colleges in India", to: "/law-colleges", detail: "Fees, seats and the tests each one accepts" },
      { label: "MNLU Mumbai", to: "/law-colleges/mnlu-mumbai", detail: "Fees, seats and CLAT admission" },
      { label: "MNLU Nagpur", to: "/law-colleges/mnlu-nagpur", detail: "Fees, seats and CLAT admission" },
      { label: "RMLNLU Lucknow", to: "/law-colleges/rmlnlu-lucknow", detail: "Fees, seats and CLAT admission" },
      { label: "NUSRL Ranchi", to: "/law-colleges/nusrl-ranchi", detail: "Fees, seats and CLAT admission" },
    ],
    faqs: [
      {
        q: `When was ${CLAT} held, and is the answer key out?`,
        a: `${CLAT} was held on ${CLAT_EXAM_DAY}. The Consortium published the provisional answer keys and question booklets on 9 December 2026, 10 am, ${
          CLAT_OBJECTIONS_OPEN ? `and objections can be raised from ${CLAT_OBJECTIONS}.` : `and objections were accepted from ${CLAT_OBJECTIONS}.`
        }`,
      },
      {
        q: "When is the CLAT 2027 result?",
        a: "The Consortium has not announced a result date yet. The final answer key and the result will be published on consortiumofnlus.ac.in, and counselling registration follows the result.",
      },
      {
        q: "What was the CLAT cut-off last year?",
        a: `In the ${CLAT_CUTOFF_YEAR} final allotment list, the General closing ranks were ${CLAT_TOP}. Our CLAT cut-off page has every NLU and category, with links to the Consortium's lists.`,
      },
      {
        q: "How do I raise an objection to the CLAT answer key?",
        a: "Log in to the CLAT portal on consortiumofnlus.ac.in and submit the objection there, with your reasons. Each objection costs ₹500, refunded if the objection is upheld. Objections sent any other way are not considered.",
      },
      {
        q: "How many questions are in CLAT, and is there negative marking?",
        a: "The UG paper has 120 multiple-choice questions in 2 hours, 1 mark each, across English, Current Affairs, Legal Reasoning, Logical Reasoning and Quantitative Techniques. A wrong answer costs 0.25 marks.",
      },
      {
        q: "Is there an age limit for CLAT?",
        a: "No. There is no upper age limit for UG or PG. For UG you need Class 12 with at least 45% (40% for SC, ST and PwD); for the LLM, an LL.B. with at least 50% (45% for SC, ST and PwD).",
      },
      {
        q: "Which colleges accept CLAT scores?",
        a: "All 26 National Law Universities in the Consortium admit through CLAT counselling. Several private law schools also accept CLAT in their own process, such as Manipal Law School Bengaluru, MUJ, BITS Law School and NMIMS Kirit P. Mehta School of Law.",
      },
      {
        q: "When is CLAT counselling?",
        a: "The Consortium's FAQ says counselling will be held in December or January. The registration dates, counselling fee and number of rounds are not announced yet; check consortiumofnlus.ac.in.",
      },
      {
        q: "Does ProCounsel help with CLAT counselling?",
        a: "Yes. A ProCounsel counsellor can help you understand the counselling rules, order your NLU preferences and compare private law schools that accept CLAT. The call is free; seats are allotted only by the Consortium and the colleges.",
      },
    ],
    related: [
      { label: "Law colleges in India", to: "/law-colleges" },
      { label: "Search law colleges", to: "/colleges?stream=law" },
      { label: "MH-CET Law guide", to: "/exams/mh-cet-law" },
      { label: "CUET UG guide", to: "/exams/cuet-ug" },
      { label: "Law counselling", to: "/law-counselling" },
    ],
  },
  {
    slug: "mh-cet-law",
    name: "MH-CET Law",
    fullName: "Maharashtra Common Entrance Test for Law (MAH-LL.B. 5 Yrs and 3 Yrs CET)",
    lawExam: "MH-CET Law",
    leadCourse: "Law",
    leadExam: "MH-CET Law",
    conductedBy: "State Common Entrance Test Cell, Maharashtra",
    officialSite: { label: "cetcell.mahacet.org", url: "https://cetcell.mahacet.org/" },
    title: "MH-CET Law 2027: Exam Dates, Pattern, Eligibility & Fees",
    description:
      "MH-CET Law 2027 for the 5-year and 3-year LLB: the CET Cell's tentative exam dates (two attempts for the 5-year LLB), exam pattern, eligibility, fees, CAP admission and the Maharashtra law colleges that use it.",
    h1: "MH-CET Law 2027: Exam Dates, Pattern, Eligibility and Fees",
    answer: `MH-CET Law is the Maharashtra State CET Cell's online entrance test for the 5-year integrated LLB and the 3-year LLB, and seats at Maharashtra law colleges are then filled through the CET Cell's centralised admission process (CAP). The CET Cell's tentative schedule puts the 5-year LLB CET on ${MHCET_LAW_5_FIRST}, with an optional second attempt on ${MHCET_LAW_5_SECOND}, and the 3-year LLB CET on ${MHCET_LAW_3}. Each paper has 120 questions in 2 hours, with no negative marking.`,
    overview: [
      "There are two separate tests: the MAH-LL.B. 5 Yrs CET, after Class 12, for integrated courses such as BA LLB, BBA LLB and BLS LLB, and the MAH-LL.B. 3 Yrs CET, after graduation, for the 3-year LLB. Government, aided, university and unaided private law colleges in Maharashtra admit through them, including well-known colleges in Mumbai and Pune.",
      "For the 5-year LLB, the 2027 cycle has two attempts for the first time. The CET Cell says the first attempt is compulsory, the second is optional, and if you take both, the better percentile is used for admission.",
      "Your CET percentile is only the first step. You then register for CAP with the CET Cell, fill an option form of colleges in order of preference, and seats are allotted round by round on merit, category and candidature type.",
    ],
    facts: [
      { label: "Conducted by", value: "State Common Entrance Test Cell, Maharashtra" },
      { label: "Courses", value: "5-year integrated LLB (BA LLB, BBA LLB, BLS LLB and others) and 3-year LLB" },
      { label: "Mode", value: "Online (computer-based), at centres in Maharashtra only" },
      { label: "Duration", value: "2 hours (120 minutes) for each test" },
      { label: "Questions and marks", value: "120 multiple-choice questions, 1 mark each (120 marks)" },
      { label: "Marking", value: "+1 for a correct answer; no negative marking" },
      { label: "Language", value: "English and Marathi" },
      { label: "Attempts (2027)", value: "5-year LLB: two (first compulsory, second optional); 3-year LLB: one" },
      { label: "Application fee (2026)", value: "₹1,300 (Open category, outside-Maharashtra and J&K migrant candidates); ₹1,000 (Maharashtra reserved categories with valid certificates, orphan, transgender and PwD candidates)" },
      { label: "Official site", value: "cetcell.mahacet.org" },
    ],
    eligibility: {
      intro: "From the CET Cell's 2026-27 information brochures:",
      points: [
        "5-year LLB: Class 12 (HSC) or equivalent with at least 45% aggregate for Open, EWS, SEBC and outside-Maharashtra candidates; 42% for Maharashtra VJ/NT, SBC and OBC candidates; 40% for Maharashtra SC and ST candidates. A 3-year engineering diploma also qualifies.",
        "3-year LLB: a graduate degree in any faculty with the same minimums: 45% (Open, EWS, SEBC, outside Maharashtra), 42% (Maharashtra VJ/NT, SBC, OBC), 40% (Maharashtra SC, ST).",
        "Students in the final year of their qualifying exam may take the CET, but must show they passed at admission. Percentages are not rounded up: 44.99% does not count as 45%.",
        "There is no upper age limit at present. The brochures note that admissions remain subject to court cases on an age limit.",
        "Reserved-category benefits are only for Maharashtra candidates with a valid caste certificate, caste validity and non-creamy layer certificate; reserved candidates from other states apply as Open. An APAAR ID is required to register.",
      ],
    },
    pattern: {
      intro: "Both tests have one paper of 120 questions. The sections, from the CET Cell's 2026-27 brochures:",
      rows: [
        { part: "5-year LLB: Legal Aptitude and Legal Reasoning", questions: "32", marks: "32" },
        { part: "5-year LLB: General Knowledge with Current Affairs", questions: "24", marks: "24" },
        { part: "5-year LLB: Logical and Analytical Reasoning", questions: "32", marks: "32" },
        { part: "5-year LLB: English", questions: "24", marks: "24" },
        { part: "5-year LLB: Mathematical Aptitude", questions: "8", marks: "8" },
        { part: "5-year LLB total", questions: "120", marks: "120" },
        { part: "3-year LLB: Legal Aptitude and Legal Reasoning", questions: "24", marks: "24" },
        { part: "3-year LLB: General Knowledge with Current Affairs", questions: "32", marks: "32" },
        { part: "3-year LLB: Logical and Analytical Reasoning", questions: "24", marks: "24" },
        { part: "3-year LLB: English", questions: "40", marks: "40" },
        { part: "3-year LLB total", questions: "120", marks: "120" },
      ],
      notes: [
        "Every question is multiple choice with four options and carries 1 mark. There is no negative marking, so attempt every question.",
        "Mathematical Aptitude (5-year LLB only) is at Class 10 level: profit and loss, speed and distance, time and work, algebra, averages and Venn diagrams.",
        "The test runs in several sessions, so scores are normalised into percentiles. Your percentile, not your raw marks, is used for the merit list.",
      ],
    },
    dates: {
      announced: [
        { event: "MAH-LL.B. 5-year CET 2027, first attempt (compulsory, tentative)", when: MHCET_LAW_5_FIRST, source: MHCET_LAW_NOTICE },
        { event: "MAH-LL.B. 5-year CET 2027, second attempt (optional, tentative)", when: MHCET_LAW_5_SECOND, source: MHCET_LAW_NOTICE },
        { event: "MAH-LL.B. 3-year CET 2027 (tentative)", when: MHCET_LAW_3, source: MHCET_LAW_NOTICE },
      ],
      usual: [
        "The CET Cell calls these dates tentative. Registration dates and the 2027 information brochures are not out yet; check cetcell.mahacet.org.",
        "In the 2026 cycle, the brochures and registration came out in early January, and the 3-year LLB CET was held before the 5-year LLB CET.",
        "After the results, the CET Cell runs CAP for law: registration and document upload, a merit list, an option form, and allotment rounds. In the 2026 cycle, LLB CAP ran from August.",
      ],
    },
    acceptedBy: [
      "Government, government-aided, university-run and unaided private law colleges in Maharashtra, including minority institutions, fill their CAP seats through MH-CET Law. Some private universities in Maharashtra run their own test or accept CLAT instead.",
      "These law colleges on ProCounsel accept MH-CET Law, with verified fees and seats on each profile:",
    ],
    cutoffs: [
      "MH-CET Law cut-offs are the closing percentiles in each CAP round's allotment lists, which the CET Cell publishes college by college. They depend on the college, your category, candidature type and the round, and they change every year.",
      "ProCounsel does not publish an MH-CET Law college predictor. A counsellor can help you read last year's CAP allotments and order your option form.",
    ],
    tools: [
      { label: "Law colleges in India", to: "/law-colleges", detail: "Fees, seats and the tests each one accepts" },
      { label: "GLC Mumbai", to: "/law-colleges/glc-mumbai", detail: "Fees, seats and MH-CET Law admission" },
      { label: "ILS Law College, Pune", to: "/law-colleges/ils-law-college-pune", detail: "Fees, seats and MH-CET Law admission" },
      { label: "DES Navalmal Firodia Law College", to: "/law-colleges/des-navalmal-firodia-law-college-pune", detail: "Fees, seats and MH-CET Law admission" },
      { label: "Rizvi Law College", to: "/law-colleges/rizvi-law-college-mumbai", detail: "Fees, seats and MH-CET Law admission" },
      { label: "Pravin Gandhi College of Law", to: "/law-colleges/pravin-gandhi-college-of-law-mumbai", detail: "Fees, seats and MH-CET Law admission" },
    ],
    faqs: [
      {
        q: "When is MH-CET Law 2027?",
        a: `The CET Cell's tentative schedule puts the 5-year LLB CET on ${MHCET_LAW_5_FIRST} (first attempt) and ${MHCET_LAW_5_SECOND} (second attempt), and the 3-year LLB CET on ${MHCET_LAW_3}. Registration dates are not announced yet.`,
      },
      {
        q: "Can I take the 5-year LLB CET twice?",
        a: "Yes, from the 2027 cycle. The first attempt is compulsory and the second is optional. If you take both, the attempt with the higher percentile is used for admission.",
      },
      {
        q: "Is there negative marking in MH-CET Law?",
        a: "No. Each test has 120 multiple-choice questions in 2 hours, 1 mark each, and a wrong answer costs nothing.",
      },
      {
        q: "What percentage do I need for MH-CET Law?",
        a: "45% in Class 12 (5-year LLB) or graduation (3-year LLB) for Open, EWS, SEBC and outside-Maharashtra candidates, 42% for Maharashtra VJ/NT, SBC and OBC candidates, and 40% for Maharashtra SC and ST candidates.",
      },
      {
        q: "Can students from outside Maharashtra take MH-CET Law?",
        a: "Yes. Outside-Maharashtra candidates apply under All India candidature, need 45%, pay the Open fee and compete for the seats open to them in CAP. The test itself is held only at centres in Maharashtra.",
      },
      {
        q: "Which colleges accept MH-CET Law?",
        a: "Law colleges across Maharashtra fill their CAP seats through it, including GLC Mumbai, ILS Law College Pune, DES Navalmal Firodia Law College, Rizvi Law College and Pravin Gandhi College of Law.",
      },
      {
        q: "Does ProCounsel help with MH-CET Law CAP?",
        a: "Yes. A ProCounsel counsellor can help you understand CAP, shortlist colleges and order your option form. The call is free; seats are allotted only by the CET Cell's CAP.",
      },
    ],
    related: [
      { label: "Law colleges in India", to: "/law-colleges" },
      { label: "CLAT guide", to: "/exams/clat" },
      { label: "Law counselling", to: "/law-counselling" },
      { label: "MHT-CET guide", to: "/exams/mht-cet" },
    ],
  },
  {
    slug: "cuet-ug",
    name: "CUET UG",
    fullName: "Common University Entrance Test (Undergraduate)",
    strip: "cuetug",
    leadCourse: "Undergraduate admissions",
    leadExam: "CUET UG",
    conductedBy: "National Testing Agency (NTA)",
    officialSite: { label: "cuet.nta.nic.in", url: "https://cuet.nta.nic.in/" },
    title: `CUET UG ${Y}: Exam Pattern, Eligibility, Dates & Fees`,
    description: `CUET UG ${Y} explained: who can take it, subjects and the exam pattern, marking, application fees, the usual timeline and how central and other universities admit on CUET scores.`,
    h1: `CUET UG ${Y}: Exam Pattern, Eligibility, Dates and Fees`,
    answer: `CUET UG is the entrance test for undergraduate admission to India's central universities and many state, deemed and private universities, conducted by the National Testing Agency (NTA). In the 2026 cycle it was a computer-based test in which you chose up to 5 subjects, each a 60-minute paper of 50 questions marked +5 and −1. CUET UG ${Y} dates are not announced yet: check cuet.nta.nic.in.`,
    overview: [
      "One CUET UG score is used by every central university (48 are listed in the 2026 information bulletin) and by many state, deemed and private universities and autonomous colleges for their undergraduate programmes.",
      "NTA only runs the test: registration, the exam, answer keys and scores. Admission is done by each university on its own portal, with its own merit lists, programme eligibility and subject rules, so check the rules of every university you want before choosing your CUET subjects.",
    ],
    facts: [
      { label: "Conducted by", value: "National Testing Agency (NTA)" },
      { label: "For", value: "Undergraduate programmes at central universities and other participating universities" },
      { label: "Mode", value: "Computer-based test (CBT)" },
      { label: "Subjects offered", value: "37: 13 languages, 23 domain subjects and a General Aptitude Test (2026)" },
      { label: "Subjects you can take", value: "Up to 5, whatever subjects you studied in Class 12" },
      { label: "Each paper", value: "50 compulsory questions in 60 minutes (2026)" },
      { label: "Marking", value: "+5 for a correct answer, −1 for a wrong one" },
      { label: "Application fee (2026)", value: "Up to 3 subjects: ₹1,000 General, ₹900 OBC-NCL/EWS, ₹800 SC/ST/PwBD/third gender; each extra subject ₹400 / ₹375 / ₹350" },
      { label: "Official site", value: "cuet.nta.nic.in" },
    ],
    eligibility: {
      intro: "For the test itself, in the 2026 cycle:",
      points: [
        "Class 12 or an equivalent exam passed, or appearing in the year of the test. Equivalents include CBSE, CISCE and state boards, NIOS (5 subjects), 3-year diplomas, GCE A-level and the IB Diploma.",
        "There is no age limit for the test.",
        "Each university's own rules apply at admission: programme eligibility, age, reservation and the subject combination it needs.",
      ],
    },
    pattern: {
      intro: "The pattern in the 2026 cycle:",
      rows: [
        { part: "Each language paper (13 languages)", questions: "50", marks: "250" },
        { part: "Each domain subject (23 subjects)", questions: "50", marks: "250" },
        { part: "General Aptitude Test", questions: "50", marks: "250" },
        { part: "Total (up to 5 papers)", questions: "Up to 250", marks: "Up to 1,250" },
      ],
      notes: [
        "Every question is compulsory and multiple choice: +5 for a correct answer, −1 for a wrong one.",
        "Domain subjects follow the NCERT Class 12 syllabus.",
        "Papers run in many shifts, so raw marks are converted to NTA scores. A score is valid only for admissions in that academic year.",
        "Question papers are offered in 13 languages, with the English version prevailing; PwBD candidates get 20 extra minutes per hour.",
      ],
    },
    dates: {
      announced: [],
      usual: [
        "In the 2026 cycle, registration opened in early January and closed in early February after an extension, followed by a short correction window.",
        "The exam ran through May in many shifts, with a few rescheduled papers in early June.",
        "The provisional answer key challenge came in June, and results (NTA scores) were declared in late June.",
        "Universities then open their own admission portals and publish merit lists; NTA does not handle admissions.",
      ],
    },
    acceptedBy: [
      "Every central university uses CUET UG for its undergraduate programmes, Delhi University among them, and many state, deemed and private universities and autonomous colleges also accept it. NTA publishes the list of participating universities on cuet.nta.nic.in.",
      "Each university sets its own programme eligibility, subject requirements and merit lists, and you apply on each university's own portal after the result.",
    ],
    cutoffs: [
      "There is no single CUET cut-off. Each university publishes merit lists from CUET scores, its programme rules and its reservation policy, and these change every year.",
      "A ProCounsel counsellor can help you match your CUET subjects to the programmes you want and plan your university applications.",
    ],
    tools: [
      { label: "College directory", to: "/colleges", detail: "Search colleges by city, exam and fee" },
      { label: "Law colleges in India", to: "/law-colleges", detail: "BA LLB fees, seats and entrance tests" },
      { label: "Admission deadlines", to: "/admissions/deadlines", detail: "Upcoming exam and admission dates" },
    ],
    faqs: [
      {
        q: `When is CUET UG ${Y}?`,
        a: `NTA has not announced CUET UG ${Y} yet. In the 2026 cycle, registration opened in early January and the exam ran through May, with results in late June. Check cuet.nta.nic.in for the official notice.`,
      },
      {
        q: "How many subjects can I take in CUET UG?",
        a: "Up to 5, including languages and the General Aptitude Test, whatever subjects you studied in Class 12. Choose them to match the subject rules of the programmes you want.",
      },
      {
        q: "Is there negative marking in CUET UG?",
        a: "Yes. In the 2026 cycle a correct answer earned 5 marks and a wrong answer cost 1 mark. Each paper had 50 compulsory questions in 60 minutes.",
      },
      {
        q: "Is there an age limit for CUET UG?",
        a: "There is no age limit for the test. Universities may have their own age rules for some programmes, so check each one's admission rules.",
      },
      {
        q: "Is CUET UG needed for Delhi University?",
        a: "Yes. Delhi University is a central university, and central universities admit to their undergraduate programmes on CUET UG scores. DU then runs its own admission process on its portal.",
      },
      {
        q: "Does ProCounsel help with CUET admissions?",
        a: "Yes. A ProCounsel counsellor can help you pick CUET subjects, shortlist universities and plan your applications. The call is free; admissions are decided by each university.",
      },
    ],
    related: [
      { label: "CUET PG guide", to: "/exams/cuet-pg" },
      { label: "CLAT guide", to: "/exams/clat" },
      { label: "College directory", to: "/colleges" },
      { label: "Admission deadlines", to: "/admissions/deadlines" },
    ],
  },
  {
    slug: "cuet-pg",
    name: "CUET PG",
    fullName: "Common University Entrance Test (Postgraduate)",
    strip: "cuetpg",
    leadCourse: "Postgraduate admissions",
    leadExam: "CUET PG",
    conductedBy: "National Testing Agency (NTA)",
    officialSite: { label: "exams.nta.nic.in/cuet-pg", url: "https://exams.nta.nic.in/cuet-pg/" },
    title: `CUET PG 2027: Exam Dates, Pattern, Eligibility & Fees`,
    description: "CUET PG 2027 explained: the tentative exam dates in NTA's calendar, who can take it, the exam pattern and marking, application fees, and how universities admit on CUET PG scores.",
    h1: "CUET PG 2027: Exam Dates, Pattern, Eligibility and Fees",
    answer: `CUET PG is the National Testing Agency's entrance test for postgraduate admission at central universities and other participating universities. NTA's exam calendar lists CUET PG 2027 tentatively on ${CUET_PG_DAYS}; application dates are not announced yet. In the 2026 cycle each paper had 75 questions in 90 minutes, marked +4 and −1.`,
    overview: [
      "Central universities and many other participating universities use CUET PG scores for their master's programmes. You can take up to 4 test papers, each mapped to the programmes of the universities you are applying to.",
      "As with CUET UG, NTA only runs the test. Each university publishes its own admission schedule, eligibility rules and merit lists, and you apply on its portal after the result.",
    ],
    facts: [
      { label: "Conducted by", value: "National Testing Agency (NTA)" },
      { label: "For", value: "Postgraduate programmes at central universities and other participating universities" },
      { label: "Mode", value: "Computer-based test (CBT)" },
      { label: "Papers you can take", value: "Up to 4 (2026)" },
      { label: "Each paper", value: "75 questions in 90 minutes, 300 marks (2026)" },
      { label: "Marking", value: "+4 for a correct answer, −1 for a wrong one, 0 for unanswered" },
      { label: "Application fee (2026)", value: "Up to 2 papers: ₹1,400 General, ₹1,200 EWS/OBC-NCL, ₹1,100 SC/ST/third gender, ₹1,000 PwBD; each extra paper ₹700 (General) or ₹600 (others)" },
      { label: "Official site", value: "exams.nta.nic.in/cuet-pg" },
    ],
    eligibility: {
      intro: "For the test itself, in the 2026 cycle:",
      points: [
        "A bachelor's degree or equivalent, or final-year students appearing in the year of the test.",
        "There is no age limit for the test.",
        "Each university's own eligibility rules apply at admission.",
      ],
    },
    pattern: {
      intro: "The pattern in the 2026 cycle:",
      rows: [
        { part: "Each test paper", questions: "75", marks: "300" },
        { part: "Total (up to 4 papers)", questions: "Up to 300", marks: "Up to 1,200" },
      ],
      notes: [
        "A correct answer earns 4 marks, a wrong answer costs 1 mark, and an unanswered question scores 0.",
        "Papers are in English and Hindi, except language papers, M.Tech and higher science papers (English only) and Acharya papers.",
        "Pick your papers to match the programmes at the universities you are applying to.",
      ],
    },
    dates: {
      announced: [{ event: "CUET PG 2027 exam (tentative, NTA exam calendar)", when: CUET_PG_DAYS, source: "https://nta.ac.in/Download/Notice/ExamcalendarRevised.pdf" }],
      usual: [
        "In the 2026 cycle, applications opened in mid-December and ran for about a month, followed by a correction window in January.",
        "The exam ran across March in 50 shifts; the answer key challenge was in April, and results came in late April, with scorecards also on DigiLocker.",
        "Universities then run their own admission rounds on their portals.",
      ],
    },
    acceptedBy: [
      "Central universities and other participating state, deemed and private universities use CUET PG scores for their master's programmes. NTA lists the participating universities on its CUET PG site.",
      "Each university sets its own eligibility, paper requirements and merit lists.",
    ],
    cutoffs: [
      "There is no single CUET PG cut-off: each university publishes merit lists from CUET PG scores and its own rules, and these change every year.",
      "A ProCounsel counsellor can help you choose papers and shortlist universities.",
    ],
    tools: [
      { label: "College directory", to: "/colleges", detail: "Search colleges by city, exam and fee" },
      { label: "MBA entrance exams", to: "/mba-entrance-exams", detail: "CAT, XAT, SNAP, NMAT and more" },
      { label: "Admission deadlines", to: "/admissions/deadlines", detail: "Upcoming exam and admission dates" },
    ],
    faqs: [
      {
        q: "When is CUET PG 2027?",
        a: `NTA's exam calendar lists CUET PG 2027 tentatively on ${CUET_PG_DAYS}. The application dates are not announced yet; in the 2026 cycle applications opened in mid-December. Check exams.nta.nic.in/cuet-pg for the notice.`,
      },
      {
        q: "How many papers can I take in CUET PG?",
        a: "Up to 4 test papers in the 2026 cycle. Choose the papers mapped to the programmes you want at each university.",
      },
      {
        q: "What is the CUET PG exam pattern?",
        a: "In the 2026 cycle each paper had 75 multiple-choice questions in 90 minutes for 300 marks: +4 for a correct answer, −1 for a wrong one.",
      },
      {
        q: "Who can take CUET PG?",
        a: "Graduates, and final-year students in the year of the test. There is no age limit for the test; each university applies its own eligibility rules at admission.",
      },
      {
        q: "What is the CUET PG application fee?",
        a: "In the 2026 cycle, up to 2 papers cost ₹1,400 (General), ₹1,200 (EWS/OBC-NCL), ₹1,100 (SC/ST/third gender) or ₹1,000 (PwBD), with ₹700 or ₹600 for each extra paper.",
      },
      {
        q: "Does ProCounsel help with CUET PG admissions?",
        a: "Yes. A ProCounsel counsellor can help you choose papers, shortlist universities and plan applications. The call is free; admissions are decided by each university.",
      },
    ],
    related: [
      { label: "CUET UG guide", to: "/exams/cuet-ug" },
      { label: "MBA entrance exams", to: "/mba-entrance-exams" },
      { label: "College directory", to: "/colleges" },
    ],
  },
];

export function examGuide(slug: string): ExamGuide | undefined {
  return EXAM_GUIDES.find((g) => g.slug === slug);
}

/**
 * The exams hub also lists CAT, whose full guide already lives at
 * /mba-entrance-exams/cat (with the other MBA entrance exams), rather than a
 * second CAT page competing with it.
 */
export const OTHER_EXAM_GUIDES: GuideLink[] = [
  { label: "CAT", to: "/mba-entrance-exams/cat", detail: "MBA entrance for the IIMs: pattern, dates, colleges" },
  { label: "XAT, SNAP, NMAT and other MBA exams", to: "/mba-entrance-exams", detail: "Every MBA entrance test in one place" },
];
