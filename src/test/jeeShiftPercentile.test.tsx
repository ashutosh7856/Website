import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { EXAM_GUIDES } from "@/content/examGuides";
import * as shiftContent from "@/content/jeeShiftPercentile";
import { ALL_SHIFTS, JEE_SHIFT_SESSIONS } from "@/content/jeeShiftPercentile";
import { formatPercentileRange, percentileForMarks, rankFromPercentile } from "@/lib/jeeMarksPercentile";
import { JEE_RESULT_ROUTES, JEE_SHIFT_PERCENTILE_PATH } from "@/lib/jeeResultRoutes.mjs";
import { findShift, overallEstimate, paperLevel, parseMarks, shiftEstimate } from "@/lib/jeeShiftPercentile";
import { searchSite } from "@/lib/siteSearch";
import JeeShiftPercentilePredictor from "@/pages/jee/JeeShiftPercentilePredictor";
import { STATIC_ROUTES, SITEMAP_EXCLUDED_ROUTES, getPrerenderRoutes, routeToPriority } from "../../scripts/site-routes.mjs";

vi.mock("@/components/leads/QuickLeadForm", () => ({
  default: ({ heading }: { heading?: string }) => <div data-testid="quick-lead-form">{heading}</div>,
}));

const ld = () =>
  Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map((n) => JSON.parse(n.textContent || "null"));

const page = () => (
  <HelmetProvider>
    <MemoryRouter initialEntries={[JEE_SHIFT_PERCENTILE_PATH]}>
      <Routes>
        <Route path={JEE_SHIFT_PERCENTILE_PATH} element={<JeeShiftPercentilePredictor />} />
      </Routes>
    </MemoryRouter>
  </HelmetProvider>
);

const INTERNAL = /data file|deploy|placeholder|TODO|lorem|\bAPI\b|slug|careers360|collegedunia|vedantu|source/i;

beforeEach(() => {
  document.head.innerHTML = "";
});

describe("shift-wise data", () => {
  it("covers 10 January and 9 April shifts of 2026", () => {
    expect(JEE_SHIFT_SESSIONS[0].shifts).toHaveLength(10);
    expect(JEE_SHIFT_SESSIONS[1].shifts).toHaveLength(9);
    expect(new Set(ALL_SHIFTS.map((s) => s.id)).size).toBe(ALL_SHIFTS.length);
    expect(findShift("2026-01-21-1")).toMatchObject({ day: "21 Jan", weekday: "Wed", shift: 1, session: 1 });
    expect(findShift("2026-04-08-2")).toMatchObject({ day: "8 Apr", weekday: "Wed", shift: 2, session: 2 });
  });

  it("needs more marks for every higher percentile in every shift", () => {
    for (const s of ALL_SHIFTS) {
      for (let i = 1; i < s.points.length; i++) {
        const hi = s.points[i - 1];
        const lo = s.points[i];
        expect(hi.percentile, s.id).toBeGreaterThan(lo.percentile);
        expect(hi.minMarks, s.id).toBeGreaterThan(lo.maxMarks);
        expect(lo.minMarks).toBeLessThanOrEqual(lo.maxMarks);
      }
    }
  });

  it("keeps the published figures", () => {
    const s = findShift("2026-01-21-1")!;
    expect(s.points.find((p) => p.percentile === 99.9)?.minMarks).toBe(227);
    expect(s.points.find((p) => p.percentile === 99)?.minMarks).toBe(167);
    expect(findShift("2026-01-22-2")!.points.find((p) => p.percentile === 99)?.minMarks).toBe(155);
    expect(findShift("2026-04-06-1")!.points[0]).toEqual({ percentile: 99, minMarks: 151, maxMarks: 155 });
  });

  it("title fits 60 characters with the site name", () => {
    expect(`${shiftContent.TITLE} | ProCounsel`.length).toBeLessThanOrEqual(60);
    expect(shiftContent.DESCRIPTION.length).toBeLessThanOrEqual(160);
  });
});

