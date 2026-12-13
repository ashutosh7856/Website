import type { OfficialSource } from "@/api/mba";
import type { GuideSection, GuideTable, MbaGuide } from "@/content/mbaGuides";
import {
  CALL_PREDICTOR,
  GDPI_PLAN_PATH,
  IIMA_FINAL,
  IIMA_POLICY,
  IIMC_FINAL,
  IIMC_POLICY,
  INTERVIEW_HUB_PATH,
  LOW_ACADEMICS_PATH,
  TELL_ME_PATH,
  WHY_MBA_PATH,
} from "@/content/mbaInterviewGuides";
import { MBA_SNAPSHOT } from "@/data/mbaSnapshot";
import type { CompositePolicy } from "@/data/mbaSnapshotTypes";
import { examInfo, getInstitute } from "@/lib/mbaPublic";
import { MBA_PATHS, collegePath } from "@/lib/mbaRoutes.mjs";

/**
 * Three interview-season pages for January–April 2027: an MBA interview
 * question bank, WAT practice topics with worked essays, and an explainer of
 * the IIM Common Admission Process (CAP) and the Joint Admission Process (JAP).
 *
 * Every process fact, weight and date is from an official document, cited in
 * the page's Sources:
 *   - IIM Ahmedabad's and IIM Calcutta's 2027-29 policies (mbaInterviewGuides.ts);
 *   - IIM Kozhikode's 2026-28 policy, the CAP 2026 notice, IIM Sirmaur's and
 *     IIM Raipur's 2026-28 policies and IIM Tiruchirappalli's JAP 2027 notice,
 *     read on 7 Dec 2026, and IIM Lucknow's 2027-29 policy, read on 13 Dec 2026,
 *     transcribed below;
 *   - the official snapshot (each IIM's shortlisting record), each sentence
 *     guarded so it only appears while the data still says it.
 * Questions, topics and sample answers are ProCounsel's own practice material,
 * labelled as such; nothing here says what an institute will ask in 2027.
 *
 * Listed in MBA_GUIDES (mbaGuides.ts) straight after the interview guides, in
 * the same order as their paths in MBA_GUIDE_PATHS. Must not import runtime
 * values from mbaGuides.ts (that module imports this one).
 */

const UPDATED = "2026-12-07";
/** The question bank and WAT topics pages, updated for IIM Lucknow's 2027-29 policy. */
const UPDATED_IIML = "2026-12-13";

export const QUESTION_BANK_PATH = "/mba-resources/mba-interview-questions";
export const WAT_TOPICS_PATH = "/mba-resources/wat-topics-2027";
export const IIM_CAP_PATH = "/mba-resources/iim-cap-2027";
/** The IIM shortlist tracker another change is adding; links render once it is a published route. */
export const IIM_SHORTLISTS_PATH = "/iim-shortlists-2027";
const MOCK = MBA_PATHS.mockInterview;

/** Sources listed once per document, whichever record cites it. */
const uniqueSources = (xs: (OfficialSource | null | undefined)[]): OfficialSource[] =>
  present(xs).filter((s, i, all) => all.findIndex((t) => t.url === s.url) === i);

const present = <T,>(xs: (T | null | undefined | false)[]): T[] => xs.filter((x): x is T => x !== null && x !== undefined && x !== false);

// ── Official documents read on 7 Dec 2026 ─────────────────────────────────────

const IIMK_POLICY: OfficialSource = {
  kind: "official",
  title: "IIM Kozhikode — PGP Admissions Policy 2026-28",
  url: "https://iimk.ac.in/uploads/programsmenu/PGP%20Admissions%20Policy%2026-28_20251209102809.pdf",
  year: 2025,
  retrievedAt: "2026-12-07",
};
/** IIMK Table 3 (2026-28): final score. The essay topic is announced at the venue; the WAT-PI takes half a day. */
const IIMK_FINAL = { cat: 35, pi: 35, wat: 20, resume: 10 };

const IIML_POLICY: OfficialSource = {
  kind: "official",
  title: "IIM Lucknow — Admission Policy, Batch 2027-2029",
  url: "https://www.iiml.ac.in/sites/default/files/2026-12/IIML%20Admission%20Policy%20Batch%202027-2029.pdf",
  year: 2026,
  retrievedAt: "2026-12-13",
};
/** IIML Table 4 (2027-29), MBA and MBA-SM: final score out of 100 after the WAT-PI stage. */
const IIML_FINAL = { cat: 30, pi: 40, wat: 10 };

const CAP_2026_NOTICE: OfficialSource = {
  kind: "official",
  title: "CAP 2026 — Cut-off percentile for PI of Common Admission Process 2026 (CAP 2026 Coordinator, Admission Office, IIM Jammu, 20 Jan 2026)",
  url: "https://drive.google.com/file/d/18yXx3AiYHVPpiwwSLIM0FBgOuWGFWL8g/view",
  year: 2026,
  retrievedAt: "2026-12-07",
};
const SIRMAUR_POLICY: OfficialSource = {
  kind: "official",
  title: "IIM Sirmaur — MBA Admission Policy (AY 2026-28)",
  url: "https://admissions.iimsirmaur.ac.in/mba-admissions-policy-2026",
  year: 2026,
  retrievedAt: "2026-12-07",
};
const RAIPUR_POLICY: OfficialSource = {
  kind: "official",
  title: "IIM Raipur — MBA Admission Policy and Procedure (Batch 2026-28, through JAP 2026)",
  url: "https://iimraipur.ac.in/admission-policy-4/",
  year: 2025,
  retrievedAt: "2026-12-07",
};
const JAP_2027_NOTICE: OfficialSource = {
  kind: "official",
  title: "IIM Tiruchirappalli — 'IIM Tiruchirappalli coordinates the Joint Admission Process 2027' (2 Dec 2026)",
  url: "https://www.iimtrichy.ac.in/announcements/OTIz/IIM_Tiruchirappalli_coordinates_the_Joint_Admission_Process_2027",
  year: 2026,
  retrievedAt: "2026-12-07",
};
const JAP_2027_PORTAL: OfficialSource = {
  kind: "official",
  title: "Joint Admission Process 2027 portal (IIM Tiruchirappalli) — no admission policy yet",
  url: "https://jap2027.iimtrichy.ac.in/",
  year: 2026,
  retrievedAt: "2026-12-07",
};

/** CAP 2026 PI cut-offs for the MBA (VARC, DILR, QA, total percentile), from the CAP 2026 notice. */
const CAP_2026_CUTOFFS: [string, string, string][] = [
  ["General", "65 / 65 / 65 / 90", "65 / 65 / 65 / 85"],
  ["EWS", "50 / 50 / 50 / 75", "50 / 50 / 50 / 70"],
  ["NC-OBC", "45 / 45 / 45 / 75", "45 / 45 / 45 / 70"],
  ["SC", "40 / 40 / 40 / 60", "40 / 40 / 40 / 55"],
  ["ST", "25 / 30 / 30 / 38", "25 / 30 / 30 / 35"],
  ["PwD", "25 / 30 / 30 / 38", "25 / 30 / 30 / 35"],
];

// ── Facts from the snapshot, each kept only while the data says it ─────────────

/** An IIM's shortlisting record, kept only when a field still says what the copy relies on. */
const record = (slug: string, field: "stageLabel" | "formulaSummary", says: RegExp): CompositePolicy | null => {
  const c = (MBA_SNAPSHOT.composite ?? []).find((x) => x.slug === slug);
  return c && says.test(c[field]) ? c : null;
};
const extra = (c: CompositePolicy | null, says: RegExp): OfficialSource | null => c?.extraSources.find((s) => says.test(s.title)) ?? null;

// Written tests named in each policy's shortlisting stage.
const IIMB_WAT = record("iim-bangalore", "stageLabel", /Written Ability Test \(WAT\)/);
const TRICHY_WAT = record("iim-tiruchirappalli", "stageLabel", /PI & WAT/);
const INDORE_PI_ONLY = record("iim-indore", "stageLabel", /^Stage-II: Shortlist for Personal Interview \(PI\)$/);

// CAP 2026: each IIM's own final merit list.
const CAP_BODH_GAYA = record("iim-bodh-gaya", "formulaSummary", /final merit list \(not this stage\) is CAT scaled score 50%, PI 25%, profile 25% \(academics 15%, work experience 10%\)/);
const CAP_JAMMU = record("iim-jammu", "formulaSummary", /0\.42 x CAT percentile \(42\) \+ PI \(30\) \+ profile \(28: academics 10, work experience 10, gender 8\)/);
const CAP_SIRMAUR = record("iim-sirmaur", "formulaSummary", /scaled CAT 35 \+ PI 20 \+ academics 15 \+ work experience 20 \+ gender diversity 5 \+ Trailblazer \(discipline\) 5/);

