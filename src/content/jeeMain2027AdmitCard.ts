import { JEE_SESSION1 } from "@/data/homeExams";

/**
 * JEE Main 2027 Session 1 city intimation slip and admit card, for
 * /jee-main-2027-admit-card.
 *
 * Facts and where they come from:
 * - 2027 dates (city intimation slip 30 December 2026, admit cards from
 *   13 January 2027, exam on 20, 21, 22, 23, 24 and 28 January 2027): NTA,
 *   JEE (Main) 2027 Information Bulletin (24 Oct 2026), schedule table and
 *   para 6.6, on NTA's document host:
 *   https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610241890224107.pdf
 *   Physics Wallah and Careers360 report the same two dates.
 * - Exam-day rules (report 2 hours early, gates shut 30 minutes before the
 *   start, entry 7:00–8:30 AM / 1:00–2:30 PM, shifts 9 AM–12 noon and
 *   3–6 PM, documents to carry, barred items, transparent water bottle,
 *   sugar tablets / whole fruit for diabetic candidates, objects of faith,
 *   kara and kirpan, wrong details on the admit card, helpline): the same
 *   2027 bulletin, chapters 6, 7, 8 and 10. Exam city or centre can't be
 *   changed: bulletin chapter 8 note 1 and NTA's JEE (Main) 2027 FAQs
 *   (20 Nov 2026), Q36. Admit card download after NTA's public notice: FAQs
 *   Q35.
 * - What the admit card shows (date, shift and timings, venue, reporting
 *   time, gate closing time): NTA, "Advisory and Instructions for the
 *   Candidates of JEE (Main) 2025 Session 1" (20 Jan 2025), point 1; the
 *   paper/subject and the self declaration: 2027 bulletin 8.6 and chapter 8
 *   note (i).
 * - Login with application number and password: Careers360 (city slip,
 *   8 Jan 2026; admit card, 17 Jan 2026) and Free Press Journal (admit card,
 *   25 Jan 2026, which also mentions the security pin). The 2027 bulletin
 *   covers the password and how to reset it (SMS code or email link).
 * - Past dates (Session 1):
 *   2025: city slip 10 Jan (Free Press Journal, Careers360 citing HT);
 *   admit cards 18 Jan for 22–24 Jan exams (Careers360, India TV, Business
 *   Today, Free Press Journal) and 23 Jan for 28–30 Jan exams (Scroll,
 *   CollegeDekho, Free Press Journal); first exam day 22 Jan.
 *   2026: city slip 8 Jan (Careers360, DNA, The Hans India); admit cards
 *   17 Jan for 21–24 Jan exams (Careers360 17 Jan, All India Radio News
 *   18 Jan) and 24 Jan for 28–29 Jan exams (Careers360, Shiksha, Free Press
 *   Journal); first exam day 21 Jan (2026 bulletin).
 * - Left out because no official source says it: a dress code beyond the
 *   barred items (e.g. shoes, sleeves), logging in with date of birth.
 *
 * On the day NTA publishes: set STATUS.citySlip.out / STATUS.admitCard.out
 * to true (and the notice link in `url` if there is one) and bump UPDATED.
 */

export const UPDATED = { iso: "2026-12-11", label: "11 Dec 2026" };

export const TITLE = "JEE Main 2027 Admit Card & City Intimation Slip";
export const DESCRIPTION =
  "JEE Main 2027 Session 1 city intimation slip (30 Dec 2026) and admit card (from 13 Jan 2027): how to download, what to carry, reporting time and fixing errors.";
export const H1 = "JEE Main 2027 Admit Card and City Intimation Slip (Session 1)";

export const OFFICIAL_SITE = { label: "jeemain.nta.nic.in", url: "https://jeemain.nta.nic.in/" };
export const BULLETIN_2027_URL =
  "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610241890224107.pdf";

export const HELPLINE = { phones: ["011-40759000", "011-69227700"], hours: "10 AM to 5 PM", email: "jeemain@nta.ac.in" };

