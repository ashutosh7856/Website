import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { EXAM_GUIDES } from "@/content/examGuides";
import { MARKING, SECTION_QUESTIONS } from "@/content/jeeMain2027AnswerKey";
import * as calc from "@/content/jeeMainScoreCalculator";
import { estimateFromMarks, formatPercentileRange, formatRankRange } from "@/lib/jeeMarksPercentile";
import {
  JEE_ADMIT_CARD_PATH,
  JEE_ANSWER_KEY_PATH,
  JEE_MARKS_PERCENTILE_PATH,
  JEE_RESULT_ROUTES,
  JEE_SCORE_CALCULATOR_PATH,
} from "@/lib/jeeResultRoutes.mjs";
import {
  emptyScoreInput,
  parseCount,
  scoreJeeMain,
  scoreSection,
  SUBJECT_MAX,
  TOTAL_QUESTIONS,
  totalBucket,
  type ScoreInput,
} from "@/lib/jeeScoreCalculator";
import { JEE_PAGES } from "@/lib/jeeTools";
import { searchSite } from "@/lib/siteSearch";
import { trackEvent } from "@/lib/analytics";
import JeeScoreCalculator2027 from "@/pages/jee/JeeScoreCalculator2027";
import JeeAnswerKey2027 from "@/pages/jee/JeeAnswerKey2027";
import { STATIC_ROUTES, SITEMAP_EXCLUDED_ROUTES, getPrerenderRoutes, routeToPriority } from "../../scripts/site-routes.mjs";

vi.mock("@/components/leads/QuickLeadForm", () => ({
  default: ({ heading }: { heading?: string }) => <div data-testid="quick-lead-form">{heading}</div>,
}));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));

const ld = () =>
  Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map((n) => JSON.parse(n.textContent || "null"));