// JAP 2026: common shortlist on CAT, then each IIM's own merit list.
const JAP_RAIPUR = record("iim-raipur", "formulaSummary", /CAT index 50, PI 40, Class 10 15, Class 12 15, work experience 15, gender diversity 8, profile 5, academic diversity 2/);
const JAP_RANCHI = record("iim-ranchi", "formulaSummary", /65% CAT \/ 20% profile \/ 15% PI/);
const JAP_TRICHY = record("iim-tiruchirappalli", "formulaSummary", /52% CAT \/ 20% PI \/ 10% work experience/);
const JAP_KASHIPUR = record("iim-kashipur", "formulaSummary", /diversity = 75, plus PI 25/);
const JAP_2026_POLICY = extra(JAP_RAIPUR, /JAP 2026 Policy/);

/** JAP 2026 registration minimums, as recorded from the common policy. */
const JAP_MINIMUMS = (() => {
  const c = getInstitute("iim-raipur");
  const rec = c?.cutoffs.find((x) => x.notes !== null && /X 60 \/ XII 60 \/ Grad 50/.test(x.notes));
  return rec ? rec.source : null;
})();

const CAT_ELIGIBILITY = examInfo("cat")?.facts.find((f) => f.label === "Eligibility") ?? null;
const CAT_SAYS_50 = Boolean(CAT_ELIGIBILITY?.value.includes("50%") && CAT_ELIGIBILITY.value.includes("45% for SC, ST and PwBD"));

const mockTool = (reason: string): MbaGuide["tool"] => ({ to: MOCK, label: "Free AI mock interview", reason });

// ── 1. MBA interview question bank ─────────────────────────────────────────────

const QB_HEAD = ["Question", "What the panel is testing", "How to approach it"];

const qTable = (caption: string, rows: string[][]): GuideTable => ({ caption, head: QB_HEAD, rows });

const INTRO_QUESTIONS = qTable("Introduction and background questions", [
  ["Tell me about yourself.", "Whether you can give a clear, honest summary — and where you steer the conversation.", "60–90 seconds: who you are now, two choices or results that show what you can do, and why an MBA is next. Don't recite your form."],
  ["Take us through your form, from school to now.", "Whether your choices connect, and whether you know your own record.", "Go in order, but give the reason behind each move in a line. Slow down on the parts you are happy to be questioned on."],
  ["What is something about you that isn't on your form?", "Self-awareness, and whether there is a person behind the paperwork.", "One specific experience or trait, told as a short story, ideally linked to your goals. Avoid lines like 'I am a people person'."],
  ["Explain the gap year in your profile.", "Honesty, and whether the time was used.", "Say plainly what happened, what you did in that time and what you would do differently. Keep it under a minute; don't over-justify."],
  ["Why did you choose your undergraduate degree?", "Whether you make deliberate choices — or can own ones you didn't make.", "If it wasn't really your choice, say so and show what you made of it. Panels respect ownership more than a polished story."],
  ["What are your two biggest strengths?", "Evidence, not adjectives.", "Name two, each with a specific example the panel can probe. Pick strengths that matter for the goal you will state."],
  ["What is your biggest weakness?", "Self-awareness, and whether you act on feedback.", "A real but manageable weakness, what it has cost you and what you are doing about it. Avoid disguised strengths such as 'I work too hard'."],
  ["Tell us about your hometown.", "Curiosity about your surroundings; it often leads into economy questions.", "Know its main industries, one local problem and one thing you would change. Expect follow-ups on your state's economy."],
]);

const WHY_QUESTIONS = qTable("Why MBA, why this institute and goals", [
  ["Why do you want an MBA?", "A specific goal, an honest gap and a realistic plan.", "Trigger, goal, gap, why an MBA fills it, why now — in about 60–90 seconds. Salary and 'managerial exposure' don't convince."],
  ["Why now, and not after a few years of work?", "Whether a fresher has thought about the trade-off.", "Agree that work experience has value, then give your reason: a clear goal and a path where the MBA is the usual entry."],
  ["Why not stay in your current job and grow?", "Whether an experienced candidate has hit a real ceiling.", "Name what has changed — a role ceiling, a skill your job can't teach, a switch that gets harder with time — with one example."],
  ["Where do you see yourself five years after your MBA?", "Whether your plan is specific and realistic.", "Be precise about the first role and industry; give a direction, not a fantasy, for later. Make it match what you said earlier."],
  ["Why this institute?", "Whether you researched it beyond rankings.", "Two specifics from its own website — a course, a centre, its location's industries, a student body or exchange — tied to your goal."],
  ["Which specialisation do you want, and why?", "Whether you know what the field involves day to day.", "Name the work you want to do, then the subjects that prepare you for it. 'Finance because it pays well' invites a hard follow-up."],
  ["If a higher-ranked institute also offers you a seat, which will you choose?", "Honesty under a loaded question.", "Don't promise to join regardless. Say you'll decide on fit with your goal, and show what you value here."],
  ["What will you do if you don't get admitted this year?", "Resilience and a plan B.", "Give a real plan — the job you'd take or keep, what you'd improve and whether you'd reapply — without sounding defeated."],
]);

const ACADEMIC_QUESTIONS: GuideTable = {
  caption: "Academic questions by stream",
  head: ["Stream", ...QB_HEAD],
  rows: [
    ["Engineering", "Explain your final-year project to someone without a technical background.", "Clarity and real understanding of your own work.", "Problem, what you did, result, what you'd change — in plain words, one number. If it was a team project, say what your part was."],
    ["Engineering", "What does your branch of engineering have to do with management?", "Whether you can connect the two worlds.", "Pick one link you have seen — cost, quality, scheduling, project trade-offs — and give an example from a project or internship."],
    ["Engineering", "Pick a core concept from your subject and tell us where a business uses it.", "Whether your basics are still alive.", "Revise four or five core subjects. Choose a concept you can explain and extend to a real industry use."],
    ["Engineering", "Why aren't you working as an engineer?", "Whether you are running away from something or towards something.", "Explain the moment the business side interested you more, without dismissing engineering. Your goal should follow from it."],
    ["Commerce", "What is the difference between profit and cash flow?", "Whether you understand concepts, not just definitions.", "Define both in a line each, then give a simple example of a profitable business that runs short of cash."],
    ["Commerce", "How does GST work for a small trader?", "Applied knowledge of something every commerce graduate should know.", "Explain input tax credit and filing in practical terms. Don't quote rates or thresholds you are not sure of."],
    ["Commerce", "Isn't an MBA a repetition of your B.Com?", "Whether you know what an MBA adds.", "Admit the overlap, then explain the difference: a B.Com builds concepts, an MBA applies them to decisions through cases, projects and an internship."],
    ["Arts and humanities", "How will your subject help you as a manager?", "Whether you value your own degree.", "One idea from your subject — about people, markets, history or language — and a concrete management situation where it helps."],
    ["Arts and humanities", "If the RBI raises interest rates, what happens to prices and jobs?", "Basic economics reasoning, especially for economics graduates.", "Walk through the chain: costlier loans, less borrowing and spending, slower price rises, possible slower hiring. Mention the trade-off."],
    ["Arts and humanities", "Why move from humanities to business?", "A thought-through switch.", "Show a trigger and a goal, and what your degree gives you that others in the class lack — writing, argument, understanding people."],
    ["Science", "Explain a concept from your degree that you used in a project or internship.", "Depth and the ability to apply it.", "Choose something you used, not just studied. Explain it simply, then say what it told you."],
    ["Science", "How would you use your science background in a business role?", "Whether you see your strengths clearly.", "Link method — hypotheses, data, experiments — to areas like analytics, operations, healthcare or product roles."],
    ["Science", "Why not a master's degree or research in your subject?", "Whether you considered the obvious alternative.", "Respect the option, then give your reason: the kind of work you want and why an MBA leads there."],
  ],
};

