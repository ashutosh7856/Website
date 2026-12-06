import { ADMISSION_YEAR } from "@/lib/admissionYear";

/**
 * Copy for the two JEE Main tools (/jee-rank-predictor, /jee-college-predictor):
 * titles, the explanation under each tool and the FAQs (rendered on the page
 * and sent as FAQPage schema).
 *
 * Editorial rule: no dates, cut-offs, ranks or statistics that are not already
 * on the site. Exam facts match the JEE Main guide (src/content/examGuides.ts);
 * what the tools return matches the prediction API (src/api/jee.ts).
 */

const Y = ADMISSION_YEAR;

export interface JeeFaq {
  q: string;
  a: string;
}

export interface JeeToolCopy {
  path: string;
  /** Breadcrumb and schema name. */
  name: string;
  /** Browser title (the site name is appended by PageSEO). */
  title: string;
  description: string;
  h1: string;
  lead: string;
  how: { heading: string; paragraphs: string[] }[];
  faqs: JeeFaq[];
}

export const JEE_RANK_PREDICTOR: JeeToolCopy = {
  path: "/jee-rank-predictor",
  name: "JEE Main Rank Predictor",
  title: `JEE Main Rank Predictor ${Y}: Marks vs Rank`,
  description: `Free JEE Main rank predictor for ${Y}. Enter your Paper 1 marks out of 300 and how hard your shift was to see your estimated rank, a likely rank range and your percentile band.`,
  h1: `JEE Main Rank Predictor ${Y}`,
  lead: "Enter your expected JEE Main Paper 1 marks and how hard your shift felt. You get an estimated rank, the range it is likely to fall in and the percentile band for those marks.",
  how: [
    {
      heading: "How the rank predictor works",
      paragraphs: [
        "JEE Main Paper 1 is marked out of 300: 75 questions, 4 marks for a correct answer and 1 mark off for a wrong one. NTA holds the exam over several shifts, normalises the scores and reports each candidate's result as a percentile.",
        "Because of that normalisation, the same marks can give a different percentile in an easier or a harder shift. That is why the predictor asks how your shift felt as well as your marks. It then compares them with how marks, percentiles and ranks lined up in past results and gives you an estimate.",
      ],
    },
    {
      heading: "How to read your result",
      paragraphs: [
        "Estimated rank is the single most likely figure. The rank range is where your rank is likely to fall, and it is the number to plan with: build your college list so that it still works at the weaker end of the range.",
        "The percentile range shows the NTA percentile band those marks have mapped to. Confidence tells you how tightly past results agree at your score; a lower confidence means a wider spread, so lean on the range even more.",
        "Your official rank comes from NTA after the last session. If you take both sessions, your better NTA score counts.",
      ],
    },
    {
      heading: "What to do with your rank",
      paragraphs: [
        "Take the rank into the JEE Main college predictor to see which NITs, IIITs and GFTIs it has reached in recent JoSAA and CSAB rounds. Then read how JoSAA and state counselling work before you fill your choices.",
      ],
    },
  ],
  faqs: [
    {
      q: "How accurate is the JEE Main rank predictor?",
      a: "It is an estimate built on how marks, percentiles and ranks lined up in past JEE Main results, so treat the rank range as the answer rather than the single figure. Your actual rank depends on this year's candidates, paper difficulty and NTA's normalisation, and only NTA's result is official.",
    },
    {
      q: "Why does the predictor ask how hard my shift was?",
      a: "JEE Main runs over several shifts and NTA normalises the scores, so the same marks can lead to a higher percentile in a harder shift and a lower one in an easier shift. Choosing easy, moderate or difficult lets the estimate account for that.",
    },
    {
      q: "What is the maximum score in JEE Main Paper 1?",
      a: "In recent sessions Paper 1 has had 75 compulsory questions for 300 marks: 25 each in Physics, Chemistry and Mathematics. A correct answer earns 4 marks and a wrong answer costs 1 mark.",
    },
    {
      q: "I am taking both sessions. Which score counts?",
      a: "Your better NTA score of the two sessions counts for the rank list. You can run the predictor for each session's marks and plan with the better one.",
    },
    {
      q: "Is the JEE Main rank predictor free?",
      a: "Yes. The tool is free; you log in with your mobile number to see the full result, and it opens on the same page.",
    },
    {
      q: "What should I do after I know my expected rank?",
      a: "Check which colleges that rank has reached with the JEE Main college predictor, then read how JoSAA and state counselling work. A ProCounsel counsellor can also review your rank and choices with you, free.",
    },
  ],
};

