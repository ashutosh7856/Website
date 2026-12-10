import { describe, expect, it } from "vitest";
import { profileTitle, shortLakh } from "@/lib/mbaCollegeText";

describe("MBA college titles answer the fee and cut-off search", () => {
  it("puts the fee and CAT cut-off in the title", () => {
    expect(profileTitle("TISS Mumbai", true, { fee: 203500, catMin: 70 })).toBe("TISS Mumbai: Fees ₹2.04 L, CAT Cut-off 70");
  });
  it("calls an IIM figure a minimum, not a cut-off", () => {
    expect(profileTitle("IIM Lucknow", true, { fee: 2050000, catMin: 90, isIim: true })).toBe("IIM Lucknow: Fees ₹20.5 L, Min CAT 90%ile");
  });
  it("ignores a value that is not an overall percentile", () => {
    expect(profileTitle("RIIM Pune", true, { fee: 860000, catMin: 0.55 })).not.toMatch(/Cut-off/);
  });
  it("falls back to the words when there are no figures", () => {
    expect(profileTitle("JBIMS", true)).toBe("JBIMS 2027: Cut-off, Fees & Placements");
  });
  it("never exceeds 47 characters", () => {
    expect(profileTitle("IIM Visakhapatnam", true, { fee: 2360000, catMin: 82, isIim: true }).length).toBeLessThanOrEqual(47);
  });
  it("formats fees", () => {
    expect(shortLakh(13000)).toBe("₹13,000");
    expect(shortLakh(2354000)).toBe("₹23.5 L");
  });
});
