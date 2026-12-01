import type { Cutoff, MbaCategory, MbaGender, OfficialSource } from "@/api/mba";
import { MBA_SNAPSHOT } from "@/data/mbaSnapshot";
import type {
  CompositeBand,
  CompositeComponent,
  CompositeInput,
  CompositePart,
  CompositePolicy,
  CompositeRule,
  MbaCollege,
} from "@/data/mbaSnapshotTypes";
import { MBA_INSTITUTES, nirfFor, programsWithCutoffs } from "@/lib/mbaPublic";

/**
 * The IIM call predictor and the shortlisting-criteria pages.
 *
 * Every weight and point table comes from composite/<slug>.json (each IIM's own
 * admission policy, bundled in the snapshot); every minimum from programs/ (the
 * same thresholds the CAT college predictor checks). Nothing here is a guess:
 *
 * - A component is scored only when its policy states the rule and the student
 *   can supply the input. Anything that needs the applicant pool (a top score,
 *   board-wise normalisation, mean and SD) is reported as not computable.
 * - Where an institute divides a part by a pool statistic (IIM Ahmedabad divides
 *   the application rating by the average of the top 50), the estimate divides by
 *   the part's maximum possible points instead. That is the one assumption, it is
 *   stated wherever a score is shown, and it makes the estimate an upper bound.
 * - IIMs publish minimums, not the composite at which calls stopped, so the
 *   result never says "likely". It says which minimums a profile clears (or which
 *   section falls short, or what is missing to tell), and gives the composite
 *   where the formula allows. IIMs are listed in NIRF Management rank order, never
 *   by how far a profile clears a minimum (a low minimum is not a better chance).
 */

export const COMPOSITE_POLICIES: CompositePolicy[] = MBA_SNAPSHOT.composite ?? [];
export const compositeFor = (slug: string | undefined): CompositePolicy | undefined =>
  slug ? COMPOSITE_POLICIES.find((c) => c.slug === slug) : undefined;

export type Discipline = "engineering" | "non-engineering";

/** The disciplines offered in the form, grouped the way the policies use them. */
export const DISCIPLINES: { value: string; label: string; group: Discipline }[] = [
  { value: "engineering", label: "Engineering / Technology", group: "engineering" },
  { value: "commerce", label: "Commerce / Accounting / Finance", group: "non-engineering" },
  { value: "science", label: "Science / Mathematics / Statistics", group: "non-engineering" },
  { value: "economics", label: "Economics", group: "non-engineering" },
  { value: "arts", label: "Arts / Humanities / Social sciences", group: "non-engineering" },
  { value: "management", label: "Management (BBA / BMS)", group: "non-engineering" },
  { value: "medicine", label: "Medicine / Health sciences", group: "non-engineering" },
  { value: "law", label: "Law", group: "non-engineering" },
  { value: "other", label: "Other", group: "non-engineering" },
];
export const disciplineGroup = (value: string): Discipline =>
  DISCIPLINES.find((d) => d.value === value)?.group ?? "non-engineering";

export interface Profile {
  overall: number;
  varc: number | null;
  dilr: number | null;
  qa: number | null;
  category: MbaCategory;
  pwd: boolean;
  gender: MbaGender;
  class10: number;
  class12: number;
  graduation: number;
  /** A DISCIPLINES value. */
  discipline: string;
  workexMonths: number;
}

// ── Rule evaluation ──────────────────────────────────────────────────────────

const round2 = (n: number) => Math.round(n * 100) / 100;

function inBand(b: CompositeBand, x: number): boolean {
  if (b.gt != null && !(x > b.gt)) return false;
  if (b.gte != null && !(x >= b.gte)) return false;
  if (b.lt != null && !(x < b.lt)) return false;
  if (b.lte != null && !(x <= b.lte)) return false;
  return true;
}

/** "> 55 and ≤ 60", "≥ 90", "< 12" — a band's range as the policy states it. */
export function bandRange(b: CompositeBand): string {
  const lo = b.gt != null ? `> ${b.gt}` : b.gte != null ? `≥ ${b.gte}` : null;
  const hi = b.lt != null ? `< ${b.lt}` : b.lte != null ? `≤ ${b.lte}` : null;
  if (lo && hi) return `${lo} and ${hi}`;
  return lo ?? hi ?? "any";
}

