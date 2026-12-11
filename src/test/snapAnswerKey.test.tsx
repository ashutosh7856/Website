import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import * as content from "@/content/snap2026AnswerKey";
import { examInfo } from "@/lib/mbaPublic";
import { SNAP_ANSWER_KEY_PATH, SNAP_ANSWER_KEY_ROUTES } from "@/lib/snapAnswerKeyRoutes.mjs";
import { SNAP_2026_SCHEME, formatSnapScore, parseCount, scoreSnap, scoreSnapFromInput } from "@/lib/snapScore";
import { searchSite } from "@/lib/siteSearch";
import Snap2026AnswerKey from "@/pages/mba-public/Snap2026AnswerKey";
import { STATIC_ROUTES, SITEMAP_EXCLUDED_ROUTES, getPrerenderRoutes, routeToPriority } from "../../scripts/site-routes.mjs";

vi.mock("@/components/leads/QuickLeadForm", () => ({
  default: ({ heading }: { heading?: string }) => <div data-testid="quick-lead-form">{heading}</div>,
}));

const ld = () =>
  Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map((n) => JSON.parse(n.textContent || "null"));

function renderPage() {
  return render(
    <HelmetProvider>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <MemoryRouter initialEntries={[SNAP_ANSWER_KEY_PATH]}>
          <Routes>
            <Route path={SNAP_ANSWER_KEY_PATH} element={<Snap2026AnswerKey />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

const hrefs = () => screen.getAllByRole("link").map((a) => a.getAttribute("href"));

/** Words that describe how the site works rather than the exam: never on a public page. */
const INTERNAL = /data file|deploy|placeholder|TODO|lorem|\bAPI\b|slug|snapshot/i;

beforeEach(() => {
  document.head.innerHTML = "";
});

describe("SNAP score helper", () => {
  it("scores +1 a correct answer and −0.25 a wrong one, out of 60", () => {
    const r = scoreSnap(40, 8);
    expect(r).toEqual({
      ok: true,
      value: { correct: 40, wrong: 8, attempted: 48, unattempted: 12, score: 38, maxScore: 60, accuracy: 83.33 },
    });
    expect(scoreSnap(60, 0)).toMatchObject({ ok: true, value: { score: 60, accuracy: 100 } });
    expect(scoreSnap(0, 0)).toMatchObject({ ok: true, value: { score: 0, accuracy: null, unattempted: 60 } });
    expect(scoreSnap(0, 10)).toMatchObject({ ok: true, value: { score: -2.5 } });
    expect(scoreSnap(33, 7)).toMatchObject({ ok: true, value: { score: 31.25 } });
  });

  it("rejects counts that cannot happen", () => {
    expect(scoreSnap(50, 11).ok).toBe(false);
    expect(scoreSnap(-1, 0).ok).toBe(false);
    expect(scoreSnap(1.5, 0).ok).toBe(false);
    for (const bad of ["abc", "-3", "2.5", "1e2"]) expect(parseCount(bad), bad).toBeNull();
    expect(parseCount(" 12 ")).toBe(12);
    expect(parseCount("")).toBe(0);
  });

  it("reads the two fields, with nothing to show until one is filled", () => {
    expect(scoreSnapFromInput("", " ")).toBeNull();
    expect(scoreSnapFromInput("30", "")).toMatchObject({ ok: true, value: { score: 30 } });
    expect(scoreSnapFromInput("x", "2")?.ok).toBe(false);
  });

  it("formats scores with a real minus sign", () => {
    expect(formatSnapScore(38)).toBe("38");
    expect(formatSnapScore(31.25)).toBe("31.25");
    expect(formatSnapScore(42.5)).toBe("42.5");
    expect(formatSnapScore(-2.5)).toBe("−2.5");
  });

  it("matches the official SNAP 2026 pattern in the bundled exam data", () => {
    const snap = examInfo("snap")!;
    expect(snap.sections.reduce((s, x) => s + (x.questionCount ?? 0), 0)).toBe(SNAP_2026_SCHEME.questions);
    expect(snap.totalDurationMinutes).toBe(60);
    expect(content.PATTERN.map((p) => [p.section, p.questions])).toEqual(snap.sections.map((s) => [s.name, s.questionCount]));
  });
});

describe("SNAP answer key route, sitemap and search", () => {
  it("is prerendered and in the sitemap at priority 0.9", () => {
    const prerendered = new Set(getPrerenderRoutes());
    expect([...SNAP_ANSWER_KEY_ROUTES]).toEqual(["/snap-2026-answer-key"]);
    for (const route of SNAP_ANSWER_KEY_ROUTES) {
      expect(STATIC_ROUTES).toContain(route);
      expect(prerendered.has(route), route).toBe(true);
      expect(SITEMAP_EXCLUDED_ROUTES.has(route), route).toBe(false);
      expect(routeToPriority(route)).toBe("0.9");
    }
  });

  it("is in site search, llms.txt and the routes", () => {
    const urls = (q: string) => searchSite(q).flatMap((g) => g.hits.map((h) => h.url));
    expect(urls("snap answer key")).toContain(SNAP_ANSWER_KEY_PATH);
    expect(urls("snap score calculator")).toContain(SNAP_ANSWER_KEY_PATH);
    expect(readFileSync("public/llms.txt", "utf8")).toContain(`https://procounsel.co.in${SNAP_ANSWER_KEY_PATH}/`);
    expect(readFileSync("src/routes/AppRoutes.tsx", "utf8")).toContain(`path='${SNAP_ANSWER_KEY_PATH}'`);
  });

  it("title and description fit search results", () => {
    expect(`${content.TITLE} | ProCounsel`.length).toBeLessThanOrEqual(60);
    expect(content.DESCRIPTION.length).toBeLessThanOrEqual(160);
  });

  it("lists the three tests on the official dates, in order", () => {
    const snap = examInfo("snap")!;
    const official = snap.dates.filter((f) => /^SNAP 0\d \(CBT\)$/.test(f.label)).map((f) => f.value);
    expect(official).toEqual(["13 Dec 2026", "19 Dec 2026", "26 Dec 2026"]);
    expect(content.SNAP_TESTS.map((t) => t.date)).toEqual(["2026-12-13", "2026-12-19", "2026-12-26"]);
    expect(content.SNAP_TESTS.map((t) => t.admitCard)).toEqual(["2026-12-07", "2026-12-11", "2026-12-18"]);
  });
});

describe(SNAP_ANSWER_KEY_PATH, () => {
  it("renders the answer, the test-wise table, pattern, links and FAQ schema", async () => {
    renderPage();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(content.H1);
    expect(document.body.textContent).toContain("12 January 2027");

    const tests = screen.getByRole("table", { name: /answer key status by test/ });
    expect(within(tests).getAllByRole("row")).toHaveLength(content.SNAP_TESTS.length + 1);
    expect(within(tests).getAllByText("Key not out yet")).toHaveLength(3);
    expect(within(tests).getByText("Sun, 13 Dec")).toBeInTheDocument();
    expect(within(tests).getByText("Sat, 26 Dec")).toBeInTheDocument();

    expect(screen.getByRole("table", { name: /marking scheme/ })).toHaveTextContent("−0.25");
    expect(screen.getByRole("table", { name: /sections, questions and marks/ })).toHaveTextContent("Ethics, Morality and Values");

    for (const to of ["/free-snap-mock-test", "/mba-entrance-exams/snap", "/cat-2026-result", "/mba-colleges", "/free-cat-mock-test", "/mba-colleges/sibm-pune", "/mba-colleges/scmhrd-pune"]) {
      expect(hrefs(), to).toContain(to);
    }
    expect(document.querySelector("main")!.textContent).not.toMatch(INTERNAL);
    await waitFor(() => expect(ld().map((x) => x?.["@type"])).toEqual(expect.arrayContaining(["WebPage", "BreadcrumbList", "FAQPage"])));
    const faq = ld().find((x) => x?.["@type"] === "FAQPage");
    expect(faq.mainEntity.length).toBeGreaterThanOrEqual(4);
    expect(faq.mainEntity.length).toBeLessThanOrEqual(5);
  });

  it("the calculator shows the score for the counts typed and flags impossible ones", async () => {
    const user = userEvent.setup();
    renderPage();
    const correct = screen.getByLabelText("Correct answers");
    const wrong = screen.getByLabelText("Wrong answers");
    expect(screen.getByText("Type your counts to see your score.")).toBeInTheDocument();

    await user.type(correct, "40");
    await user.type(wrong, "8");
    expect(screen.getByText("Your expected SNAP score").parentElement).toHaveTextContent("38/ 60");
    expect(document.body.textContent).toMatch(/You attempted 48 of 60/);

    await user.clear(correct);
    await user.type(correct, "55");
    expect(screen.getByText(/can't be more than 60/)).toBeInTheDocument();
    expect(correct).toHaveAttribute("aria-invalid", "true");
  });

  it("shows a key as out once its test is flipped in the content", () => {
    const t = content.SNAP_TESTS[0];
    const before = { ...t };
    Object.assign(t, { status: "released", url: "https://example.org/snap-01" });
    try {
      renderPage();
      const tests = screen.getByRole("table", { name: /answer key status by test/ });
      expect(within(tests).getAllByText("Key not out yet")).toHaveLength(2);
      expect(within(tests).getByRole("link", { name: /Key out/ })).toHaveAttribute("href", "https://example.org/snap-01");
    } finally {
      Object.assign(t, before);
      delete (t as { url?: string }).url;
    }
  });
});
