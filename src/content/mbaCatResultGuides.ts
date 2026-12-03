import type { OfficialSource, Source } from "@/api/mba";
import type { MbaGuide } from "@/content/mbaGuides";
import { CAT_2026_KEY_DATES, CAT_EXAM, CAT_MARKING_SOURCE } from "@/lib/mbaPublic";
import { PERCENTILE_ANCHORS } from "@/lib/catPercentile";
import { MBA_PATHS, examPath } from "@/lib/mbaRoutes.mjs";

/**
 * Post-CAT guides: the response sheet, answer key objections and what comes
 * next. Facts from official CAT documents are cited in Sources. The response
 * sheet release (3 Dec 2026) and the objection window (8–10 Dec 2026) are the
 * CAT Centre's announcements on iimcat.ac.in, which blocks automated checks, so
 * the copy asks readers to confirm exact times in their candidate login.
 */

const UPDATED = "2026-12-03";
const SCORE_CALCULATOR = "/cat-score-calculator";

const bulletin = CAT_2026_KEY_DATES.find((d) => d.label === "Admit card download")?.source;
const examDay = CAT_2026_KEY_DATES.find((d) => d.label === "Exam date");
const result = CAT_2026_KEY_DATES.find((d) => d.label === "Result");

const CAT_WEBSITE: OfficialSource = {
  kind: "official",
  title: "CAT 2026 official website (iimcat.ac.in): candidate login, response sheet and objections",
  url: "https://iimcat.ac.in/",
  year: 2026,
  retrievedAt: UPDATED,
} as OfficialSource;

const present = <T,>(xs: (T | null | undefined | false)[]): T[] => xs.filter(Boolean) as T[];

const anchorRows = PERCENTILE_ANCHORS.filter((a) => [99.5, 99, 98, 95, 90, 85, 80].includes(a.percentile)).map((a) => [
  `${a.percentile}`,
  String(a.overall),
  String(a.VARC),
  String(a.DILR),
  String(a.QA),
]);

