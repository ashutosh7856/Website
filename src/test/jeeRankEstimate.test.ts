import { describe, expect, it } from "vitest";
import { estimateAsRankPrediction, estimateJeeRank } from "@/lib/jeeRankEstimate";
import { CANDIDATES } from "@/content/jeeMarksVsPercentile";
import { percentileForMarks } from "@/lib/jeeMarksPercentile";

const rank = (p: number, n: number = CANDIDATES.appeared) => Math.max(1, Math.round(((100 - p) * n) / 100));

describe("estimateJeeRank: marks", () => {
  it("turns marks into the rank range of the published percentile rows", () => {
    const est = estimateJeeRank({ marks: 200 })!;
    const p = percentileForMarks(200)!;
    expect(est.percentile).toEqual(p);
    expect(est.rank).toEqual({ best: rank(p.high), worst: rank(p.low) });
    expect(est.rank).toEqual({ best: 2838, worst: 5568 });
    expect(est.estimatedRank).toBe(Math.round((2838 + 5568) / 2));
  });

  it("better marks give a better rank", () => {
    const high = estimateJeeRank({ marks: 250 })!;
    const low = estimateJeeRank({ marks: 120 })!;
    expect(high.rank.worst).toBeLessThan(low.rank.best);
  });

  it("rounds fractional marks to a whole mark", () => {
    expect(estimateJeeRank({ marks: 199.6 })).toEqual(estimateJeeRank({ marks: 200 }));
  });

  it("covers every mark from 0 to 300", () => {
    for (let m = 0; m <= 300; m++) expect(estimateJeeRank({ marks: m }), `marks ${m}`).not.toBeNull();
  });

  it("never gives a rank below 1", () => {
    expect(estimateJeeRank({ marks: 300 })!.rank.best).toBe(1);
  });

  it.each([-1, 301, Number.NaN])("rejects %s marks", (marks) => {
    expect(estimateJeeRank({ marks })).toBeNull();
  });
});

describe("estimateJeeRank: percentile", () => {
  it("uses rank ≈ (100 − percentile) × candidates ÷ 100 with the 2026 count", () => {
    const est = estimateJeeRank({ percentile: 99 })!;
    expect(est.estimatedRank).toBe(rank(99)); // 13,047
    expect(est.estimatedRank).toBe(13047);
    expect(est.percentile).toEqual({ low: 99, high: 99 });
  });

  it("bounds the range by the 2025 and 2026 candidate counts", () => {
    const est = estimateJeeRank({ percentile: 95 })!;
    expect(est.rank).toEqual({ best: rank(95, CANDIDATES.previous.appeared), worst: rank(95) });
  });

  it("takes a custom candidate count", () => {
    expect(estimateJeeRank({ percentile: 90 }, 1_000_000)!.estimatedRank).toBe(100000);
  });

  it.each([-0.1, 100.1, Number.NaN])("rejects %s percentile", (percentile) => {
    expect(estimateJeeRank({ percentile })).toBeNull();
  });
});

describe("estimateAsRankPrediction", () => {
  it("is shaped like the rank service's answer", () => {
    expect(estimateAsRankPrediction(200, "moderate")).toEqual({
      marks: 200,
      shift_level: "moderate",
      percentile_range: [percentileForMarks(200)!.low, percentileForMarks(200)!.high],
      estimated_rank: 4203,
      rank_range: [2838, 5568],
      confidence: "",
    });
  });

  it("is null for marks out of range", () => {
    expect(estimateAsRankPrediction(400, "easy")).toBeNull();
  });
});