const WORK_QUESTIONS = qTable("Work experience and fresher questions", [
  ["What exactly do you do in your job?", "Whether you understand your work and its purpose.", "Describe a typical week, who depends on your output and how your work makes or saves money for the organisation."],
  ["What is your biggest achievement at work?", "Initiative and measurable impact.", "Situation, what you did that someone else might not have, the result with a number, and what you learned."],
  ["Tell us about a time you disagreed with your manager.", "Maturity and judgement.", "A real disagreement, how you raised it, what happened, and what you'd do the same or differently. Don't make your manager the villain."],
  ["Who are your company's main competitors, and how does it compare?", "Business awareness beyond your own desk.", "Know two or three competitors and one area where your company is stronger and one where it is weaker."],
  ["If you ran your organisation, what would you change?", "Whether you think beyond your role.", "One change, why it matters, what it would cost and who might resist it. Avoid criticising your employer harshly."],
  ["You are a fresher. What will you add to class discussions?", "Whether a fresher can contribute alongside experienced classmates.", "Point to internships, projects, college roles and recent subject knowledge. Show that you will listen and learn too."],
  ["Tell us about your internship — what did you actually do?", "Whether the internship was real work.", "Your task, one decision or analysis you made, and what the organisation did with it. Be honest if it was small."],
  ["Why are you switching from your current field?", "Whether the switch is planned.", "Show what triggered it, what you have already done to test it and how the MBA bridges the gap."],
]);

const CURRENT_QUESTIONS = qTable("Current affairs and economy questions", [
  ["What was the most important economic news this week?", "Whether you follow the news, and can judge what matters.", "Pick one item, say why it matters and give your view with one counter-argument."],
  ["What is inflation, and how does it affect a household like yours?", "Whether you can make a concept real.", "Define it simply, then link it to your own household's spending, savings or loans."],
  ["Is a weaker rupee good or bad for India?", "Balanced reasoning on a two-sided issue.", "Exporters and remittance receivers gain; importers, fuel costs and foreign borrowers lose. End with your view and its condition."],
  ["Should India focus on manufacturing or services to create jobs?", "Structured thinking about growth and jobs.", "Avoid a one-word answer. Compare the kinds of jobs each creates and the skills they need, then take a position."],
  ["What did you think of the latest Union Budget's priorities?", "Whether you read beyond headlines.", "Know two or three of its main themes and what they mean for your industry or state. Say so if you are unsure of a figure."],
  ["How will AI change jobs in your industry?", "Practical thinking about technology.", "Which tasks it automates, which new tasks appear, and what you are doing to stay relevant."],
  ["What is happening in your state's economy?", "Awareness of the place you come from.", "Know its main industries, one recent development and one long-standing problem."],
  ["Should gig workers get social-security benefits?", "Whether you can weigh competing interests.", "Workers' security, platforms' costs, customers' prices — then a position with a practical way to fund it."],
]);

const ETHICS_QUESTIONS = qTable("Ethics and situational questions", [
  ["Your manager asks you to backdate a document to meet a deadline. What do you do?", "Integrity under pressure from authority.", "Decline politely, explain the risk to the manager and the organisation, and offer a practical alternative to meet the deadline."],
  ["You notice a teammate inflating expense claims. What do you do?", "Whether you act on wrongdoing proportionately.", "Check your facts, speak to the person first if appropriate, then use the proper channel. Don't ignore it or go straight to public accusation."],
  ["A client offers you an expensive gift during a negotiation.", "Judgement about conflicts of interest.", "Decline courteously or follow your organisation's gift policy and declare it. Keep the relationship warm."],
  ["One team member is not doing their share and the deadline is tomorrow.", "Leadership and fairness.", "Get the work done first, then have a private, direct conversation about what happened. Don't humiliate them in front of the team."],
  ["Would you lie to protect your team?", "Values, and whether you can hold a line politely.", "No — but explain how you would support your team honestly: owning mistakes together and fixing them."],
  ["You must cut costs sharply. Do you start with people?", "Whether you can think beyond the obvious answer.", "List other levers first — waste, pricing, suppliers, processes — and if jobs must go, say how you would do it fairly."],
]);

const STRESS_QUESTIONS = qTable("Stress questions", [
  ["Your CAT score is lower than most people here. Why should we select you?", "Composure and self-belief without arrogance.", "Acknowledge it calmly, then make your case: what you bring beyond the score, with evidence. Don't argue with the premise."],
  ["That sounded rehearsed. Tell us something real.", "Whether you can drop the script.", "Smile, accept it and answer more simply and personally. Treat it as an invitation, not an attack."],
  ["We don't think you need an MBA. Convince us.", "Conviction under push-back.", "Stay calm, restate your goal and gap in fresh words and add one new piece of evidence. Don't repeat yourself louder."],
  ["Without paper: what is 18% of 2,450?", "Calm thinking when put on the spot.", "Think aloud: 10% is 245, 8% is 196, so 441. If you need a moment, take it; a calm method beats a rushed guess."],
  ["Your academic record is average. Why?", "Ownership, and evidence of improvement.", "Acknowledge it, give the honest reason in a sentence, then show what has changed since. Under a minute."],
]);

const HOBBY_QUESTIONS = qTable("Hobby and interest questions", [
  ["You've listed reading. What did you read last, and what did you disagree with?", "Whether the hobby is real.", "Name a recent book, summarise its argument in two lines and give one point you would push back on."],
  ["You play cricket. What is the business of the sport?", "Whether you can connect interests to business.", "Think in revenue streams — media rights, sponsorship, tickets, merchandise — and who earns what."],
  ["What have you learned from your hobby that you use elsewhere?", "Reflection.", "One specific habit or skill and a time you used it at work or college."],
  ["You haven't listed any hobbies. What do you do outside work or study?", "Honesty and some life beyond the desk.", "Be truthful. Mention what you genuinely do with free time, and don't invent a hobby you cannot discuss."],
]);

const QUESTION_TABLES = [INTRO_QUESTIONS, WHY_QUESTIONS, ACADEMIC_QUESTIONS, WORK_QUESTIONS, CURRENT_QUESTIONS, ETHICS_QUESTIONS, STRESS_QUESTIONS, HOBBY_QUESTIONS];
/** Exactly the questions on the page (the title promises 60). */
export const QUESTION_COUNT = QUESTION_TABLES.reduce((n, t) => n + t.rows.length, 0);

const OUTLINE_NOTE =
  "These outlines are illustrations written by ProCounsel's counselling team. The people and details in them are invented; build your own answers from your own facts, because the panel will test every one.";

const OUTLINES: { label: string; text: string }[] = [
  {
    label: "Illustrative example — answer outline: 'Explain the gap year in your profile' (invented details)",
    text: "What happened: 'After my B.Com I spent a year preparing for the CA Final and didn't clear it.' What I did: 'In the same year I kept the books for two small shops near home, and found I enjoyed advising the owners more than auditing.' The decision: 'So I stopped chasing CA and aimed for an MBA in finance.' The lesson: 'I should have set myself a deadline earlier; now I review my plans every quarter.'",
  },
  {
    label: "Illustrative example — answer outline: 'Why now, and not after a few years of work?' (fresher, invented details)",
    text: "Respect the option: 'Work experience clearly helps, and many of my seniors chose it.' My reason: 'My two internships in retail analytics showed me the role I want, and in that field an MBA is the usual way in.' The plan: 'I'll use the summer internship to test the goal.' Close: 'Waiting would mean taking a job that doesn't lead where I want to go.'",
  },
  {
    label: "Illustrative example — answer outline: 'Explain your final-year project to a non-engineer' (invented details)",
    text: "Problem: 'A local pump manufacturer was getting too many leaking units back from customers.' What we did: 'Our team of three tested where the seals failed and changed the order in which two parts were fitted.' Result: 'Returns fell noticeably over the next two months.' My part: 'I ran the tests and wrote the cost comparison.' What I'd change: 'I'd involve the line workers earlier — they spotted the cause before we did.'",
  },
  {
    label: "Illustrative example — answer outline: 'What is the difference between profit and cash flow?'",
    text: "Definitions: 'Profit is income minus expenses as recorded in the accounts; cash flow is the money that actually comes in and goes out.' Example: 'A distributor can book a profitable sale on 60 days' credit and still be unable to pay its own suppliers this month.' Why it matters: 'That is why a growing business can run out of cash — and why working capital matters as much as margins.'",
  },
  {
    label: "Illustrative example — answer outline: 'What is your biggest achievement at work?' (invented details)",
    text: "Situation: 'Our support team was answering the same five billing queries all day.' Action: 'I grouped two months of tickets, wrote clear answers for the top five and got the product team to fix one confusing screen.' Result: 'Those queries dropped by about a third within a quarter.' Lesson: 'The fix that mattered most was outside my own team, so I learned to make the case to people I don't manage.'",
  },
  {
    label: "Illustrative example — answer outline: 'Is a weaker rupee good or bad for India?'",
    text: "Frame it: 'It depends on who you are.' Gainers: 'Exporters such as IT services and textiles earn more in rupees, and families receiving remittances gain.' Losers: 'Imports, especially fuel and electronics, cost more, which can push up prices; companies with dollar loans pay more.' View: 'A gradual, moderate fall can help exports, but a sharp one hurts more than it helps — so stability matters more than the level.'",
  },
  {
    label: "Illustrative example — answer outline: 'Your manager asks you to backdate a document'",
    text: "Decline clearly: 'I wouldn't backdate it.' Explain the risk: 'If it is ever checked, it exposes both of us and the company.' Offer a way out: 'I'd propose telling the client honestly about the delay and working late with the team to close it within a day.' Escalate only if pressed: 'If I were told to do it anyway, I'd raise it through the proper channel.'",
  },
  {
    label: "Illustrative example — answer outline: 'Your CAT score is lower than most people here. Why should we select you?'",
    text: "Accept calmly: 'That's fair — my score is lower than many in this room.' Make your case: 'What I bring is three years of running a sales territory on my own, with results I can show.' Link to the programme: 'I'll learn from classmates with higher scores, and I can bring the field view many of them haven't had.' Close without pleading: 'I'd ask you to judge me on the whole application.'",
  },
];

