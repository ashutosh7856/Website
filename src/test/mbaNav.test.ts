import { describe, expect, it } from "vitest";
import { NAV_ITEMS, navItemsFor } from "@/lib/mbaNav";

describe("MBA rail order", () => {
  it("keeps the prep order before the exam", () => {
    expect(navItemsFor(false)).toEqual(NAV_ITEMS);
  });

  it("puts interview prep and admissions first after the exam, with the same items", () => {
    const keys = navItemsFor(true).map((i) => i.key);
    expect(keys.slice(0, 5)).toEqual(["dashboard", "gdpi", "shortlist", "colleges", "planner"]);
    expect([...keys].sort()).toEqual(NAV_ITEMS.map((i) => i.key).sort());
  });
});