describe("shift-wise calculator", () => {
  it("accepts whole marks from −75 to 300 only", () => {
    expect(parseMarks("150")).toBe(150);
    expect(parseMarks(" -75 ")).toBe(-75);
    expect(parseMarks("−20")).toBe(-20);
    expect(parseMarks("-0")).toBe(0);
    for (const bad of ["", "-", "abc", "-76", "301", "1.5", "1000"]) expect(parseMarks(bad), bad).toBeNull();
    expect(shiftEstimate(ALL_SHIFTS[0], 301)).toBeNull();
    expect(overallEstimate(-76)).toBeNull();
  });

  it("brackets marks between the shift's published points", () => {
    const s = findShift("2026-01-21-1")!;
    expect(shiftEstimate(s, 167)!.percentile).toEqual({ low: 99, high: 99.1 });
    expect(shiftEstimate(s, 170)!.percentile).toEqual({ low: 99, high: 99.1 });
    expect(shiftEstimate(s, 150)!.percentile).toEqual({ low: 98, high: 98.5 });
    // April points are 5-mark ranges: inside one, that percentile is not certain.
    const a = findShift("2026-04-02-1")!;
    const inside = shiftEstimate(a, 178)!.percentile;
    expect(inside.low).toBeGreaterThanOrEqual(98);
    expect(inside.high).toBeLessThanOrEqual(100);
    expect(shiftEstimate(a, 160)!.percentile).toEqual({ low: 98, high: 99 });
    expect(shiftEstimate(a, 158)!.percentile).toEqual({ low: 95, high: 99 });
  });

  it("gives a different answer in a tough and an easy shift", () => {
    const tough = shiftEstimate(findShift("2026-01-22-2")!, 160)!;
    const easy = shiftEstimate(findShift("2026-01-21-2")!, 160)!;
    expect(tough.percentile.low).toBeGreaterThan(easy.percentile.high);
  });

  it("uses the overall curve beyond a shift's points and never falls as marks rise", () => {
    for (const s of ALL_SHIFTS) {
      let prev = { low: -1, high: -1 };
      for (let m = -75; m <= 300; m++) {
        const e = shiftEstimate(s, m)!;
        expect(e, `${s.id} ${m}`).not.toBeNull();
        expect(e.percentile.low, `${s.id} ${m}`).toBeLessThanOrEqual(e.percentile.high);
        expect(e.percentile.high).toBeLessThanOrEqual(100);
        expect(e.percentile.low).toBeGreaterThanOrEqual(0);
        expect(e.percentile.low, `${s.id} ${m} low`).toBeGreaterThanOrEqual(prev.low);
        expect(e.percentile.high, `${s.id} ${m} high`).toBeGreaterThanOrEqual(prev.high);
        prev = e.percentile;
      }
      const top = shiftEstimate(s, 250)!;
      expect(top.percentile.low).toBeGreaterThanOrEqual(s.points[0].percentile);
      expect(shiftEstimate(s, 50)!.percentile.high).toBeLessThanOrEqual(s.points[s.points.length - 1].percentile);
    }
  });

  it("puts negative marks below the lowest published figure", () => {
    const e = overallEstimate(-20)!;
    expect(e.below).toBe(true);
    expect(e.percentile).toEqual({ low: 0, high: percentileForMarks(0)!.low });
    expect(e.rank.worst).toBe(1304653);
    expect(shiftEstimate(findShift("2026-01-21-1")!, -40)!.below).toBe(true);
  });

  it("without a shift, matches the overall marks vs percentile table", () => {
    const e = overallEstimate(150)!;
    expect(e.percentile).toEqual(percentileForMarks(150));
    expect(e.rank).toEqual({ best: rankFromPercentile(e.percentile.high), worst: rankFromPercentile(e.percentile.low) });
  });

  it("labels the paper from the marks it needed for 99 percentile", () => {
    expect(paperLevel(findShift("2026-01-22-2")!)).toBe("tougher");
    expect(paperLevel(findShift("2026-01-21-2")!)).toBe("easier");
    expect(paperLevel(findShift("2026-01-24-2")!)).toBe("average");
    expect(paperLevel(findShift("2026-04-06-1")!)).toBe("tougher");
    expect(paperLevel(findShift("2026-04-04-2")!)).toBe("easier");
  });
});