const questionSection = (h2: string, intro: string, table: GuideTable, links?: GuideSection["links"]): GuideSection => ({ h2, paragraphs: [intro], table, links });

const questionBank: MbaGuide = {
  path: QUESTION_BANK_PATH,
  group: "interview",
  seoTitle: "60 MBA Interview Questions and How to Answer",
  description:
    "60 MBA and IIM interview questions by type — background, why MBA, academics, work, current affairs, ethics, stress — what panels test and how to answer.",
  h1: "MBA Interview Questions: 60 IIM PI Questions and How to Answer Them",
  answer:
    "MBA interview panels mostly ask about six things: you and your choices, why an MBA and why this institute, your degree subjects, your work or internships, current affairs, and how you handle pressure or a dilemma. Below are 60 practice questions grouped by type, each with what the panel is testing and how to approach it.",
  cardDetail: "60 practice questions with what panels test and how to answer",
  updated: UPDATED_IIML,
  takeaways: [
    `The interview is often the largest part of final selection: ${IIMA_FINAL.pi}% at IIM Ahmedabad and ${IIMC_FINAL.pi} of 100 points at IIM Calcutta (2027-29 policies).`,
    "Prepare the questions about you first — introduction, why an MBA, goals — because almost every interview starts there.",
    "For every question, know what it is testing; a structured, honest answer beats a memorised one.",
    "Everything on your form is fair game, including hobbies and gaps; prepare each line.",
  ],
  tool: mockTool("Practise these questions out loud. The AI panel asks follow-ups based on what you say and gives you a scored report."),
  sections: [
    {
      h2: "How should you use this question bank?",
      paragraphs: [
        "These are practice questions written by ProCounsel's counselling team, grouped by the areas MBA interview panels commonly cover. They are not a list of questions any institute has announced or will ask in 2027, and real interviews move with your answers rather than a script.",
        `The interview matters. In the 2027-29 policies, IIM Ahmedabad gives it ${IIMA_FINAL.pi}% of the final score, IIM Calcutta ${IIMC_FINAL.pi} of 100 points and IIM Lucknow ${IIML_FINAL.pi} of 100. In its 2026-28 policy, IIM Kozhikode gave it ${IIMK_FINAL.pi}%.`,
        "Don't memorise answers. For each question, note what the panel is testing, then prepare two or three points and one example from your own life.",
      ],
      links: [
        { to: GDPI_PLAN_PATH, label: "GDPI preparation plan after CAT" },
        { to: INTERVIEW_HUB_PATH, label: "MBA interview preparation hub" },
      ],
    },
    questionSection(
      "What introduction and background questions do panels ask?",
      "Most interviews open here. Your answers decide where the panel goes next, so mention only what you are happy to discuss for five minutes.",
      INTRO_QUESTIONS,
      [{ to: TELL_ME_PATH, label: "Tell me about yourself: structure and samples" }],
    ),
    questionSection(
      "How do panels test your 'why MBA' and 'why this institute'?",
      "Panels look for a specific goal, an honest gap and a reason for now. Your answers here must match your form and your introduction.",
      WHY_QUESTIONS,
      [{ to: WHY_MBA_PATH, label: "How to answer 'why MBA'" }],
    ),
    questionSection(
      "What academic questions should you expect for your stream?",
      "Panels often test the subjects of your degree, especially for freshers. Revise four or five core subjects and your final-year project; the questions below are examples for each stream.",
      ACADEMIC_QUESTIONS,
      [
        { to: "/mba-resources/mba-after-engineering", label: "MBA after engineering" },
        { to: "/mba-resources/mba-after-bcom", label: "MBA after B.Com" },
      ],
    ),
    questionSection(
      "What do panels ask about work experience — and freshers?",
      "Experienced candidates are asked about impact; freshers about internships, projects and what they will contribute. Have numbers ready, and be honest about your part in team work.",
      WORK_QUESTIONS,
      [{ to: "/mba-resources/mba-without-work-experience", label: "MBA without work experience" }],
    ),
    questionSection(
      "Which current affairs and economy questions should you prepare?",
      "Panels ask what you think more than what happened. For each theme, have a view, one reason and one counter-argument. If you are unsure of a number, say so rather than guessing.",
      CURRENT_QUESTIONS,
    ),
    questionSection(
      "How should you handle ethics and situational questions?",
      "There is rarely one right answer. Panels listen for your values, your reasoning and whether your solution is practical.",
      ETHICS_QUESTIONS,
    ),
    questionSection(
      "What are stress questions, and how do you stay calm?",
      "Some panels push back, interrupt or challenge your record to see how you react. Composure and honesty matter more than a clever reply.",
      STRESS_QUESTIONS,
      [{ to: LOW_ACADEMICS_PATH, label: "Explaining low marks" }],
    ),
    questionSection(
      "What do panels ask about hobbies and interests?",
      "Anything on your form can become a question. List only interests you can discuss in depth.",
      HOBBY_QUESTIONS,
    ),
    {
      h2: "What do good answers look like?",
      paragraphs: [OUTLINE_NOTE],
      samples: OUTLINES,
    },
    {
      h2: "How should you practise these questions?",
      bullets: [
        "Start with the eight introduction and 'why MBA' questions; write bullet points, not scripts.",
        "Say each answer aloud with a timer, and record a few. Most first attempts run too long.",
        "Take a mock interview every week from now, and two a week once calls arrive. Fix one weakness between mocks.",
        "Practise at least once with a person who interrupts and pushes back.",
        "After each real interview, write down every question you were asked and improve one answer before the next.",
      ],
      links: [
        { to: MOCK, label: "Free AI mock interview" },
        { to: WAT_TOPICS_PATH, label: "WAT topics 2027 and sample essays" },
        { to: CALL_PREDICTOR.to, label: CALL_PREDICTOR.label },
        { to: MBA_PATHS.counselling, label: "Interview preparation with a counsellor" },
      ],
    },
  ],
  faqs: [
    {
      q: "What are the most common MBA interview questions?",
      a: "Tell me about yourself, why an MBA, why now, why this institute, your goals, questions on your degree subjects and work, a few current-affairs questions, and questions about anything on your form, such as gaps or hobbies.",
    },
    {
      q: "Will these exact questions be asked in IIM interviews in 2027?",
      a: "Not necessarily. They are practice questions written by ProCounsel's counselling team to cover the areas panels commonly test. Real interviews follow your answers, so prepare the thinking behind each question rather than a script.",
    },
    {
      q: "How many questions are asked in an MBA interview?",
      a: "There is no fixed number. Institutes and panels differ, and follow-up questions on your answers usually matter more than how many separate topics are covered.",
    },
    {
      q: "How much does the personal interview count at IIMs?",
      a: `It varies by institute. IIM Ahmedabad's 2027-29 policy gives the interview ${IIMA_FINAL.pi}% of the final score and IIM Calcutta's gives it ${IIMC_FINAL.pi} of 100 points. Check the current policy of each IIM that shortlists you.`,
    },
    {
      q: "What should I do if I don't know the answer?",
      a: "Say so honestly, then show how you would think about it if you can. Bluffing, especially with made-up numbers, usually does more harm than admitting a gap.",
    },
    {
      q: "Do working professionals get academic questions?",
      a: "They can. Panels often focus more on work, but a question on your degree subjects is always possible, so revise the basics.",
    },
    {
      q: "Can I use the sample answer outlines in my interview?",
      a: "Use their structure, not their content. The details are invented, and your answers must come from your own experience because the panel will test them.",
    },
  ],
  sources: [IIMA_POLICY, IIMC_POLICY, IIML_POLICY, IIMK_POLICY],
};

