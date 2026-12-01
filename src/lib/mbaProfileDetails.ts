import type { CatResult, GraduationDiscipline, MbaCategory, MbaGender, MbaProfile, MbaProfileDetails } from '@/api/mba';

/**
 * Profile 2.0 form state (strings as typed, so "99." is not rewritten under the
 * cursor) and its conversion to the API's MbaProfileDetails. Shared by the
 * profile form and the dashboard's result card.
 */
export interface DetailsDraft {
  overall: string;
  varc: string;
  dilr: string;
  qa: string;
  class10: string;
  class12: string;
  graduation: string;
  discipline: GraduationDiscipline | '';
  workMonths: string;
  category: MbaCategory | '';
  gender: MbaGender | '';
  pwd: '' | 'yes' | 'no';
  /** Let a counsellor (when the profile is shared) see category, gender and PwD. */
  shareCategory: boolean;
}
export type DetailsErrors = Partial<Record<keyof DetailsDraft, string>>;

const str = (v: number | null | undefined) => (typeof v === 'number' ? String(v) : '');

export function detailsDraftFrom(profile: MbaProfile | null | undefined): DetailsDraft {
  const cat = profile?.catResult;
  return {
    overall: str(cat?.overall),
    varc: str(cat?.varc),
    dilr: str(cat?.dilr),
    qa: str(cat?.qa),
    class10: str(profile?.class10Percent),
    class12: str(profile?.class12Percent),
    graduation: str(profile?.graduationPercent),
    discipline: profile?.graduationDiscipline ?? '',
    workMonths: str(profile?.workExMonths),
    category: profile?.category ?? '',
    gender: profile?.gender ?? '',
    pwd: profile?.pwd === true ? 'yes' : profile?.pwd === false ? 'no' : '',
    shareCategory: profile?.shareCategoryWithCounsellor === true,
  };
}

/** Keeps digits and one decimal point (percentiles and percentages). */
export const cleanDecimal = (raw: string) => raw.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1').slice(0, 6);

function percent(raw: string, label: string, errors: DetailsErrors, key: keyof DetailsDraft): number | null {
  const t = raw.trim();
  if (!t) return null;
  const v = Number(t);
  if (!Number.isFinite(v) || v < 0 || v > 100) {
    errors[key] = `${label} must be between 0 and 100.`;
    return null;
  }
  return Math.round(v * 100) / 100;
}

/** The CAT percentiles alone (the dashboard card), or errors. */
export function catResultFrom(draft: DetailsDraft, year: number | null): { catResult?: CatResult | null; errors: DetailsErrors } {
  const errors: DetailsErrors = {};
  const overall = percent(draft.overall, 'Overall percentile', errors, 'overall');
  const varc = percent(draft.varc, 'VARC percentile', errors, 'varc');
  const dilr = percent(draft.dilr, 'DILR percentile', errors, 'dilr');
  const qa = percent(draft.qa, 'QA percentile', errors, 'qa');
  if (overall === null && !errors.overall && (varc !== null || dilr !== null || qa !== null))
    errors.overall = 'Enter your overall percentile too.';
  if (Object.keys(errors).length) return { errors };
  return { catResult: overall === null ? null : { overall, varc, dilr, qa, year }, errors };
}

/** Every Profile 2.0 field (null when left blank, so a cleared field is cleared on the server too). */
export function detailsFrom(draft: DetailsDraft, catYear: number | null): { details?: MbaProfileDetails; errors: DetailsErrors } {
  const { catResult, errors } = catResultFrom(draft, catYear);
  const class10Percent = percent(draft.class10, 'Class 10 %', errors, 'class10');
  const class12Percent = percent(draft.class12, 'Class 12 %', errors, 'class12');
  const graduationPercent = percent(draft.graduation, 'Graduation %', errors, 'graduation');
  let workExMonths: number | null = null;
  if (draft.workMonths.trim()) {
    const m = Number(draft.workMonths.trim());
    if (!Number.isInteger(m) || m < 0 || m > 240) errors.workMonths = 'Work experience is in whole months, 0 to 240.';
    else workExMonths = m;
  }
  if (Object.keys(errors).length) return { errors };
  return {
    details: {
      catResult: catResult ?? null,
      class10Percent,
      class12Percent,
      graduationPercent,
      graduationDiscipline: draft.discipline || null,
      workExMonths,
      category: draft.category || null,
      gender: draft.gender || null,
      pwd: draft.pwd === '' ? null : draft.pwd === 'yes',
      shareCategoryWithCounsellor: draft.shareCategory,
    },
    errors,
  };
}

/**
 * The CAT year of the admission season an exam date belongs to. CAT is written
 * in November or December; the exams of January to June (XAT, CMAT, ...)
 * belong to the previous year's CAT season. So a profile date of XAT on
 * 2027-01-04 means CAT 2026. Mirrors `cat_season_year` in the API (phase.py).
 */
export function catSeasonYear(examDate: string | null | undefined): number | null {
  const m = /^(\d{4})-(\d{2})-\d{2}$/.exec(examDate ?? '');
  if (!m) return null;
  const year = Number(m[1]);
  return Number(m[2]) >= 7 ? year : year - 1;
}

/** The stored result is for an earlier CAT than this season's (a retake). A result with no year counts as current. */
export function isEarlierCat(result: CatResult | null | undefined, examDate: string | null | undefined): boolean {
  const season = catSeasonYear(examDate);
  return result?.year != null && season != null && result.year < season;
}

/** This season's CAT result: null when none is stored or the stored one is an earlier CAT's. */
export const currentCatResult = (profile: MbaProfile | null | undefined, examDate: string | null | undefined) =>
  profile?.catResult && !isEarlierCat(profile.catResult, examDate) ? profile.catResult : null;

const sameNumber = (typed: string, stored: number | null | undefined) =>
  typed.trim() === '' ? stored == null : stored != null && Number(typed.trim()) === stored;

/**
 * The CAT year to store with a result typed in the profile form: the stored
 * year while the percentiles are unchanged (re-saving the profile never
 * relabels an old result), else the CAT of the exam date's season.
 */
export function catYearFor(profile: MbaProfile | null | undefined, draft: DetailsDraft, examDate?: string | null): number | null {
  const stored = profile?.catResult;
  if (stored && sameNumber(draft.overall, stored.overall) && sameNumber(draft.varc, stored.varc)
    && sameNumber(draft.dilr, stored.dilr) && sameNumber(draft.qa, stored.qa))
    return stored.year ?? null;
  return catSeasonYear(examDate || profile?.examDate) ?? stored?.year ?? null;
}
