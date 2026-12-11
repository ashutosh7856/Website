import type { Source } from "@/api/mba";
import type { SourcedFact } from "@/data/mbaSnapshotTypes";
import { examInfo, getInstitute, isPublished } from "@/lib/mbaPublic";
import { MBA_PATHS, collegePath, examPath, freeMockPath } from "@/lib/mbaRoutes.mjs";
import { XAT_ANSWER_KEY_PATH } from "@/lib/xatRoutes.mjs";
import { SNAP_ANSWER_KEY_PATH } from "@/lib/snapAnswerKeyRoutes.mjs";
import { CAT_2026_TIMELINE, RESULT_DECLARED_ON } from "@/content/cat2026Result";
import { IIM_SHORTLIST_ROWS, OTHER_SHORTLIST_ROWS, type ShortlistRow } from "@/content/iimShortlists2027";
import { KEY_STEPS as XAT_KEY_STEPS } from "@/content/xat2027AnswerKey";

/**
 * The MBA exam planner (/mba-resources/mba-exam-calendar-2027): every dated
 * step of the MBA entrance exams after CAT 2026, from the exam bodies' own
 * documents already in the app (the MBA snapshot's exam dates, the CAT result
 * tracker, the IIM shortlist tracker and the XAT answer-key page). Nothing is
 * dated here that those do not date; a step whose date the source gives only as
 * a month stays "expected", and an exam whose next cycle is not announced says
 * so with last cycle's dates.
 */

export const PLANNER_EXAMS = [
  { id: "cat", label: "CAT" },
  { id: "xat", label: "XAT" },
  { id: "snap", label: "SNAP" },
  { id: "nmat", label: "NMAT" },
  { id: "mat", label: "MAT" },
  { id: "cmat", label: "CMAT" },
  { id: "mah-mba-cet", label: "MAH-MBA/MMS CET" },
] as const;

export type PlannerExamId = (typeof PLANNER_EXAMS)[number]["id"];
export const PLANNER_EXAM_IDS: PlannerExamId[] = PLANNER_EXAMS.map((e) => e.id);
export const isPlannerExamId = (x: unknown): x is PlannerExamId => PLANNER_EXAM_IDS.includes(x as PlannerExamId);

/** How sure the date is, as the source has it. */
export type Certainty = "official" | "expected" | "not-announced";

export interface PlannerLink {
  to: string;
  label: string;
}

export interface PlannerEvent {
  id: string;
  exam: PlannerExamId;
  title: string;
  /** First day (YYYY-MM-DD), when the source gives an exact day. */
  start: string | null;
  /** Last day of a window (YYYY-MM-DD); null for a single day. */
  end: string | null;
  /** "YYYY-MM" when the source gives only a month (expected steps). */
  month: string | null;
  /** The date as shown, in the source's terms. */
  when: string;
  certainty: Certainty;
  /** Set when the source marks the step as already done (a hand-updated tracker). */
  done?: boolean;
  /** What to do about it. */
  next: string;
  /** Unannounced exams only: when last cycle's registration and exam were ("registration opened in October 2025 and the exam was in January 2026"). */
  lastCycle?: string;
  links: PlannerLink[];
  source: Source | null;
}

// ── Dates ────────────────────────────────────────────────────────────────────

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const dayNumber = (iso: string): number => {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
};
/** Whole days from `from` to `to` (both YYYY-MM-DD). */
export const daysBetween = (from: string, to: string): number => dayNumber(to) - dayNumber(from);

const addDays = (iso: string, n: number): string => new Date((dayNumber(iso) + n) * 86_400_000).toISOString().slice(0, 10);