// ── 2. WAT topics 2027 ─────────────────────────────────────────────────────────

/** Institutes whose policy names a written test, with what it says about weight. */
const WAT_ROWS: string[][] = present([
  ["IIM Ahmedabad", "Analytical Writing Test (AWT)", `${IIMA_FINAL.awt}% of the final score (interview ${IIMA_FINAL.pi}%)`, "2027-29"],
  ["IIM Calcutta", "Writing Ability Test (WAT)", `${IIMC_FINAL.wat} of 100 points (interview ${IIMC_FINAL.pi})`, "2027-29"],
  IIMB_WAT ? [IIMB_WAT.shortName, "Written Ability Test (WAT), with the interview", "Check the policy", IIMB_WAT.policyBatch] : null,
  ["IIM Kozhikode", "Written Ability Test (WAT): an essay, topic announced at the venue", `${IIMK_FINAL.wat}% of the final score (interview ${IIMK_FINAL.pi}%)`, "2026-28"],
  ["IIM Lucknow", "Writing Ability Test (WAT), as part of a WAT-PI stage", `${IIML_FINAL.wat} of 100 points (interview ${IIML_FINAL.pi})`, "2027-29"],
  TRICHY_WAT ? [TRICHY_WAT.shortName, "WAT named with the interview shortlist", "Not shown in its final weights table", TRICHY_WAT.policyBatch] : null,
]);

const WAT_TOPICS: [string, string][] = [
  ["Economy", "India's growth should be measured by the jobs it creates, not by GDP alone."],
  ["Economy", "Welfare or freebies: where should a state draw the line?"],
  ["Economy", "A weaker rupee does India more good than harm."],
  ["Economy", "Small towns, not metros, will drive India's next phase of consumption."],
  ["Economy", "India should bet on manufacturing, not services, to create jobs."],
  ["Economy", "Inflation hurts the poor more than any tax does."],
  ["Economy", "A fully cashless economy is neither possible nor desirable."],
  ["Technology and AI", "Artificial intelligence will create more jobs in India than it takes away."],
  ["Technology and AI", "Content made by AI should always be labelled."],
  ["Technology and AI", "Data is the new oil — or the new pollution."],
  ["Technology and AI", "Children's screen time should be regulated like tobacco."],
  ["Technology and AI", "Remote work suits employees better than it suits organisations."],
  ["Technology and AI", "Social media platforms should be responsible for what their users post."],
  ["Technology and AI", "Digital banking brings convenience to some and exclusion to others."],
  ["Business", "Customer loyalty is dead in the age of instant delivery."],
  ["Business", "Start-ups should chase profit before growth."],
  ["Business", "Family businesses need professional managers to survive the next generation."],
  ["Business", "Brand purpose is marketing, not morality."],
  ["Business", "Employers should pay for their employees' mental-health care."],
  ["Business", "Mergers create giants, but not always value."],
  ["Business", "'Made in India' should mean 'designed in India'."],
  ["Society", "Gig work offers freedom without security — and that is a problem."],
  ["Society", "Coaching culture has done more harm than good to Indian education."],
  ["Society", "Voting should be compulsory."],
  ["Society", "Women's participation in the workforce is an economic issue, not only a social one."],
  ["Society", "Migration to cities is a sign of progress."],
  ["Society", "Influencers have replaced role models."],
  ["Society", "Competitive exams are the fairest way to select talent."],
  ["Policy and governance", "Simultaneous elections: efficiency or risk?"],
  ["Policy and governance", "India should try a universal basic income."],
  ["Policy and governance", "Developing countries cannot meet climate goals and growth goals at the same time."],
  ["Policy and governance", "The retirement age should be raised."],
  ["Policy and governance", "Public sector banks should be privatised, not strengthened."],
  ["Policy and governance", "Cities, not states, should control their own planning budgets."],
  ["Abstract", "Failure is a better teacher than success."],
  ["Abstract", "The map is not the territory."],
  ["Abstract", "Silence is also an answer."],
  ["Abstract", "Speed is overrated."],
  ["Abstract", "Rules are for those who cannot think for themselves."],
  ["Abstract", "Every 'yes' is a 'no' to something else."],
];
export const WAT_TOPIC_COUNT = WAT_TOPICS.length;

const ESSAY_NOTE =
  "Two worked essays on topics from the list, written by ProCounsel to show the five-part structure. They are illustrations, not model answers to copy: the place names and situations are examples, and the essays use no statistics so as not to suggest figures you would have to defend.";

const ESSAYS: { label: string; text: string }[] = [
  {
    label: "Illustrative example essay (practice topic, about 330 words): 'Artificial intelligence will create more jobs in India than it takes away.'",
    text: "Every major technology has arrived with the same fear: that machines will leave people without work. The fear is not foolish, but on balance I believe artificial intelligence will create more work in India than it removes — provided we prepare people for the jobs it creates rather than the jobs it ends. The first reason is that AI lowers the cost of doing things that were too expensive before. A small textile exporter cannot afford a full-time marketing team, but with AI tools one person can write product listings in several languages and answer buyers overnight. When something becomes cheaper, more of it gets done, and more businesses become viable. Second, India's large services workforce is well placed to sit between AI systems and the people who use them. Someone has to check a model's output, adapt it to a local language, explain it to a customer and take responsibility when it goes wrong. These are jobs, and many of them do not need a computer science degree. The other side deserves a fair hearing. Routine work — data entry, basic customer support, first-level coding — is exactly what AI does well, and these are the jobs many young graduates take first. If those entry-level roles shrink, the ladder that turned freshers into managers may lose its bottom rungs. Gains to the economy as a whole are little comfort to the person whose job disappears. That is why the outcome depends on choices, not on the technology itself. Companies need to redesign entry-level roles instead of simply cutting them, colleges need to teach students to work alongside these tools, and short reskilling courses need to reach workers in smaller cities, not only the metros. AI is likely to change the kind of work Indians do more than the amount of it. Whether it creates more jobs than it destroys will be decided less by the machines than by how quickly we retrain the people.",
  },
  {
    label: "Illustrative example essay (practice topic, about 320 words): 'Failure is a better teacher than success.'",
    text: "We are often told to celebrate failure, usually by people who have already succeeded. That should make us a little suspicious. I agree that failure can teach more than success — but only when it is examined honestly, and only when the cost of failing is one a person can survive. Success tends to confirm what we already believe. When a plan works, we credit our judgement and rarely ask whether we were simply lucky. Failure forces the question. A student who misses a cut-off by a few marks has to look at how they prepared, which sections they neglected and what they would change. That kind of honest review rarely happens after a win. Failure also teaches things success cannot: how to recover, how to ask for help, and how to keep going when results do not come quickly. A founder whose first venture closes often learns more about cash, customers and people than one whose first idea happened to work. Yet failure is not automatically a teacher. Many people fail and learn the wrong lesson — that they are not capable, or that the system is against them — and stop trying. Others cannot afford to fail at all: for a family that has borrowed to pay for a child's education, a failed attempt is not a 'learning experience' but a debt. Praising failure without admitting this sounds hollow. So the real lesson is about reflection and safety nets. Individuals learn from failure when they examine it instead of hiding it; organisations learn when people can admit mistakes without being punished; and societies let more people learn this way when failing does not mean losing everything. Failure can be the better teacher, but it teaches only those who stop to study it — and only when the price of the lesson is one people can afford to pay.",
  },
];

const GD_TOPICS = [
  "Working from the office should be the default again.",
  "Is an MBA still worth it in the age of AI?",
  "Higher education should be free for everyone.",
  "India should bid to host the Olympics.",
  "Electric vehicles need subsidies, not just the market.",
  "Privacy has become a luxury in digital India.",
  "Cricket gets too much attention compared with other sports.",
  "A start-up job beats a government job for a young graduate.",
  "Unpaid internships are exploitation, not opportunity.",
  "The customer is not always right.",
];

