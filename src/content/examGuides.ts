import { EXAM_DATES, EXAM_DATES_CHECKED } from "@/data/homeExams";
import { ADMISSION_YEAR } from "@/lib/admissionYear";
import type { ExamGuideSlug } from "@/lib/examGuideRoutes.mjs";

/**
 * Copy for the exam guide pages (/exams/<slug>). One record per exam; the page
 * component (src/pages/exams/ExamGuidePage.tsx) renders every field, and the
 * FAQs are published as FAQPage schema from the same list.
 *
 * Editorial rules, the same as the counselling pages:
 * - Never a date that is not in our data. The only announced date we hold is
 *   in src/data/homeExams.ts (EXAM_DATES, checked against the official sites);
 *   everything else is the usual timeline in words, labelled as such, with a
 *   link to the official site.
 * - Pattern and eligibility describe the most recent official information
 *   bulletins and say so: the conducting body can change them in any year,
 *   so every page points to the current bulletin.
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
  /** Which "We help you get admission" strip to show (PredictorPartnerStrip). */
  strip: "neet" | "jee" | "mhtcet";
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
  dates: {
    /** Announced dates from our data (EXAM_DATES); empty when nothing is announced. */
    announced: { event: string; when: string }[];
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
}

const Y = ADMISSION_YEAR;

/** The announced dates we hold for an exam, from EXAM_DATES (homeExams.ts). */
function announced(name: string): { event: string; when: string }[] {
  const entry = EXAM_DATES.find((e) => e.name === name);
  if (!entry || !entry.start) return [];
  return [{ event: `${name} exam`, when: entry.long }];
}

const JEE_MAIN_DATES = announced(`JEE Main ${Y}`);

export const DATES_CHECKED_LABEL = EXAM_DATES_CHECKED.label;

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
        "The rules come from the National Medical Commission and are restated in each year's NTA information bulletin. In recent years they have been:",
      points: [
        "Age: at least 17 years on 31 December of the year of admission. There is no upper age limit at present.",
        "Qualification: Class 12 (or equivalent) passed, or appearing in the year of the exam, with Physics, Chemistry, Biology/Biotechnology and English.",
        "Class 12 marks: at least 50% in Physics, Chemistry and Biology together for General candidates, 45% for General-PwD and 40% for SC, ST and OBC candidates.",
        "To qualify in NEET itself you need at least the 50th percentile (General), 45th (General-PwD) or 40th (SC, ST, OBC). Qualifying makes you eligible for counselling; it is not a seat.",
        "There is no limit on the number of attempts at present.",
      ],
    },
    pattern: {
      intro: "The pattern in the most recent NEET UG information bulletins:",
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
        `NTA can change the pattern in any year. The NEET UG ${Y} information bulletin on neet.nta.nic.in is the final word.`,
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
      intro: "In recent information bulletins:",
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
        `NTA can change the pattern in any year. The JEE Main ${Y} information bulletin on jeemain.nta.nic.in is the final word.`,
      ],
    },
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
      "Use our JEE rank predictor to turn your percentile into an expected rank, then the JEE college predictor to see the NITs, IIITs and GFTIs that rank has reached in recent JoSAA rounds.",
    ],
    tools: [
      { label: "JEE rank predictor", to: "/jee-rank-predictor", detail: "Your expected rank from your percentile" },
      { label: "JEE college predictor", to: "/jee-college-predictor", detail: "NITs, IIITs and GFTIs for your rank" },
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
        a: "NITs, IIITs and GFTIs through JoSAA and CSAB, engineering colleges in states that use JEE Main ranks, and many private universities. Our JEE college predictor shows the institutes your rank has reached in recent rounds.",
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
    answer: `JEE Advanced is the entrance test for the IITs. Only the top candidates in JEE Main Paper 1 can register. It has two compulsory 3-hour papers, each covering Physics, Chemistry and Mathematics, and IIT seats are then allotted on JEE Advanced ranks through JoSAA. JEE Advanced ${Y} dates are not in our data yet: check jeeadv.ac.in.`,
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
      intro: "Set by the information brochure each year. In recent years:",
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
        `The JEE Advanced ${Y} information brochure on jeeadv.ac.in sets the syllabus and rules.`,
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
      { label: "JEE college predictor", to: "/jee-college-predictor", detail: "NIT, IIIT and GFTI options for your JEE Main rank" },
      { label: "JEE rank predictor", to: "/jee-rank-predictor", detail: "Your JEE Main rank from your percentile" },
      { label: "JEE counselling guide", to: "/jee-counselling", detail: "JoSAA choice filling, round by round" },
      { label: "JEE Main guide", to: "/exams/jee-main", detail: "The qualifying exam" },
    ],
    faqs: [
      {
        q: `When is JEE Advanced ${Y}?`,
        a: `The JEE Advanced ${Y} date is not in our data yet. In recent years the exam has been held on a Sunday in late May or early June, after the JEE Main results. Check jeeadv.ac.in for the official schedule.`,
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
    answer: `MHT-CET is Maharashtra's entrance test for engineering, pharmacy and agriculture degrees, conducted by the State CET Cell. The PCM group has two papers: Mathematics (50 questions, 100 marks) and Physics with Chemistry (100 questions, 100 marks), 90 minutes each, with no negative marking. Seats are then allotted through CAP counselling. MHT-CET ${Y} dates are not in our data yet: check cetcell.mahacet.org.`,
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
        `The CET Cell can change the pattern in any year. The MHT-CET ${Y} information brochure is the final word.`,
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
        a: `The MHT-CET ${Y} dates are not in our data yet. In recent years the PCM and PCB groups have been held in April and May over several days, with registration from around the start of the year. Check cetcell.mahacet.org for the official schedule.`,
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
