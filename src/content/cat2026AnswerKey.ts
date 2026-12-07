/**
 * CAT 2026 (29 Nov 2026) memory-based questions, our solutions and the
 * slot-wise analysis, for /cat-2026-answer-key.
 *
 * UNOFFICIAL. The questions are what candidates recalled after the exam, so
 * wording, numbers and options may differ from the real paper. Every answer
 * here was worked out by our team (and brute-force checked where a check is
 * possible); none comes from the IIMs. The official provisional key and the
 * response sheets are published by the CAT Centre on iimcat.ac.in.
 *
 * Analysis lines summarise candidate feedback after each session. Keep them as
 * reported trends ("reported", "candidates said"), never as official figures.
 */

export type CatSection = "VARC" | "DILR" | "QA";

export interface KeyQuestion {
  /** Stable id for anchors and analytics, e.g. "s1-qa-07". */
  id: string;
  section: CatSection;
  topic: string;
  question: string;
  /** MCQ options as recalled; absent for type-in (TITA) questions. */
  options?: string[];
  /** The answer: an option letter plus value for MCQs, the value for TITA. */
  answer: string;
  /** Short worked solution. */
  solution: string;
  /** Set when the recalled question cannot be answered as stated. */
  caveat?: string;
}

export interface SlotAnalysis {
  slot: 1 | 2 | 3;
  overall: string;
  summary: string;
  sections: { id: CatSection; difficulty: string; points: string[] }[];
}

/** Last content review: the official key's status and the objection window were added on 7 Dec 2026. */
export const KEY_UPDATED = "7 Dec 2026";
export const KEY_UPDATED_ISO = "2026-12-07";

