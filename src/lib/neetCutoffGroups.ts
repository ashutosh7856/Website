import type { NEETCutoffRow } from "@/api/neetV2";
import { isWomenQuota } from "@/lib/neetStateCutoffs";

/** One results line: a college / quota / category, with its closing rank per round. */
export interface CutoffGroup {
  key: string;
  college: string;
  collegeCode?: string;
  state: string;
  type: string;
  quota: string;
  category: string;
  year: number;
  /** Women-only seats (Maharashtra "OPEN (W)"), shown as their own line. */
  women: boolean;
  byRound: Map<number, NEETCutoffRow>;
  bestClosingRank: number;
}

/**
 * Pivot flat round rows into one group per college (by code when the source
 * has one) / state / quota / category. Groups are sorted by their best closing
 * rank, and a college's women's-seats line sits right after its main line.
 */
export function groupCutoffRows(rows: NEETCutoffRow[]): CutoffGroup[] {
  const map = new Map<string, CutoffGroup>();
  for (const r of rows) {
    const id = r.college_code || r.college;
    const key = `${id}||${r.state}||${r.quota}||${r.category}`;
    let g = map.get(key);
    if (!g) {
      g = {
        key,
        college: r.college,
        collegeCode: r.college_code,
        state: r.state,
        type: r.type,
        quota: r.quota,
        category: r.category,
        year: r.year,
        women: isWomenQuota(r.quota),
        byRound: new Map(),
        bestClosingRank: Number.POSITIVE_INFINITY,
      };
      map.set(key, g);
    }
    const existing = g.byRound.get(r.round);
    // Keep the largest closing rank per round (last allotment in that round).
    if (!existing || r.closing_rank > existing.closing_rank) g.byRound.set(r.round, r);
    if (r.closing_rank && r.closing_rank < g.bestClosingRank) g.bestClosingRank = r.closing_rank;
  }

  const groups = Array.from(map.values());
  // A college's lines share one sort position: its best closing rank across them.
  const anchorKey = (g: CutoffGroup) => `${g.collegeCode || g.college}||${g.state}||${g.category}`;
  const anchor = new Map<string, number>();
  for (const g of groups) {
    const k = anchorKey(g);
    anchor.set(k, Math.min(anchor.get(k) ?? Number.POSITIVE_INFINITY, g.bestClosingRank));
  }
  return groups.sort((a, b) => {
    const ka = anchorKey(a);
    const kb = anchorKey(b);
    if (ka !== kb) {
      const d = (anchor.get(ka) ?? 0) - (anchor.get(kb) ?? 0);
      return d !== 0 ? d : ka.localeCompare(kb);
    }
    if (a.women !== b.women) return a.women ? 1 : -1;
    return a.bestClosingRank - b.bestClosingRank;
  });
}
