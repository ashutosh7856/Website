import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { JEE_SESSION1 } from "@/data/homeExams";
import { EXAM_GUIDES } from "@/content/examGuides";
import * as answerKey from "@/content/jeeMain2027AnswerKey";
import * as percentile from "@/content/jeeMarksVsPercentile";
import {
  bandEstimates,
  estimateFromMarks,
  formatPercentile,
  formatPercentileRange,
  marksForPercentile,
  percentileForMarks,
  rankFromPercentile,
} from "@/lib/jeeMarksPercentile";
import { JEE_ANSWER_KEY_PATH, JEE_MARKS_PERCENTILE_PATH, JEE_RESULT_ROUTES } from "@/lib/jeeResultRoutes.mjs";
import { searchSite } from "@/lib/siteSearch";
import JeeAnswerKey2027 from "@/pages/jee/JeeAnswerKey2027";
import JeeMarksVsPercentile from "@/pages/jee/JeeMarksVsPercentile";
import { STATIC_ROUTES, SITEMAP_EXCLUDED_ROUTES, getPrerenderRoutes, routeToPriority } from "../../scripts/site-routes.mjs";

vi.mock("@/components/leads/QuickLeadForm", () => ({
  default: ({ heading }: { heading?: string }) => <div data-testid="quick-lead-form">{heading}</div>,
}));

const ld = () =>
  Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map((n) => JSON.parse(n.textContent || "null"));

