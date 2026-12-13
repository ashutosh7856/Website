import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { NEETCutoffRow } from "@/api/neetV2";

const getMccRoundCutoffs = vi.hoisted(() => vi.fn());
const getRoundCutoffs = vi.hoisted(() => vi.fn());
const getStateRoundCutoffs = vi.hoisted(() => vi.fn());

vi.mock("@/api/neetMcc", async (original) => {
  const actual = await original<typeof import("@/api/neetMcc")>();
  return { ...actual, getMccRoundCutoffs };
});
vi.mock("@/api/neetStateCutoffs", () => ({ getStateRoundCutoffs }));
vi.mock("@/api/neetV2", async (original) => {
  const actual = await original<typeof import("@/api/neetV2")>();
  return {
    ...actual,
    getRoundCutoffs,
    // The older source only knows 2025–2022.
    getNEETOptions: vi.fn(() => Promise.resolve({ ...actual.NEET_FALLBACK_OPTIONS, years: [2025, 2024, 2023, 2022] })),
    searchNEETColleges: vi.fn(() => Promise.resolve([])),
  };
});
vi.mock("@/api/leads", () => ({ captureLead: vi.fn(() => Promise.resolve({ ok: true })) }));
vi.mock("lottie-react", () => ({ default: () => null }));

import NEETCutoffAnalyzer from "@/pages/neet/NEETCutoffAnalyzer";
import { mccItemsToCutoffRows } from "@/lib/neetMcc";
import { stateItemsToCutoffRows } from "@/lib/neetStateCutoffs";

const MH_ROWS: NEETCutoffRow[] = stateItemsToCutoffRows(
  (
    [
      ["R1", "OPEN", 6376],
      ["R1", "OPEN (W)", 6335],
      ["R3", "OPEN", 9872],
      ["SVR1", "OPEN", 12000],
    ] as const
  ).map(([round, quota, closingRank]) => ({
    year: 2026,
    state: "Maharashtra",
    round,
    quota,
    category: "OPEN",
    course: "MBBS",
    collegeName: "GMC MUMBAI",
    collegeCode: "1101",
    openingRank: 1431,
    closingRank,
  })),
);

const MCC_ROWS: NEETCutoffRow[] = mccItemsToCutoffRows(
  (
    [
      ["R1", 124],
      ["R2", 97],
      ["Stray", 210],
    ] as const
  ).map(([round, closingRank]) => ({
    year: 2026,
    round,
    quota: "AIQ",
    category: "OPEN",
    course: "MBBS",
    collegeName: "Vardhman Mahavir Medical College & Safdarjung Hospital, Delhi",
    openingRank: 56,
    closingRank,
  })),
);

const OLD_ROW: NEETCutoffRow = {
  college: "Old Source Medical College",
  state: "Kerala",
  type: "Govt-State",
  quota: "AIQ",
  category: "GN",
  year: 2025,
  round: 1,
  closing_rank: 1500,
  closing_score: 650,
  seats: 12,
  state_rank: null,
  category_rank: null,
  url: "",
};

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <HelmetProvider>
        <MemoryRouter initialEntries={["/neet-cutoffs"]}>
          <NEETCutoffAnalyzer />
        </MemoryRouter>
      </HelmetProvider>
    </QueryClientProvider>,
  );
}

function results(): HTMLElement {
  // The live, round-wise results table (the static 2026 snapshot table has a caption).
  const table = screen.getAllByRole("table").find((t) => !t.querySelector("caption"));
  if (!table) throw new Error("results table not rendered");
  return table;
}

beforeEach(() => {
  getMccRoundCutoffs.mockReset().mockResolvedValue(MCC_ROWS);
  getRoundCutoffs.mockReset().mockResolvedValue({ cutoffs: [OLD_ROW] });
  getStateRoundCutoffs.mockReset().mockResolvedValue(MH_ROWS);
  Element.prototype.scrollIntoView = vi.fn();
  Element.prototype.hasPointerCapture = vi.fn(() => false);
  Element.prototype.releasePointerCapture = vi.fn();
});

