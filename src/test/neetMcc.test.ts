import { describe, expect, it } from "vitest";
import {
  fromMccCategory,
  mccItemToCutoffRow,
  mccItemsToCutoffRows,
  mccQuotaLabel,
  mccRoundLabel,
  mccRoundNumber,
  toMccCategory,
  type MccCutoffItem,
} from "@/lib/neetMcc";
import { NEET_FALLBACK_OPTIONS } from "@/api/neetV2";
import { NEET_MCC_TOP_COLLEGES, NEET_MCC_TOP_ROUNDS, NEET_MCC_TOP_YEAR } from "@/data/neetMcc2026Top";

const item = (over: Partial<MccCutoffItem> = {}): MccCutoffItem => ({
  year: 2026,
  round: "R2",
  quota: "AIQ",
  category: "OPEN",
  course: "MBBS",
  collegeName: "  Maulana Azad Medical College, New Delhi ",
  openingRank: 56,
  closingRank: 127,
  ...over,
});

describe("MCC rounds", () => {
  it("maps R1–R3, the stray rounds and R6 to ordered round keys with labels", () => {
    expect(["R1", "R2", "R3", "Stray", "Special Stray", "R6"].map(mccRoundNumber)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(mccRoundNumber("special  stray")).toBe(5);
    expect(mccRoundNumber("Round 7")).toBe(7);
    expect(mccRoundNumber("Mop-up")).toBe(99);
    expect([1, 2, 3, 4, 5, 6].map(mccRoundLabel)).toEqual([
      "Round 1", "Round 2", "Round 3", "Stray", "Special Stray", "Round 6",
    ]);
  });
});

describe("MCC categories", () => {
  it("converts the page's category codes to MCC's and back, PwD included", () => {
    const pairs: [string, string][] = [
      ["GN", "OPEN"], ["OBC", "OBC"], ["EWS", "EWS"], ["SC", "SC"], ["ST", "ST"],
      ["GN-PH", "OPEN PwD"], ["OBC-PH", "OBC PwD"], ["EWS-PH", "EWS PwD"], ["SC-PH", "SC PwD"], ["ST-PH", "ST PwD"],
    ];
    for (const [page, mcc] of pairs) {
      expect(toMccCategory(page)).toBe(mcc);
      expect(fromMccCategory(mcc)).toBe(page);
    }
    expect(fromMccCategory("open pwd")).toBe("GN-PH");
  });
});

describe("mccItemToCutoffRow", () => {
  it("maps an MCC row to the page model, leaving state, type, score and seats empty", () => {
    expect(mccItemToCutoffRow(item())).toEqual({
      college: "Maulana Azad Medical College, New Delhi",
      state: "",
      type: "",
      quota: "AIQ",
      category: "GN",
      year: 2026,
      round: 2,
      round_label: "Round 2",
      closing_rank: 127,
      opening_rank: 56,
      closing_score: null,
      seats: 0,
      state_rank: null,
      category_rank: null,
      url: "",
    });
  });

  it("keeps named rounds, AIIMS/JIPMER's Open Seat Quota and a missing opening rank", () => {
    const row = mccItemToCutoffRow(
      item({ round: "Special Stray", quota: "Open Seat Quota", category: "SC PwD", openingRank: undefined }),
    )!;
    expect(row).toMatchObject({ round: 5, round_label: "Special Stray", quota: "Open Seat Quota", category: "SC-PH", opening_rank: null });
    expect(mccQuotaLabel("Open Seat Quota")).toMatch(/AIIMS/);
    expect(mccQuotaLabel("SOMETHING ELSE")).toBe("SOMETHING ELSE");
  });

  it("drops rows without a usable closing rank", () => {
    expect(mccItemToCutoffRow(item({ closingRank: null }))).toBeNull();
    expect(mccItemsToCutoffRows([item(), item({ closingRank: 0 }), item({ round: "Stray", closingRank: 4311 })]).map((r) => r.round)).toEqual([2, 4]);
  });
});

describe("year list and the committed 2026 snapshot", () => {
  it("lists 2026 first, then 2025–2022", () => {
    expect(NEET_FALLBACK_OPTIONS.years).toEqual([2026, 2025, 2024, 2023, 2022]);
  });

  it("holds 2026 closing ranks sorted by Round 1 for the prerendered table", () => {
    expect(NEET_MCC_TOP_YEAR).toBe(2026);
    expect(NEET_MCC_TOP_COLLEGES.length).toBeGreaterThanOrEqual(10);
    expect(NEET_MCC_TOP_ROUNDS[0]).toBe(1);
    const r1 = NEET_MCC_TOP_COLLEGES.map((c) => c.closing[1]!);
    expect(r1.every((n) => Number.isInteger(n) && n > 0)).toBe(true);
    expect([...r1].sort((a, b) => a - b)).toEqual(r1);
    for (const c of NEET_MCC_TOP_COLLEGES) {
      for (const r of Object.keys(c.closing).map(Number)) expect(NEET_MCC_TOP_ROUNDS).toContain(r);
    }
  });
});
