import { describe, expect, it } from "vitest";
import {
  PERCENTILE_ANCHORS,
  PREDICTOR_SECTIONS,
  SECTION_MAX,
  TOTAL_MAX,
  cleanScore,
  formatPercentile,
  percentileFor,
  percentileRange,
  type PercentileAnchor,
} from "@/lib/catPercentile";

const ANCHORS: PercentileAnchor[] = [
  { percentile: 99, overall: 100, VARC: 40, DILR: 30, QA: 30 },
  { percentile: 90, overall: 60, VARC: 25, DILR: 18, QA: 18 },
  { percentile: 50, overall: 20, VARC: 8, DILR: 5, QA: 5 },
];

describe("percentileFor", () => {
  it("hits an anchor exactly and interpolates between anchors", () => {
    expect(percentileFor(60, "overall", ANCHORS)).toBe(90);
    expect(percentileFor(80, "overall", ANCHORS)).toBeCloseTo(94.5);
    expect(percentileFor(25, "VARC", ANCHORS)).toBe(90);
  });

  it("caps at the top anchor and returns null below the lowest", () => {
    expect(percentileFor(150, "overall", ANCHORS)).toBe(99);
    expect(percentileFor(10, "overall", ANCHORS)).toBeNull();
  });

  it("a range brackets the point estimate", () => {
    const r = percentileRange(60, "overall", 4, ANCHORS);
    expect(r.low!).toBeLessThan(90);
    expect(r.high!).toBeGreaterThan(90);
    expect(r.capped).toBe(false);
    expect(percentileRange(120, "overall", 4, ANCHORS).capped).toBe(true);
  });
});

describe("cleanScore", () => {
  it("accepts whole and negative scores within the section limits", () => {
    expect(cleanScore("45", 72)).toBe(45);
    expect(cleanScore("-3", 66)).toBe(-3);
    expect(cleanScore(" 0 ", 66)).toBe(0);
  });
  it("rejects blanks, junk and out-of-range scores", () => {
    expect(cleanScore("", 66)).toBeNull();
    expect(cleanScore("abc", 66)).toBeNull();
    expect(cleanScore("67", 66)).toBeNull();
    expect(cleanScore("-40", 66)).toBeNull();
  });
});

describe("formatPercentile", () => {
  it("never shows 100 and trims trailing zeros", () => {
    expect(formatPercentile(100)).toBe("99.99");
    expect(formatPercentile(95)).toBe("95");
    expect(formatPercentile(96.24)).toBe("96.2");
  });
});

describe("the published anchor table", () => {
  it("has anchors, highest percentile first, scores falling with percentile and within the marks available", () => {
    expect(PERCENTILE_ANCHORS.length).toBeGreaterThanOrEqual(5);
    for (let i = 1; i < PERCENTILE_ANCHORS.length; i++) {
      const hi = PERCENTILE_ANCHORS[i - 1];
      const lo = PERCENTILE_ANCHORS[i];
      expect(hi.percentile).toBeGreaterThan(lo.percentile);
      expect(hi.overall).toBeGreaterThanOrEqual(lo.overall);
      for (const s of PREDICTOR_SECTIONS) expect(hi[s]).toBeGreaterThanOrEqual(lo[s]);
    }
    for (const a of PERCENTILE_ANCHORS) {
      expect(a.overall).toBeLessThanOrEqual(TOTAL_MAX);
      for (const s of PREDICTOR_SECTIONS) expect(a[s]).toBeLessThanOrEqual(SECTION_MAX[s]);
    }
  });
});
