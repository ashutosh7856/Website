import type {
  EligibilityInput,
  GraduationDiscipline,
  MbaCategory,
  MbaGender,
  MbaProfile,
} from '@/api/mba';
import type { Background } from '@/api/mbaGdpi';

/**
 * The student's background as other features need it — one typed read of
 * Profile 2.0 (procounsel-neet-api `MbaProfileDetails`, docs/mba-api.md).
 *
 * The names are the contract for anything that prefills from the profile:
 * the eligibility check, interview setup, and a future IIM call predictor
 * (/iim-call-predictor). Percentiles use EligibilityInput's names
 * (overall/varc/dilr/qa). Mirrors `candidate_profile()` in the API.
 */
export interface MbaCandidateProfile {
  /** CAT overall percentile from the scorecard; null until entered. */
  overall: number | null;
  varc: number | null;
  dilr: number | null;
  qa: number | null;
  /** The CAT year the percentiles are for. */
  catYear: number | null;
  /** 0–100. */
  class10Percent: number | null;
  class12Percent: number | null;
  graduationPercent: number | null;
  graduationDiscipline: GraduationDiscipline | null;
  /** Full-time work experience in months. */
  workExMonths: number | null;
  category: MbaCategory | null;
  gender: MbaGender | null;
  pwd: boolean | null;
}

const num = (v: number | null | undefined) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

export function candidateFromProfile(profile: MbaProfile | null | undefined): MbaCandidateProfile {
  const cat = profile?.catResult ?? null;
  return {
    overall: num(cat?.overall),
    varc: num(cat?.varc),
    dilr: num(cat?.dilr),
    qa: num(cat?.qa),
    catYear: num(cat?.year),
    class10Percent: num(profile?.class10Percent),
    class12Percent: num(profile?.class12Percent),
    graduationPercent: num(profile?.graduationPercent),
    graduationDiscipline: profile?.graduationDiscipline ?? null,
    workExMonths: num(profile?.workExMonths),
    category: profile?.category ?? null,
    gender: profile?.gender ?? null,
    pwd: typeof profile?.pwd === 'boolean' ? profile.pwd : null,
  };
}

/** The eligibility check's input from the entered CAT result, or null when there is none. */
export function eligibilityInputFromProfile(profile: MbaProfile | null | undefined): EligibilityInput | null {
  const c = candidateFromProfile(profile);
  if (c.overall === null) return null;
  const input: EligibilityInput = { category: c.category ?? 'General', pwd: c.pwd ?? false, overall: c.overall };
  if (c.gender) input.gender = c.gender;
  if (c.varc !== null) input.varc = c.varc;
  if (c.dilr !== null) input.dilr = c.dilr;
  if (c.qa !== null) input.qa = c.qa;
  return input;
}

export const GRADUATION_DISCIPLINES: { id: GraduationDiscipline; label: string }[] = [
  { id: 'engineering', label: 'Engineering / technology' },
  { id: 'commerce', label: 'Commerce / CA / finance' },
  { id: 'science', label: 'Science' },
  { id: 'arts', label: 'Arts & humanities' },
  { id: 'management', label: 'Management (BBA / BMS)' },
  { id: 'medicine', label: 'Medicine / pharmacy' },
  { id: 'law', label: 'Law' },
  { id: 'other', label: 'Something else' },
];

/** The interview question banks' four backgrounds; other disciplines have no exact match. */
export function interviewBackground(discipline: GraduationDiscipline | null | undefined): Background | undefined {
  return discipline === 'engineering' || discipline === 'commerce' || discipline === 'science' || discipline === 'arts'
    ? discipline
    : undefined;
}

/** The live interview's work-experience choice (representative months) for the profile's months. */
export function workChoice(months: number | null | undefined): number | undefined {
  if (typeof months !== 'number') return undefined;
  if (months <= 0) return 0;
  if (months <= 12) return 6;
  if (months <= 24) return 18;
  if (months <= 60) return 36;
  return 72;
}