function renderAt(path: string) {
  return render(
    <HelmetProvider>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path={JEE_ANSWER_KEY_PATH} element={<JeeAnswerKey2027 />} />
            <Route path={JEE_MARKS_PERCENTILE_PATH} element={<JeeMarksVsPercentile />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

const hrefs = () => screen.getAllByRole("link").map((a) => a.getAttribute("href"));

/** Words that describe how the site works rather than the exam: never on a public page. */
const INTERNAL = /data file|deploy|placeholder|TODO|lorem|\bAPI\b|slug/i;

beforeEach(() => {
  document.head.innerHTML = "";
});

describe("marks vs percentile helper", () => {
  it("rejects anything but whole marks from 0 to 300", () => {
    for (const bad of ["", " ", "abc", "-5", "1.5", "301", "1000"]) expect(estimateFromMarks(bad), bad).toBeNull();
    expect(percentileForMarks(-1)).toBeNull();
    expect(percentileForMarks(301)).toBeNull();
    expect(percentileForMarks(150.5)).toBeNull();
    expect(estimateFromMarks(" 150 ")?.marks).toBe(150);
  });

  it("joins the 2025 and 2026 rows that hold the marks", () => {
    // 150: 2026 row 159–150 (98.09–98.50) and 2025 row 160–141 (98.73–99.24).
    expect(percentileForMarks(150)).toEqual({ low: 98.09290531, high: 99.239937 });
    // 119 is the edge of two 2025 rows, which agree on 96.978108 there.
    expect(percentileForMarks(119, [percentile.PERCENTILE_2025])).toEqual({ low: 96.978108, high: 96.978108 });
    // Below 100 marks only 2026 has rows.
    expect(percentileForMarks(50)).toEqual({ low: 78.35114254, high: 83.5119717 });
    expect(percentileForMarks(300)).toEqual({ low: 99.999, high: 100 });
    // 269–270 is missing from the 2026 table; 2025 covers it.
    expect(percentileForMarks(270)).toEqual({ low: 99.98878, high: 99.994681 });
  });

  it("covers every mark from 0 to 300 and never falls as marks rise", () => {
    let prev = { low: 0, high: 0 };
    for (let m = 0; m <= 300; m++) {
      const r = percentileForMarks(m);
      expect(r, String(m)).not.toBeNull();
      expect(r!.low).toBeLessThanOrEqual(r!.high);
      expect(r!.high).toBeLessThanOrEqual(100);
      expect(r!.high).toBeGreaterThanOrEqual(prev.high);
      prev = r!;
    }
  });

  it("works out rank as (100 − percentile) × candidates ÷ 100", () => {
    expect(percentile.CANDIDATES.appeared).toBe(1304653);
    expect(rankFromPercentile(99)).toBe(13047);
    expect(rankFromPercentile(90, 1000000)).toBe(100000);
    expect(rankFromPercentile(100)).toBe(1);
    const e = estimateFromMarks(150)!;
    expect(e.rank).toEqual({ best: rankFromPercentile(99.239937), worst: rankFromPercentile(98.09290531) });
    expect(e.rank.best).toBeLessThan(e.rank.worst);
  });

  it("rounds shown percentiles outwards", () => {
    expect(formatPercentile(98.09290531, "low")).toBe("98.09");
    expect(formatPercentile(99.239937, "high")).toBe("99.24");
    expect(formatPercentile(99.99890732, "high")).toBe("99.999");
    expect(formatPercentile(99.9999, "high")).toBe("100");
    expect(formatPercentile(96.06485, "low")).toBe("96.06");
    expect(formatPercentileRange({ low: 100, high: 100 })).toBe("100");
  });

  it("builds the table only from published figures", () => {
    const published = new Set(percentile.PERCENTILE_YEARS.flatMap((y) => y.rows.flatMap((r) => [r.low, r.high])));
    const bands = bandEstimates();
    expect(bands).toHaveLength(percentile.MARKS_BANDS.length);
    for (const b of bands) {
      expect(published.has(b.percentile.low), `${b.min} low`).toBe(true);
      expect(published.has(b.percentile.high), `${b.max} high`).toBe(true);
    }
    for (let i = 1; i < bands.length; i++) expect(bands[i].percentile.low).toBeLessThanOrEqual(bands[i - 1].percentile.low);
  });

  it("finds where 99 percentile was reached", () => {
    const line = marksForPercentile(99)!;
    expect(line.from).toBeLessThan(line.to);
    expect(percentileForMarks(line.from)!.high).toBeGreaterThanOrEqual(99);
    expect(percentileForMarks(line.to)!.low).toBeGreaterThanOrEqual(99);
    expect(percentileForMarks(line.to - 1)!.low).toBeLessThan(99);
  });
});

describe("JEE result-season routes and SEO", () => {
  it("prerenders both pages and lists them in the sitemap at priority 0.9", () => {
    const prerendered = new Set(getPrerenderRoutes());
    expect([...JEE_RESULT_ROUTES]).toEqual([
      "/jee-main-2027-admit-card",
      "/jee-main-2027-answer-key",
      "/jee-main-marks-vs-percentile",
      "/jee-main-score-calculator",
      "/jee-main-shift-wise-percentile-predictor",
    ]);
    for (const route of JEE_RESULT_ROUTES) {
      expect(STATIC_ROUTES).toContain(route);
      expect(prerendered.has(route), route).toBe(true);
      expect(SITEMAP_EXCLUDED_ROUTES.has(route), route).toBe(false);
      expect(routeToPriority(route)).toBe("0.9");
    }
  });

  it("is in site search, llms.txt and the routes", () => {
    const urls = (q: string) => searchSite(q).flatMap((g) => g.hits.map((h) => h.url));
    expect(urls("jee main answer key")).toContain(JEE_ANSWER_KEY_PATH);
    expect(urls("jee marks vs percentile")).toContain(JEE_MARKS_PERCENTILE_PATH);
    const llms = readFileSync("public/llms.txt", "utf8");
    const routes = readFileSync("src/routes/AppRoutes.tsx", "utf8");
    for (const route of JEE_RESULT_ROUTES) {
      expect(llms).toContain(`https://procounsel.co.in${route}/`);
      expect(routes).toContain(`path='${route}'`);
    }
  });

  it("titles fit 60 characters with the site name", () => {
    for (const title of [answerKey.TITLE, percentile.TITLE]) expect(`${title} | ProCounsel`.length).toBeLessThanOrEqual(60);
    for (const d of [answerKey.DESCRIPTION, percentile.DESCRIPTION]) expect(d.length).toBeLessThanOrEqual(160);
  });

  it("the JEE Main exam guide links both pages", () => {
    const guide = EXAM_GUIDES.find((g) => g.slug === "jee-main")!;
    const to = guide.tools.map((t) => t.to);
    expect(to).toContain(JEE_ANSWER_KEY_PATH);
    expect(to).toContain(JEE_MARKS_PERCENTILE_PATH);
  });
});

describe(JEE_ANSWER_KEY_PATH, () => {
  it("lists every Session 1 exam day with two shifts", () => {
    expect(answerKey.EXAM_DAYS[0]).toBe(JEE_SESSION1.start);
    expect(answerKey.EXAM_DAYS[answerKey.EXAM_DAYS.length - 1]).toBe(JEE_SESSION1.end);
    expect(answerKey.SHIFT_KEYS).toHaveLength(answerKey.EXAM_DAYS.length * 2);
  });

  it("renders the answer, the shift table, scoring and FAQ schema", async () => {
    renderAt(JEE_ANSWER_KEY_PATH);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(answerKey.H1);
    expect(document.body.textContent).toMatch(/expected in early February 2027/);
    expect(document.body.textContent).toMatch(/4 February/);

    const shifts = screen.getByRole("table", { name: /status by exam day and shift/ });
    expect(within(shifts).getAllByRole("row")).toHaveLength(answerKey.EXAM_DAYS.length + 1);
    expect(within(shifts).getAllByText("Key not out yet")).toHaveLength(answerKey.SHIFT_KEYS.length);
    expect(within(shifts).getByText("Wed, 20 Jan")).toBeInTheDocument();
    expect(within(shifts).getByText("Thu, 28 Jan")).toBeInTheDocument();

    expect(screen.getByRole("table", { name: /marking scheme/ })).toHaveTextContent("−1");
    expect(document.body.textContent).toContain("₹200");
    for (const to of [JEE_MARKS_PERCENTILE_PATH, "/jee-rank-predictor", "/jee-college-predictor", "/free-jee-main-mock-test"]) {
      expect(hrefs(), to).toContain(to);
    }
    expect(document.querySelector("main")!.textContent).not.toMatch(INTERNAL);
    await waitFor(() => expect(ld().map((x) => x?.["@type"])).toEqual(expect.arrayContaining(["WebPage", "BreadcrumbList", "FAQPage"])));
    const faq = ld().find((x) => x?.["@type"] === "FAQPage");
    expect(faq.mainEntity.length).toBeGreaterThanOrEqual(4);
  });
});

describe(JEE_MARKS_PERCENTILE_PATH, () => {
  it("renders the table, the formula and FAQ schema", async () => {
    renderAt(JEE_MARKS_PERCENTILE_PATH);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(percentile.H1);
    const table = screen.getByRole("table", { name: /marks vs estimated percentile/ });
    expect(within(table).getAllByRole("row")).toHaveLength(percentile.MARKS_BANDS.length + 1);
    expect(table).toHaveTextContent("280–300");
    expect(document.body.textContent).toContain("13,04,653");
    expect(document.body.textContent).toMatch(/Rank ≈ \(100 − percentile\) × candidates ÷ 100/);
    expect(document.body.textContent).toMatch(/estimate/i);
    for (const to of [JEE_ANSWER_KEY_PATH, "/jee-rank-predictor", "/jee-college-predictor", "/free-jee-main-mock-test"]) {
      expect(hrefs(), to).toContain(to);
    }
    expect(document.querySelector("main")!.textContent).not.toMatch(INTERNAL);
    await waitFor(() => expect(ld().map((x) => x?.["@type"])).toContain("FAQPage"));
    const faq = ld().find((x) => x?.["@type"] === "FAQPage");
    expect(faq.mainEntity.length).toBeGreaterThanOrEqual(4);
    expect(faq.mainEntity.length).toBeLessThanOrEqual(5);
  });

  it("the calculator shows a percentile and rank range for the marks typed", async () => {
    const user = userEvent.setup();
    renderAt(JEE_MARKS_PERCENTILE_PATH);
    const input = screen.getByLabelText(/Your marks out of 300/);
    await user.type(input, "150");
    const e = estimateFromMarks(150)!;
    expect(screen.getByText(formatPercentileRange(e.percentile))).toBeInTheDocument();
    expect(screen.getByText("98.09–99.24")).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, "350");
    expect(screen.getByText(/Enter whole marks from 0 to 300/)).toBeInTheDocument();
    expect(input).toHaveAttribute("aria-invalid", "true");
  });
});
