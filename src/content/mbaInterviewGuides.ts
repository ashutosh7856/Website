import type { OfficialSource, Source } from "@/api/mba";
import type { GuideTable, MbaGuide } from "@/content/mbaGuides";
import type { MbaCollege } from "@/data/mbaSnapshotTypes";
import { CAT_2026_KEY_DATES, examInfo, getInstitute, isPublished } from "@/lib/mbaPublic";
import { MBA_PATHS, collegePath, examPath } from "@/lib/mbaRoutes.mjs";

/**
 * Interview-season guides (WAT, GD, PI) for after CAT. Institute facts come
 * from two places, both cited in each guide's Sources:
 *   - the official snapshot (selection weights and policy notes recorded from
 *     each institute's admission document), each guarded so a sentence only
 *     appears while the data still says it;
 *   - IIM Ahmedabad's and IIM Calcutta's 2027-29 admission policies, read on
 *     1 Dec 2026 and transcribed below (IIMA_POLICY, IIMC_POLICY), because the
 *     snapshot keeps only their cut-offs.
 * Sample answers are illustrations with invented people; nothing here claims
 * what a named institute asks, predicts a call, or uses an unpublished cut-off.
 *
 * Listed in MBA_GUIDES (mbaGuides.ts) after the preparation guides, in the same
 * order as their paths in MBA_GUIDE_PATHS. This module must not import runtime
 * values from mbaGuides.ts (that module imports this one).
 */

const UPDATED = "2026-12-01";

export const GDPI_PLAN_PATH = "/mba-resources/how-to-prepare-for-gdpi-after-cat";
export const TELL_ME_PATH = "/mba-resources/tell-me-about-yourself-mba-interview";
export const WHY_MBA_PATH = "/mba-resources/why-mba-interview-answer";
export const LOW_ACADEMICS_PATH = "/mba-resources/iim-calls-with-low-academics";
export const INTERVIEW_HUB_PATH = "/mba-resources/mba-interview-preparation";
const MOCK = MBA_PATHS.mockInterview;

/**
 * Another change is adding /iim-call-predictor. Until it is a published MBA
 * route, guides point at the CAT college predictor; afterwards they switch on
 * their own.
 */
const IIM_CALL_PREDICTOR_PATH = "/iim-call-predictor";
export const CALL_PREDICTOR = isPublished(IIM_CALL_PREDICTOR_PATH)
  ? { to: IIM_CALL_PREDICTOR_PATH, label: "IIM call predictor" }
  : { to: MBA_PATHS.predictor, label: "CAT college predictor" };

const present = <T,>(xs: (T | null | undefined | false)[]): T[] => xs.filter((x): x is T => x !== null && x !== undefined && x !== false);

// ── IIM Ahmedabad and IIM Calcutta 2027-29 policies (read 1 Dec 2026) ───────────

export const IIMA_POLICY: OfficialSource = {
  kind: "official",
  title: "IIM Ahmedabad — Admission Policy for PGP 2027-29 Batch (Domestic)",
  url: "https://www.iima.ac.in/sites/default/files/2026-09/AdmissionProcedure_PGP_1109_2026.pdf",
  year: 2026,
  retrievedAt: "2026-12-01",
};

export const IIMC_POLICY: OfficialSource = {
  kind: "official",
  title: "IIM Calcutta — MBA Admission Procedure for Domestic Candidates, 2027-29 batch",
  url: "https://www.iimcal.ac.in/programs/pgp/admission/admission-policy/admission-procedure-for-domestic-candidates",
  year: 2026,
  retrievedAt: "2026-12-01",
};

/** IIMA Table 1: rating points for Class 10 (A), Class 12 (B) and bachelor's (C) percentages. */
const IIMA_MARK_BANDS: [string, number][] = [
  ["55% or less", 1],
  ["Above 55% up to 60%", 2],
  ["Above 60% up to 70%", 3],
  ["Above 70% up to 80%", 5],
  ["Above 80% up to 90%", 8],
  ["Above 90%", 10],
];
/** IIMA: A, B, C up to 10 each; work experience (D) up to 5; gender diversity (E) 3 for non-male candidates. */
const IIMA_RATING_MAX = 10 + 10 + 10 + 5 + 3;
/** IIMA final composite: 0.50 PI + 0.10 AWT + 0.40 shortlisting composite. */
export const IIMA_FINAL = { pi: 50, awt: 10, composite: 40 };

/** IIMC Table 3: points for Class 10 and Class 12 marks (shortlisting composite out of 85). */
const IIMC_MARK_BANDS: [string, number, number][] = [
  ["80% or more", 10, 15],
  ["75% to below 80%", 8, 12],
  ["70% to below 75%", 6, 9],
  ["65% to below 70%", 4, 6],
  ["60% to below 65%", 2, 3],
  ["Below 60%", 0, 0],
];
/** IIMC Table 4: final selection, out of 100. */
export const IIMC_FINAL = { cat: 30, pi: 48, wat: 8, academicDiversity: 6, workEx: 8 };

/** The rough CAT-percentile equivalent of an IIMA rating gap, if the top-50 rating average is near the maximum. */
const iimaPercentileEquivalent = (ratingGap: number) => Math.round((0.35 * ratingGap * 100) / (0.65 * IIMA_RATING_MAX));

// ── Official facts from the snapshot, each kept only while the data says it ────

interface Noted {
  c: MbaCollege;
  batch: string;
  source: OfficialSource;
}
/** A point an IIM's policy makes, kept only when the note recorded from that policy says it. */
const noted = (slug: string, says: RegExp): Noted | null => {
  const c = getInstitute(slug);
  const rec = c?.cutoffs.find((x) => x.notes !== null && says.test(x.notes));
  return c && rec ? { c, batch: rec.policyBatch, source: rec.source } : null;
};

/** A published selection stage's weightage, kept only when it still says what the copy relies on. */
const weights = (slug: string, stage: number, says: RegExp): { c: MbaCollege; text: string; detail: string | null; source: OfficialSource } | null => {
  const c = getInstitute(slug);
  const s = c?.selectionProcess.find((x) => x.stage === stage);
  if (!c || !s || !c.selectionSource) return null;
  const text = s.weightage ?? "";
  return says.test(`${text} ${s.detail ?? ""}`) ? { c, text, detail: s.detail, source: c.selectionSource } : null;
};
const stageDetail = (slug: string, says: RegExp): { c: MbaCollege; source: OfficialSource | null } | null => {
  const c = getInstitute(slug);
  return c && c.selectionProcess.some((s) => s.detail && says.test(s.detail)) ? { c, source: c.selectionSource } : null;
};

