import type { CatExam, DataFreshness, InstituteDetail, MbaCategory, MbaGender, OfficialSource } from "@/api/mba";

/**
 * Shapes of the build-time MBA snapshot (src/data/mbaSnapshot.ts, written by
 * scripts/generate-mba-snapshot.mjs). The institute records keep the API
 * contract's InstituteDetail shape; everything else here exists only in the
 * snapshot, so it lives here rather than in src/api/mba.ts (the API contract).
 */

/** A labelled, sourced statement: "Established: 1961", "Mode: Computer-based". */
export interface SourcedFact {
  label: string;
  value: string;
  note: string | null;
  tentative: boolean;
  source: OfficialSource;
  /** Exam dates only: the exact day as YYYY-MM-DD, when the source gives one. */
  iso?: string | null;
}

/** An institute's 2027-intake admission dates from its own admission page. */
export interface CollegeKeyDates {
  /** "YYYY-MM-DD", or "YYYY-MM" when only the month is published. */
  applicationOpens: string | null;
  applicationDeadline: string | null;
  examDate: string | null;
  /** The institute's other stated steps (interviews, results), as recorded from the source. */
  notes: string | null;
  tentative: boolean;
  source: OfficialSource;
}

/** One specialisations.json entry: an institute that offers a specialisation, with evidence. */
export interface SpecialisationListing {
  spec: string;
  slug: string;
  profileSlug: string | null;
  institute: string;
  programme: string | null;
  /** How it is offered: "dedicated programme", "named specialisation", "area of specialisation (electives)". */
  basis: string | null;
  evidence: string | null;
  source: OfficialSource;
}

/** Profile fields every institute carries, IIM or not. */
export interface CollegeExtras {
  group: "IIM" | "Other";
  /** As the institute's own documents describe it; null when not in our data. */
  ownership: string | null;
  /** MBA_EXAMS ids (src/lib/mbaRoutes.mjs) the institute's official data says it accepts. */
  acceptedExams: string[];
  /** The official document that lists the accepted exams. */
  acceptedExamsSource: OfficialSource | null;
  specialisations: string[];
  facts: SourcedFact[];
  establishedYear: number | null;
  /** Selection stages as the institute publishes them (empty when not in our data). */
  selectionProcess: { stage: number; name: string; weightage: string | null; detail: string | null }[];
  selectionSource: OfficialSource | null;
  nirfInstituteId: string | null;
  keyDates: CollegeKeyDates | null;
  /** Official cut-offs on another exam (SNAP, MAH-CET CAP, XAT, NMAT, CMAT), as published. Colleges only. */
  examCutoffs?: ExamCutoff[];
}

/** One official cut-off on an exam other than CAT, as the institute or admission authority states it. */
export interface ExamCutoff {
  /** MBA_EXAMS id: "snap", "mah-mba-cet", "xat", "nmat" or "cmat". */
  examId: string;
  /** The exam as the source names it. */
  exam: string;
  batch: string | null;
  /** As the source words it ("General (OPEN, State Level seats, GOPENS)"). */
  category: string;
  /** A percentile on that exam's own scale; never a CAT percentile. */
  overall: number;
  /** "final" (closing), "shortlisting" or "minimum", as published. */
  stage: string | null;
  notes: string | null;
  source: OfficialSource;
}

export type MbaCollege = InstituteDetail & CollegeExtras;

/** An entrance exam other than CAT, from exams/<id>.json. */
export interface ExamInfo {
  id: string;
  name: string;
  shortName: string;
  conductingBody: string | null;
  officialUrl: string;
  year: number | null;
  sections: { id: string; name: string; questionCount: number | null; durationMinutes: number | null }[];
  totalDurationMinutes: number | null;
  marking: { type: string; correct: number; incorrect: number; unanswered: number }[];
  patternSource: OfficialSource | null;
  facts: SourcedFact[];
  dates: SourcedFact[];
  acceptedBy: string[];
  /** The exam body's own list of accepting institutes. */
  acceptedByUrl: string | null;
  acceptedByNote: string | null;
  /** Marking scheme as the official document words it. */
  markingText: string | null;
  patternNotes: string | null;
  syllabusAreas: string[];
  resultAndCounselling: string | null;
  notes: string | null;
  sources: OfficialSource[];
}

/** One published CAT cut-off figure for a non-IIM (or IIM) programme. */
export interface CatCutoffRecord {
  /** Batch or year label as the source prints it. */
  label: string;
  /** "minimum" = eligibility floor; "shortlisting"/"closing"/"final" = what the source calls it. */
  kind: "minimum" | "shortlisting" | "closing" | "final";
  programme: string | null;
  category: MbaCategory;
  pwd: boolean;
  gender: MbaGender | null;
  overall: number | null;
  varc: number | null;
  dilr: number | null;
  qa: number | null;
  notes: string | null;
  source: OfficialSource;
}

export interface CatCutoffSet {
  slug: string;
  name: string | null;
  shortName: string | null;
  city: string | null;
  /** The profile page this set belongs to, when we have one. */
  profileSlug: string | null;
  records: CatCutoffRecord[];
  notes: string | null;
}

/** One MBA/MMS course in the State CET Cell's CAP round cut-off list (OPEN columns). */
export interface CapRow {
  code: string;
  institute: string;
  city: string | null;
  course: string;
  status: string | null;
  /** Closing MAH-CET percentile, OPEN — state-level seats. */
  GOPENS: number | null;
  /** OPEN — home-university seats. */
  GOPENH: number | null;
  /** OPEN — other-than-home-university seats. */
  GOPENO: number | null;
}