describe(JEE_SHIFT_PERCENTILE_PATH, () => {
  it("is routed, prerendered, in the sitemap at 0.9, search, llms.txt and the JEE guide", () => {
    expect(JEE_RESULT_ROUTES).toContain(JEE_SHIFT_PERCENTILE_PATH);
    expect(STATIC_ROUTES).toContain(JEE_SHIFT_PERCENTILE_PATH);
    expect(new Set(getPrerenderRoutes()).has(JEE_SHIFT_PERCENTILE_PATH)).toBe(true);
    expect(SITEMAP_EXCLUDED_ROUTES.has(JEE_SHIFT_PERCENTILE_PATH)).toBe(false);
    expect(routeToPriority(JEE_SHIFT_PERCENTILE_PATH)).toBe("0.9");
    expect(readFileSync("src/routes/AppRoutes.tsx", "utf8")).toContain(`path='${JEE_SHIFT_PERCENTILE_PATH}'`);
    expect(readFileSync("public/llms.txt", "utf8")).toContain(`https://procounsel.co.in${JEE_SHIFT_PERCENTILE_PATH}/`);
    const urls = searchSite("jee main shift wise percentile").flatMap((g) => g.hits.map((h) => h.url));
    expect(urls).toContain(JEE_SHIFT_PERCENTILE_PATH);
    expect(EXAM_GUIDES.find((g) => g.slug === "jee-main")!.tools.map((t) => t.to)).toContain(JEE_SHIFT_PERCENTILE_PATH);
  });

  it("server-renders the H1, intro, default table and every shift", () => {
    const html = renderToString(page()).replace(/<!-- -->/g, "");
    expect(html).toContain(shiftContent.H1);
    expect(html).toMatch(/The same marks are worth a different percentile in every JEE Main shift/);
    expect(html).toContain("All shifts, 2025 and 2026");
    expect(html).toContain("280–300");
    expect(html).toContain("22 Jan · S2");
    expect(html).toContain("8 Apr · S2");
  });

  it("renders the tables, links and FAQ schema", async () => {
    render(page());
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("table", { name: /all shifts/ })).toBeInTheDocument();
    const jan = screen.getByRole("table", { name: /Session 1 \(January 2026\) marks needed/ });
    expect(within(jan).getAllByRole("row")).toHaveLength(11);
    const apr = screen.getByRole("table", { name: /Session 2 \(April 2026\) marks needed/ });
    expect(within(apr).getAllByRole("row")).toHaveLength(10);
    const hrefs = screen.getAllByRole("link").map((a) => a.getAttribute("href"));
    for (const to of ["/jee-main-marks-vs-percentile", "/jee-main-score-calculator", "/jee-rank-predictor", "/jee-college-predictor"]) {
      expect(hrefs, to).toContain(to);
    }
    expect(document.querySelector("main")!.textContent).not.toMatch(INTERNAL);
    await waitFor(() => expect(ld().map((x) => x?.["@type"])).toContain("FAQPage"));
    const faq = ld().find((x) => x?.["@type"] === "FAQPage");
    expect(faq.mainEntity.length).toBeGreaterThanOrEqual(4);
    expect(JSON.stringify(faq)).toMatch(/normalisation/i);
  });

  it("predicts for a chosen shift and for negative marks", async () => {
    const user = userEvent.setup();
    render(page());
    const input = screen.getByLabelText(/Your marks out of 300/);
    await user.type(input, "150");
    expect(screen.getByText(formatPercentileRange(percentileForMarks(150)!))).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Session 1 · Jan" }));
    await user.click(screen.getByRole("button", { name: "22 Jan Shift 2" }));
    expect(screen.getByRole("table", { name: /22 Jan 2026 Shift 2/ })).toBeInTheDocument();
    const e = shiftEstimate(findShift("2026-01-22-2")!, 150)!;
    expect(screen.getAllByText(formatPercentileRange(e.percentile)).length).toBeGreaterThan(0);
    expect(screen.getByText(/^Paper:/)).toHaveTextContent("Tougher than most");

    await user.click(screen.getByRole("button", { name: "Make marks negative" }));
    expect(input).toHaveValue("-150");
    expect(screen.getByText(/Enter whole marks from −75 to 300/)).toBeInTheDocument();
    await user.clear(input);
    await user.type(input, "-10");
    expect(screen.getByText(/^Below \d/)).toBeInTheDocument();
  });
});