export const CAT_RESULT_GUIDES: MbaGuide[] = [
  {
    path: "/mba-resources/cat-response-sheet",
    seoTitle: "CAT 2026 Response Sheet: Download & Score",
    description:
      "CAT 2026 response sheet: how to download it from iimcat.ac.in, what it shows, how to calculate your score from it and how to object to the answer key.",
    h1: "CAT 2026 Response Sheet: How to Download It and Calculate Your Score",
    answer:
      "The CAT 2026 response sheet shows every question you were given, the answer you marked and the provisional answer key. The CAT Centre released it on 3 December 2026 on iimcat.ac.in. Download it with your CAT login, paste its link into a score calculator for your exact score, and raise objections in the window from 8 to 10 December if a key looks wrong.",
    cardDetail: "Download steps, what it shows, your exact score and the objection process",
    updated: UPDATED,
    tool: {
      to: SCORE_CALCULATOR,
      label: "CAT score calculator",
      reason: "Paste your response sheet link and every answer is checked against the official key for your exact score.",
    },
    takeaways: [
      "The response sheet is your own paper: each question, the answer you marked and the provisional answer key.",
      "Download it from iimcat.ac.in with your CAT user ID and password; save a PDF copy straight away.",
      "Scoring: +3 for a correct answer, −1 for a wrong MCQ, 0 for a wrong TITA or an unanswered question.",
      "Objections to the provisional key: 8 to 10 December 2026, as announced on iimcat.ac.in.",
    ],
    sections: [
      {
        h2: "When was the CAT 2026 response sheet released?",
        paragraphs: [
          "The CAT Centre published candidate response sheets and the provisional answer key on 3 December 2026, four days after the exam. Every candidate sees only their own sheet, for their own slot.",
        ],
        table: {
          caption: "CAT 2026 dates after the exam",
          head: ["Event", "Date"],
          rows: present([
            examDay ? ["CAT 2026 exam", examDay.value] : null,
            ["Response sheet and provisional answer key", "3 December 2026"],
            ["Objection window for the answer key", "8 to 10 December 2026"],
            ["Final answer key", "After objections are reviewed"],
            result ? ["Result", "Likely by the first week of January 2027 (CAT 2026 bulletin)"] : null,
          ]),
        },
        notes: [
          "The response sheet and objection dates are the CAT Centre's announcements on iimcat.ac.in. Check the exact closing time in your candidate login: windows close on time and are not usually extended.",
        ],
      },
      {
        h2: "How do you download the CAT 2026 response sheet?",
        bullets: [
          "Go to iimcat.ac.in and log in with the CAT user ID and password you used to register.",
          "Open the response sheet link in your candidate dashboard. The sheet opens as a web page on cdn.digialm.com, the CAT Centre's exam platform.",
          "Save a copy: print the page to PDF (Ctrl + P, then Save as PDF on a computer, or Share then Print on a phone).",
          "Copy the page's link from the address bar too. You need it for an automatic score check, and it is the quickest way back to your sheet.",
          "Forgotten password? Use the password recovery option on the login page; the CAT helpdesk details are on iimcat.ac.in.",
        ],
        links: [{ to: SCORE_CALCULATOR, label: "Paste your response sheet link into the CAT score calculator" }],
      },
      {
        h2: "What does the CAT response sheet show?",
        paragraphs: [
          "The sheet lists every question in the order you saw it, section by section. A CAT 2026 sheet has 68 questions: 24 in VARC, 22 in DILR and 22 in Quant. For each question it shows:",
        ],
        bullets: [
          "The question and its options, with diagrams and passages as they appeared in the exam.",
          "Question type: MCQ (four options) or a type-in-the-answer question, shown on the sheet as “SA”.",
          "Question ID: the number to quote if you raise an objection.",
          "Status: Answered or Not Answered.",
          "Your response: “Chosen Option” for an MCQ, “Given Answer” for a TITA question, or “--” if you left it.",
          "The provisional answer key: the correct MCQ option is marked with a green tick, and a TITA question shows the accepted “Possible Answer”.",
          "At the top: your name, application number, test centre, and the date and time of your slot.",
        ],
      },
      {
        h2: "How do you calculate your CAT score from the response sheet?",
        paragraphs: [
          "Compare your response with the key for each question, then apply the official CAT marking. Add up each section, then the three sections.",
        ],
        table: {
          caption: "CAT marking scheme",
          head: ["Your answer", "MCQ", "TITA"],
          rows: [
            ["Correct", "+3", "+3"],
            ["Wrong", "−1", "0"],
            ["Not answered", "0", "0"],
          ],
        },
        notes: [
          "Example: in VARC you got 10 MCQs and 4 TITA questions right, 4 MCQs and 2 TITA questions wrong. Score = (10 + 4) × 3 − 4 × 1 = 38. Wrong TITA answers cost nothing.",
          "Faster: paste your response sheet link into our CAT score calculator. It reads all 68 questions and the key from your sheet, applies the marking and shows your section-wise score with each answer checked.",
        ],
        links: [
          { to: SCORE_CALCULATOR, label: "CAT score calculator (paste your response sheet link)" },
          { to: MBA_PATHS.answerKey, label: "CAT 2026 answer key with solutions" },
        ],
      },
      {
        h2: "What percentile could your CAT 2026 score mean?",
        paragraphs: [
          "No official score-to-percentile table exists: the IIMs normalise scores across the three slots and publish percentiles only with the result. Past scorecards give a useful guide. These are the approximate scaled scores that matched each percentile in CAT 2024 and CAT 2025:",
        ],
        table: {
          caption: "Approximate score needed for each percentile (CAT 2024 and 2025 average, estimate)",
          head: ["Percentile", "Overall", "VARC", "DILR", "QA"],
          rows: anchorRows,
        },
        notes: [
          "These are estimates from published analyses of past scorecards, not official figures. Your scaled score after normalisation can differ from your raw score.",
        ],
        links: [
          { to: MBA_PATHS.percentilePredictor, label: "CAT percentile predictor" },
          { to: MBA_PATHS.callPredictor, label: "IIM call predictor" },
        ],
      },
      {
        h2: "How do you object to the CAT 2026 answer key?",
        paragraphs: [
          "If you believe the provisional key is wrong for a question, you can challenge it during the objection window (8 to 10 December 2026, as announced). Check carefully first: the IIMs change a key only when the objection holds up.",
        ],
        bullets: [
          "Log in at iimcat.ac.in during the window and open the answer key objection link.",
          "Pick the question by its Question ID and state the answer you believe is correct.",
          "Explain why, briefly and precisely, and attach supporting material if the form allows it.",
          "Pay the objection fee for each question challenged (reported as ₹1,200 per question in recent years, refunded if the objection is accepted; check the fee on the form).",
          "The IIMs review every objection; the final key is used for the result, so recalculate your score once it is out.",
        ],
      },
      {
        h2: "What happens after the response sheet?",
        bullets: [
          "Objections are reviewed and the final answer key is fixed.",
          "Scores are normalised across the three slots, so your scaled score can differ from the raw score on your sheet.",
          "The result and percentiles come out, likely by the first week of January 2027 according to the CAT 2026 bulletin.",
          "IIMs and other CAT colleges then shortlist for WAT, GD and PI rounds using percentiles, sectional minimums and academic profile.",
          "Use the time now: shortlist colleges for your likely percentile and start GD-PI preparation.",
        ],
        links: [
          { to: MBA_PATHS.iimCutoffs, label: "IIM CAT cut-offs" },
          { to: "/mba-resources/how-to-prepare-for-gdpi-after-cat", label: "How to prepare for GD-PI after CAT" },
          { to: examPath("cat"), label: "CAT exam pattern" },
        ],
      },
    ],
    faqs: [
      {
        q: "Is the CAT response sheet the same as the answer key?",
        a: "Not quite. The response sheet is your personal record of the questions you got and the answers you marked; the CAT Centre's provisional answer key is shown on it, with the correct option ticked. The final answer key comes after objections.",
      },
      {
        q: "How do I download the CAT 2026 response sheet as a PDF?",
        a: "Open the response sheet from your iimcat.ac.in login, then print the page and choose Save as PDF. Save it straight away, and also copy the page's link.",
      },
      {
        q: "My response sheet link is not opening. What should I do?",
        a: "Log in again at iimcat.ac.in and open the response sheet from your dashboard to get a fresh link. If it still fails, contact the CAT helpdesk listed on iimcat.ac.in.",
      },
      {
        q: "Do wrong TITA answers have negative marking in CAT?",
        a: "No. A wrong type-in-the-answer question scores 0. Only a wrong MCQ costs 1 mark; every correct answer earns 3.",
      },
      {
        q: "Will my score from the response sheet match my CAT scorecard?",
        a: "Your raw score will match the final key, but the scorecard shows a scaled score after normalisation across slots, and the percentile depends on everyone's performance. Expect the scaled score to differ a little from the raw score.",
      },
      {
        q: "What is the fee to challenge the CAT answer key?",
        a: "In recent years it was ₹1,200 per question, refunded if the objection is accepted. Check the fee shown on the objection form in your login.",
      },
    ],
    sources: present<OfficialSource | Source>([CAT_WEBSITE, bulletin, CAT_MARKING_SOURCE, CAT_EXAM.versions[0]?.source]),
  },
];