/** "10", "0.2 × months − 2.2" — a band's points as the policy states them. */
export function bandPoints(b: CompositeBand, unit = "value"): string {
  if (b.points != null) return String(b.points);
  const slope = round2(b.slope ?? 0);
  const c = round2(b.intercept ?? 0);
  const sign = c < 0 ? "−" : "+";
  return c === 0 ? `${slope} × ${unit}` : `${slope} × ${unit} ${sign} ${Math.abs(c)}`;
}

/** The concrete rule behind a component (follows sameAs). */
export function resolveRule(policy: CompositePolicy, comp: CompositeComponent): CompositeRule {
  if (comp.rule.type !== "sameAs") return comp.rule;
  const target = policy.parts.flatMap((p) => p.components).find((c) => c.id === (comp.rule as { component: string }).component);
  return target ? target.rule : { type: "unknown", reason: "Rule not found." };
}

function rawInput(input: CompositeInput, p: Profile): number | string | null {
  switch (input) {
    case "catOverall":
      return p.overall;
    case "catVarc":
      return p.varc;
    case "catDilr":
      return p.dilr;
    case "catQa":
      return p.qa;
    case "class10":
      return p.class10;
    case "class12":
      return p.class12;
    case "graduation":
      return p.graduation;
    case "workexMonths":
      return p.workexMonths;
    case "gender":
      return p.gender.toLowerCase();
    case "discipline":
      return disciplineGroup(p.discipline);
    default:
      // Scaled scores, streams, professional courses: not asked for, so never scored.
      return null;
  }
}

/** Points for one value under one rule; null when the rule does not cover it (a gap in a printed table). */
export function scoreRule(rule: CompositeRule, value: number | string | null, group?: string | null): number | null {
  if (value === null || value === undefined) return null;
  switch (rule.type) {
    case "linear": {
      const pts = rule.factor * Number(value);
      return rule.cap != null ? Math.min(pts, rule.cap) : pts;
    }
    case "bands": {
      const band = rule.bands.find((b) => inBand(b, Number(value)));
      if (!band) return null;
      return band.points != null ? band.points : (band.slope ?? 0) * Number(value) + (band.intercept ?? 0);
    }
    case "categorical":
      return rule.map[String(value)] ?? null;
    case "byGroup":
      return group != null && rule.groups[group] ? scoreRule(rule.groups[group], value) : null;
    default:
      return null;
  }
}

export interface ComponentScore {
  component: CompositeComponent;
  part: CompositePart;
  /** Points under the policy; null when not computable or not covered. */
  points: number | null;
  /** Why there are no points. */
  missing: "not_computable" | "no_input" | "outside_table" | null;
}

export function scoreComponent(policy: CompositePolicy, part: CompositePart, comp: CompositeComponent, profile: Profile): ComponentScore {
  if (!comp.computable) return { component: comp, part, points: null, missing: "not_computable" };
  const value = rawInput(comp.input, profile);
  if (value === null) return { component: comp, part, points: null, missing: "no_input" };
  const rule = resolveRule(policy, comp);
  const group = rule.type === "byGroup" ? (rawInput(rule.groupInput, profile) as string | null) : null;
  const pts = scoreRule(rule, value, group);
  if (pts === null) return { component: comp, part, points: null, missing: "outside_table" };
  return { component: comp, part, points: round2(pts), missing: null };
}

/** A policy whose only part is the CAT overall percentile, as is (CAP, JAP, IIM Mumbai). */
export function isCatOnly(policy: CompositePolicy): boolean {
  if (policy.parts.length !== 1) return false;
  const [part] = policy.parts;
  const c = part.components;
  return c.length === 1 && c[0].input === "catOverall" && c[0].rule.type === "linear" && c[0].rule.factor === 1;
}

export type CompositeResult =
  | { kind: "none"; policy: CompositePolicy | undefined }
  | { kind: "catOnly"; policy: CompositePolicy; overall: number }
  | {
      kind: "full";
      policy: CompositePolicy;
      /** Estimated composite on the institute's own scale (sum of part weights). */
      score: number;
      scale: number;
      scores: ComponentScore[];
      /** True when a pool normalisation was replaced by the maximum possible points. */
      assumesMaximum: boolean;
    }
  | { kind: "partial"; policy: CompositePolicy; scores: ComponentScore[] };