const watTopics: MbaGuide = {
  path: WAT_TOPICS_PATH,
  group: "interview",
  seoTitle: "WAT Topics 2027 for IIMs, With Sample Essays",
  description:
    "40 WAT practice topics for IIM 2027 interviews, which IIMs hold a written test, a five-part essay structure, two worked sample essays and a practice plan.",
  h1: "WAT Topics 2027: 40 Practice Topics, Essay Structure and Sample Essays",
  answer:
    "A WAT (written ability test) gives you a topic and a short, fixed time to write an essay; IIM Ahmedabad, IIM Calcutta and other IIMs hold one alongside the interview. Take a clear position early, support it with two or three reasoned points and examples, answer the other side, and conclude. Practise against the clock with the 40 topics below.",
  cardDetail: "40 practice topics, essay structure and two worked essays",
  updated: UPDATED_IIML,
  takeaways: [
    `The written test carries real weight where it is published: ${IIMA_FINAL.awt}% at IIM Ahmedabad and ${IIMC_FINAL.wat} of 100 points at IIM Calcutta (2027-29), ${IIMK_FINAL.wat}% at IIM Kozhikode (2026-28).`,
    "None of the policies we read states the time limit or word count, so practise to a range rather than one format.",
    "Use five parts: position, context, two or three arguments with examples, a fair counter-view, and a conclusion that answers the question.",
    "Two timed essays a week from now to your interviews will do more than reading model essays.",
  ],
  tool: mockTool("After the essay comes the interview. Practise speaking your views on these topics in the AI mock interview, which asks follow-ups and scores your answers."),
  sections: [
    {
      h2: "What is a WAT, and which IIMs use one?",
      paragraphs: [
        "A WAT (written ability test, writing ability test or, at IIM Ahmedabad, analytical writing test) asks you to write a short essay on a topic you see on the day. It is held with the personal interview, after shortlisting, and tests whether you can take a position and argue it clearly in limited time.",
        "These are the institutes whose admission policies name a written test, and what each says about its weight:",
      ],
      table: {
        caption: "Written tests named in IIM admission policies (from each institute's policy)",
        head: ["Institute", "What the policy calls it", "Weight in final selection", "Policy batch"],
        rows: WAT_ROWS,
      },
      notes: present([
        "IIM Kozhikode had not published a 2027-29 policy when we checked on 7 Dec 2026; its row is from 2026-28. Check the current policy before you rely on a row.",
        INDORE_PI_ONLY ? "IIM Indore's 2027-29 process lists a personal interview after shortlisting but no separate written test." : null,
        "For CAP 2026, the common notice and IIM Sirmaur's 2026-28 policy describe a personal interview and no written test. IIM Raipur's 2026-28 page for JAP names no written test either.",
        "Other IIMs' policies do not name a written test in the parts we hold. Where an institute is not listed, it is not stated — not necessarily absent; read its own policy.",
      ]),
      links: [
        { to: MBA_PATHS.shortlistingCriteria, label: "IIM shortlisting criteria" },
        { to: IIM_CAP_PATH, label: "IIM CAP 2027 explained" },
      ],
    },
    {
      h2: "How long is a WAT, and how much should you write?",
      paragraphs: [
        "None of the admission policies we read — IIM Ahmedabad, IIM Calcutta, IIM Kozhikode or IIM Lucknow — states the time limit, word limit, or whether you write by hand or type. The format varies by institute and is not specified in these documents.",
        "IIM Kozhikode's 2026-28 policy says the essay topic is announced at the venue just before the WAT begins, and that the whole WAT and interview take half a day.",
        "Our practice suggestion, not an official format: train to write 250–350 words in 20–30 minutes, both by hand and on a screen, so that whatever the format on the day, it is familiar.",
      ],
    },
    {
      h2: "What structure works for a WAT essay?",
      paragraphs: ["A five-part shape works for almost any topic, abstract or factual:"],
      table: {
        caption: "A five-part WAT essay (our suggested structure)",
        head: ["Part", "What it does", "Rough share"],
        rows: [
          ["1. Position", "Restate the topic in your own words and say where you stand in the first two or three lines.", "About 10%"],
          ["2. Context", "Define the key term or frame the issue: what does 'productive', 'fair' or 'success' mean here?", "About 10%"],
          ["3. Arguments", "Two or three reasons, each in its own paragraph with a concrete example, preferably Indian.", "About 45%"],
          ["4. Counter-view", "The strongest opposing argument, stated fairly, and why it does not change your conclusion — or how it qualifies it.", "About 20%"],
          ["5. Conclusion", "Answer the question asked, add a condition or a way forward, and stop.", "About 15%"],
        ],
      },
      notes: [
        "For abstract topics ('Silence is also an answer'), choose one interpretation in part 2 and stick with it.",
        "If time is short, cut an argument, never the conclusion.",
      ],
    },
    {
      h2: "Which topics should you practise? 40 WAT practice topics for 2027",
      paragraphs: [
        "These are practice topics written by ProCounsel, grouped by theme. They are not topics any IIM has announced or set for 2027. Each is phrased the way written-test prompts often are — a statement to agree or disagree with, or a question to weigh.",
      ],
      table: {
        caption: "WAT practice topics (ProCounsel practice set, not topics asked in 2027)",
        head: ["Theme", "Practice topic"],
        rows: WAT_TOPICS.map(([theme, topic]) => [theme, topic]),
      },
    },
    {
      h2: "What does a good WAT essay look like?",
      paragraphs: [ESSAY_NOTE],
      samples: ESSAYS,
      bullets: [
        "Notice the position in the first paragraph, one example per argument, a counter-view given real space, and a conclusion that answers the topic.",
        "Neither essay quotes a statistic. If you use a number on the day, use only one you are sure of.",
      ],
    },
    {
      h2: "What mistakes cost marks in a WAT?",
      bullets: [
        "Sitting on the fence for the whole essay, or changing your position halfway.",
        "Spending half the time on an introduction that restates the topic.",
        "Listing points without reasons or examples.",
        "Inventing statistics or quoting figures you are unsure of.",
        "Ignoring the other side, or giving it a single dismissive line.",
        "Running out of time before the conclusion.",
        "Answering a different question from the one asked, especially on abstract topics.",
        "Untidy handwriting or careless spelling and grammar.",
      ],
    },
    {
      h2: "How should you practise WAT before your interviews?",
      table: {
        caption: "A WAT practice plan (dates depend on when your interviews are scheduled)",
        head: ["Stage", "What to do"],
        rows: [
          ["Now to CAT results", "Two essays a week on topics from different themes, untimed at first, then to 30 minutes. Read one editorial a day and note the argument structure."],
          ["After results", "Shorten to 20–25 minutes. Alternate handwritten and typed essays. Re-read each essay the next day and mark one fix."],
          ["Once you have calls", "Read each shortlisting institute's selection process. Write one essay in the days before each interview, on a topic you haven't seen, to the strictest time you have practised."],
          ["Throughout", "Ask a friend or mentor to rate essays on clarity of position, quality of examples and the counter-view."],
        ],
      },
      links: [
        { to: GDPI_PLAN_PATH, label: "GDPI preparation plan after CAT" },
        { to: QUESTION_BANK_PATH, label: "60 MBA interview questions" },
        { to: MOCK, label: "Free AI mock interview" },
      ],
    },
    {
      h2: "How is a GD different from a WAT?",
      paragraphs: [
        "A group discussion (GD) is spoken and shared: a group discusses one topic while evaluators watch how each person contributes, listens and moves the discussion forward. A WAT is individual and written, and judges your argument on paper. Not every institute holds a GD; some use a group exercise, an extempore or a case instead, and the 2027-29 policies of IIM Ahmedabad and IIM Calcutta describe a written test and an interview rather than a GD.",
        "If an institute that shortlists you holds a GD, practise with the same group twice a week. Some GD practice topics of ours:",
      ],
      bullets: GD_TOPICS,
      links: [
        { to: GDPI_PLAN_PATH, label: "How to prepare for a GD" },
        { to: INTERVIEW_HUB_PATH, label: "MBA interview preparation hub" },
      ],
    },
  ],
  faqs: [
    {
      q: "Which IIMs have a WAT in 2027?",
      a: `Among the policies we read, IIM Ahmedabad (an analytical writing test), IIM Calcutta and IIM Lucknow name a written test for 2027-29${IIMB_WAT ? ", as does IIM Bangalore" : ""}. IIM Kozhikode's 2026-28 policy also includes one. Check each IIM's current policy, as processes change.`,
    },
    {
      q: "How many words should a WAT essay be?",
      a: "The policies we read do not state a word limit or time limit. As practice, aim for 250–350 words in 20–30 minutes, and adjust to any instructions you are given on the day.",
    },
    {
      q: "How much does the WAT count?",
      a: `Where it is published: ${IIMA_FINAL.awt}% of the final score at IIM Ahmedabad, ${IIMC_FINAL.wat} of 100 points at IIM Calcutta and ${IIML_FINAL.wat} of 100 at IIM Lucknow (2027-29); ${IIMK_FINAL.wat}% at IIM Kozhikode (2026-28).`,
    },
    {
      q: "Are these WAT topics from 2027 IIM interviews?",
      a: "No. They are ProCounsel practice topics written for preparation. No IIM has announced its 2027 topics, and topics are usually revealed only on the day.",
    },
    {
      q: "Should I take a side in a WAT essay?",
      a: "Yes, in most cases. A clear position, defended with reasons and examples and tested against the other side, reads far better than a list of points on both sides with no conclusion.",
    },
    {
      q: "How should I prepare for abstract WAT topics?",
      a: "Pick one clear interpretation in your opening, link it to a real situation — work, society or business — and keep the essay on that path. Practise a few abstract topics every week.",
    },
    {
      q: "Is a GD the same as a WAT?",
      a: "No. A GD is a spoken group discussion judged on how you contribute and interact; a WAT is an individual written essay. Check which one each institute that shortlists you holds.",
    },
  ],
  sources: uniqueSources([IIMA_POLICY, IIMC_POLICY, IIMB_WAT?.source, IIMK_POLICY, IIML_POLICY, TRICHY_WAT?.source, INDORE_PI_ONLY?.source, CAP_2026_NOTICE, SIRMAUR_POLICY, RAIPUR_POLICY]),
};