export const JEE_COLLEGE_PREDICTOR: JeeToolCopy = {
  path: "/jee-college-predictor",
  name: "JEE Main College Predictor",
  title: `JEE Main College Predictor ${Y} by Rank & Percentile`,
  description: `Free JEE Main college predictor for ${Y}. Enter your marks or percentile, category, quota and seat pool to see NITs, IIITs and GFTIs with their JoSAA and CSAB closing ranks, marked Safe, Moderate or Reach.`,
  h1: `JEE Main College Predictor ${Y}`,
  lead: "Enter your JEE Main marks or percentile with your category, quota and seat pool. You get the NITs, IIITs and GFTIs your rank has reached in recent counselling rounds, with each programme's closing rank and your chance.",
  how: [
    {
      heading: "How the college predictor works",
      paragraphs: [
        "The predictor first turns your marks or percentile into an estimated JEE Main rank. It then compares that rank with the closing ranks of NIT, IIIT and GFTI programmes in the JoSAA Round 6 and CSAB special round data, for the category, quota and seat pool you chose.",
        "A closing rank is the last rank that got a seat in that programme in that round. If your rank is comfortably inside it, your chance is better; if it is close to or past it, the seat is less likely.",
      ],
    },
    {
      heading: "How to read Safe, Moderate and Reach",
      paragraphs: [
        "Safe, Moderate and Reach are the predictor's high, medium and low chance bands. Safe means your estimated rank sits well inside the past closing rank, Moderate means it is close, and Reach means you would need the closing rank to move in your favour.",
        "A balanced choice list has all three: a few Reach options at the top, a solid middle of Moderate ones and enough Safe ones at the end that you are not left without a seat. Closing ranks change every year and every round, so none of these is a guarantee.",
      ],
    },
    {
      heading: "Choosing the inputs",
      paragraphs: [
        "Use your percentile once NTA has published it; before the result, use your expected marks and how hard your shift felt. Pick the category you will be allotted under, the quota you are eligible for, and the seat pool: Female-only seats are an extra pool, so female candidates should check both.",
      ],
    },
  ],
  faqs: [
    {
      q: "Which colleges does the JEE Main college predictor cover?",
      a: "NITs, IIITs and GFTIs that admit through JoSAA and CSAB on JEE Main ranks. You can filter the list by institute type and sort it by closing rank.",
    },
    {
      q: "What data are the predictions based on?",
      a: "The closing ranks from the JoSAA Round 6 and CSAB special round data for each institute and programme, matched to your category, quota and seat pool. Closing ranks change every year, so use them as a guide, not a promise.",
    },
    {
      q: "What do Safe, Moderate and Reach mean?",
      a: "They are the predictor's high, medium and low chance bands. Safe means your estimated rank is well inside the programme's past closing rank, Moderate means it is close, and Reach means the closing rank would have to move in your favour.",
    },
    {
      q: "Should I enter marks or percentile?",
      a: "Your percentile, once NTA has published your result. Before that, enter your expected marks and choose how hard your shift was, and the predictor estimates the percentile and rank for you.",
    },
    {
      q: "What do Home State quota and Female-only pool mean?",
      a: "At NITs, part of the seats are for candidates from the state the NIT is in (Home State quota). The Female-only pool is a set of extra seats for female candidates, who are also considered for Gender-Neutral seats, so they should check both.",
    },
    {
      q: "Does a Safe college guarantee a seat?",
      a: "No. Seats depend on this year's closing ranks, how many candidates choose each programme and the order of your own choices. A Safe result means past rounds closed well beyond your rank, nothing more.",
    },
  ],
};