export const SLOT_1_QUESTIONS: KeyQuestion[] = [
  {
    id: "s1-va-01",
    section: "VARC",
    topic: "Fill in the blanks (vocabulary)",
    question:
      "The shift toward renewable energy is not just an environmental necessity but a (A) ____ challenge that requires global cooperation. As nations attempt to (B) ____ their carbon footprints, they face diverse economic barriers. Implementing these changes requires (C) ____ investment in sustainable infrastructure. A successful transition will eventually (D) ____ how we view energy consumption on a global scale.",
    options: [
      "1. mitigate, transform, monumental, systemic",
      "2. monumental, mitigate, transform, systemic",
      "3. systemic, mitigate, monumental, transform",
      "4. transform, systemic, mitigate, monumental",
    ],
    answer: "Option 3 (systemic, mitigate, monumental, transform)",
    solution:
      "A global-cooperation problem is a systemic challenge; nations mitigate (reduce) footprints; infrastructure needs monumental (very large) investment; the transition will transform how we view energy.",
  },
  {
    id: "s1-va-02",
    section: "VARC",
    topic: "Fill in the blanks (vocabulary)",
    question:
      "When we encounter new situations, concepts, or problems, we make (1) ____ of them by (2) ____ them onto older experiences and structures. Far from being a (3) ____ mental shortcut, analogy is a process by which humans generalise, adapt, and grow in (4) ____.",
    options: [
      "A. meaning, linking, inconsequential, life",
      "B. sense, mapping, minor, understanding",
      "C. use, engaging, quick, confidence",
      "D. fun, connecting, serious, skills",
      "E. most, relating, comprehensive, experience",
    ],
    answer: "B (sense, mapping, minor, understanding)",
    solution:
      "“Make sense of” is the idiom; ideas are mapped onto older structures; “far from being a minor shortcut” sets up the contrast; and analogy helps us grow in understanding.",
  },
  {
    id: "s1-qa-01",
    section: "QA",
    topic: "Number system",
    question:
      "N is a four-digit natural number in which the digits 4 and 7 appear next to each other at least once. If N is divisible by 15, how many values of N are possible?",
    options: ["A. 21", "B. 22", "C. 23", "D. 25"],
    answer: "B. 22",
    solution:
      "N must end in 0 or 5, so the pair 47/74 sits in places 1–2 or 2–3. Pair in places 1–2: the third digit must make the digit sum a multiple of 3, giving 3 choices for each last digit, so 2 × 2 × 3 = 12. Pair in places 2–3: likewise 12. 4740 and 7470 are counted twice, so 12 + 12 − 2 = 22.",
  },
  {
    id: "s1-qa-02",
    section: "QA",
    topic: "Simple and compound interest",
    question:
      "The amount after two years at simple interest is 4% less than the amount after two years at compound interest at the same annual rate. What is the rate?",
    options: ["A. 25%", "B. 15%", "C. 5%", "D. 20%"],
    answer: "A. 25%",
    solution: "1 + 2r = 0.96(1 + r)². At r = 0.25: 1.5 = 0.96 × 1.5625 = 1.5.",
  },
  {
    id: "s1-qa-03",
    section: "QA",
    topic: "Logarithms",
    question:
      "a and b are natural numbers with a/b = log₉ ∛32 × (log₂3 + log₄9 + log₈27). If HCF(a, b) = 3, find 2a + 3b.",
    answer: "48",
    solution:
      "Each term in the bracket equals log₂3, so the bracket is 3·log₂3. log₉ ∛32 = (5/3)·log₉2 = (5/6)·log₃2. The product is (5/6) × 3 = 5/2. With HCF 3, a = 15 and b = 6, so 2a + 3b = 30 + 18 = 48.",
  },
  {
    id: "s1-qa-04",
    section: "QA",
    topic: "Time and work",
    question:
      "A, B and C alone can finish a task in 240, 288 and 480 hours. Working together, A works 40% and B works 72% of the time C works. How many hours does C work?",
    answer: "160",
    solution: "If C works t hours: 0.4t/240 + 0.72t/288 + t/480 = 1, i.e. t/600 + t/400 + t/480 = 1, so 15t/2400 = 1 and t = 160.",
  },
  {
    id: "s1-qa-05",
    section: "QA",
    topic: "Algebra (minimum value)",
    question: "For positive reals x and y, find the minimum of (1/(5x) + 5y)(x + 1/y).",
    options: ["A. 36/5", "B. 6", "C. 5", "D. 26/5"],
    answer: "A. 36/5",
    solution: "Expanding gives 1/5 + 5 + 5xy + 1/(5xy) = 26/5 + (5xy + 1/(5xy)). The bracket is at least 2 (AM–GM), so the minimum is 36/5.",
  },
  {
    id: "s1-qa-06",
    section: "QA",
    topic: "Geometry (triangles)",
    question: "A triangle has sides 20, 32 and 48. Find the sum of its three altitudes.",
    options: ["A. 49√15/4", "B. 8√15", "C. 16√15", "D. 49√15/8"],
    answer: "A. 49√15/4",
    solution: "s = 50, area = √(50·30·18·2) = 60√15. Altitudes = 2·area/side = 6√15, 15√15/4 and 5√15/2, which add to 49√15/4.",
  },
  {
    id: "s1-qa-07",
    section: "QA",
    topic: "Profit and loss",
    question:
      "Item A is marked up 60% and sold at a ₹225 discount for a 40% profit. Item B sells for ₹375 less than A's selling price at a 20% profit. Find the total profit on 4 units of A and 6 of B.",
    options: ["A. ₹2,400", "B. ₹3,000", "C. ₹2,000", "D. ₹2,800"],
    answer: "B. ₹3,000",
    solution: "1.6c − 225 = 1.4c gives c = 1125, so A sells at 1575 (profit 450). B sells at 1200 with cost 1000 (profit 200). 4 × 450 + 6 × 200 = 3000.",
  },
  {
    id: "s1-qa-08",
    section: "QA",
    topic: "Functions (domain)",
    question: "Find the domain of f(x) = (x + 2) / (√(x + 3) − 1).",
    options: ["A. (−2, ∞)", "B. (−3, −2) ∪ (−2, ∞)", "C. [−3, −2) ∪ (−2, ∞)", "D. [−3, ∞)"],
    answer: "C. [−3, −2) ∪ (−2, ∞)",
    solution: "The root needs x ≥ −3, and the denominator is 0 when √(x + 3) = 1, i.e. x = −2. So x ≥ −3, x ≠ −2.",
  },
  {
    id: "s1-qa-09",
    section: "QA",
    topic: "Linear equations",
    question:
      "12 pens and 30 pencils cost ₹2,160; 30 pens and 12 pencils cost 10% more. If pen and pencil prices rise 15% and 25%, what do one pen and one pencil cost?",
    answer: "₹129",
    solution: "Adding the two equations: 42(p + q) = 4536, so p + q = 108. Subtracting: 18(p − q) = 216, so p − q = 12. So p = 60 and q = 48. New total: 69 + 60 = 129.",
  },
  {
    id: "s1-qa-10",
    section: "QA",
    topic: "Geometry (triangles)",
    question:
      "In triangle ABC, AC = BC = 10. Altitude CP meets AB at P. E is on BC with CE = 6 and PE ⟂ BC. Find the area of ABC.",
    options: ["A. 20√6", "B. 20√10", "C. 16√6", "D. 16√10"],
    answer: "A. 20√6",
    solution: "In right triangle CPB, PE is the altitude to the hypotenuse: CP² = 6 × 10 = 60 and PB² = 4 × 10 = 40. Area = ½ × 2PB × CP = 2√10 × 2√15 = 20√6.",
  },
  {
    id: "s1-qa-11",
    section: "QA",
    topic: "Permutations and combinations",
    question:
      "Five people are chosen from 8 doctors and 6 nurses, with at least 2 doctors and at least 1 nurse. Two particular doctors will not be chosen together. In how many ways?",
    options: ["A. 1620", "B. 1512", "C. 1440", "D. 1820"],
    answer: "A. 1620",
    solution: "Without the restriction: 28·20 + 56·15 + 70·6 = 1820. With both of those doctors in: 20 + 6·15 + 15·6 = 200. 1820 − 200 = 1620.",
  },
  {
    id: "s1-qa-12",
    section: "QA",
    topic: "Ratio and proportion",
    question:
      "A and C have coins in the ratio 3 : 5; B has none. A gives a third of their coins to B, and C gives B three fewer than a quarter of theirs. A : B is now 9 : 10. How many coins did A and C have at first?",
    answer: "864",
    solution: "A = 3k, C = 5k. Then A = 2k and B = k + 5k/4 − 3. 2k : (9k/4 − 3) = 9 : 10 gives k = 108, so A + C = 8k = 864.",
  },
  {
    id: "s1-qa-13",
    section: "QA",
    topic: "Equations (roots)",
    question: "α, β, γ are the roots of 2^(6x−2) − 7·2^(4x−2) + 7·2^(2x−1) − 2 = 0. Find the maximum of α + 2β + 3γ.",
    options: ["A. 17", "B. 4", "C. 2", "D. 8"],
    answer: "B. 4",
    solution: "With y = 2^(2x) and ×4: y³ − 7y² + 14y − 8 = (y − 1)(y − 2)(y − 4) = 0, so x = 0, ½, 1. The largest weight goes to the largest root: 3(1) + 2(½) + 0 = 4.",
  },
  {
    id: "s1-qa-14",
    section: "QA",
    topic: "Mixtures and alligation",
    question:
      "Solution M is made from 10% acid P and 40% acid Q. M mixed with 70% acid in the ratio 3 : 2 gives 50% acid. Find P : Q in M.",
    options: ["A. 1 : 2", "B. 1 : 8", "C. 1 : 1", "D. 1 : 4"],
    answer: "B. 1 : 8",
    solution: "3m + 2(70) = 5(50) gives m = 110/3%. Alligation of 10 and 40 around 110/3: (40 − 110/3) : (110/3 − 10) = 10/3 : 80/3 = 1 : 8.",
  },
  {
    id: "s1-qa-15",
    section: "QA",
    topic: "Averages",
    question:
      "Natural numbers a < b ≤ c ≤ d ≤ e have c = a + 20, mean 22 and range 30. Find the largest possible d.",
    answer: "35",
    solution: "Sum 110 and e = a + 30 give b + d = 60 − 3a. With b ≥ a + 1 and d ≤ a + 30, a = 5 or 6 allows d = 35 (e.g. 6, 7, 26, 35, 36), and no case does better.",
  },
  {
    id: "s1-qa-16",
    section: "QA",
    topic: "Equations",
    question: "Find the sum of the real roots of (x − 17)(x − 19)(x − 21)(x − 23) = 384.",
    answer: "40",
    solution: "With t = x − 20: (t² − 9)(t² − 1) = 384, so t⁴ − 10t² − 375 = 0 and t² = 25 (the other value is negative). x = 15 or 25, which add to 40.",
  },
  {
    id: "s1-qa-17",
    section: "QA",
    topic: "Progressions (roots)",
    question: "The roots of x³ − (p/3)x² + qx + 16 = 0 are in arithmetic progression. Find p + q.",
    options: ["A. 20", "B. 40", "C. 48", "D. 32"],
    answer: "Not determinable as recalled",
    solution:
      "With roots a − d, a, a + d: p = 9a and a(a² − d²) = −16, which leaves one free value, so p + q is not fixed. A condition (such as one of the roots) has been lost in recall. We will update this once candidates confirm the full question.",
    caveat: "Recalled incompletely",
  },
  {
    id: "s1-qa-18",
    section: "QA",
    topic: "Percentages",
    question:
      "A maker meant to raise a price by 31% but raised it by only 13%, getting ₹162 less. What would the price have been after a 31% rise?",
    options: ["A. ₹1,179", "B. ₹1,211", "C. ₹1,183", "D. ₹1,143"],
    answer: "A. ₹1,179",
    solution: "0.18P = 162, so P = 900 and 1.31 × 900 = 1179.",
  },
  {
    id: "s1-qa-19",
    section: "QA",
    topic: "Sets and Venn diagrams",
    question:
      "A gym's 500 members each use at least one of cardio (300), weights (250) and yoga (200); 35 use all three. Find the difference between members using exactly one and exactly two.",
    answer: "105",
    solution: "E1 + E2 + 35 = 500 and E1 + 2E2 + 3(35) = 750 give E2 = 180 and E1 = 285. The difference is 105.",
  },
  {
    id: "s1-qa-20",
    section: "QA",
    topic: "Mensuration",
    question: "One cube's side is the reciprocal of another's. Their total surface areas add to 474. Find the sum of their volumes.",
    options: ["A. 720", "B. 702", "C. 756", "D. 729"],
    answer: "B. 702",
    solution: "6(s² + 1/s²) = 474 gives s² + 1/s² = 79, so s + 1/s = 9. s³ + 1/s³ = 9³ − 3·9 = 702.",
  },
  {
    id: "s1-qa-21",
    section: "QA",
    topic: "Time, speed and distance",
    question:
      "A and B walk from P to Q. A reaches Q, turns back and meets B. If A is x times as fast as B, what fraction of PQ has B covered when they meet?",
    options: ["A. 2/(x − 1)", "B. 1/(x − 1)", "C. 1/(x + 1)", "D. 2/(x + 1)"],
    answer: "D. 2/(x + 1)",
    solution: "Together they have covered 2·PQ in the same time, split in the ratio x : 1, so B covered 2/(x + 1) of PQ.",
  },
  {
    id: "s1-qa-22",
    section: "QA",
    topic: "Geometry (quadrilaterals)",
    question: "A rhombus has diagonals 10 and 24. Find the area of the figure made by joining the midpoints of its sides.",
    answer: "60",
    solution: "The midpoint figure has half the area of the original: ½ × (½ × 10 × 24) = 60.",
  },
];

