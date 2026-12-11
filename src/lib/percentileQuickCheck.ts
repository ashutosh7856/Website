import type { MbaCategory } from "@/api/mba";
import { allThresholdRows, isPublished } from "@/lib/mbaPublic";
import { MBA_PERCENTILES, percentilePath } from "@/lib/mbaRoutes.mjs";

/** Result-day percentile check helpers (components/mba-public/PercentileQuickCheck). */

export type Verdict = "clears" | "depends" | "below";

export interface InstituteMinimum {
  slug: string;
  name: string;
  low: number;
  high: number;
}

export function minimumsFor(category: MbaCategory): InstituteMinimum[] {
  const byInstitute = new Map<string, InstituteMinimum>();
  for (const row of allThresholdRows(category, false)) {
    for (const r of row.records) {
      if (r.overall === null || r.overall === undefined) continue;
      const key = row.institute.slug;
      const prev = byInstitute.get(key);
      byInstitute.set(key, {
        slug: key,
        name: row.institute.shortName,
        low: prev ? Math.min(prev.low, r.overall) : r.overall,
        high: prev ? Math.max(prev.high, r.overall) : r.overall,
      });
    }
  }
  return [...byInstitute.values()].sort((a, b) => b.high - a.high || a.name.localeCompare(b.name));
}

export function verdictFor(m: InstituteMinimum, percentile: number): Verdict {
  if (percentile >= m.high) return "clears";
  if (percentile >= m.low) return "depends";
  return "below";
}

/** The highest published "colleges at X percentile" band at or below the percentile. */
export function bandFor(percentile: number): number | null {
  return [...MBA_PERCENTILES].sort((a, b) => b - a).find((p) => percentile >= p && isPublished(percentilePath(p))) ?? null;
}