/** The policy's own scale: the sum of its part weights (100 for IIM Ahmedabad, 85 for IIM Calcutta). */
export const policyScale = (policy: CompositePolicy) => round2(policy.parts.reduce((s, p) => s + p.weight, 0));

export function evaluateComposite(policy: CompositePolicy | undefined, profile: Profile): CompositeResult {
  if (!policy || policy.status === "not_published" || policy.parts.length === 0) return { kind: "none", policy };
  if (isCatOnly(policy)) return { kind: "catOnly", policy, overall: profile.overall };
  const scores = policy.parts.flatMap((part) => part.components.map((c) => scoreComponent(policy, part, c, profile)));
  const complete =
    scores.every((s) => s.points !== null) &&
    policy.parts.every((p) => p.maxRaw !== null && p.combine === "sum");
  if (!complete) return { kind: "partial", policy, scores };
  let score = 0;
  for (const part of policy.parts) {
    const raw = scores.filter((s) => s.part === part).reduce((sum, s) => sum + (s.points ?? 0), 0);
    score += part.weight * Math.min(1, raw / (part.maxRaw as number));
  }
  return {
    kind: "full",
    policy,
    score: round2(score),
    scale: policyScale(policy),
    scores,
    assumesMaximum: policy.parts.some((p) => p.poolNormalisation !== null),
  };
}

// ── Minimum check (mirrors procounsel-neet-api api/mba/programs.py) ──────────

export type MinimumStatus = "meets" | "below" | "unknown";

export interface MinimumCheck {
  status: MinimumStatus;
  record: Cutoff | null;
  policyBatch: string | null;
  programCode: string | null;
  failedOn: string[];
  notChecked: string[];
  /** Why the status is unknown when no record applies. */
  reason: string | null;
  source: OfficialSource | null;
}

const SECTIONS: [keyof Pick<Cutoff, "overall" | "varc" | "dilr" | "qa">, string][] = [
  ["overall", "overall"],
  ["varc", "VARC"],
  ["dilr", "DILR"],
  ["qa", "QA"],
];

/**
 * Among one (category, PwD, gender) group, the record for this work experience: a
 * record with minWorkExMonths (IIM Sambalpur's General men: 85 with 12+ months of
 * relevant experience) applies when the student has that much, otherwise the
 * unconditional one. Same rule as the API's _by_work_ex.
 */
export function pickByWorkEx(group: Cutoff[], workexMonths: number): Cutoff | null {
  const base = group.find((r) => r.minWorkExMonths == null) ?? group[0] ?? null;
  const conditional = group
    .filter((r) => r.minWorkExMonths != null)
    .sort((a, b) => (b.minWorkExMonths ?? 0) - (a.minWorkExMonths ?? 0));
  return conditional.find((r) => workexMonths >= (r.minWorkExMonths ?? Infinity)) ?? base;
}

/** The flagship programme's latest minimums for this profile, the way POST /eligibility checks them. */
export function checkMinimum(inst: MbaCollege, p: Profile): MinimumCheck {
  const code = programsWithCutoffs(inst)[0] ?? null;
  const forProgram = inst.cutoffs.filter((c) => c.programCode === code);
  const empty = { record: null, failedOn: [], notChecked: [], programCode: code };
  if (!code || forProgram.length === 0) {
    return { ...empty, status: "unknown", policyBatch: null, reason: inst.cutoffNotes ?? "No official minimum on record.", source: null };
  }
  const batch = forProgram.map((c) => c.policyBatch).sort().pop()!;
  const latest = forProgram.filter((c) => c.policyBatch === batch);
  const label = `${p.category}${p.pwd ? " (PwD)" : ""}`;
  const rows = latest.filter((c) => c.category === p.category && c.pwd === p.pwd);
  const exact = rows.filter((r) => r.gender === p.gender);
  const group = exact.length ? exact : rows.filter((r) => r.gender === null);
  const record = pickByWorkEx(group, p.workexMonths);
  if (!record) {
    const why = rows.length
      ? `The ${batch} policy publishes no minimum for ${label} (${p.gender}).`
      : `The ${batch} policy publishes no minimum for ${label}.`;
    return { ...empty, status: "unknown", policyBatch: batch, reason: [why, inst.cutoffNotes].filter(Boolean).join(" "), source: latest[0].source };
  }
  const failedOn: string[] = [];
  const notChecked: string[] = [];
  for (const [key, name] of SECTIONS) {
    const min = record[key];
    if (min === null) continue;
    const value = key === "overall" ? p.overall : p[key];
    if (value === null) notChecked.push(name);
    else if (value < min) failedOn.push(name);
  }
  return {
    record,
    programCode: code,
    policyBatch: batch,
    failedOn,
    notChecked,
    status: failedOn.length ? "below" : notChecked.length ? "unknown" : "meets",
    reason: null,
    source: record.source,
  };
}