// ── 3. IIM CAP 2027 explainer ──────────────────────────────────────────────────

const CAP_FINAL_ROWS: string[][] = present([
  CAP_BODH_GAYA ? ["IIM Bodh Gaya", "CAT scaled score 50%, interview 25%, profile 25% (academics 15%, work experience 10%)", CAP_BODH_GAYA.policyBatch] : null,
  CAP_JAMMU ? ["IIM Jammu", "CAT percentile 42 (0.42 × percentile), interview 30, profile 28 (academics 10, work experience 10, gender diversity 8)", CAP_JAMMU.policyBatch] : null,
  CAP_SIRMAUR ? ["IIM Sirmaur", "Scaled CAT score 35, interview 20, academics 15, work experience 20, gender diversity 5, 'Trailblazer' score 5", CAP_SIRMAUR.policyBatch] : null,
]);

const JAP_FINAL_ROWS: string[][] = present([
  JAP_KASHIPUR ? ["IIM Kashipur", "Its own weighted table (CAT, Class 10 and 12, graduation, professional qualifications, work experience, diversity) worth 75, plus interview 25"] : null,
  JAP_RAIPUR ? ["IIM Raipur", "Out of 150: CAT 50, interview 40, Class 10 15, Class 12 15, work experience 15, gender diversity 8, profile 5, academic diversity 2"] : null,
  JAP_RANCHI ? ["IIM Ranchi", "CAT 65%, profile 20%, interview 15%"] : null,
  JAP_TRICHY ? ["IIM Tiruchirappalli", "CAT 52%, interview 20%, work experience 10%, Class 10 2%, Class 12 3%, graduation 5%, gender diversity 6%, academic diversity 2%"] : null,
]);

const CAP_SLUGS = ["iim-bodh-gaya", "iim-jammu", "iim-sirmaur"];
const JAP_SLUGS = ["iim-kashipur", "iim-raipur", "iim-ranchi", "iim-tiruchirappalli"];
const iimLinks = (slugs: string[]) => present(slugs.map((s) => getInstitute(s))).map((c) => ({ to: collegePath(c.slug), label: c.shortName }));