export interface DocStatus {
  /** Has NTA published it? Flip on the day. */
  out: boolean;
  /** NTA's scheduled date, as written in the 2027 bulletin. */
  scheduled: { iso: string; label: string };
  /** NTA's notice or download link, once out. */
  url?: string;
}

/** Where the two documents stand. Flip `out` on the day NTA publishes each one. */
export const STATUS: { citySlip: DocStatus; admitCard: DocStatus } = {
  citySlip: { out: false, scheduled: { iso: "2026-12-30", label: "30 December 2026" } },
  admitCard: { out: false, scheduled: { iso: "2027-01-13", label: "13 January 2027" } },
};

export const SESSION_LABEL = JEE_SESSION1.long;

/** First and last Paper 1 exam days of Session 1 (must match JEE_SESSION1). */
export const FIRST_EXAM_DAY = { iso: JEE_SESSION1.start, label: "20 January 2027" };
export const LATER_EXAM_DAY = { iso: JEE_SESSION1.end, label: "28 January" };

/** Past Session 1 release dates, to show how close to the exam each came. */
export const PAST_TIMELINE: { step: string; y2025: string; y2026: string }[] = [
  { step: "City intimation slip", y2025: "10 Jan 2025", y2026: "8 Jan 2026" },
  { step: "Admit card, first exam days", y2025: "18 Jan 2025 (for 22–24 Jan)", y2026: "17 Jan 2026 (for 21–24 Jan)" },
  { step: "Admit card, later exam days", y2025: "23 Jan 2025 (for 28–30 Jan)", y2026: "24 Jan 2026 (for 28–29 Jan)" },
  { step: "First exam day", y2025: "22 Jan 2025", y2026: "21 Jan 2026" },
];

/** What the admit card shows (NTA's 2025 Session 1 advisory and the 2027 bulletin). */
export const ON_ADMIT_CARD: string[] = [
  "Your name, photograph and signature, as in your application",
  "Your paper (B.E./B.Tech, B.Arch or B.Planning)",
  "Date of the exam, your shift and its timings",
  "Address of your exam centre",
  "Reporting time and gate closing time at the centre",
  "A self declaration (undertaking) page, which you fill in and bring",
];

/** Shift timings for Paper 1 (2027 bulletin, chapter 7). */
export const SHIFTS: { shift: string; entry: string; gatesClose: string; exam: string }[] = [
  { shift: "Shift 1", entry: "7:00 to 8:30 AM", gatesClose: "8:30 AM", exam: "9:00 AM to 12:00 noon" },
  { shift: "Shift 2", entry: "1:00 to 2:30 PM", gatesClose: "2:30 PM", exam: "3:00 to 6:00 PM" },
];

/** Must carry (2027 bulletin, chapter 8 note). */
export const MUST_CARRY: string[] = [
  "A clear printout of the admit card on A4 paper, with the self declaration (undertaking) filled in",
  "Two passport-size photographs, the same as the one in your application: one for the admit card, one for the attendance sheet",
  "One original, valid photo ID: school ID card, PAN card, driving licence, voter ID, passport, Aadhaar or e-Aadhaar with photograph, Class 12 board admit card with photograph, ration card with photograph or bank passbook with photograph",
  "A disability certificate, if you are claiming a scribe or extra time",
];

/** Allowed in (2027 bulletin 8.8, 8.16, 8.17). */
export const ALLOWED: string[] = [
  "Water in a transparent bottle",
  "Sugar tablets or whole fruit (banana, apple, orange) if you declared diabetes in your application",
  "Rough sheets and a ballpoint pen are given at the centre",
];

/** Not allowed in (2027 bulletin 8.13 and chapter 10). */
export const BARRED: string[] = [
  "Mobile phone, earphones, Bluetooth devices, health bands or any electronic gadget",
  "Any watch, smart or ordinary, and calculators",
  "Belt, cap, wallet, goggles or smart glasses, handbag",
  "Bracelets, ornaments or any metal item",
  "Geometry or pencil box, scale, eraser, any paper or printed material",
  "Food, packed or opened, and opaque water bottles",
];