const KOZHIKODE = noted("iim-kozhikode", /Class X and XII at least 60% and graduation at least 60%/);
const JAP = noted("iim-raipur", /X 60 \/ XII 60 \/ Grad 50/);
const RAIPUR_GRAD = noted("iim-raipur", /graduation % for its merit list: GEN\/EWS\/NC-OBC 60/);
const SHILLONG = noted("iim-shillong", /65% overall CAT percentile \+ 35% NARS/);
const SHILLONG_ACAD = noted("iim-shillong", /Class X\/XII\/graduation % feed the application rating/);
const AMRITSAR = noted("iim-amritsar", /Class X\/XII and graduation are scoring parameters/);
const SAMBALPUR = noted("iim-sambalpur", /Class X\/XII\/graduation are Pre-PI scoring components/);
const SAMBALPUR_WORK = noted("iim-sambalpur", /male candidates with >=1 year relevant work experience/);
const UDAIPUR = noted("iim-udaipur", /profile \(10th\/12th\/grad\/work-ex\/gender\) used for PI shortlist/);
const NAGPUR = noted("iim-nagpur", /No separate Class X\/XII % minimum stated/);
const ROHTAK = noted("iim-rohtak", /does not state Class X\/XII\/graduation minimums/);
const VIZAG = noted("iim-visakhapatnam", /bachelor's degree in any discipline with a minimum of 50% marks/);
const MUMBAI = noted("iim-mumbai", /bachelor's with at least 50%/);
const BODH_GAYA_SNG = noted("iim-bodh-gaya", /Supernumerary Girls \(SNG\) cut-offs are lower/);
const CAP = noted("iim-bodh-gaya", /CAP 2026 \(IIM Bodh Gaya, IIM Jammu, IIM Sirmaur/);

const FMS_SHORT = weights("fms-delhi", 1, /VARC 40%, DILR 30%, QA 30%/);
const FMS_FINAL = weights("fms-delhi", 3, /Class X 10%, Class XII 10%.*60% to <75% = 5 marks, 75%\+ = 10 marks/);
const MDI_SHORT = weights("mdi-gurgaon", 1, /Class X 5%, Class XII 5%, Graduation 5%.*Work experience 10%/);
const MDI_FINAL = weights("mdi-gurgaon", 2, /PI 20%/);
const DMS_SHORT = weights("dms-iit-delhi", 1, /12th 5, 10th 5, work experience 7, gender diversity 8/);
const DMS_FINAL = weights("dms-iit-delhi", 3, /Interview & extra-curricular 40, CAT 40/);
const SJMSOM_SHORT = weights("sjmsom-iit-bombay", 1, /academic profile 20%, work experience 5%/);
const SJMSOM_FINAL = weights("sjmsom-iit-bombay", 2, /PI 42\.5%/);
const TISS_SHORT = weights("tiss-mumbai", 1, /CAT score 97% \+ 3% gender diversity/);
const TISS_FINAL = stageDetail("tiss-mumbai", /CAT score 70% \+ Online Interview 30%/);
const XLRI_SHORT = stageDetail("xlri-jamshedpur", /based only on XAT scores/);

const MDI_WINDOW = stageDetail("mdi-gurgaon", /WAT-GD-PI between February and April 2027/);
const IMT_WINDOW = stageDetail("imt-ghaziabad", /CTPI from 8 January 2027/);
const SCMHRD_WINDOW = stageDetail("scmhrd-pune", /GE-PI 30-31 Jan and 2-12 Feb 2027/);
const SIBM_WINDOW = stageDetail("sibm-pune", /3-7 and 10-14 Feb 2027/);

const CAT_RESULT = CAT_2026_KEY_DATES.find((d) => d.label === "Result");
const CAT_RESULT_PHRASE = CAT_RESULT?.value.includes("First week of January")
  ? "expected in the first week of January 2027 (the CAT Centre has published no exact date)"
  : "due in January 2027";
const CAT_ELIGIBILITY = examInfo("cat")?.facts.find((f) => f.label === "Eligibility") ?? null;
const CAT_SAYS_50 = Boolean(CAT_ELIGIBILITY?.value.includes("50%") && CAT_ELIGIBILITY.value.includes("45% for SC, ST and PwBD"));

/** Maharashtra's MBA/MMS CAP rules (State CET Cell). */
const MAH_CAP_RULES: OfficialSource = {
  kind: "official",
  title: "State CET Cell, Maharashtra — Information Brochure for Admission to UG and PG Technical Courses 2025-26 (CAP rules)",
  url: "https://mba2025.mahacet.org.in/cetmba25/mba25/staticFiles/mba/Information_Brochure_UG&PG_2025_26.pdf",
  year: 2025,
  retrievedAt: "2026-11-11",
};
const MAH_CAP_NOTICE: OfficialSource = {
  kind: "official",
  title: "State CET Cell, Maharashtra — Admission Notice No. 1 for MBA/MMS A.Y. 2026-27",
  url: "https://cetcell.mahacet.org/wp-content/uploads/2026/07/MBA-MMS-CAP-AY-26-27-Schedule-Notice-No.1-Upto-Merit-List.pdf",
  year: 2026,
  retrievedAt: "2026-11-11",
};

/** How much the rounds after shortlisting count, where the institute publishes it. */
const ROUND_WEIGHTS: GuideTable = {
  caption: "How much the rounds after shortlisting count (from each institute's admission document)",
  head: ["Institute", "Final selection, as published"],
  rows: present([
    ["IIM Ahmedabad (2027-29)", `Personal interview ${IIMA_FINAL.pi}%, analytical writing test ${IIMA_FINAL.awt}%, shortlisting composite (CAT and application rating) ${IIMA_FINAL.composite}%`],
    ["IIM Calcutta (2027-29)", `Personal interview ${IIMC_FINAL.pi}, CAT ${IIMC_FINAL.cat}, writing test ${IIMC_FINAL.wat}, work experience up to ${IIMC_FINAL.workEx}, academic diversity up to ${IIMC_FINAL.academicDiversity} — out of 100`],
    SJMSOM_FINAL ? [SJMSOM_FINAL.c.shortName, SJMSOM_FINAL.text] : null,
    MDI_FINAL ? [MDI_FINAL.c.shortName, MDI_FINAL.text] : null,
    DMS_FINAL ? [DMS_FINAL.c.shortName, DMS_FINAL.text] : null,
  ]),
};
const ROUND_WEIGHT_SOURCES = present([IIMA_POLICY, IIMC_POLICY, SJMSOM_FINAL?.source, MDI_FINAL?.source, DMS_FINAL?.source]);

const DISCLAIMER =
  "Institutes change their processes every year. Read the current admission policy of every institute that shortlists you; where this guide and the policy differ, the policy wins.";

const mockTool = (reason: string): MbaGuide["tool"] => ({ to: MOCK, label: "Free AI mock interview", reason });

// ── 1. How to prepare for GDPI after CAT ──────────────────────────────────────

const gdpiPlan: MbaGuide = {
  path: GDPI_PLAN_PATH,
  group: "interview",
  seoTitle: "How to Prepare for GDPI After CAT: Week Plan",
  description:
    "How to prepare for GD-PI after CAT 2026: a week-by-week plan from December to your interviews for WAT, GD, PI, current affairs, academics and documents.",
  h1: "How to Prepare for GDPI After CAT: A Week-by-Week Plan",
  answer:
    "Start now, not when calls arrive. Take a few days off after CAT. Then spend the next five weeks on what you control: your own story, your degree subjects, daily news, timed essays, group discussions and your documents. When results and calls come in January, switch to institute-specific preparation and regular mock interviews.",
  cardDetail: "December-to-April plan for WAT, GD, PI and documents",
  updated: UPDATED,
  takeaways: [
    `The interview often counts more than CAT at the end: IIM Ahmedabad gives its interview ${IIMA_FINAL.pi}% of the final score, IIM Calcutta ${IIMC_FINAL.pi} of 100 points.`,
    "Prepare your own story first — introduction, why an MBA, your goals — because almost every interview starts there.",
    "News reading and timed essays take weeks to show results; start both this week.",
    "Collect documents now: category certificates (NC-OBC, EWS, SC, ST, PwD) and work-experience letters can take weeks to arrange.",
  ],
  tool: mockTool("Take one now as a baseline. A three-member AI panel follows up on your answers and gives you a scored report, so you know what to fix before calls arrive."),
  sections: [
    {
      h2: "Why start GDPI preparation before CAT results?",
      paragraphs: present([
        `The CAT 2026 result is ${CAT_RESULT_PHRASE}. IIM Ahmedabad's 2027-29 policy says it will email candidates shortlisted for its writing test and interview tentatively by the second week of January 2027.${IMT_WINDOW ? ` ${IMT_WINDOW.c.shortName} lists its critical thinking test and interview from 8 January 2027.` : ""} If you wait for calls, you may have only days.`,
        "Most of what a panel tests cannot be crammed: how clearly you explain your choices, how well you know your degree subjects, and whether you follow the economy. Those need weeks of steady work.",
        "The rounds after shortlisting also carry real weight. Where institutes publish their final formula, the interview is a large part of it — and at IIM Ahmedabad and IIM Calcutta, the largest:",
      ]),
      table: ROUND_WEIGHTS,
      links: [
        { to: INTERVIEW_HUB_PATH, label: "MBA interview preparation hub" },
        { to: "/mba-resources/how-to-get-into-iim", label: "How to get into an IIM" },
      ],
    },
    {
      h2: "What should you do each week from December to your interviews?",
      paragraphs: ["A plan for a student who starts in the first week of December. Working professionals can do the same steps over evenings and weekends."],
      table: {
        caption: "GDPI preparation plan after CAT 2026 (dates are a guide)",
        head: ["Week", "Focus", "What you should have by the end"],
        rows: [
          ["1–7 Dec", "Rest for two or three days. Then estimate your CAT score, list the exams still ahead (XAT, SNAP, NMAT, CMAT, MAH-CET) and start reading the news daily.", "A score estimate and a list of remaining exams and deadlines"],
          ["8–14 Dec", "Your story: write your introduction, why an MBA, your short- and long-term goals and why now. Re-read every line of your CAT application form.", "A 60–90 second introduction you can say without notes"],
          ["15–21 Dec", "Academics and work: revise four or five core subjects of your degree, and practise explaining your job or projects with numbers. Begin two timed essays a week.", "One page of notes per subject; two essays"],
          ["22–31 Dec", "Current affairs and GD: one-page notes on the economy, banking, technology, government policy and your own industry. Join or form a group for two discussions a week.", "Topic notes; two GDs and two essays"],
          ["1–10 Jan 2027", "Results: check your overall and sectional percentiles against each institute's minimums, and register for joint processes (CAP, JAP) and separate applications on time. Take your first full mock interview.", "Applications done; a mock interview report"],
          ["11–24 Jan", "Calls: read each shortlisting institute's selection process (WAT, AWT, GD, group exercise, extempore) and prepare 'why this institute' from its own website. Two mock interviews a week, at least one with a person.", "Institute-wise notes; mock reports"],
          ["Late Jan to Apr", "Interview season: before each interview, revise your form and your notes on the institute. After each, write down every question you were asked and fix one weak answer before the next.", "A question log and steadily better answers"],
        ],
      },
      notes: ["The CAT result date is tentative. If results come earlier or later, move the plan, not the order of the steps."],
      links: [
        { to: MBA_PATHS.percentilePredictor, label: "CAT percentile predictor" },
        { to: MBA_PATHS.scoreCalculator, label: "CAT score calculator" },
        { to: MBA_PATHS.deadlines, label: "MBA admission deadlines" },
      ],
    },
    {
      h2: "How do you prepare for the WAT or AWT?",
      paragraphs: [
        "A written ability test (WAT) or analytical writing test (AWT) gives you a topic and a fixed time. It tests whether you can take a position and defend it clearly, not how many facts you know.",
      ],
      bullets: [
        "Write two essays a week to a time limit you set (try 25 minutes, then shorten it), and re-read each one the next day.",
        "Use a simple shape: your position in the first two lines, two or three reasons each with an example, a fair counter-view, and a conclusion that answers the question asked.",
        "Practise both kinds of topic: business and economy statements, and abstract ones. Two practice prompts of ours: 'A business that only chases profit will eventually lose it.' and 'A four-day work week will make Indian companies more productive, not less.'",
        "Write by hand at least sometimes: if the test is on paper, your speed and neatness change.",
        "Cut filler. One concrete Indian example (a sector, a scheme, a company type) is worth more than three general lines.",
      ],
    },
    {
      h2: "How do you prepare for a group discussion?",
      paragraphs: [
        "Not every institute holds a GD; some use a group exercise, an extempore or a case instead. Where there is one, evaluators look at what you add, not how often you speak.",
      ],
      bullets: [
        "Open only if you can define the topic well — for example, by asking what 'productive' or 'fair' should mean here.",
        "Make two or three substantive points with reasons and examples, rather than many short interruptions.",
        "Build on others by name, bring a quiet member in, and summarise well if the group allows; these count.",
        "Practise with the same group twice a week and ask one person to note how often you spoke and whether it moved the discussion.",
        "Stay calm and polite when the group gets loud; composure is noticed.",
      ],
    },
    {
      h2: "How do you prepare for the personal interview?",
      paragraphs: [
        "A personal interview usually covers six areas. Prepare each one; the panel moves between them based on your answers.",
      ],
      table: {
        caption: "What MBA interview panels commonly cover, and how to prepare",
        head: ["Area", "How to prepare"],
        rows: [
          ["You", "Introduction, why an MBA, why now, goals, strengths, weaknesses, any gap year. Every line of your form."],
          ["Academics", "Four or five core subjects of your degree and your final-year project, explained simply."],
          ["Work or projects", "What you did, what changed because of you, with numbers. Freshers: internships, projects, college roles."],
          ["Current affairs", "Your view on a few economic and business themes, with a reason and a counter-argument."],
          ["Situations and ethics", "What you would do, and why, when a manager or teammate asks for something wrong."],
          ["Interests", "Any hobby on your form, in depth: if you list reading, know what you read last month."],
        ],
      },
      links: [
        { to: TELL_ME_PATH, label: "Tell me about yourself: structure and samples" },
        { to: WHY_MBA_PATH, label: "How to answer 'why MBA'" },
        { to: LOW_ACADEMICS_PATH, label: "Explaining low marks" },
        { to: MOCK, label: "Free AI mock interview" },
      ],
    },
    {
      h2: "How should you follow current affairs for MBA interviews?",
      bullets: [
        "Read one national newspaper's business and editorial pages every day; 30–40 minutes is enough.",
        "Each Sunday, write one page per theme: economy and inflation, banking and markets, technology, government policy, your state, your industry.",
        "For each theme, have a view with one reason and one counter-argument. Panels ask what you think more often than what happened.",
        "If you are not sure of a number, say so. A wrong statistic delivered confidently does more harm than 'I'm not certain of the exact figure'.",
      ],
    },
    {
      h2: "Which documents should you keep ready?",
      paragraphs: ["Gather these in December so nothing is rushed when calls arrive:"],
      bullets: [
        "Class 10 and Class 12 mark sheets and certificates.",
        "Graduation mark sheets for every semester or year so far. Final-year students need a certificate from their college in the format each institute asks for; IIM Ahmedabad's policy, for example, describes one.",
        "A category certificate if you apply under one — NC-OBC (non-creamy layer), EWS, SC or ST — in the format and validity period the institute states. IIM Calcutta asks for a valid certificate as per the applicable Central Government list at the interview.",
        "A disability certificate if you apply under PwD.",
        "Work-experience proof: IIM Calcutta, for example, counts experience only with an employer letter on letterhead (dates, designation, role) and payslips from each employer.",
        "Your CAT admit card, photo ID and recent photographs.",
      ],
    },
    {
      h2: "When are MBA interviews held in 2027?",
      paragraphs: [
        "Most selection rounds run from January to April. Some windows that institutes have published for 2027:",
      ],
      bullets: present([
        "IIM Ahmedabad: shortlist emails tentatively by the second week of January 2027.",
        IMT_WINDOW ? `${IMT_WINDOW.c.shortName}: critical thinking test and interview from 8 January 2027.` : null,
        SCMHRD_WINDOW ? `${SCMHRD_WINDOW.c.shortName}: group exercise and interview on 30–31 January and 2–12 February 2027.` : null,
        SIBM_WINDOW ? `${SIBM_WINDOW.c.shortName}: online group exercise and interview on 3–7 and 10–14 February 2027.` : null,
        MDI_WINDOW ? `${MDI_WINDOW.c.shortName}: WAT, GD and interview between February and April 2027.` : null,
      ]),
      links: [{ to: MBA_PATHS.deadlines, label: "All official MBA admission dates" }],
    },
    {
      h2: "How do you get the most from mock interviews?",
      bullets: [
        "Take one now, before you feel ready. The first report shows what to work on.",
        "From January, take two a week. Fix one thing between mocks — a rambling introduction, a weak subject, filler words.",
        "Do at least one with a person who will push back; a counsellor or a senior who has been through the process works well.",
        "Keep a log of every question you were asked and the answer you wish you had given.",
      ],
      links: [
        { to: MOCK, label: "Free AI mock interview" },
        { to: MBA_PATHS.counselling, label: "Interview preparation with a counsellor" },
      ],
    },
  ],
  faqs: [
    {
      q: "When should I start GDPI preparation after CAT?",
      a: "Now. Take a few days off, then start with your own story, your degree subjects, daily news and timed essays. Calls from some institutes arrive within days of the CAT result, so waiting for results leaves very little time.",
    },
    {
      q: "How many hours a day do I need for GDPI preparation?",
      a: "About two hours on most days works for many students: 30–40 minutes of news, an essay or discussion every few days, and the rest on your story and subjects. Working professionals can do less on weekdays and more at weekends.",
    },
    {
      q: "Should I wait for my CAT result before preparing?",
      a: "No. Most interview preparation — your story, academics, current affairs, writing — is the same whichever institutes call you. Only the institute-specific part has to wait for calls.",
    },
    {
      q: "Do IIMs still hold group discussions?",
      a: "It varies by IIM and year. IIM Ahmedabad's 2027-29 policy describes an analytical writing test and interview, and IIM Calcutta's a writing ability test and interview. Read the current policy of each IIM that shortlists you.",
    },
    {
      q: "Is an AI mock interview enough practice?",
      a: "No single tool is. Use the AI mock interview often, because it is free and gives a detailed report, and add at least one mock with a person who will challenge you.",
    },
  ],
  sources: present([
    CAT_RESULT?.source,
    IIMA_POLICY,
    IIMC_POLICY,
    ...ROUND_WEIGHT_SOURCES,
    IMT_WINDOW?.source,
    SCMHRD_WINDOW?.source,
    SIBM_WINDOW?.source,
    MDI_WINDOW?.source,
  ]),
};

// ── 2. Tell me about yourself ──────────────────────────────────────────────────

const SAMPLE_NOTE =
  "The people, colleges and numbers in these samples are invented to show the structure. Use your own facts: panels have your form in front of them, and a borrowed story falls apart at the first follow-up question.";

const tellMe: MbaGuide = {
  path: TELL_ME_PATH,
  group: "interview",
  seoTitle: "Tell Me About Yourself: MBA Interview Answer",
  description:
    "How to answer 'tell me about yourself' in an MBA interview: a 60–90 second structure, with sample answers for engineers, B.Com grads and professionals.",
  h1: "Tell Me About Yourself in an MBA Interview: Structure and Sample Answers",
  answer:
    "Answer in 60 to 90 seconds, in three parts: who you are now, two or three choices or results from your past that show what you can do, and why an MBA is your next step. Leave out what is already on your form, such as your birth date and family details. Mention only what you are happy to be questioned on, because the panel's follow-ups come from what you say.",
  cardDetail: "A 60–90 second structure with three Indian sample answers",
  updated: UPDATED,
  takeaways: [
    "Keep it to 60–90 seconds: roughly 150–200 words at a normal speaking pace.",
    "Present, past, future: who you are, what you have done (with one specific result), and why an MBA now.",
    "Everything you mention can become the next question, so choose topics you can discuss for five minutes.",
    "Practise aloud with a timer; an answer always takes longer to say than to read.",
  ],
  tool: mockTool("The AI panel's opening question asks you to introduce yourself and say why you want an MBA, then follows up on what you said — a quick way to test this answer."),
  sections: [
    {
      h2: "Why do MBA panels ask 'tell me about yourself'?",
      paragraphs: [
        "It is the most common opening question, and it is not small talk. The panel already has your form. They want to see whether you can tell a clear, honest story about your choices, and they listen for threads to pull on.",
        `It matters because the interview itself carries weight. IIM Ahmedabad's 2027-29 policy gives the interview ${IIMA_FINAL.pi}% of the final score; IIM Calcutta's gives it ${IIMC_FINAL.pi} of 100 points. A clear opening sets the tone for the rest.`,
      ],
      links: [{ to: INTERVIEW_HUB_PATH, label: "MBA interview preparation hub" }],
    },
    {
      h2: "How long should your answer be?",
      paragraphs: [
        "Aim for 60 to 90 seconds. That is long enough for all three parts and short enough for the panel to steer. For most people it is about 150–200 words spoken at a normal pace.",
        "Prepare a shorter 30-second version too. If the panel says 'briefly', use it; if they ask you to go on, expand only the part they ask about.",
      ],
    },
    {
      h2: "What structure works for 'tell me about yourself'?",
      table: {
        caption: "A 60–90 second structure",
        head: ["Part", "What to say", "Time"],
        rows: [
          ["1. Present", "One line on who you are today: your degree and college, or your role and organisation.", "About 10 seconds"],
          ["2. Past", "Two or three choices or results that show what you can do, with one specific number or example.", "40–50 seconds"],
          ["3. Future", "What you want to do next and why an MBA is the step to get there.", "15–20 seconds"],
          ["Close", "End cleanly, so the panel can pick the next question.", "A sentence"],
        ],
      },
    },
    {
      h2: "What does a good answer sound like for a fresher engineer?",
      paragraphs: [SAMPLE_NOTE],
      samples: [
        {
          label: "Illustrative answer: final-year B.Tech student (about 190 words)",
          text: "Good morning. I'm in the final year of a B.Tech in Mechanical Engineering at a government engineering college in Nagpur, and I graduate in May. Two things from college shaped where I want to go. First, my final-year project with a local auto-components supplier. Their machining line was rejecting about six parts in every hundred. My team of three traced most of the rejections to how one fixture was being set up, and after the line changed its set-up routine, rejections came down to about four in a hundred over two months. Second, I led sponsorships for our technical festival and raised ₹4.2 lakh from eleven local businesses, which taught me that people decide on trust and numbers, not on brochures. In both, the part I enjoyed most was not the design. It was working out costs, persuading people and changing how a team worked. That is why I want to build a career in operations. An MBA would give me the finance, people-management and supply-chain grounding my engineering degree doesn't, and I'd like to start in an operations role at a manufacturing or consumer company.",
        },
      ],
      bullets: [
        "Why it works: it starts in the present, gives two specific results, links them to a goal in operations and ends on a clear next step.",
        "Likely follow-ups: how the team found the fixture problem, what the rejection cost the supplier, why operations rather than a technical role.",
      ],
      links: [{ to: "/mba-resources/mba-after-engineering", label: "MBA after engineering" }],
    },
    {
      h2: "What does a good answer sound like for a commerce graduate?",
      samples: [
        {
          label: "Illustrative answer: B.Com graduate in a family business (about 170 words)",
          text: "I finished my B.Com from a college in Jaipur last year, and since then I've worked in my family's textile trading business. In college I was treasurer of our commerce society and managed a budget of about ₹1.5 lakh for events — that's where I first enjoyed working with numbers that had consequences. In the business, I moved our billing from handwritten books to accounting software and took over the monthly GST filings, which cut the time my father spent on paperwork from about three days a month to one. I also noticed that roughly a third of our sales came from just eight buyers, so I started tracking payment delays by customer, and we tightened credit for two slow payers. Doing this made me realise I want a career in finance, especially working capital and credit for small and mid-sized businesses. For that I need a much stronger base in corporate finance, analytics and strategy, and the exposure a two-year MBA gives — which is why I'm here.",
        },
      ],
      bullets: [
        "Why it works: it turns 'I worked in the family business' into specific changes the candidate made, and the goal follows from them.",
        "Be ready for: 'Why not just stay in the business?', 'Isn't an MBA repetition after B.Com?' and questions on GST or working capital.",
      ],
      links: [{ to: "/mba-resources/mba-after-bcom", label: "MBA after B.Com" }],
    },
    {
      h2: "What does a good answer sound like for a working professional?",
      samples: [
        {
          label: "Illustrative answer: software engineer with three years' experience (about 160 words)",
          text: "I'm a software engineer with three years at an IT services company in Pune, working on a bank's payments platform. For the first year I wrote code; for the last eighteen months I've led a team of four. The work I'm proudest of is a reconciliation tool. I noticed the operations team was spending hours every week matching failed transactions by hand, so I pitched a tool to my manager, we built it in six weeks, and it now saves that team about thirty hours a month. That project changed how I see my job. The hard parts weren't technical: getting the client's operations head to agree, deciding what to build first, and explaining the value in rupees rather than features. I want to move into product management in financial services. I've learned what I can on the job, and an MBA is the most direct way to build the business, finance and leadership base that role needs.",
        },
      ],
      bullets: [
        "Why it works: one clear achievement with a number, a lesson drawn from it, and a goal that follows from the lesson.",
        "Be ready for: 'Why not move into product management without an MBA?', details of the tool, and how you led the team of four.",
      ],
    },
    {
      h2: "What mistakes should you avoid?",
      paragraphs: [
        "A weak opening often sounds like this: 'My name is…, I was born in…, my father is a government employee and my mother is a homemaker. I scored 85% in Class 10 and 78% in Class 12, then did my B.Tech… I am hard-working, honest and a team player. My hobbies are reading and music.' It repeats the form, proves nothing and gives the panel nothing to ask about.",
      ],
      bullets: [
        "Reciting your form or CV line by line.",
        "Opening with your birth date, family details or school marks.",
        "Adjectives without proof: 'hard-working', 'passionate', 'a team player'.",
        "Mentioning a hobby, book or topic you cannot discuss for a few minutes.",
        "Running past two minutes, or sounding memorised word for word.",
        "Saying something that does not match your form.",
        "Giving salary, placements or peer pressure as your reason for an MBA.",
      ],
    },
    {
      h2: "How should you handle follow-up questions?",
      bullets: [
        "After writing your answer, list the five questions it invites and prepare each one.",
        "Back every claim with one example you can tell in detail.",
        "If you don't know something, say so, then show how you would think about it. That is better than bluffing.",
        "If the panel interrupts, go with them; they are steering towards what they want to hear.",
      ],
    },
    {
      h2: "How should you practise?",
      bullets: [
        "Write a full version, then cut it to about 200 words.",
        "Say it aloud five times, timing each attempt, and record one.",
        "Memorise the structure and key facts, not the exact words, so it sounds natural.",
        "Try it with a friend who interrupts, then in an AI mock interview to see where follow-ups go.",
      ],
      links: [
        { to: MOCK, label: "Free AI mock interview" },
        { to: WHY_MBA_PATH, label: "How to answer 'why MBA'" },
        { to: GDPI_PLAN_PATH, label: "GDPI preparation plan after CAT" },
      ],
    },
  ],
  faqs: [
    {
      q: "How long should 'tell me about yourself' be in an MBA interview?",
      a: "60 to 90 seconds — roughly 150–200 words at a normal pace. Keep a 30-second version for when the panel asks you to be brief.",
    },
    {
      q: "Should I mention my family background?",
      a: "Only if it explains a choice you made, such as working in a family business, and then in one line. The panel has your form; they want your story, not your family's.",
    },
    {
      q: "Should I memorise my answer?",
      a: "Memorise the structure and your key facts, not the exact words. A word-for-word answer sounds rehearsed and breaks when the panel interrupts.",
    },
    {
      q: "Should I start with my name?",
      a: "The panel already knows it. A short greeting is fine; then start with who you are now.",
    },
    {
      q: "Can I use one of these sample answers?",
      a: "No. They are invented to show the structure. Build yours from your own facts, because every follow-up question will test them.",
    },
  ],
  sources: [IIMA_POLICY, IIMC_POLICY],
};

// ── 3. Why MBA ────────────────────────────────────────────────────────────────

const whyMba: MbaGuide = {
  path: WHY_MBA_PATH,
  group: "interview",
  seoTitle: "Why MBA? Interview Answer With Examples",
  description:
    "How to answer 'why MBA' in an interview: a structure for freshers and experienced candidates, sample answers, and 'why now' and 'why this school'.",
  h1: "Why MBA? How to Answer It in Your Interview, With Examples",
  answer:
    "A strong 'why MBA' answer links four things: what you have done so far, the specific goal you want next, the skills or exposure you lack for it, and why a full-time MBA — now — is the right way to get them. Freshers draw on projects, internships and college roles; experienced candidates on what they have run into at work. Salary and vague 'managerial exposure' do not convince a panel.",
  cardDetail: "Fresher and experienced answers, 'why now' and 'why this school'",
  updated: UPDATED,
  takeaways: [
    "Goal first: a specific short-term role and industry, and a direction for the long term.",
    "Name the gap: what you lack for that goal, and why an MBA fills it better than staying where you are.",
    "'Why now' needs a reason from your own timeline, not 'the earlier the better'.",
    "'Why this school' comes from the institute's own website and documents, never from rankings alone.",
  ],
  tool: mockTool("The AI panel opens with your introduction and why you want an MBA now, and presses once if your answer is vague — so you find the weak spots before a real panel does."),
  sections: [
    {
      h2: "What is the panel checking when it asks 'why MBA'?",
      bullets: [
        "That you have a goal specific enough to plan for.",
        "That you know what you lack for it — the honest gap.",
        "That you understand what an MBA actually teaches, not only what it pays.",
        "That the answer fits your form and your introduction.",
        "That the plan is realistic for your background.",
      ],
      paragraphs: [
        `The answer matters: where institutes publish final weights, the interview counts heavily — ${IIMA_FINAL.pi}% of the final score at IIM Ahmedabad and ${IIMC_FINAL.pi} of 100 points at IIM Calcutta (2027-29 policies)${SJMSOM_FINAL ? `, and 42.5% at ${SJMSOM_FINAL.c.shortName} (its published criteria)` : ""}.`,
      ],
    },
    {
      h2: "What structure should you use?",
      table: {
        caption: "A five-step 'why MBA' answer (60–90 seconds)",
        head: ["Step", "Question it answers", "Example line"],
        rows: [
          ["1. Trigger", "What did you see or do that started this?", "'Running sponsorships for our fest, I found I enjoyed the money and people side more than the engineering.'"],
          ["2. Goal", "What do you want to do after the MBA?", "'An operations role in a manufacturing or consumer company.'"],
          ["3. Gap", "What do you lack for that?", "'Finance, people management and supply-chain decisions at scale.'"],
          ["4. Why an MBA", "Why not learn it on the job or through a course?", "'A full-time MBA gives structured grounding, live projects and an internship to test the goal.'"],
          ["5. Why now", "Why this year?", "'I know what I want, and an MBA is the most direct entry into these roles.'"],
        ],
      },
    },
    {
      h2: "What does a good fresher answer sound like?",
      paragraphs: [
        "The people and numbers in these samples are invented to show the structure. Use your own facts; the panel will test them.",
      ],
      samples: [
        {
          label: "Illustrative answer: final-year B.Sc. Statistics student",
          text: "In my second year I did a two-month internship with a microfinance company in Pune, cleaning repayment data for their branches. I noticed that a few branches had far more late payments, and when I mapped them against loan size and the borrowers' business types, a pattern showed up that the branch managers hadn't seen. My manager used it in a review meeting. That was the first time my statistics turned into a business decision, and I want to do that for a living — in credit and risk in a bank or NBFC. Right now I can analyse data, but I don't understand the business side well enough: how lending products are priced, how a branch is run, how to persuade a manager to change something. A full-time MBA gives me that grounding, plus a summer internship to test the goal before I commit. I'd rather do it now, while I'm clear about the direction, than drift into a job that doesn't lead there.",
        },
      ],
      bullets: [
        "Why it works: a real trigger, a specific goal (credit and risk), an honest gap (the business side) and a reason for now that does not attack working first.",
        "Expect: 'Why not join a bank as an analyst and learn on the job?' Have an answer that respects that option.",
      ],
    },
    {
      h2: "What does a good experienced answer sound like?",
      samples: [
        {
          label: "Illustrative answer: three years in sales at a consumer goods distributor",
          text: "I've spent three years in sales with a consumer goods distributor in Lucknow, and for the last year I've handled forty retail accounts on my own. Last year I proposed a monthly credit-and-scheme plan for our top twenty stores, and those stores grew about 18% while the rest of my territory grew 7%. But when I suggested rolling it out across the region, I couldn't answer the regional head's questions on margins and trade spend. I could sell the idea; I couldn't build the business case. My goal is brand or category management in a consumer company, where those decisions are made. I've reached the point where my job is teaching me less each year. An MBA would give me marketing, finance and analytics properly, and a route into brand roles that are hard to enter from distributor sales. Waiting longer would only make the switch harder.",
        },
      ],
      bullets: [
        "Why it works: a measured result, a concrete moment where the gap showed, a goal that follows, and a 'why now' tied to the candidate's own career.",
        "Expect: 'Why not move into the company's own sales team and work up?' and questions on trade spend and margins.",
      ],
    },
    {
      h2: "How do you answer 'why now'?",
      paragraphs: ["Freshers and experienced candidates face different versions of this question."],
      bullets: [
        "Fresher ('Why not work for a few years first?'): agree that work experience has value, then give your reason — a clear goal, a path where the MBA is the usual entry, and the internships and projects you have already done.",
        "Experienced ('Why not stay and grow?'): say what has changed — a ceiling in your role, a goal that needs skills your job cannot teach, a switch that gets harder with time.",
        "Never criticise people who choose differently, and never say 'the earlier the better' without a personal reason.",
      ],
      links: [{ to: "/mba-resources/mba-without-work-experience", label: "MBA without work experience" }],
    },
    {
      h2: "How do you answer 'why this school'?",
      bullets: [
        "Research from the institute's own website and admission documents: programme structure, the specialisations and electives it lists, its location and nearby industry, live projects, exchange options, student clubs.",
        "Pick two specifics that connect to your goal and say how you would use them.",
        "Don't rely on rankings or placement figures alone; every candidate can quote those.",
        "If asked about other calls or offers, be honest. Say you will decide on fit with your goal, and don't promise to join regardless.",
      ],
      links: [
        { to: MBA_PATHS.colleges, label: "MBA college profiles with official sources" },
        { to: MBA_PATHS.compare, label: "Compare MBA colleges" },
      ],
    },
    {
      h2: "What mistakes weaken a 'why MBA' answer?",
      bullets: [
        "Leading with salary, placements, brand or peer pressure.",
        "Vague lines such as 'holistic development' or 'managerial exposure'.",
        "A goal that changes between your form, your introduction and this answer.",
        "A long-term goal with no short-term step ('I want to be a CEO').",
        "Not knowing what an MBA covers — the core subjects, the internship, the specialisations.",
      ],
    },
    {
      h2: "What if you are not sure of your long-term goal?",
      paragraphs: [
        "That is normal, and panels know it. Be specific about the next step — the role and kind of company you want after the MBA — and give a direction for the long term, such as 'leading a business unit in financial services'. Don't invent a precise ten-year plan you cannot defend.",
      ],
      links: [
        { to: TELL_ME_PATH, label: "Tell me about yourself: structure and samples" },
        { to: MOCK, label: "Practise with the AI mock interview" },
      ],
    },
  ],
  faqs: [
    {
      q: "Can I say I want an MBA for a higher salary?",
      a: "Money is a fair consideration, but it should not be your main answer. Lead with the goal and the gap; if asked directly, you can say the MBA should also improve your earning potential.",
    },
    {
      q: "How do I answer 'why MBA after engineering'?",
      a: "Show a moment where the business side of your work interested you more than the technical side, name the role you want, and explain what the MBA adds that an engineering career does not.",
    },
    {
      q: "How do I answer 'why MBA after B.Com — isn't it repetition'?",
      a: "Admit the overlap, then explain the difference: a B.Com builds concepts, an MBA applies them to decisions through cases, projects and an internship. Name the gaps you want to fill, such as strategy, analytics or leadership.",
    },
    {
      q: "What if my goal changes after the MBA?",
      a: "Panels accept that goals evolve. What they test is whether your current goal is thought through, so make it specific and honest.",
    },
    {
      q: "How long should my 'why MBA' answer be?",
      a: "About 60–90 seconds. Cover the trigger, goal, gap, why an MBA and why now, then stop and let the panel ask more.",
    },
  ],
  sources: present([IIMA_POLICY, IIMC_POLICY, SJMSOM_FINAL?.source]),
};

// ── 4. IIM calls with low academics / no work experience ────────────────────────

interface PolicyRow {
  name: string;
  says: string;
  batch: string;
  source: OfficialSource;
}

const ACADEMIC_ROWS: PolicyRow[] = present<PolicyRow>([
  {
    name: "IIM Ahmedabad",
    says: `Scored. Class 10, Class 12 and degree marks each earn 1–10 rating points (60% earns 2; above 90% earns 10). The rating — with work experience and gender diversity, ${IIMA_RATING_MAX} points at most — is 35% of the shortlisting composite.`,
    batch: "2027-29",
    source: IIMA_POLICY,
  },
  {
    name: "IIM Calcutta",
    says: "Scored at shortlisting only. Class 10 earns 0–10 and Class 12 earns 0–15 of 85 points (below 60% earns 0; 60% to below 65% earns 2 and 3). Graduation marks are not scored. Final selection does not use Class 10 or 12 marks.",
    batch: "2027-29",
    source: IIMC_POLICY,
  },
  KOZHIKODE && {
    name: KOZHIKODE.c.shortName,
    says: "Hard minimum. Class 10 and Class 12 at least 60% for General, EWS and NC-OBC (55% for SC, ST and PwD), and graduation at least 60% (50% for CA/CMA/CS).",
    batch: KOZHIKODE.batch,
    source: KOZHIKODE.source,
  },
  JAP && {
    name: "IIM Kashipur, Raipur, Ranchi, Tiruchirappalli (JAP)",
    says: `Hard minimum to register for JAP: Class 10 and 12 at least 60% and graduation 50% for General, EWS and NC-OBC; 55%, 55% and 45% for SC and ST; 45% each for PwD.${RAIPUR_GRAD ? " IIM Raipur also asks for 60% in graduation (General, EWS, NC-OBC) for its merit list." : ""}`,
    batch: JAP.batch,
    source: JAP.source,
  },
  SHILLONG && SHILLONG_ACAD && {
    name: SHILLONG.c.shortName,
    says: "Scored, no minimum. Class 10, 12 and graduation marks feed its application rating, which is 35% of the composite (CAT 65%).",
    batch: SHILLONG.batch,
    source: SHILLONG.source,
  },
  AMRITSAR && {
    name: AMRITSAR.c.shortName,
    says: "Scored, no minimum. Class 10, 12 and graduation are scoring parameters in its shortlist.",
    batch: AMRITSAR.batch,
    source: AMRITSAR.source,
  },
  SAMBALPUR && {
    name: SAMBALPUR.c.shortName,
    says: "Scored, no minimum. Class 10, 12 and graduation are pre-interview scoring components.",
    batch: SAMBALPUR.batch,
    source: SAMBALPUR.source,
  },
  UDAIPUR && {
    name: UDAIPUR.c.shortName,
    says: "Profile used. Class 10, 12, graduation, work experience and gender are used for the interview shortlist; no separate minimum stated.",
    batch: UDAIPUR.batch,
    source: UDAIPUR.source,
  },
  ...present([NAGPUR, ROHTAK, VIZAG, MUMBAI]).map((x) => ({
    name: x.c.shortName,
    says: "No Class 10 or 12 minimum stated in the policy we hold, beyond the bachelor's degree rule. Check how its shortlist scores your profile.",
    batch: x.batch,
    source: x.source,
  })),
]);

/** Where academics count before and after the interview, by institute. */
const BEFORE_AFTER_ROWS: string[][] = present([
  ["IIM Ahmedabad", "Class 10, 12, degree: rating points (35% of the composite, with work experience and gender)", `Interview ${IIMA_FINAL.pi}%, writing test ${IIMA_FINAL.awt}%, shortlisting composite ${IIMA_FINAL.composite}% (so academics still count, through the composite)`],
  ["IIM Calcutta", "Class 10 (10 points) and Class 12 (15 points) of 85", `Not used. CAT ${IIMC_FINAL.cat}, interview ${IIMC_FINAL.pi}, writing test ${IIMC_FINAL.wat}, work experience up to ${IIMC_FINAL.workEx}, academic diversity up to ${IIMC_FINAL.academicDiversity}`],
  FMS_SHORT && FMS_FINAL ? [FMS_SHORT.c.shortName, `Not used: weighted CAT score only (${FMS_SHORT.text})`, `${FMS_FINAL.text}. Class 10 and 12 marks of 60% to below 75% earn 5 of 10; 75% and above earn 10.`] : null,
  MDI_SHORT && MDI_FINAL ? [MDI_SHORT.c.shortName, MDI_SHORT.text, MDI_FINAL.text] : null,
  DMS_SHORT && DMS_FINAL ? [DMS_SHORT.c.shortName, DMS_SHORT.text, DMS_FINAL.text] : null,
  SJMSOM_SHORT && SJMSOM_FINAL ? [SJMSOM_SHORT.c.shortName, SJMSOM_SHORT.text, SJMSOM_FINAL.text] : null,
  TISS_SHORT && TISS_FINAL ? [TISS_SHORT.c.shortName, `Not used: ${TISS_SHORT.text}`, "CAT score 70%, online interview 30%"] : null,
]);

const IIMA_GAP = 10 - 2; // Class 12 above 90% (10 points) vs 60% (2 points)
const IIMA_GAP_PERCENTILE = iimaPercentileEquivalent(IIMA_GAP);

const lowAcademics: MbaGuide = {
  path: LOW_ACADEMICS_PATH,
  group: "interview",
  seoTitle: "IIM With Low 10th/12th Marks or No Work-Ex",
  description:
    "Can you get an IIM call with 60% in 12th or no work experience? How IIM shortlists score academics, IIM by IIM, from official policies, and your options.",
  h1: "IIM Calls With Low Academics or No Work Experience: What the Policies Say",
  answer:
    "Low Class 10 or 12 marks do not stop you applying to most IIMs, but where academics are scored they cost points that only a higher CAT score can make up. At IIM Calcutta, 60% in Class 12 earns 3 of 15 points; at IIM Ahmedabad, 2 of 10. A few IIMs set hard minimums. No IIM policy we hold requires work experience; freshers only miss the points it earns.",
  cardDetail: "60% in 12th, no work experience: what IIM policies actually do",
  updated: UPDATED,
  takeaways: [
    "A hard minimum rules you out; a scored factor only costs points. Check which one each IIM uses.",
    "At IIM Calcutta, Class 10 and 12 marks count only for the interview shortlist, not for final selection.",
    "No IIM two-year MBA policy we hold requires work experience; it adds a few points where it is scored.",
    "Some institutes rank their interview shortlist or merit list on the entrance score, with no Class 10 or 12 marks — TISS, XLRI and Maharashtra's CAP among them.",
  ],
  tool: {
    to: CALL_PREDICTOR.to,
    label: CALL_PREDICTOR.label,
    reason: "Check your percentile and category against every IIM's published figures first; academics matter only where you clear those.",
  },
  sections: [
    {
      h2: "Can you get an IIM call with 60% in Class 12?",
      paragraphs: [
        "Yes, at many IIMs — but how much 60% hurts depends on whether an IIM sets a hard minimum or scores your marks. Here is what each policy we hold says about Class 10, Class 12 and graduation marks:",
      ],
      table: {
        caption: "What IIM admission policies do with Class 10, 12 and graduation marks",
        head: ["IIM", "What its policy says", "Policy batch"],
        rows: ACADEMIC_ROWS.map((r) => [r.name, r.says, r.batch]),
      },
      notes: [
        "With exactly 60% in Class 12 you meet the 'at least 60%' floor at IIM Kozhikode and the JAP IIMs (as General, EWS or NC-OBC), lose points where marks are scored, and face no Class 12 floor at the IIMs whose policies set none.",
        "Several IIMs had not published 2027-29 policies when we last checked; their rows are from 2026-28 (CAT 2025). Check each IIM's current policy before you rely on a row.",
        CAT_SAYS_50
          ? "Graduation: CAT itself requires a bachelor's degree with at least 50% (45% for SC, ST and PwBD), so that is the floor everywhere."
          : "Graduation: CAT itself requires a bachelor's degree with minimum marks; check the CAT eligibility rules.",
      ],
      links: [
        { to: MBA_PATHS.iimCutoffs, label: "IIM cut-offs by category" },
        { to: CALL_PREDICTOR.to, label: CALL_PREDICTOR.label },
        { to: MBA_PATHS.eligibility, label: "MBA eligibility" },
      ],
    },
    {
      h2: "How much do low marks cost in the shortlist?",
      paragraphs: [
        "Two worked examples from the published formulas.",
        `IIM Calcutta: take two General male candidates with the same CAT score. One has 62% in Class 12 (3 points), the other 82% (15 points). The 12-point gap is out of 85 — more than a fifth of the 56 points CAT can contribute. Class 10 marks add up to 10 more points. The first candidate needs a clearly higher CAT score to be ranked level.`,
        `IIM Ahmedabad: 60% in Class 12 earns 2 rating points; above 90% earns 10. The rating is divided by the average of the top 50 ratings in the applicant pool and weighted 35%, against 65% for the CAT percentile. IIMA does not publish that top-50 average. If it is close to the ${IIMA_RATING_MAX}-point maximum, an ${IIMA_GAP}-point gap is worth roughly ${IIMA_GAP_PERCENTILE} CAT percentile points — our arithmetic, an estimate only. IIMA then normalises the composite within your undergraduate discipline, so you are compared with applicants from your own stream.`,
      ],
      table: {
        caption: "Points for Class 10 and 12 marks at IIM Calcutta (2027-29) and IIM Ahmedabad (2027-29)",
        head: ["Marks", "IIM Calcutta: Class 10 / Class 12 points", "IIM Ahmedabad: rating points (each of Class 10, 12, degree)"],
        rows: [
          ["Below 60%", "0 / 0", "55% or less: 1; above 55% up to 60%: 2"],
          ["60% to 65%", `${IIMC_MARK_BANDS[4][1]} / ${IIMC_MARK_BANDS[4][2]}`, "Above 60% up to 70%: 3"],
          ["65% to 70%", `${IIMC_MARK_BANDS[3][1]} / ${IIMC_MARK_BANDS[3][2]}`, "Above 60% up to 70%: 3"],
          ["70% to 75%", `${IIMC_MARK_BANDS[2][1]} / ${IIMC_MARK_BANDS[2][2]}`, "Above 70% up to 80%: 5"],
          ["75% to 80%", `${IIMC_MARK_BANDS[1][1]} / ${IIMC_MARK_BANDS[1][2]}`, "Above 70% up to 80%: 5"],
          ["80% to 90%", `${IIMC_MARK_BANDS[0][1]} / ${IIMC_MARK_BANDS[0][2]}`, `Above 80% up to 90%: ${IIMA_MARK_BANDS[4][1]}`],
          ["Above 90%", `${IIMC_MARK_BANDS[0][1]} / ${IIMC_MARK_BANDS[0][2]}`, `${IIMA_MARK_BANDS[5][1]}`],
        ],
      },
      notes: [
        "IIM Calcutta's bands include their lower edge (60% falls in '60% to below 65%'); IIM Ahmedabad's include their upper edge (60% falls in 'above 55% up to 60%').",
        "These are shortlisting formulas, not admission. Calls also depend on who else applies that year.",
      ],
    },
    {
      h2: "Do academics still count after the interview?",
      paragraphs: [
        "Often less, sometimes not at all. Once you are in the room, the interview usually carries the most weight:",
      ],
      table: {
        caption: "Academics before and after the interview (from each institute's admission document)",
        head: ["Institute", "Shortlist for interview", "Final selection"],
        rows: BEFORE_AFTER_ROWS,
      },
      links: [
        { to: GDPI_PLAN_PATH, label: "GDPI preparation plan after CAT" },
        ...present([FMS_SHORT, MDI_SHORT, DMS_SHORT].map((x) => (x ? { to: collegePath(x.c.slug), label: `${x.c.shortName} selection process` } : null))),
      ],
    },
    {
      h2: "Can you get an IIM call without work experience?",
      paragraphs: [
        "Yes. None of the IIM two-year MBA policies we hold requires work experience, and freshers are shortlisted and admitted. Where experience is scored, a fresher gives up a few points, which a strong CAT score and interview can outweigh. What the policies say:",
      ],
      bullets: present([
        "IIM Ahmedabad (2027-29): under 12 months earns 0 rating points; 12 to 36 months earns 0.2 points per month beyond 11; over 36 months earns 5 (the maximum).",
        `IIM Calcutta (2027-29): up to ${IIMC_FINAL.workEx} of 100 points at final selection, for experience after your bachelor's degree only. Internships, articleship and unpaid work do not count, and you need an employer letter and payslips.`,
        MDI_SHORT ? `${MDI_SHORT.c.shortName}: work experience is 10% of its interview shortlist.` : null,
        DMS_SHORT ? `${DMS_SHORT.c.shortName}: work experience is 7 of its shortlisting index.` : null,
        SJMSOM_SHORT ? `${SJMSOM_SHORT.c.shortName}: work experience is 5% of its interview shortlist.` : null,
        SAMBALPUR_WORK ? `${SAMBALPUR_WORK.c.shortName} (${SAMBALPUR_WORK.batch}): the General minimum drops from 90 to 85 for men with at least one year of relevant work experience, and for all women.` : null,
      ]),
      links: [{ to: "/mba-resources/mba-without-work-experience", label: "MBA without work experience" }],
    },
    {
      h2: "Which diversity points can help?",
      bullets: present([
        "Gender: IIM Ahmedabad adds 3 rating points for non-male candidates; IIM Calcutta adds 4 of 85 shortlisting points for female and transgender candidates.",
        DMS_SHORT ? `${DMS_SHORT.c.shortName} gives gender diversity 8 in its shortlisting index.` : null,
        TISS_SHORT ? `${TISS_SHORT.c.shortName} adds 3 marks for female and transgender candidates at shortlisting.` : null,
        BODH_GAYA_SNG ? `${BODH_GAYA_SNG.c.shortName} (CAP, ${BODH_GAYA_SNG.batch}) has supernumerary seats for girls with lower published cut-offs.` : null,
        "Academic diversity: IIM Calcutta gives up to 6 final-selection points by degree — for example 0 for an engineering bachelor's and 4 for a non-engineering one, more for law and CA/ICWA/CS combinations.",
        "IIM Ahmedabad compares you within your undergraduate discipline, so engineers are ranked against engineers and commerce graduates against commerce graduates.",
        MDI_SHORT ? `${MDI_SHORT.c.shortName} gives academic and gender diversity 5% each in its shortlist.` : null,
      ]),
    },
    {
      h2: "What are your realistic options if your academics are low?",
      bullets: present([
        `Apply to every IIM whose minimums you clear and which sets no academic floor you miss. The ${CALL_PREDICTOR.label} checks your percentile and category against each one's published figures.`,
        CAP ? "CAP IIMs — Bodh Gaya, Jammu and Sirmaur — run one common registration, and each publishes its own shortlisting cut-offs." : null,
        TISS_SHORT && TISS_FINAL ? `${TISS_SHORT.c.shortName}: shortlist on CAT score (97%) plus gender diversity (3%); final merit is CAT 70% and interview 30%.` : null,
        XLRI_SHORT ? `${XLRI_SHORT.c.shortName}: its interview shortlist is based only on XAT scores (academics count later, in the final list).` : null,
        FMS_SHORT ? `${FMS_SHORT.c.shortName}: shortlists on a weighted CAT score alone; Class 10 and 12 marks count 10% each at the final stage.` : null,
        "Maharashtra's MBA/MMS CAP: under its published rules, merit is on your percentile in MAH-CET, CAT or CMAT, and all-India candidates may apply with a CAT score.",
        "Exams still ahead — check the official dates on the deadlines page.",
      ]),
      links: [
        { to: examPath("mah-mba-cet"), label: "MAH-MBA/MMS CET and CAP" },
        { to: MBA_PATHS.deadlines, label: "MBA admission deadlines" },
        { to: "/mba-without-cat", label: "MBA without CAT" },
        ...present([TISS_SHORT, XLRI_SHORT].map((x) => (x ? { to: collegePath(x.c.slug), label: x.c.shortName } : null))),
      ],
    },
    {
      h2: "How should you explain low marks in the interview?",
      paragraphs: [
        "Panels often ask. They want ownership and evidence, not excuses. Keep it under a minute. An example first, then the four steps it follows:",
      ],
      bullets: [
        "Acknowledge the marks directly.",
        "Give the honest reason in one or two sentences — where your energy went, or what you misjudged.",
        "Point to evidence since: later academic results, your CAT score, projects, work.",
        "Say what you changed in how you study or work.",
      ],
      samples: [
        {
          label: "Illustrative answer (invented details)",
          text: "My Class 12 score was 61%, and that's on me. I spent most of that year on state-level cricket and didn't manage my time. It taught me to plan properly: in college my marks went up every year, and I now plan my week before it starts. My CAT score is the clearest sign of what I can do when I prepare well.",
        },
      ],
      links: [
        { to: MOCK, label: "Practise this question in the AI mock interview" },
        { to: TELL_ME_PATH, label: "Tell me about yourself" },
      ],
    },
    {
      h2: "How reliable is this guide?",
      paragraphs: [
        DISCLAIMER,
        "The IIM Ahmedabad and IIM Calcutta formulas are from their 2027-29 policies. Other rows come from the policy batch shown. The percentile-equivalent figure for IIM Ahmedabad is our estimate under a stated assumption, not an IIM figure. Nothing here predicts a call.",
      ],
    },
  ],
  faqs: [
    {
      q: "Can I get an IIM with 60% in 12th?",
      a: "Yes, many IIMs will consider you. Some IIMs set a hard minimum of 60% for General, EWS and NC-OBC candidates — IIM Kozhikode and the JAP IIMs in their 2026-28 policies — and exactly 60% meets it. Others score your marks: 60% earns 3 of 15 points at IIM Calcutta and 2 of 10 at IIM Ahmedabad, so you need a higher CAT score to make up for it.",
    },
    {
      q: "Can I get an IIM without work experience?",
      a: "Yes. No IIM two-year MBA policy we hold requires work experience, and freshers are admitted. Where experience is scored you give up a few points — for example, under 12 months earns 0 of IIM Ahmedabad's 5 work-experience points — which a strong CAT score and interview can outweigh.",
    },
    {
      q: "Do IIMs consider 10th marks?",
      a: "Many do. IIM Ahmedabad and IIM Calcutta score Class 10 in their shortlists, and IIM Kozhikode and the JAP IIMs set Class 10 minimums. Check each IIM's current policy.",
    },
    {
      q: "Will a high CAT percentile make up for low academics?",
      a: "Partly. At IIMs that score academics, a higher CAT score offsets lost points; at IIMs with a hard minimum, it cannot. After the interview, academics often matter less — IIM Calcutta drops Class 10 and 12 marks entirely from final selection.",
    },
    {
      q: "Is graduation percentage important for IIMs?",
      a: CAT_SAYS_50
        ? "CAT requires at least 50% in your bachelor's degree (45% for SC, ST and PwBD). Beyond that it varies: IIM Ahmedabad scores degree marks, IIM Kozhikode's 2026-28 policy set 60%, and IIM Calcutta does not score graduation marks in its shortlist."
        : "It varies: IIM Ahmedabad scores degree marks, IIM Kozhikode's 2026-28 policy set a 60% minimum, and IIM Calcutta does not score graduation marks in its shortlist.",
    },
  ],
  sources: present<OfficialSource | Source>([
    IIMA_POLICY,
    IIMC_POLICY,
    CAT_ELIGIBILITY?.source,
    ...ACADEMIC_ROWS.map((r) => r.source),
    FMS_FINAL?.source,
    MDI_SHORT?.source,
    DMS_SHORT?.source,
    SJMSOM_SHORT?.source,
    TISS_SHORT?.source,
    XLRI_SHORT?.source,
    SAMBALPUR_WORK?.source,
    BODH_GAYA_SNG?.source,
    MAH_CAP_RULES,
    MAH_CAP_NOTICE,
  ]),
};

/** Interview-season guides, in MBA_GUIDE_PATHS order. */
export const INTERVIEW_GUIDES: MbaGuide[] = [gdpiPlan, tellMe, whyMba, lowAcademics];

/** The interview guides and tool, as hub cards (used by the interview hub and the mock interview page). */
export const INTERVIEW_CARDS: { to: string; label: string; detail: string }[] = [
  { to: GDPI_PLAN_PATH, label: "How to prepare for GDPI after CAT", detail: "Week-by-week plan from December to your interviews" },
  { to: MOCK, label: "Free AI mock interview", detail: "Three-member AI panel, follow-ups, scored report" },
  { to: TELL_ME_PATH, label: "Tell me about yourself", detail: "60–90 second structure and three sample answers" },
  { to: WHY_MBA_PATH, label: "Why MBA? Interview answer", detail: "Fresher and experienced answers, why now, why this school" },
  { to: LOW_ACADEMICS_PATH, label: "IIM calls with low academics", detail: "60% in 12th or no work experience: what policies do" },
];