// ── The whole prediction ─────────────────────────────────────────────────────

export interface IimPrediction {
  inst: MbaCollege;
  minimum: MinimumCheck;
  composite: CompositeResult;
  /** NIRF Management rank (latest year in the snapshot); null when unranked. */
  nirfRank: number | null;
}

/**
 * Every IIM for this profile, in NIRF Management rank order (unranked last, by
 * name). Deliberately not by status or by how far a minimum is cleared: an IIM
 * with a low minimum is not a better chance of a call.
 */
export function predictCalls(profile: Profile, institutes: MbaCollege[] = MBA_INSTITUTES): IimPrediction[] {
  return institutes
    .map((inst) => ({
      inst,
      minimum: checkMinimum(inst, profile),
      composite: evaluateComposite(compositeFor(inst.slug), profile),
      nirfRank: nirfFor(inst)?.rank ?? null,
    }))
    .sort(
      (a, b) =>
        (a.nirfRank ?? Infinity) - (b.nirfRank ?? Infinity) || a.inst.shortName.localeCompare(b.inst.shortName),
    );
}

export function countByStatus(rows: IimPrediction[]): Record<MinimumStatus, number> {
  const out: Record<MinimumStatus, number> = { meets: 0, unknown: 0, below: 0 };
  for (const r of rows) out[r.minimum.status] += 1;
  return out;
}

const fmt = (n: number) => String(round2(n));

/** The line saved on the lead: the profile and the headline count. */
export function leadSummary(p: Profile, rows: IimPrediction[]): string {
  const meets = countByStatus(rows).meets;
  const disc = DISCIPLINES.find((d) => d.value === p.discipline)?.label ?? p.discipline;
  const sectional = [p.varc, p.dilr, p.qa].every((v) => v !== null) ? ` (VARC ${p.varc}, DILR ${p.dilr}, QA ${p.qa})` : "";
  return (
    `CAT ${fmt(p.overall)} %ile${sectional}, ${p.category}${p.pwd ? " PwD" : ""}, ${p.gender}; ` +
    `X ${fmt(p.class10)}%, XII ${fmt(p.class12)}%, grad ${fmt(p.graduation)}% (${disc}); ${p.workexMonths} months work-ex` +
    ` → clears official minimums at ${meets} of ${rows.length} IIMs (estimate)`
  );
}

/** The share line: counts only, never the student's figures. */
export function shareSummary(rows: IimPrediction[]): string {
  const meets = countByStatus(rows).meets;
  return meets === 0
    ? `I checked my CAT profile against the official shortlisting rules of ${rows.length} IIMs. Check yours:`
    : `My CAT profile clears the official minimums at ${meets} of ${rows.length} IIMs, with my composite estimated from each IIM's own formula. Check yours:`;
}

// ── Display helpers shared by the predictor and the criteria pages ───────────

export const STATUS_LABEL: Record<CompositePolicy["status"], string> = {
  published: "2027-29 policy",
  previous_policy: "2026-28 policy (2027-29 not yet published)",
  not_published: "No shortlisting weights published",
};

/** "65" for 65%, "56" for 56 points: how each part's weight reads in a table. */
export function weightLabel(policy: CompositePolicy, part: CompositePart): string {
  const scale = policyScale(policy);
  return scale === 100 ? `${round2(part.weight)}%` : `${round2(part.weight)} of ${scale}`;
}