export interface CapMeta {
  title: string;
  round: string;
  academicYear: string;
  seatPool: string | null;
  publisher: string;
  source: OfficialSource;
}

export interface CapCutoffs {
  meta: CapMeta | null;
  rows: CapRow[];
}

export interface NirfRow {
  rank: number;
  name: string;
  city: string;
  state: string;
  score: number | null;
  /** Our profile slug when the research pass linked it explicitly. */
  slug: string | null;
  nirfInstituteId: string | null;
}

export interface NirfRanking {
  year: number | null;
  edition: string | null;
  releasedOn: string | null;
  source: OfficialSource;
  releaseSource: OfficialSource | null;
  rankings: NirfRow[];
}

/**
 * One actual CAT paper from procounsel-neet-api/data/mba/content/ (source.kind
 * "official"). Never carries a question, option, answer or solution.
 */
export interface PyqPaper {
  id: string;
  year: number;
  slot: number;
  title: string;
  /** The CAT pattern (cat_exam.json version) the paper is timed and marked by. */
  examVersionYear: number;
  questionCount: number;
  /** Questions with a written step-by-step solution in the app. */
  solutionCount: number;
  sections: { id: "VARC" | "DILR" | "QA"; questionCount: number }[];
  source: OfficialSource;
}

// ── IIM shortlisting composite formulas (composite/<slug>.json) ─────────────

/** What a composite component is scored on. */
export type CompositeInput =
  | "catOverall" | "catVarc" | "catDilr" | "catQa"
  | "catScaledOverall" | "catScaledVarc" | "catScaledDilr" | "catScaledQa"
  | "class10" | "class12" | "graduation" | "workexMonths" | "gender" | "discipline" | "class12Stream"
  | "category" | "postGraduation" | "other";

/** One row of a points table, bounds exactly as the policy prints them (> vs >=). */
export interface CompositeBand {
  gt?: number | null;
  gte?: number | null;
  lt?: number | null;
  lte?: number | null;
  /** Fixed points, or a straight line inside the band (slope × value + intercept). */
  points?: number | null;
  slope?: number | null;
  intercept?: number | null;
}

export type CompositeRule =
  | { type: "linear"; factor: number; cap?: number | null }
  | { type: "bands"; bands: CompositeBand[] }
  | { type: "categorical"; map: Record<string, number> }
  | { type: "byGroup"; groupInput: CompositeInput; groups: Record<string, CompositeRule> }
  | { type: "sameAs"; component: string }
  | { type: "unknown"; reason: string };

export interface CompositeComponent {
  id: string;
  label: string;
  input: CompositeInput;
  maxPoints: number | null;
  rule: CompositeRule;
  /** False when it needs something a student cannot know (a top score, board-wise normalisation, pool statistics). */
  computable: boolean;
  note: string | null;
}

export interface CompositePart {
  id: string;
  label: string;
  /** The part's maximum contribution on the institute's own scale (65 for "65%", 56 for "56 points"). */
  weight: number;
  /** Maximum of the components' raw points; null when the policy gives no scoring. */
  maxRaw: number | null;
  /** How the institute normalises the part against the applicant pool, if it does. */
  poolNormalisation: string | null;
  /** "oneOf": only one component counts (the policy does not always say which). */
  combine: "sum" | "oneOf";
  components: CompositeComponent[];
}

/** One IIM's first-stage (interview-shortlisting) composite formula, from its own admission policy. */
export interface CompositePolicy {
  slug: string;
  shortName: string;
  policyBatch: string;
  catYear: number;
  stage: "shortlisting";
  stageLabel: string;
  /** published = the 2027-29 policy; previous_policy = the 2026-28 one, labelled; not_published = no weights. */
  status: "published" | "previous_policy" | "not_published";
  statusReason: string | null;
  commonProcess: string | null;
  formulaSummary: string;
  parts: CompositePart[];
  poolNormalisation: string | null;
  conflicts: string[];
  source: OfficialSource;
  extraSources: OfficialSource[];
}

export interface MbaSnapshot {
  /** Latest source retrieval date across all data, YYYY-MM-DD. */
  retrievedAt: string | null;
  dataFreshness: DataFreshness;
  catExam: CatExam;
  /** The IIMs, sorted by shortName; same shape as GET /mba/programs/{slug} plus profile extras. */
  institutes: MbaCollege[];
  /** Other institutes with verified data (colleges/), sorted by shortName. */
  colleges: MbaCollege[];
  exams: ExamInfo[];
  catCutoffs: CatCutoffSet[];
  /** Schools checked for an official CAT cut-off that publish none. */
  catCutoffNotPublished: { slug: string; name: string; profileSlug: string | null }[];
  /** Sourced specialisation listings from specialisations.json (may be empty). */
  specialisationListings: SpecialisationListing[];
  /** Actual previous-year CAT papers offered as timed tests (identity and counts only), newest first. */
  pyqPapers: PyqPaper[];
  /** Each IIM's interview-shortlisting composite formula (composite/), sorted by slug. */
  composite: CompositePolicy[];
  nirf: NirfRanking | null;
  /** The CAP list's metadata; its rows live in src/data/mahCapCutoffs.ts. */
  capMeta: (CapMeta & { cityCounts: Record<string, number>; rows: number }) | null;
}
