import { buildDirectory, normalize, type DirectoryCollege, type Stream } from "@/lib/collegeDirectory";
import { INDIA_CAMPUSES, type IndiaCampus } from "@/data/indiaCampuses";
import type { CounsellingCity } from "@/lib/counsellingCities";
import { MBA_CITIES, cityPath } from "@/lib/mbaRoutes.mjs";
import { isPublished } from "@/lib/mbaPublic";
import { STATE_COUNSELLING_AUTHORITIES, STATE_INSTITUTE_SUMMARY, type CounsellingAuthority, type StateInstituteSummary } from "@/data/neetDirectory";
import { CLAT_CUTOFFS_2026, type ClatCutoffEntry } from "@/data/clatCutoffs2026";

/**
 * The colleges ProCounsel has a verified page for in (or, failing that, near)
 * a counselling city: what makes each /counselling/<city> page about that city
 * rather than the same template with the name swapped.
 */

export interface CityColleges {
  /** "city" when these colleges are in the city itself, "state" when they are elsewhere in its state. */
  scope: "city" | "state";
  byStream: { stream: Stream; label: string; colleges: DirectoryCollege[] }[];
  campuses: IndiaCampus[];
  /** /mba-colleges-in/<slug>, when that page is published. */
  mbaCityPage: string | null;
  /** The state exam's own counselling guide, when there is one. */
  stateCounselling: { label: string; to: string } | null;
  /** NEET UG: the state's MBBS colleges and seats, and who runs its state-quota counselling. */
  medical: { summary: StateInstituteSummary | null; authority: CounsellingAuthority | null };
  /** National Law Universities in the state, with their CLAT 2026 final-list General closing rank. */
  nlus: ClatCutoffEntry[];
}

/** The state each NLU in the CLAT cut-off data is in (by id prefix). */
const NLU_STATE: [prefix: string, state: string][] = [
  ["nlsiu-", "Karnataka"],
  ["nalsar-", "Telangana"],
  ["wbnujs-", "West Bengal"],
  ["nlu-jodhpur-", "Rajasthan"],
  ["gnlu-", "Gujarat"],
  ["nliu-", "Madhya Pradesh"],
  ["mnlu-", "Maharashtra"],
  ["rmlnlu-", "Uttar Pradesh"],
  ["hnlu-", "Chhattisgarh"],
  ["nlu-odisha-", "Odisha"],
  ["rgnul-", "Punjab"],
  ["nuals-", "Kerala"],
  ["cnlu-", "Bihar"],
  ["dsnlu-", "Andhra Pradesh"],
  ["nusrl-", "Jharkhand"],
  ["tnnlu-", "Tamil Nadu"],
  ["dbranlu-", "Haryana"],
  ["nluja-", "Assam"],
  ["hpnlu-", "Himachal Pradesh"],
  ["nlu-tripura", "Tripura"],
  ["iiuler-", "Goa"],
];

export const nluState = (id: string): string | null => NLU_STATE.find(([prefix]) => id.startsWith(prefix))?.[1] ?? null;

const STREAMS: { stream: Stream; label: string }[] = [
  { stream: "mba", label: "MBA and PGDM" },
  { stream: "law", label: "Law" },
  { stream: "engineering", label: "Engineering" },
];

const STATE_EXAM_GUIDES: Record<string, { label: string; to: string }> = {
  "MHT-CET": { label: "MHT-CET counselling: CAP rounds and option form", to: "/mht-cet-counselling" },
  WBJEE: { label: "WBJEE counselling: rounds and seat allotment", to: "/wbjee-counselling" },
};

const PER_STREAM = 8;

let directory: DirectoryCollege[] | null = null;
const allColleges = () => (directory ??= buildDirectory([]));

export function collegesForCity(city: CounsellingCity): CityColleges {
  const names = new Set([city.city, ...(city.aliases ?? [])].map(normalize));
  const mbaCity = MBA_CITIES.find((c) => c.slug === city.slug || c.aliases.some((a) => names.has(normalize(a))));
  for (const a of mbaCity?.aliases ?? []) names.add(normalize(a));

  const inCity = (place: string | null | undefined) => !!place && names.has(normalize(place));
  let scope: CityColleges["scope"] = "city";
  let pool = allColleges().filter((c) => inCity(c.city));
  if (pool.length === 0) {
    scope = "state";
    const state = normalize(city.state);
    pool = allColleges().filter((c) => c.state && normalize(c.state) === state);
  }

  const byStream = STREAMS.map(({ stream, label }) => ({
    stream,
    label,
    colleges: pool
      .filter((c) => c.stream === stream)
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(0, PER_STREAM),
  })).filter((g) => g.colleges.length > 0);

  const mbaCityPage = mbaCity && isPublished(cityPath(mbaCity.slug)) ? cityPath(mbaCity.slug) : null;

  return {
    scope,
    byStream,
    campuses: INDIA_CAMPUSES.filter((c) => inCity(c.city)),
    mbaCityPage,
    stateCounselling: (city.stateExam && STATE_EXAM_GUIDES[city.stateExam]) || null,
    medical: {
      summary: STATE_INSTITUTE_SUMMARY.find((s) => s.state === city.state) ?? null,
      authority:
        STATE_COUNSELLING_AUTHORITIES.find((a) => a.state === city.state) ??
        STATE_COUNSELLING_AUTHORITIES.find((a) => a.state.startsWith(`${city.state} (`)) ??
        null,
    },
    nlus: CLAT_CUTOFFS_2026.filter((e) => nluState(e.id) === city.state),
  };
}