const iimCap: MbaGuide = {
  path: IIM_CAP_PATH,
  seoTitle: "IIM CAP 2027: Selection Criteria and Process",
  description:
    "IIM CAP 2027 explained from official notices: which IIMs took part, eligibility, EOI, shortlisting and final weights, JAP, and what is not yet published.",
  h1: "IIM CAP 2027: Participating IIMs, Shortlisting and Selection Criteria",
  answer:
    "The Common Admission Process (CAP) is a joint interview process run by a group of IIMs. No CAP 2027 notice had been published by 7 December 2026. In CAP 2026, IIM Bodh Gaya, IIM Jammu and IIM Sirmaur shortlisted on CAT percentile and intake slots, held a single common interview, and each made its own final merit list.",
  cardDetail: "Which IIMs, how shortlisting and selection work, and JAP",
  updated: UPDATED,
  takeaways: [
    "CAP 2027 has not been announced yet: participating IIMs, coordinator, dates and fees are unpublished. Everything below is from CAP 2026, the latest published process.",
    "CAP 2026 had two stages: a mandatory expression of interest (not an interview call), then shortlisting on CAT 2025 percentile and intake slots, a fee and an interview slot.",
    "One interview counts for every CAP programme you are shortlisted for, but each IIM sets its own final weights and makes its own offers.",
    "JAP 2027 will be coordinated by IIM Tiruchirappalli for IIM Kashipur, Raipur, Ranchi and Tiruchirappalli; its policy is not yet out.",
  ],
  tool: {
    to: CALL_PREDICTOR.to,
    label: CALL_PREDICTOR.label,
    reason: "See how your CAT percentile compares with each IIM's published cut-offs, including the CAP and JAP IIMs.",
  },
  sections: [
    {
      h2: "Has CAP 2027 been announced?",
      paragraphs: [
        "Not yet. When we checked on 7 December 2026, there was no CAP 2027 notice on the websites of IIM Jammu, IIM Bodh Gaya or IIM Sirmaur, and no CAP 2027 portal. IIM Jammu's admission policy page still covers the 2026-28 batch and links only the CAP 2026 shortlisting notice.",
        "So the participating IIMs, the coordinating institute, eligibility, dates and fees for CAP 2027 are not officially known. Anything you read that states them as fact is a guess. This page explains CAP 2026, the latest process published, so you know what to expect; check the official IIM websites after the CAT 2026 result.",
      ],
      links: [
        { to: IIM_SHORTLISTS_PATH, label: "IIM shortlists 2027 tracker" },
        { to: MBA_PATHS.deadlines, label: "MBA admission deadlines" },
      ],
    },
    {
      h2: "Which IIMs took part in CAP 2026, and who ran it?",
      paragraphs: [
        "The CAP 2026 notice describes CAP as 'a joint initiative of three IIMs' — IIM Bodh Gaya, IIM Jammu and IIM Sirmaur — to conduct interviews for their MBA 2026-28 batch, including their specialised MBA programmes. It was signed by the CAP 2026 Coordinator, Admission Office, IIM Jammu, on 20 January 2026, and applications were made on IIM Jammu's CAP 2026 portal.",
        "The notice also says the admission policy, merit list and admission offers are independent at all three IIMs. CAP is a shared interview process, not a shared admission.",
      ],
      links: iimLinks(CAP_SLUGS),
    },
    {
      h2: "How did the CAP process work, step by step?",
      table: {
        caption: "CAP 2026, as described in the official CAP 2026 notice",
        head: ["Step", "What happened"],
        rows: [
          ["CAT and cut-offs", "Candidates at or above the published sectional and total percentile cut-offs could apply on the CAP portal."],
          ["Stage I: expression of interest", "Every candidate had to submit an expression of interest for the programme. The notice calls this 'a mandatory step but not a call for PI'."],
          ["Shortlisting", "Candidates were shortlisted for Stage II 'based on the CAT 2025 percentile and the number of intake slots', and notified separately."],
          ["Stage II: fee and interview slot", "Shortlisted candidates paid an application fee and chose an interview slot. The notice does not state the fee amount."],
          ["One interview", "A candidate shortlisted for several programmes sat a single interview, and its scores were used for all of them."],
          ["Final selection", "Each IIM applied its own academic cut-offs and weights, prepared its own merit list and made its own offers."],
        ],
      },
      notes: [
        "IIM Sirmaur's 2026-28 policy says the interview was common to the CAP IIMs and held offline 'for this admission cycle as agreed among CAP members'. CAP 2027 arrangements may differ.",
      ],
    },
    {
      h2: "What were the CAP 2026 shortlisting cut-offs?",
      paragraphs: [
        "These are the minimum CAT 2025 percentiles the CAP 2026 notice set for the MBA. The notice warns that the actual cut-offs 'may be higher' depending on how many candidates are called. Specialised MBA programmes had their own cut-offs on each IIM's website.",
      ],
      table: {
        caption: "CAP 2026 interview cut-offs for the MBA: VARC / DILR / QA / total percentile (CAT 2025)",
        head: ["Category", "Male and gender-neutral", "Female and transgender"],
        rows: CAP_2026_CUTOFFS.map((r) => [...r]),
      },
      notes: ["These are CAP 2026 (CAT 2025) figures. CAP 2027 cut-offs have not been published and may differ."],
      links: [
        { to: MBA_PATHS.iimCutoffs, label: "IIM cut-offs by category" },
        { to: CALL_PREDICTOR.to, label: CALL_PREDICTOR.label },
      ],
    },
    {
      h2: "How does final selection work at the CAP IIMs?",
      paragraphs: [
        "After the common interview, each IIM ranks candidates with its own formula. In their 2026-28 policies:",
      ],
      table: {
        caption: "Final selection weights at the CAP 2026 IIMs (from each institute's 2026-28 policy)",
        head: ["IIM", "Final merit list", "Policy batch"],
        rows: CAP_FINAL_ROWS,
      },
      notes: [
        "Academic and work-experience scoring rules differ between the three; read each policy before you rely on them. IIM Sirmaur's policy, for example, treats Class 10, Class 12 or graduation marks below 60% (55% for reserved categories) as ineligible in its scoring table.",
        "None of the three had published a 2027-29 policy when we checked.",
      ],
      links: [
        { to: MBA_PATHS.shortlistingCriteria, label: "IIM shortlisting criteria" },
        ...iimLinks(CAP_SLUGS),
      ],
    },
    {
      h2: "Who is eligible for CAP?",
      paragraphs: present([
        CAT_SAYS_50
          ? "You must first be eligible for CAT: a bachelor's degree with at least 50% marks (45% for SC, ST and PwBD candidates), or be in the final year."
          : "You must first be eligible for CAT; see the CAT eligibility rules.",
        "Then you need a CAT percentile at or above the CAP cut-offs and you must meet each IIM's own academic rules. For CAP 2027, eligibility has not been published.",
      ]),
      links: [{ to: MBA_PATHS.eligibility, label: "MBA eligibility" }],
    },
    {
      h2: "What is JAP, and is JAP 2027 announced?",
      paragraphs: present([
        "The Joint Admission Process (JAP) is a similar joint process run by another group of IIMs. In 2026 it covered IIM Kashipur, IIM Raipur, IIM Ranchi and IIM Tiruchirappalli, with IIM Raipur as coordinator. IIM Raipur's policy says online registration and interview shortlisting were common to all four, the interview was 'conducted jointly by participating IIMs', and each IIM prepared its own merit list.",
        JAP_MINIMUMS
          ? "To register for JAP 2026, General, EWS and NC-OBC candidates needed at least 60% in Class 10 and 12 and 50% in graduation, among other minimums; interview shortlisting was then on CAT 2025 scores, by category."
          : "Interview shortlisting under JAP 2026 was on CAT 2025 scores, by category.",
        "For 2027, IIM Tiruchirappalli announced on 2 December 2026 that it coordinates the Joint Admission Process 2027, and its JAP 2027 portal names the same four IIMs. The JAP 2027 admission policy, dates and fees had not been published when we checked on 7 December 2026.",
      ]),
      table: JAP_FINAL_ROWS.length
        ? {
            caption: "Final selection weights at the JAP 2026 IIMs (from each institute's 2026-28 policy)",
            head: ["IIM", "Final merit list"],
            rows: JAP_FINAL_ROWS,
          }
        : undefined,
      links: iimLinks(JAP_SLUGS),
    },
    {
      h2: "How is CAP different from IIMs that run their own process?",
      table: {
        caption: "CAP compared with an IIM's own selection process",
        head: ["", "CAP (2026)", "IIMs with their own process"],
        rows: [
          ["Shortlisting", "Common: CAT percentile against cut-offs and intake slots", "Each IIM's own formula; many add Class 10, Class 12, graduation, work experience and diversity"],
          ["Application", "One expression of interest on the CAP portal, then a fee if shortlisted", "Each IIM's own shortlist and communication"],
          ["Interview", "One common interview for all CAP programmes you are shortlisted for", "Separate interview (and sometimes a written test) at each IIM"],
          ["Final selection and offers", "Each IIM's own weights, merit list and offers", "Each IIM's own weights, merit list and offers"],
        ],
      },
      paragraphs: [
        "IIM Ahmedabad, IIM Bangalore, IIM Calcutta and IIM Indore, for example, have published their own 2027-29 selection processes. Our shortlisting criteria page sets out each IIM's formula from its own policy.",
      ],
      links: [
        { to: MBA_PATHS.shortlistingCriteria, label: "IIM shortlisting criteria" },
        { to: MBA_PATHS.iimCutoffs, label: "IIM cut-offs" },
      ],
    },
    {
      h2: "What should you do now?",
      bullets: [
        "Check your expected CAT percentile against the CAP 2026 and JAP 2026 cut-offs, remembering 2027 figures may differ.",
        "After the CAT result, watch the IIM Jammu, IIM Bodh Gaya, IIM Sirmaur and JAP 2027 websites and your email; CAP and JAP need you to act — an expression of interest or a registration — before any interview call.",
        "Start interview preparation now. A single common interview decides your standing at several IIMs at once.",
        "Keep documents ready: mark sheets, category certificates and work-experience letters.",
      ],
      links: [
        { to: IIM_SHORTLISTS_PATH, label: "IIM shortlists 2027 tracker" },
        { to: GDPI_PLAN_PATH, label: "GDPI preparation plan after CAT" },
        { to: QUESTION_BANK_PATH, label: "60 MBA interview questions" },
        { to: MOCK, label: "Free AI mock interview" },
        { to: MBA_PATHS.counselling, label: "Talk to an MBA counsellor" },
      ],
    },
  ],
  faqs: [
    {
      q: "Which IIMs are in CAP 2027?",
      a: "This has not been officially announced. As of 7 December 2026 no CAP 2027 notice had been published. In CAP 2026, the participants were IIM Bodh Gaya, IIM Jammu and IIM Sirmaur.",
    },
    {
      q: "Who conducts CAP?",
      a: "CAP 2026 was coordinated by IIM Jammu's admission office, whose CAP 2026 Coordinator signed the shortlisting notice. The coordinator for CAP 2027 has not been announced.",
    },
    {
      q: "What are the CAP shortlisting criteria?",
      a: "In CAP 2026, candidates had to meet sectional and total CAT 2025 percentile cut-offs — for example 65 in each section and 90 overall for General male and gender-neutral candidates — and were shortlisted on CAT percentile against the number of intake slots.",
    },
    {
      q: "Is the CAP interview common to all participating IIMs?",
      a: "In CAP 2026, yes. A candidate shortlisted for several programmes sat a single interview, and its scores were used for all of them. Each IIM then made its own merit list and offers.",
    },
    {
      q: "Is there a WAT or GD in CAP?",
      a: "The CAP 2026 notice and IIM Sirmaur's 2026-28 policy describe a personal interview and no written test or group discussion. CAP 2027 arrangements have not been published.",
    },
    {
      q: "What is the CAP application fee?",
      a: "The CAP 2026 notice says shortlisted candidates paid an application fee at Stage II but does not state the amount. The CAP 2027 fee has not been published.",
    },
    {
      q: "What is the difference between CAP and JAP?",
      a: "Both are joint processes for a group of IIMs. CAP 2026 covered IIM Bodh Gaya, Jammu and Sirmaur; JAP 2026 covered IIM Kashipur, Raipur, Ranchi and Tiruchirappalli. JAP 2027 will be coordinated by IIM Tiruchirappalli; its policy is not yet out.",
    },
  ],
  sources: uniqueSources([
    CAP_2026_NOTICE,
    CAP_BODH_GAYA?.source,
    CAP_JAMMU?.source,
    SIRMAUR_POLICY,
    JAP_2027_NOTICE,
    JAP_2027_PORTAL,
    JAP_2026_POLICY,
    JAP_MINIMUMS,
    RAIPUR_POLICY,
    JAP_KASHIPUR?.source,
    JAP_RANCHI?.source,
    JAP_TRICHY?.source,
    CAT_ELIGIBILITY?.source,
  ]),
};

/** The question bank, WAT topics and CAP explainer, in MBA_GUIDE_PATHS order. */
export const WAT_PI_GUIDES: MbaGuide[] = [questionBank, watTopics, iimCap];
