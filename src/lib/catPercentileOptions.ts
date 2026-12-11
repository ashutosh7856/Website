import type { MbaCategory, OfficialSource } from "@/api/mba";
import type { SourcedFact } from "@/data/mbaSnapshotTypes";
import { examInfo, getInstitute, isPublished, percentileRows, institutePath, type PercentileRow } from "@/lib/mbaPublic";
import { MBA_PERCENTILES, percentilePath } from "@/lib/mbaRoutes.mjs";

/**
 * The CAT 50–85 percentile guide (/mba-resources/cat-50-to-85-percentile-options):
 * which programmes in the bundled snapshot publish a General-category overall
 * CAT figure in each band, and where the other exams stand. Every figure comes
 * from percentileRows() (the same official rows as the "MBA colleges at N
 * percentile" pages); nothing here is estimated.
 */

export interface OptionBand {
  id: string;
  label: string;
  /** Inclusive lower bound. */
  from: number;
  /** Upper bound: exclusive, except for the last band (80–85 includes 85). */
  to: number;
  inclusiveTo: boolean;
}

export const CAT_OPTION_BANDS: readonly OptionBand[] = [
  { id: "50-60", label: "50 to 60", from: 50, to: 60, inclusiveTo: false },
  { id: "60-70", label: "60 to 70", from: 60, to: 70, inclusiveTo: false },
  { id: "70-80", label: "70 to 80", from: 70, to: 80, inclusiveTo: false },
  { id: "80-85", label: "80 to 85", from: 80, to: 85, inclusiveTo: true },
];

export const inBand = (figure: number | null, b: Pick<OptionBand, "from" | "to" | "inclusiveTo">): boolean =>
  figure !== null && figure >= b.from && (b.inclusiveTo ? figure <= b.to : figure < b.to);

export interface OptionRow {
  key: string;
  name: string;
  /** Profile link, only when the profile is a published page. */
  to: string | null;
  isIim: boolean;
  programme: string;
  figure: number;
  batch: string;
  kind: PercentileRow["kind"];
  /** Total programme fee from the institute's fee document, when we hold one. */
  fee: number | null;
  feeSource: OfficialSource | null;
  source: OfficialSource;
}

/** The fee of the programme a row is about: the same programme code, or the only programme a profile has. */
function feeFor(row: PercentileRow): { fee: number | null; feeSource: OfficialSource | null } {
  const inst = row.slug ? getInstitute(row.slug) : undefined;
  if (!inst) return { fee: null, feeSource: null };
  const code = row.key.split(":")[1];
  const programme = inst.programs.find((p) => p.code === code) ?? (inst.programs.length === 1 ? inst.programs[0] : undefined);
  const fee = programme?.feeTotal ?? null;
  return { fee, feeSource: fee !== null ? programme?.feeSource ?? null : null };
}

function toOption(r: PercentileRow): OptionRow {
  const profile = r.slug ? institutePath(r.slug) : null;
  return {
    key: r.key,
    name: r.name,
    to: profile && isPublished(profile) ? profile : null,
    isIim: r.isIim,
    programme: r.programme,
    figure: r.figure as number,
    batch: r.batch,
    kind: r.kind,
    ...feeFor(r),
    source: r.source,
  };
}

const byFigure = (a: OptionRow, b: OptionRow) => b.figure - a.figure || a.name.localeCompare(b.name);

/** Programmes whose published General (non-PwD) overall CAT figure falls in the band, highest first. */
export function bandOptionRows(band: OptionBand, category: MbaCategory = "General"): OptionRow[] {
  return percentileRows(category)
    .filter((r) => inBand(r.figure, band))
    .map(toOption)
    .sort(byFigure);
}

/** Programmes whose published General overall figure is below 50: open to anyone in the 50–85 range too. */
export function belowFiftyRows(): OptionRow[] {
  return percentileRows("General")
    // A figure under 1 is a data-entry slip (a fraction typed for a percentile), not a cut-off.
    .filter((r) => r.figure !== null && r.figure >= 1 && r.figure < CAT_OPTION_BANDS[0].from)
    .map(toOption)
    .sort(byFigure);
}

/** The "MBA colleges at N percentile" pages a band links to (its bounds), when published. */
export function bandPercentileLinks(band: OptionBand): number[] {
  return MBA_PERCENTILES.filter((p) => p >= band.from && p <= band.to && isPublished(percentilePath(p))).sort((a, b) => a - b);
}