/** The input the student types, in words. */
export const INPUT_LABEL: Partial<Record<CompositeInput, string>> = {
  catOverall: "CAT overall percentile",
  catVarc: "VARC percentile",
  catDilr: "DILR percentile",
  catQa: "QA percentile",
  class10: "Class 10 %",
  class12: "Class 12 %",
  graduation: "Graduation %",
  workexMonths: "months",
  gender: "gender",
  discipline: "discipline",
};

// ── Form input ───────────────────────────────────────────────────────────────

/** The form as typed (strings, so a half-typed "99." is not rewritten under the cursor). */
export interface ProfileDraft {
  overall: string;
  varc: string;
  dilr: string;
  qa: string;
  category: MbaCategory;
  pwd: boolean;
  gender: MbaGender | "";
  class10: string;
  class12: string;
  graduation: string;
  discipline: string;
  workexMonths: string;
}

export const EMPTY_PROFILE_DRAFT: ProfileDraft = {
  overall: "",
  varc: "",
  dilr: "",
  qa: "",
  category: "General",
  pwd: false,
  gender: "",
  class10: "",
  class12: "",
  graduation: "",
  discipline: "",
  workexMonths: "",
};

export type ProfileErrors = Partial<Record<keyof ProfileDraft, string>>;

function num(raw: string, { label, required, min, max, integer = false }: { label: string; required: boolean; min: number; max: number; integer?: boolean }) {
  const t = raw.trim();
  if (!t) return required ? { error: `Enter your ${label}.` } : { value: null };
  const v = Number(t);
  if (!Number.isFinite(v) || v < min || v > max) return { error: `${label[0].toUpperCase()}${label.slice(1)} must be between ${min} and ${max}.` };
  if (integer && !Number.isInteger(v)) return { error: `Enter whole months for ${label}.` };
  return { value: v };
}

export function validateProfile(d: ProfileDraft): { profile?: Profile; errors: ProfileErrors } {
  const errors: ProfileErrors = {};
  const pct = (key: keyof ProfileDraft, label: string, required: boolean) => {
    const r = num(String(d[key]), { label, required, min: 0, max: 100 });
    if (r.error) errors[key] = r.error;
    return r.value ?? null;
  };
  const overall = pct("overall", "overall percentile", true);
  const varc = pct("varc", "VARC percentile", false);
  const dilr = pct("dilr", "DILR percentile", false);
  const qa = pct("qa", "QA percentile", false);
  const class10 = pct("class10", "Class 10 %", true);
  const class12 = pct("class12", "Class 12 %", true);
  const graduation = pct("graduation", "graduation %", true);
  const work = num(d.workexMonths, { label: "work experience", required: true, min: 0, max: 600, integer: true });
  if (work.error) errors.workexMonths = work.error;
  if (!d.gender) errors.gender = "Choose your gender: several IIMs score it or set separate minimums.";
  if (!d.discipline) errors.discipline = "Choose your graduation discipline.";
  if (Object.keys(errors).length > 0) return { errors };
  return {
    errors,
    profile: {
      overall: overall!,
      varc,
      dilr,
      qa,
      category: d.category,
      pwd: d.pwd,
      gender: d.gender as MbaGender,
      class10: class10!,
      class12: class12!,
      graduation: graduation!,
      discipline: d.discipline,
      workexMonths: work.value!,
    },
  };
}

/** Keeps digits and one decimal point. */
export const cleanNumber = (raw: string) => raw.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1").slice(0, 8);

/** The illustrative profile every IIM's worked example uses (not a real candidate). */
export const EXAMPLE_PROFILE: Profile = {
  overall: 99,
  varc: 97,
  dilr: 96,
  qa: 98,
  category: "General",
  pwd: false,
  gender: "Male",
  class10: 90,
  class12: 88,
  graduation: 78,
  discipline: "engineering",
  workexMonths: 24,
};
export const EXAMPLE_PROFILE_TEXT =
  "CAT 99 overall (VARC 97, DILR 96, QA 98), General, male, Class 10 90%, Class 12 88%, B.Tech 78%, 24 months of work experience";