/** Slot 2 questions not already in the Slot 1 list (candidates' Slot 2 recollections largely repeat it). */
export const SLOT_2_EXTRA_QUESTIONS: KeyQuestion[] = [
  {
    id: "s2-qa-19",
    section: "QA",
    topic: "Profit, discount and cashback",
    question:
      "With a 10% discount on the marked price and ₹250 cashback, a shopkeeper makes 20% profit. With a 20% discount and ₹100 cashback, he makes 10% profit. Find the cost price.",
    answer: "₹11,000/3 (about ₹3,666.67) as recalled",
    solution:
      "0.9M − 250 = 1.2C and 0.8M − 100 = 1.1C. Subtracting gives M = C + 1500; substituting gives 0.3C = 1100. A non-whole answer suggests a figure was recalled slightly differently, so check against the official paper.",
    caveat: "Numbers may be misremembered",
  },
];

export const SLOT_ANALYSIS: SlotAnalysis[] = [
  {
    slot: 1,
    overall: "Easy to moderate",
    summary: "Candidates found Slot 1 slightly easier than CAT 2025, with a comfortable Quant section.",
    sections: [
      {
        id: "VARC",
        difficulty: "Easy to moderate",
        points: [
          "4 RC passages, 4 questions each: an unlived life and mental health, American politics, the Amazon rainforest, and human evolution (Darwin and chimpanzees)",
          "Two long passages and two short ones",
          "3 para-sequence questions and 3 vocabulary fill-in-the-blanks; no odd-one-out",
        ],
      },
      {
        id: "DILR",
        difficulty: "Moderate to easy",
        points: [
          "Sets reported: networks (with TITA questions), statistics (mean and median), basic arrangement and logic",
          "Also mentioned: a pebble tournament, a supply diagram, averages of three classes and a milk seller case",
        ],
      },
      {
        id: "QA",
        difficulty: "Easy",
        points: [
          "22 questions reported: Arithmetic 8, Algebra 5, Geometry 5, Number system 2, Modern maths 2",
          "Logarithms easy; inequalities moderate; polynomial and progression questions the hardest",
        ],
      },
    ],
  },
  {
    slot: 2,
    overall: "Moderate to tough",
    summary: "Slot 2 was harder than Slot 1, mainly because of DILR. VARC followed the CAT 2025 pattern.",
    sections: [
      {
        id: "VARC",
        difficulty: "Easy to moderate",
        points: [
          "4 RC passages, 4 questions each: History of Lawns (easiest), Wages and Property Ownership (easy), What Is a Number? (abstract, moderate), Courts and Violence (hardest)",
          "Verbal ability: para summary, para jumbles and cloze test; no odd-one-out",
          "Good attempts reported: 15+",
        ],
      },
      {
        id: "DILR",
        difficulty: "Moderate to tough",
        points: [
          "5 sets: flight routes (7 cities, 6 legs), six students and a funding proposal, a four-stage tournament, five business units with two bar graphs, and telephone numbers with digit swaps",
          "About 11 TITA questions, 4 of them in the bar-graph set",
          "Two sets were considered doable; picking them early mattered",
        ],
      },
      {
        id: "QA",
        difficulty: "Moderate",
        points: [
          "Arithmetic: percentages, mixtures and alligation, time–speed–distance, time and work",
          "Algebra: one inequalities question reported",
        ],
      },
    ],
  },
  {
    slot: 3,
    overall: "Moderate to difficult",
    summary: "The toughest of the three sessions by most accounts: DILR and a long, algebra-heavy Quant section.",
    sections: [
      {
        id: "VARC",
        difficulty: "Easy to moderate",
        points: ["RC passages were manageable", "Para jumbles included", "The easiest section of the slot"],
      },
      {
        id: "DILR",
        difficulty: "Moderate to difficult",
        points: [
          "Harder than Slots 1 and 2",
          "Sets reported: a graph-based set, a routes and network set, and a cost–revenue set, with calculation-heavy DI",
          "TITA questions in the second set; some candidates felt a few questions had two possible answers",
        ],
      },
      {
        id: "QA",
        difficulty: "Moderate to difficult",
        points: [
          "Lengthy, with more Algebra than Arithmetic",
          "Time and work, linear equations, and time–speed–distance reported; no profit and loss",
        ],
      },
    ],
  },
];

/** Candidates' own estimate after Slot 1, not an official score-to-percentile table. */
export const SLOT_1_99_PERCENTILE_ESTIMATE = [
  { section: "VARC", score: "40+" },
  { section: "DILR", score: "30+" },
  { section: "QA", score: "about 33" },
  { section: "Overall", score: "90+" },
];