function renderAt(path: string) {
  return render(
    <HelmetProvider>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path={JEE_SCORE_CALCULATOR_PATH} element={<JeeScoreCalculator2027 />} />
            <Route path={JEE_ANSWER_KEY_PATH} element={<JeeAnswerKey2027 />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

const hrefs = () => screen.getAllByRole("link").map((a) => a.getAttribute("href"));
const INTERNAL = /data file|deploy|placeholder|TODO|lorem|\bAPI\b|slug|content file/i;

/** Build an input from [correct, wrong] pairs: Physics A, B; Chemistry A, B; Mathematics A, B. */
function input(...pairs: [number | string, number | string][]): ScoreInput {
  const x = emptyScoreInput();
  const slots = [x.Physics.A, x.Physics.B, x.Chemistry.A, x.Chemistry.B, x.Mathematics.A, x.Mathematics.B];
  pairs.forEach(([c, w], i) => {
    slots[i].correct = String(c);
    slots[i].wrong = String(w);
  });
  return x;
}

beforeEach(() => {
  document.head.innerHTML = "";
  vi.mocked(trackEvent).mockClear();
});

describe("JEE Main scoring helper", () => {
  it("uses the NTA pattern and marking from the answer key page", () => {
    expect(MARKING).toMatchObject({ correct: 4, wrong: -1, unanswered: 0, dropped: 4 });
    expect(SECTION_QUESTIONS).toEqual({ A: 20, B: 5 });
    expect(SUBJECT_MAX).toBe(100);
    expect(TOTAL_QUESTIONS).toBe(75);
  });

  it("reads typed counts: empty is 0, whole numbers only", () => {
    expect(parseCount("")).toBe(0);
    expect(parseCount(" 7 ")).toBe(7);
    for (const bad of ["-1", "1.5", "abc", "1000"]) expect(parseCount(bad), bad).toBeNull();
  });

  it("scores a section at +4 / −1 and counts what was left blank", () => {
    expect(scoreSection({ correct: "15", wrong: "3" }, 20)).toMatchObject({ marks: 57, unanswered: 2, error: null });
    expect(scoreSection({ correct: "3", wrong: "2" }, 5)).toMatchObject({ marks: 10, unanswered: 0, error: null });
    expect(scoreSection({ correct: "", wrong: "" }, 5)).toMatchObject({ marks: 0, unanswered: 5, error: null });
    expect(scoreSection({ correct: "0", wrong: "5" }, 5)).toMatchObject({ marks: -5, error: null });
  });

  it("rejects counts that add up to more than the section has", () => {
    expect(scoreSection({ correct: "15", wrong: "6" }, 20).error).toMatch(/at most 20/);
    expect(scoreSection({ correct: "6", wrong: "" }, 5).error).toMatch(/at most 5/);
    expect(scoreSection({ correct: "x", wrong: "" }, 5).error).toMatch(/whole numbers/);
    const r = scoreJeeMain(input([15, 6]));
    expect(r.subjects[0].marks).toBeNull();
    expect(r.total).toBeNull();
    expect(r.estimate).toBeNull();
  });

  it("adds the subjects up to a total out of 300 with the past-session estimate", () => {
    const r = scoreJeeMain(input([15, 3], [3, 1], [16, 2], [4, 0], [12, 5], [2, 2]));
    expect(r.subjects.map((s) => s.marks)).toEqual([68, 78, 49]);
    expect(r.total).toBe(195);
    expect(r.empty).toBe(false);
    expect(r.estimate).toEqual(estimateFromMarks(195));

    const full = scoreJeeMain(input([20, 0], [5, 0], [20, 0], [5, 0], [20, 0], [5, 0]));
    expect(full.total).toBe(300);
    expect(full.estimate?.marks).toBe(300);

    const empty = scoreJeeMain(emptyScoreInput());
    expect(empty).toMatchObject({ empty: true, total: 0 });
  });

  it("allows a negative total but gives no percentile for it", () => {
    const r = scoreJeeMain(input([0, 20], [0, 5], [1, 0]));
    expect(r.total).toBe(-21);
    expect(r.estimate).toBeNull();
  });

  it("buckets totals for analytics", () => {
    expect(totalBucket(-3)).toBe("below 0");
    expect(totalBucket(0)).toBe("0-19");
    expect(totalBucket(192)).toBe("180-199");
    expect(totalBucket(300)).toBe("300-300");
  });
});

describe(`${JEE_SCORE_CALCULATOR_PATH}: route and SEO`, () => {
  it("is prerendered, in the sitemap at 0.9, the app routes, search and llms.txt", () => {
    expect(JEE_RESULT_ROUTES).toContain(JEE_SCORE_CALCULATOR_PATH);
    expect(STATIC_ROUTES).toContain(JEE_SCORE_CALCULATOR_PATH);
    expect(new Set(getPrerenderRoutes()).has(JEE_SCORE_CALCULATOR_PATH)).toBe(true);
    expect(SITEMAP_EXCLUDED_ROUTES.has(JEE_SCORE_CALCULATOR_PATH)).toBe(false);
    expect(routeToPriority(JEE_SCORE_CALCULATOR_PATH)).toBe("0.9");
    expect(readFileSync("src/routes/AppRoutes.tsx", "utf8")).toContain(`path='${JEE_SCORE_CALCULATOR_PATH}'`);
    expect(readFileSync("public/llms.txt", "utf8")).toContain(`https://procounsel.co.in${JEE_SCORE_CALCULATOR_PATH}/`);
    expect(readFileSync("src/components/layout/SeoFooterLinks.tsx", "utf8")).toContain(`"${JEE_SCORE_CALCULATOR_PATH}"`);
    const urls = (q: string) => searchSite(q).flatMap((g) => g.hits.map((h) => h.url));
    expect(urls("jee main score calculator")).toContain(JEE_SCORE_CALCULATOR_PATH);
    expect(urls("jee main marks calculator")).toContain(JEE_SCORE_CALCULATOR_PATH);
  });

  it("title fits 60 characters with the site name; description fits 160", () => {
    expect(`${calc.TITLE} | ProCounsel`.length).toBeLessThanOrEqual(60);
    expect(calc.DESCRIPTION.length).toBeLessThanOrEqual(160);
  });

  it("is linked from the JEE Main exam guide, the JEE tools and the answer key page", () => {
    const guide = EXAM_GUIDES.find((g) => g.slug === "jee-main")!;
    expect(guide.tools.map((t) => t.to)).toContain(JEE_SCORE_CALCULATOR_PATH);
    expect(JEE_PAGES.map((p) => p.to)).toContain(JEE_SCORE_CALCULATOR_PATH);
    renderAt(JEE_ANSWER_KEY_PATH);
    expect(hrefs()).toContain(JEE_SCORE_CALCULATOR_PATH);
  });
});

describe(JEE_SCORE_CALCULATOR_PATH, () => {
  it("renders the answer, the marking table, the links and FAQ schema", async () => {
    renderAt(JEE_SCORE_CALCULATOR_PATH);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(calc.H1);
    const table = screen.getByRole("table", { name: /pattern and marking/ });
    expect(within(table).getAllByRole("row")).toHaveLength(3);
    expect(table).toHaveTextContent("−1");
    for (const to of [
      JEE_ANSWER_KEY_PATH,
      JEE_MARKS_PERCENTILE_PATH,
      JEE_ADMIT_CARD_PATH,
      "/jee-main-syllabus",
      "/jee-rank-predictor",
      "/jee-college-predictor",
      "/free-jee-main-mock-test",
    ]) {
      expect(hrefs(), to).toContain(to);
    }
    // The page does not list itself among the next steps.
    expect(hrefs()).not.toContain(JEE_SCORE_CALCULATOR_PATH);
    expect(document.querySelector("main")!.textContent).not.toMatch(INTERNAL);
    await waitFor(() => expect(ld().map((x) => x?.["@type"])).toEqual(expect.arrayContaining(["WebPage", "BreadcrumbList", "FAQPage"])));
    const faq = ld().find((x) => x?.["@type"] === "FAQPage");
    expect(faq.mainEntity.length).toBeGreaterThanOrEqual(4);
    expect(faq.mainEntity.length).toBeLessThanOrEqual(5);
    expect(JSON.stringify(faq)).toMatch(/dropped/);
  });

  it("three subject cards with numeric inputs at least 44px tall", () => {
    renderAt(JEE_SCORE_CALCULATOR_PATH);
    for (const subject of ["Physics", "Chemistry", "Mathematics"]) {
      expect(screen.getByRole("region", { name: subject })).toBeInTheDocument();
    }
    const inputs = screen.getAllByRole("textbox").filter((i) => i.getAttribute("inputmode") === "numeric");
    expect(inputs).toHaveLength(12);
    for (const i of inputs) expect(i.className).toMatch(/\bh-12\b/);
  });

  it("calculates subject marks, the total and the estimate, and tracks it", async () => {
    const user = userEvent.setup();
    renderAt(JEE_SCORE_CALCULATOR_PATH);
    expect(screen.getByText(/Enter how many you got right and wrong/)).toBeInTheDocument();

    await user.type(screen.getByLabelText("Physics Section A Correct"), "15");
    await user.type(screen.getByLabelText("Physics Section A Wrong"), "3");
    await user.type(screen.getByLabelText("Physics Section B Correct"), "3");
    await user.type(screen.getByLabelText("Chemistry Section A Correct"), "18");
    await user.type(screen.getByLabelText("Mathematics Section A Correct"), "10");
    await user.type(screen.getByLabelText("Mathematics Section A Wrong"), "4");
    await user.tab();

    // Physics 60 − 3 + 12 = 69, Chemistry 72, Mathematics 40 − 4 = 36 → 177.
    expect(within(screen.getByRole("region", { name: "Physics" })).getByText("69")).toBeInTheDocument();
    expect(screen.getByText("Physics 69 · Chemistry 72 · Mathematics 36")).toBeInTheDocument();
    expect(screen.getByText("177")).toBeInTheDocument();
    const e = estimateFromMarks(177)!;
    expect(screen.getByText(formatPercentileRange(e.percentile))).toBeInTheDocument();
    expect(screen.getByText(formatRankRange(e.rank))).toBeInTheDocument();
    expect(document.body.textContent).toMatch(/past sessions/);
    expect(trackEvent).toHaveBeenCalledWith("jee_score_calculated", { total_bucket: "160-179" });
  });

  it("flags a section whose counts add up to more than its questions", async () => {
    const user = userEvent.setup();
    renderAt(JEE_SCORE_CALCULATOR_PATH);
    const correct = screen.getByLabelText("Chemistry Section B Correct");
    await user.type(correct, "4");
    await user.type(screen.getByLabelText("Chemistry Section B Wrong"), "2");
    expect(screen.getByText(/Correct and wrong together can be at most 5/)).toBeInTheDocument();
    expect(correct).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText(/Fix the highlighted counts/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Clear all/ }));
    expect(correct).toHaveValue("");
    expect(screen.getByText(/Enter how many you got right and wrong/)).toBeInTheDocument();
  });
});