describe("/neet-cutoffs", () => {
  it("defaults to NEET 2026 from the MCC source, with 2026 title, H1 and FAQ", async () => {
    renderPage();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("NEET Cutoff 2026: Round-wise MBBS Closing Ranks");
    await waitFor(() => expect(document.title).toBe("NEET Cutoff 2026: Round-wise MBBS Closing Ranks | ProCounsel"));
    expect(document.title.length).toBeLessThanOrEqual(60);

    await waitFor(() => expect(getMccRoundCutoffs).toHaveBeenCalled());
    expect(getMccRoundCutoffs).toHaveBeenLastCalledWith({
      year: 2026,
      category: "GN",
      quota: "AIQ",
      course: "MBBS",
      college: undefined,
    });
    expect(getRoundCutoffs).not.toHaveBeenCalled();

    const faq = [...document.querySelectorAll('script[type="application/ld+json"]')]
      .map((s) => JSON.parse(s.textContent || "{}"))
      .flat()
      .find((s) => s["@type"] === "FAQPage");
    expect(faq.mainEntity[0].name).toBe("What is the NEET 2026 MBBS cut-off for government colleges?");
    expect(faq.mainEntity[0].acceptedAnswer.text).toMatch(/NEET UG 2026 MCC All India Quota Round 1/);
    const mh = faq.mainEntity.find((q: { name: string }) => /Maharashtra state quota/.test(q.name));
    expect(mh.acceptedAnswer.text).toMatch(/GMC Mumbai at 6,376/);
    // The static 2026 table is there without waiting for the API (it is what gets prerendered).
    expect(screen.getByRole("heading", { name: /MBBS cut-off 2026 for top government colleges/ })).toBeInTheDocument();
  });

  it("shows MCC rounds by name and hides state, seats and scores for 2026", async () => {
    renderPage();
    const table = await waitFor(results);
    const headers = within(table).getAllByRole("columnheader").map((h) => h.textContent);
    expect(headers).toEqual(["College", "Round 1", "Round 2", "Stray"]);
    expect(within(table).getAllByText("from 56", { exact: false })).toHaveLength(3);
    expect(within(table).queryByText(/ sc$/)).not.toBeInTheDocument();

    expect(screen.queryByText("State", { selector: "label" })).not.toBeInTheDocument();
    expect(screen.getByText("Course", { selector: "label" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Search a medical college" })).toBeInTheDocument();
  });

  it("lists 2026 first and loads older years from the older source, with their filters back", async () => {
    const user = userEvent.setup();
    renderPage();
    await waitFor(results);

    const comboboxes = screen.getAllByRole("combobox");
    const yearTrigger = comboboxes[comboboxes.length - 1];
    expect(yearTrigger).toHaveTextContent("2026");
    await user.click(yearTrigger);
    const options = screen.getAllByRole("option").map((o) => o.textContent);
    expect(options).toEqual(["2026", "2025", "2024", "2023", "2022"]);
    await user.click(screen.getByRole("option", { name: "2025" }));

    await waitFor(() => expect(getRoundCutoffs).toHaveBeenCalled());
    expect(getRoundCutoffs).toHaveBeenLastCalledWith(expect.objectContaining({ year: 2025, quota: "AIQ", category: "GN", state: "All" }));
    const table = await waitFor(() => {
      const t = results();
      expect(t).toHaveTextContent("Old Source Medical College");
      return t;
    });
    expect(within(table).getAllByRole("columnheader").map((h) => h.textContent)).toEqual(["College", "Seats", "Round 1"]);
    expect(screen.getByText("State", { selector: "label" })).toBeInTheDocument();
    expect(screen.queryByText("Course", { selector: "label" })).not.toBeInTheDocument();
    expect(getMccRoundCutoffs).toHaveBeenCalledTimes(1);
  });

  it("loads Maharashtra state quota from the state source, with its rounds and categories", async () => {
    const user = userEvent.setup();
    renderPage();
    await waitFor(results);

    // Course, Quota, Category, Year.
    const quotaTrigger = () => screen.getAllByRole("combobox")[1];
    const categoryTrigger = () => screen.getAllByRole("combobox")[2];

    // Maharashtra-only categories are not offered for All India Quota.
    await user.click(categoryTrigger());
    expect(screen.queryByRole("option", { name: "SEBC" })).not.toBeInTheDocument();
    await user.keyboard("{Escape}");

    await user.click(quotaTrigger());
    await user.click(screen.getByRole("option", { name: "Maharashtra State Quota" }));

    await waitFor(() =>
      expect(getStateRoundCutoffs).toHaveBeenLastCalledWith({
        year: 2026,
        category: "GN",
        course: "MBBS",
        college: undefined,
      }),
    );
    const table = await waitFor(() => {
      const t = results();
      expect(t).toHaveTextContent("GMC MUMBAI");
      return t;
    });
    expect(within(table).getAllByRole("columnheader").map((h) => h.textContent)).toEqual([
      "College",
      "Round 1",
      "Round 3",
      "Stray 1",
    ]);
    const lines = within(table).getAllByRole("row").slice(1);
    expect(lines).toHaveLength(2);
    expect(lines[0]).not.toHaveTextContent("women");
    expect(lines[1]).toHaveTextContent("(women’s seats)");

    await user.click(categoryTrigger());
    const cats = screen.getAllByRole("option").map((o) => o.textContent);
    expect(cats).toEqual(expect.arrayContaining(["SEBC", "VJ-A", "NT-B", "NT-C", "NT-D"]));
    await user.click(screen.getByRole("option", { name: "SEBC" }));
    await waitFor(() =>
      expect(getStateRoundCutoffs).toHaveBeenLastCalledWith(expect.objectContaining({ category: "SEBC" })),
    );

    // Back to All India Quota: SEBC is not an MCC category, so it falls back to General.
    await user.click(quotaTrigger());
    await user.click(screen.getByRole("option", { name: "All India Quota" }));
    await waitFor(() =>
      expect(getMccRoundCutoffs).toHaveBeenLastCalledWith(expect.objectContaining({ quota: "AIQ", category: "GN" })),
    );
  });
});