/** The lowest General overall minimum any IIM publishes (latest batch), with the IIM, or null. */
export function lowestIimFigure(): OptionRow | null {
  const iims = percentileRows("General")
    .filter((r) => r.isIim && r.figure !== null)
    .map(toOption)
    .sort((a, b) => a.figure - b.figure || a.name.localeCompare(b.name));
  return iims[0] ?? null;
}

/** Distinct IIMs whose published overall minimum for a category (non-PwD) is at or below p. */
export function iimsClearedAt(p: number, category: MbaCategory): string[] {
  const names = percentileRows(category)
    .filter((r) => r.isIim && r.figure !== null && r.figure <= p)
    .map((r) => r.name.replace(/ \(.*\)$/, ""));
  return [...new Set(names)];
}

// ── Other exams ──────────────────────────────────────────────────────────────

export interface OtherExamRow {
  id: string;
  short: string;
  /** The exam date(s) from the exam body's document, as it words them. */
  exam: string | null;
  /** Registration close, as worded. */
  registration: string | null;
  /** Where the exam stands on `today`. */
  status: "registered-only" | "open" | "next-cycle" | "past";
  /** Plain-language note for the status. */
  note: string;
  source: OfficialSource | null;
}

const find = (dates: SourcedFact[], re: RegExp) => dates.filter((d) => re.test(d.label));
const lastIso = (facts: SourcedFact[]) => facts.map((f) => f.iso).filter((x): x is string => !!x).sort().pop() ?? null;
/** "PBT 20 Dec 2026, CBT 27 Dec 2026": several dates get the slot or mode their label names. */
const worded = (facts: SourcedFact[]): string | null => {
  if (facts.length === 0) return null;
  if (facts.length === 1) return facts[0].value;
  return facts.map((f) => `${/\b(PBT|CBT|SNAP 0\d)\b/.exec(f.label)?.[1] ?? ""} ${f.value}`.trim()).join(", ");
};

interface ExamPick {
  id: string;
  short: string;
  exam: RegExp;
  registration: RegExp;
  /** A label that says the next cycle is not announced yet. */
  notYet?: RegExp;
}

const PICKS: ExamPick[] = [
  { id: "xat", short: "XAT", exam: /^XAT 2027 exam/i, registration: /registration closes/i },
  { id: "snap", short: "SNAP", exam: /^SNAP 0\d/i, registration: /registration and payment closes/i },
  { id: "nmat", short: "NMAT", exam: /^Exam delivery window closes/i, registration: /^Registration closes/i },
  { id: "mat", short: "MAT", exam: /test date/i, registration: /registration closes/i },
  { id: "cmat", short: "CMAT", exam: /examination/i, registration: /^Last date for online application/i, notYet: /CMAT 2027/i },
  {
    id: "mah-mba-cet",
    short: "MAH-MBA/MMS CET",
    exam: /^Exam, first attempt/i,
    registration: /online registration \(original window\)/i,
    notYet: /CET 2027/i,
  },
];

/**
 * Where each other MBA exam stands on `today` (YYYY-MM-DD), from the exam
 * bodies' own documents in the snapshot. Exams the snapshot does not have are
 * left out.
 */
export function otherExamRows(today: string): OtherExamRow[] {
  const out: OtherExamRow[] = [];
  for (const p of PICKS) {
    const info = examInfo(p.id);
    if (!info || !isPublished(`/mba-entrance-exams/${p.id}`)) continue;
    const exams = find(info.dates, p.exam);
    const regs = find(info.dates, p.registration);
    const notYet = p.notYet ? info.dates.find((d) => p.notYet!.test(d.label)) : undefined;
    const examEnd = lastIso(exams);
    const regEnd = lastIso(regs);
    const examText = worded(exams);
    const regText = worded(regs);
    let status: OtherExamRow["status"];
    let note: string;
    if (notYet && (!examEnd || examEnd < today)) {
      status = "next-cycle";
      note = `Next cycle's dates not announced yet.${regText && examText ? ` Last cycle: registration ${regText}; exam ${examText}.` : ""}`;
    } else if (examEnd && examEnd < today) {
      status = "past";
      note = "This cycle's test dates have passed.";
    } else if (regEnd && regEnd < today) {
      status = "registered-only";
      note = `Registration closed (${regText}), so it is open only to candidates who registered.`;
    } else {
      status = "open";
      note = regText ? `Registration still open: last date ${regText}.` : "Check the exam website for the registration dates.";
    }
    out.push({
      id: p.id,
      short: p.short,
      exam: status === "next-cycle" ? null : examText,
      registration: status === "next-cycle" ? null : regText,
      status,
      note,
      source: (exams[0] ?? regs[0] ?? notYet)?.source ?? info.sources[0] ?? null,
    });
  }
  return out;
}