/** "13 Dec 2026". */
export const shortDay = (iso: string): string => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${SHORT[m - 1]} ${y}`;
};

/** "December 2026" from "2026-12". */
export const monthLabel = (ym: string): string => {
  const [y, m] = ym.split("-").map(Number);
  return `${MONTHS[m - 1]} ${y}`;
};

/** The first month and year a sentence names: "between February and April 2027" → "2027-02". */
export function firstMonthIn(text: string): string | null {
  const month = new RegExp(`\\b(${MONTHS.join("|")})\\b`, "i").exec(text);
  const year = /\b(20\d\d)\b/.exec(text);
  if (!month || !year) return null;
  const m = MONTHS.findIndex((x) => x.toLowerCase() === month[1].toLowerCase()) + 1;
  return `${year[1]}-${String(m).padStart(2, "0")}`;
}

// ── Status ───────────────────────────────────────────────────────────────────

export type PlannerStatus =
  | { kind: "done" }
  | { kind: "open" }
  | { kind: "today" }
  | { kind: "upcoming"; days: number }
  | { kind: "expected" }
  | { kind: "not-announced" };

/** Where a step stands on `today` (YYYY-MM-DD). */
export function eventStatus(e: PlannerEvent, today: string): PlannerStatus {
  if (e.done) return { kind: "done" };
  if (e.certainty === "not-announced") return { kind: "not-announced" };
  if (!e.start) return { kind: "expected" };
  const last = e.end ?? e.start;
  if (last < today) return { kind: "done" };
  if (e.end && e.start <= today) return { kind: "open" };
  if (e.start === today) return { kind: "today" };
  return { kind: "upcoming", days: daysBetween(today, e.start) };
}

export function statusLabel(s: PlannerStatus): string {
  switch (s.kind) {
    case "done":
      return "Done";
    case "open":
      return "Open now";
    case "today":
      return "Today";
    case "upcoming":
      return `Coming up · in ${s.days} day${s.days === 1 ? "" : "s"}`;
    case "expected":
      return "Expected";
    case "not-announced":
      return "Dates not announced";
  }
}

/**
 * The month a step sits under on the timeline: an open window under the month it
 * closes, a dated step under its day, an expected step under its month, and an
 * unannounced exam under none (listed apart).
 */
export function eventMonth(e: PlannerEvent, today: string): string | null {
  if (e.certainty === "not-announced") return null;
  if (e.start) {
    const open = e.end && e.start <= today && today <= e.end;
    return (open ? e.end! : e.start).slice(0, 7);
  }
  return e.month;
}

/**
 * Where in its month an expected step roughly falls, from the source's own words
 * ("first week", "around 5 January"). Only orders the timeline; never shown.
 */
function approxDay(when: string): string {
  const around = /around (\d{1,2}) /i.exec(when);
  if (around) return around[1].padStart(2, "0");
  if (/first week/i.test(when)) return "07";
  if (/second week/i.test(when)) return "14";
  if (/2nd\/3rd week|third week/i.test(when)) return "21";
  if (/last week/i.test(when)) return "28";
  return "99";
}

/** Sort key within the timeline: the day the step matters on. */
function sortKey(e: PlannerEvent, today: string): string {
  if (e.start) {
    const open = e.end && e.start <= today && today <= e.end;
    return open ? e.end! : e.start;
  }
  // "~" sorts after a dated step on the same day.
  return e.month ? `${e.month}-${approxDay(e.when)}~` : "9999";
}

export interface PlannerMonth {
  month: string;
  label: string;
  events: { event: PlannerEvent; status: PlannerStatus }[];
}

export interface PlannerView {
  /** Steps still ahead, grouped by month in date order. */
  months: PlannerMonth[];
  /** Exams whose next dates are not out yet. */
  notAnnounced: { event: PlannerEvent; status: PlannerStatus }[];
  /** Steps already behind, latest first. */
  done: { event: PlannerEvent; status: PlannerStatus }[];
}

export function plannerView(events: PlannerEvent[], exams: readonly PlannerExamId[], today: string): PlannerView {
  const picked = events.filter((e) => exams.includes(e.exam)).map((event) => ({ event, status: eventStatus(event, today) }));
  const done = picked
    .filter((x) => x.status.kind === "done")
    .sort((a, b) => sortKey(b.event, today).localeCompare(sortKey(a.event, today)));
  const notAnnounced = picked.filter((x) => x.status.kind === "not-announced");
  const ahead = picked
    .filter((x) => x.status.kind !== "done" && x.status.kind !== "not-announced")
    .sort((a, b) => sortKey(a.event, today).localeCompare(sortKey(b.event, today)));
  const months: PlannerMonth[] = [];
  for (const x of ahead) {
    const m = eventMonth(x.event, today) ?? "9999-12";
    let group = months.find((g) => g.month === m);
    if (!group) {
      group = { month: m, label: monthLabel(m), events: [] };
      months.push(group);
    }
    group.events.push(x);
  }
  return { months, notAnnounced, done };
}

// ── Events ───────────────────────────────────────────────────────────────────

const facts = (id: string): SourcedFact[] => examInfo(id)?.dates ?? [];
const fact = (id: string, re: RegExp): SourcedFact | undefined => facts(id).find((d) => re.test(d.label));
/** "06 Apr 2026 to 08 Apr 2026" → both ends as YYYY-MM-DD, when the value is a day range. */
function rangeOf(value: string): { start: string; end: string } | null {
  const m = /^(\d{1,2}) (\w{3}) (\d{4}) to (\d{1,2}) (\w{3}) (\d{4})/.exec(value);
  if (!m) return null;
  const iso = (d: string, mon: string, y: string) => {
    const i = SHORT.findIndex((s) => s.toLowerCase() === mon.toLowerCase());
    return i < 0 ? null : `${y}-${String(i + 1).padStart(2, "0")}-${d.padStart(2, "0")}`;
  };
  const start = iso(m[1], m[2], m[3]);
  const end = iso(m[4], m[5], m[6]);
  return start && end ? { start, end } : null;
}

/** The exam's own pages: its guide, and its free mock where we publish one. */
export function examLinks(id: PlannerExamId): PlannerLink[] {
  const label = PLANNER_EXAMS.find((e) => e.id === id)!.label;
  const mock = freeMockPath(id);
  return [
    ...(isPublished(examPath(id)) ? [{ to: examPath(id), label: `${label} exam guide` }] : []),
    ...(isPublished(mock) ? [{ to: mock, label: `Free ${label} mock test` }] : []),
  ];
}

const pointFromFact = (
  f: SourcedFact | undefined,
  base: Omit<PlannerEvent, "start" | "end" | "month" | "when" | "certainty" | "source">,
): PlannerEvent[] => {
  if (!f) return [];
  if (f.iso) {
    return [{ ...base, start: f.iso, end: null, month: null, when: shortDay(f.iso), certainty: f.tentative ? "expected" : "official", source: f.source }];
  }
  const range = rangeOf(f.value);
  if (range) {
    return [
      {
        ...base,
        ...range,
        month: null,
        when: `${shortDay(range.start)} to ${shortDay(range.end)}`,
        certainty: f.tentative ? "expected" : "official",
        source: f.source,
      },
    ];
  }
  const month = firstMonthIn(f.value);
  return [{ ...base, start: null, end: null, month, when: f.value, certainty: "expected", source: f.source }];
};

function catEvents(): PlannerEvent[] {
  const ms = (id: string) => CAT_2026_TIMELINE.find((m) => m.id === id);
  const out: PlannerEvent[] = [];
  const objections = ms("objections");
  if (objections?.window) {
    out.push({
      id: "cat-objections",
      exam: "cat",
      title: "CAT 2026: objections to the provisional answer key",
      start: objections.window.from,
      end: objections.window.to,
      month: null,
      when: objections.when,
      certainty: "official",
      done: objections.status === "done",
      next: "Check the provisional key against your response sheet and challenge a question by its Question ID if the key looks wrong.",
      links: [{ to: MBA_PATHS.answerKey, label: "CAT 2026 answer key" }],
      source: objections.source,
    });
  }
  const result = ms("result");
  if (result) {
    const base = {
      id: "cat-result",
      exam: "cat" as const,
      title: "CAT 2026 result",
      next: "Download your scorecard, then check your sectional and overall percentiles against each college's published minimum.",
      links: [
        { to: MBA_PATHS.catResult, label: "CAT 2026 result" },
        ...(isPublished(MBA_PATHS.predictor) ? [{ to: MBA_PATHS.predictor, label: "CAT college predictor" }] : []),
      ],
      source: result.source,
    };
    out.push(
      RESULT_DECLARED_ON
        ? { ...base, start: RESULT_DECLARED_ON, end: null, month: null, when: shortDay(RESULT_DECLARED_ON), certainty: "official", done: true }
        : { ...base, start: null, end: null, month: "2027-01", when: "Likely by the first week of January 2027 (CAT bulletin)", certainty: "expected" },
    );
  }
  const shortlist = (row: ShortlistRow, title: (name: string) => string, next: string): PlannerEvent[] => {
    if (!row.window) return [];
    const month = firstMonthIn(row.window.text);
    if (!month) return [];
    const inst = getInstitute(row.slug);
    if (!inst) return [];
    const name = inst.shortName || inst.name;
    const profile = collegePath(row.slug);
    return [
      {
        id: `cat-${row.slug}`,
        exam: "cat",
        title: title(name),
        start: null,
        end: null,
        month,
        when: row.window.text,
        certainty: "expected",
        done: row.status !== "awaited",
        next,
        links: [
          { to: MBA_PATHS.shortlists2027, label: "IIM shortlist tracker" },
          ...(isPublished(profile) ? [{ to: profile, label: name }] : []),
        ],
        source: row.window.source,
      },
    ];
  };
  for (const row of IIM_SHORTLIST_ROWS) {
    out.push(
      ...shortlist(
        row,
        (n) => `${n}: interview shortlist`,
        "Keep your scorecard, marksheets and work-experience letters ready; shortlisted candidates are told by email and on the institute's website.",
      ),
    );
  }
  for (const row of OTHER_SHORTLIST_ROWS) {
    out.push(
      ...shortlist(
        row,
        (n) => `${n}: ${row.process.toLowerCase().startsWith("wat") ? "WAT, GD and PI" : "interviews"}`,
        `The rounds: ${row.process}. Practise a few mock interviews before your slot.`,
      ),
    );
  }
  return out;
}

function xatEvents(): PlannerEvent[] {
  const links = (...extra: PlannerLink[]) => [...extra, ...examLinks("xat")];
  const out: PlannerEvent[] = [
    ...pointFromFact(fact("xat", /registration closes/i), {
      id: "xat-registration",
      exam: "xat",
      title: "XAT 2027: last date to register",
      next: "Registration is closed. If you registered, keep your XAT ID and password safe.",
      links: links(),
    }),
    ...pointFromFact(fact("xat", /^Admit card/i), {
      id: "xat-admit-card",
      exam: "xat",
      title: "XAT 2027 admit card",
      next: "Download the admit card from your XAT login and check your test centre and reporting time.",
      links: links(),
    }),
    ...pointFromFact(fact("xat", /^XAT 2027 exam/i), {
      id: "xat-exam",
      exam: "xat",
      title: "XAT 2027 exam",
      next: "Take two or three full mocks in the last fortnight, in the 2:00 to 5:00 pm slot, and revise Decision Making.",
      links: links(),
    }),
  ];
  // Not in XLRI's bulletin: expected from when they came out in 2025 and 2026 (the XAT answer-key page has the record).
  const steps = XAT_KEY_STEPS.filter((s) => s.id === "response-sheet" || s.id === "provisional-key");
  for (const s of steps) {
    const month = firstMonthIn(s.when);
    if (!month) continue;
    const [expected, ...past] = s.when.split(". ");
    out.push({
      id: `xat-${s.id}`,
      exam: "xat",
      title: `XAT 2027 ${s.label.toLowerCase()}`,
      start: null,
      end: null,
      month,
      when: expected.replace(/\.$/, ""),
      certainty: "expected",
      done: s.status === "out",
      next: `${past.length ? `${past.join(". ").replace(/\.?$/, ".")} ` : ""}${
        s.id === "response-sheet"
          ? "Download your response sheet and work out your score with the XAT marking."
          : "Compare the key with your responses and raise objections within the window if an answer looks wrong."
      }`,
      links: [{ to: XAT_ANSWER_KEY_PATH, label: "XAT 2027 answer key" }],
      source: null,
    });
  }
  out.push(
    ...pointFromFact(fact("xat", /^XAT result/i), {
      id: "xat-result",
      exam: "xat",
      title: "XAT 2027 result",
      next: "Check your percentile and apply to the XAT-accepting institutes whose cut-off it clears.",
      links: links({ to: XAT_ANSWER_KEY_PATH, label: "XAT score calculator" }),
    }),
  );
  const opens = fact("xat", /score card download window opens/i);
  const closes = fact("xat", /score card download window closes/i);
  if (opens?.iso && closes?.iso) {
    out.push({
      id: "xat-scorecard",
      exam: "xat",
      title: "XAT 2027 scorecard download",
      start: opens.iso,
      end: closes.iso,
      month: null,
      when: `${shortDay(opens.iso)} to ${shortDay(closes.iso)}`,
      certainty: "official",
      next: "Download and save the scorecard; institutes ask for it during admission.",
      links: links(),
      source: opens.source,
    });
  }
  return out;
}

function snapEvents(): PlannerEvent[] {
  const links = (...extra: PlannerLink[]) => [...extra, ...examLinks("snap")];
  const out: PlannerEvent[] = [
    ...pointFromFact(fact("snap", /registration and payment closes/i), {
      id: "snap-registration",
      exam: "snap",
      title: "SNAP 2026: last date to register and pay",
      next: "Registration is closed. If you registered, check which of the three tests you booked.",
      links: links(),
    }),
  ];
  for (const n of ["01", "02", "03"]) {
    const admit = fact("snap", new RegExp(`^Admit card available - SNAP ${n}`, "i"));
    out.push(
      ...pointFromFact(fact("snap", new RegExp(`^SNAP ${n}\\b`, "i")), {
        id: `snap-${n}`,
        exam: "snap",
        title: `SNAP 2026 Test ${Number(n)} (SNAP ${n})`,
        next: `${admit?.iso ? `Admit card from ${shortDay(admit.iso)}. ` : ""}Only your best of the tests you take counts, so use the earlier ones to learn the timing.`,
        links: links({ to: SNAP_ANSWER_KEY_PATH, label: "SNAP 2026 answer key" }),
      }),
    );
  }
  out.push(
    ...pointFromFact(fact("snap", /^Announcement of result/i), {
      id: "snap-result",
      exam: "snap",
      title: "SNAP 2026 result",
      next: "Check your overall percentile; each Symbiosis programme shortlists for its GE-PI on its own cut-off.",
      links: links({ to: SNAP_ANSWER_KEY_PATH, label: "SNAP score calculator" }),
    }),
  );
  return out;
}

function nmatEvents(): PlannerEvent[] {
  const out: PlannerEvent[] = [
    ...pointFromFact(fact("nmat", /^Registration closes/i), {
      id: "nmat-registration",
      exam: "nmat",
      title: "NMAT: last date to register (India)",
      next: "Registration is closed. If you registered, make sure your test slot is booked.",
      links: examLinks("nmat"),
    }),
  ];
  const opens = fact("nmat", /^Exam delivery window opens/i);
  const closes = fact("nmat", /^Exam delivery window closes/i);
  if (opens?.iso && closes?.iso) {
    out.push({
      id: "nmat-window",
      exam: "nmat",
      title: "NMAT test window (India)",
      start: opens.iso,
      end: closes.iso,
      month: null,
      when: `${shortDay(opens.iso)} to ${shortDay(closes.iso)}`,
      certainty: "official",
      next: "Take your NMAT on the slot you booked before the window closes. Full mocks help with the section-wise timing.",
      links: examLinks("nmat"),
      source: closes.source,
    });
  }
  return out;
}

function matEvents(): PlannerEvent[] {
  const links = examLinks("mat");
  const out: PlannerEvent[] = [];
  for (const mode of ["PBT", "CBT"] as const) {
    const word = mode === "PBT" ? "paper-based" : "computer-based";
    const admit = fact("mat", new RegExp(`${mode} - admit card`, "i"));
    out.push(
      ...pointFromFact(fact("mat", new RegExp(`${mode} - registration closes`, "i")), {
        id: `mat-${mode.toLowerCase()}-registration`,
        exam: "mat",
        title: `MAT December 2026 (${word}): last date to register`,
        next: "Register on the AIMA website before the deadline if you plan to take this sitting.",
        links,
      }),
      ...pointFromFact(fact("mat", new RegExp(`${mode} - test date`, "i")), {
        id: `mat-${mode.toLowerCase()}-test`,
        exam: "mat",
        title: `MAT December 2026 (${word}) test`,
        next: `${admit?.iso ? `Admit card from ${shortDay(admit.iso)}. ` : ""}Bring the admit card and a photo ID to the centre.`,
        links,
      }),
    );
  }
  out.push(
    ...pointFromFact(fact("mat", /December 2026 results/i), {
      id: "mat-result",
      exam: "mat",
      title: "MAT December 2026 result",
      next: "Download the scorecard and apply to the colleges that accept MAT.",
      links,
    }),
  );
  return out;
}

/** An exam whose next cycle is not announced: one entry with last cycle's dates. */
function notAnnounced(
  id: PlannerExamId,
  title: string,
  notYet: RegExp,
  registration: { opens?: RegExp; closes: RegExp } | { window: RegExp },
  exam: RegExp,
  next: string,
): PlannerEvent[] {
  const flag = fact(id, notYet);
  if (!flag) return [];
  const month = (f: SourcedFact | undefined) => {
    if (!f) return null;
    const iso = f.iso ?? rangeOf(f.value)?.start ?? null;
    return iso ? `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}` : null;
  };
  const reg = "window" in registration ? month(fact(id, registration.window)) : month(fact(id, registration.opens ?? registration.closes));
  const ex = month(fact(id, exam));
  const last = [reg && `registration opened in ${reg}`, ex && `the exam was in ${ex}`].filter(Boolean).join(" and ");
  return [
    {
      id: `${id}-next-cycle`,
      exam: id,
      title,
      start: null,
      end: null,
      month: null,
      when: "Dates not announced yet",
      certainty: "not-announced",
      next: `${last ? `Last cycle, ${last}. ` : ""}${next}`,
      ...(last ? { lastCycle: last } : {}),
      links: examLinks(id),
      source: flag.source,
    },
  ];
}

/** Every step on the planner, from the sources above. */
export function plannerEvents(): PlannerEvent[] {
  return [
    ...catEvents(),
    ...xatEvents(),
    ...snapEvents(),
    ...nmatEvents(),
    ...matEvents(),
    ...notAnnounced(
      "cmat",
      "CMAT 2027",
      /CMAT 2027/i,
      { opens: /online application opens/i, closes: /^Last date for online application/i },
      /examination/i,
      "Watch the NTA website for the notice, and practise with CMAT mocks meanwhile.",
    ),
    ...notAnnounced(
      "mah-mba-cet",
      "MAH-MBA/MMS CET 2027",
      /CET 2027/i,
      { window: /online registration \(original window\)/i },
      /^Exam, first attempt/i,
      "Watch the State CET Cell website for the notice. Your CAT percentile can also count in Maharashtra's CAP counselling.",
    ),
  ];
}

// ── Calendar file ────────────────────────────────────────────────────────────

/** Escape a TEXT value (RFC 5545 §3.3.11). */
const icsText = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** Fold a content line at 75 octets (RFC 5545 §3.1). */
function fold(line: string): string {
  const encoder = new TextEncoder();
  const parts: string[] = [];
  let current = "";
  for (const ch of line) {
    const limit = parts.length === 0 ? 75 : 74;
    if (encoder.encode(current + ch).length > limit) {
      parts.push(current);
      current = ch;
    } else {
      current += ch;
    }
  }
  parts.push(current);
  return parts.join("\r\n ");
}

const compact = (iso: string) => iso.replace(/-/g, "");

/** One all-day calendar entry. */
export interface CalendarEntry {
  uid: string;
  /** First day (YYYY-MM-DD). */
  day: string;
  /** Last day (YYYY-MM-DD), inclusive. */
  lastDay: string;
  title: string;
  description: string;
  url: string | null;
}

/** A window longer than this many days gets an entry for its first and last day instead of one long block. */
const LONG_WINDOW_DAYS = 3;

/**
 * Calendar entries for the exactly dated steps not over by `today`. A long window
 * (a test window, a scorecard window) becomes "opens" and "closes" days, and only
 * the days still ahead are kept.
 */
export function calendarEntries(events: PlannerEvent[], today: string): CalendarEntry[] {
  const out: CalendarEntry[] = [];
  for (const e of events) {
    if (!e.start || e.done || e.certainty === "not-announced") continue;
    const description = [e.certainty === "expected" ? "Expected date. " : "", e.next, e.source?.url ? `\nSource: ${e.source.url}` : ""].join("");
    const base = { description, url: e.links[0]?.to ?? null };
    const last = e.end ?? e.start;
    if (last < today) continue;
    if (e.end && daysBetween(e.start, e.end) > LONG_WINDOW_DAYS) {
      if (e.start >= today) out.push({ ...base, uid: `${e.id}-opens`, day: e.start, lastDay: e.start, title: `${e.title} opens` });
      out.push({ ...base, uid: `${e.id}-closes`, day: e.end, lastDay: e.end, title: `${e.title} closes` });
    } else {
      out.push({ ...base, uid: e.id, day: e.start, lastDay: last, title: e.title });
    }
  }
  return out.sort((a, b) => a.day.localeCompare(b.day));
}

/**
 * An .ics calendar (RFC 5545) with one all-day event per entry. `stamp` is the
 * creation time (UTC, "YYYYMMDDTHHMMSSZ"), passed in so the output is deterministic.
 */
export function buildIcs(entries: CalendarEntry[], stamp: string, siteUrl = "https://procounsel.co.in"): string {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ProCounsel//MBA exam planner//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  for (const e of entries) {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${e.uid}-${compact(e.day)}@procounsel.co.in`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(e.day)}`,
      `DTEND;VALUE=DATE:${compact(addDays(e.lastDay, 1))}`,
      `SUMMARY:${icsText(e.title)}`,
      `DESCRIPTION:${icsText(e.description)}`,
      ...(e.url ? [`URL:${siteUrl}${e.url}`] : []),
      "TRANSP:TRANSPARENT",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}

/** "20261211T093000Z" for a Date. */
export const icsStamp = (d: Date): string => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
