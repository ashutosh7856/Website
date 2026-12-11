import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import * as content from "@/content/xat2027AnswerKey";
import { XAT_PART1_QUESTIONS, formatMarks, parseCount, xatScore } from "@/lib/xatScore";
import { XAT_ANSWER_KEY_PATH, XAT_RESULT_ROUTES } from "@/lib/xatRoutes.mjs";
import { searchSite } from "@/lib/siteSearch";
import Xat2027AnswerKey from "@/pages/mba-public/Xat2027AnswerKey";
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
        <MemoryRouter initialEntries={[XAT_ANSWER_KEY_PATH]}>
          <Routes>
            <Route path={XAT_ANSWER_KEY_PATH} element={<Xat2027AnswerKey />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

const hrefs = () => screen.getAllByRole("link").map((a) => a.getAttribute("href"));

/** Words that describe how the site works rather than the exam: never on a public page. */
const INTERNAL = /data file|content file|deploy|placeholder|TODO|lorem|\bAPI\b|slug/i;

beforeEach(() => {
  document.head.innerHTML = "";
});

describe("XAT score helper", () => {
  it("applies +1, −0.25 and −0.10 per unanswered question after the first 12", () => {
    expect(xatScore({ correct: 40, wrong: 15, unanswered: 20 })?.total).toBe(35.45);
    expect(xatScore({ correct: 50, wrong: 13, unanswered: 12 })?.total).toBe(46.75);
    const s = xatScore({ correct: 30, wrong: 20, unanswered: 25 })!;
    expect(s.penalisedUnanswered).toBe(13);
    expect(s.unansweredMarks).toBe(1.3);
    expect(s.wrongMarks).toBe(5);
    expect(s.total).toBe(23.7);
    expect(xatScore({ correct: 0, wrong: 0, unanswered: XAT_PART1_QUESTIONS })?.total).toBe(-6.3);
    expect(xatScore({ correct: 0, wrong: 0, unanswered: 0 })?.total).toBe(0);
  });

  it("rejects anything but whole counts from 0 to 100", () => {
    expect(xatScore({ correct: -1, wrong: 0, unanswered: 0 })).toBeNull();
    expect(xatScore({ correct: 1.5, wrong: 0, unanswered: 0 })).toBeNull();
    expect(xatScore({ correct: 0, wrong: 101, unanswered: 0 })).toBeNull();
    for (const bad of ["abc", "-2", "1.5", "101", "1e2"]) expect(parseCount(bad), bad).toBeNull();
    expect(parseCount("")).toBe(0);
    expect(parseCount(" 12 ")).toBe(12);
  });

  it("formats marks with two decimals and a true minus sign", () => {
    expect(formatMarks(35.45)).toBe("35.45");
    expect(formatMarks(-2.1)).toBe("−2.10");
    expect(formatMarks(0)).toBe("0.00");
  });
});

describe("XAT answer key routes and SEO", () => {
  it("is prerendered and in the sitemap at priority 0.9", () => {
    expect([...XAT_RESULT_ROUTES]).toEqual(["/xat-2027-answer-key"]);
    const prerendered = new Set(getPrerenderRoutes());
    for (const route of XAT_RESULT_ROUTES) {
      expect(STATIC_ROUTES).toContain(route);
      expect(prerendered.has(route), route).toBe(true);
      expect(SITEMAP_EXCLUDED_ROUTES.has(route), route).toBe(false);
      expect(routeToPriority(route)).toBe("0.9");
    }
  });

  it("is in site search, llms.txt, the routes and the XAT exam page", () => {
    const urls = (q: string) => searchSite(q).flatMap((g) => g.hits.map((h) => h.url));
    expect(urls("xat answer key")).toContain(XAT_ANSWER_KEY_PATH);
    expect(urls("xat score calculator")).toContain(XAT_ANSWER_KEY_PATH);
    expect(readFileSync("public/llms.txt", "utf8")).toContain(`https://procounsel.co.in${XAT_ANSWER_KEY_PATH}/`);
    expect(readFileSync("src/routes/AppRoutes.tsx", "utf8")).toContain(`path='${XAT_ANSWER_KEY_PATH}'`);
    expect(readFileSync("src/pages/mba-public/ExamPage.tsx", "utf8")).toContain("XAT_ANSWER_KEY_PATH");
  });

  it("title fits 60 characters with the site name", () => {
    expect(`${content.TITLE} | ProCounsel`.length).toBeLessThanOrEqual(60);
    expect(content.DESCRIPTION.length).toBeLessThanOrEqual(160);
  });

  it("past dates and the 2027 exam date match the sources", () => {
    expect(content.EXAM.iso).toBe("2027-01-03");
    expect(content.PAST_TIMELINE.find((r) => r.step === "Provisional answer key")).toEqual({
      step: "Provisional answer key",
      y2025: "10 Jan 2025",
      y2026: "9 Jan 2026",
    });
    expect(content.KEY_STEPS.map((s) => s.id)).toEqual(["response-sheet", "provisional-key", "final-key", "result"]);
  });
});

describe(XAT_ANSWER_KEY_PATH, () => {
  it("renders the status, timeline, marking, links and FAQ schema", async () => {
    renderPage();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(content.H1);

    const status = document.getElementById("status")!;
    expect(within(status).getAllByText("Not out yet")).toHaveLength(content.KEY_STEPS.length);

    const timeline = screen.getByRole("table", { name: /dates in 2025 and 2026/ });
    expect(timeline).toHaveTextContent("9 Jan 2026");
    expect(timeline).toHaveTextContent("17 Jan 2025");
    expect(screen.getByRole("table", { name: /marking scheme/ })).toHaveTextContent("−0.10");

    for (const to of ["/cat-2026-result", "/mba-colleges", "/free-cat-mock-test", "/mba-entrance-exams/xat", "/mba-colleges/xlri-jamshedpur"]) {
      expect(hrefs(), to).toContain(to);
    }
    expect(document.querySelector("main")!.textContent).not.toMatch(INTERNAL);

    await waitFor(() => expect(ld().map((x) => x?.["@type"])).toEqual(expect.arrayContaining(["BreadcrumbList", "FAQPage"])));
    const faq = ld().find((x) => x?.["@type"] === "FAQPage");
    expect(faq.mainEntity.length).toBeGreaterThanOrEqual(4);
    expect(faq.mainEntity.length).toBeLessThanOrEqual(5);
  });

  it("the calculator shows the score with the unanswered penalty", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.type(screen.getByLabelText("Correct"), "40");
    await user.type(screen.getByLabelText("Wrong"), "15");
    await user.type(screen.getByLabelText("Unanswered"), "20");
    expect(screen.getByText("35.45")).toBeInTheDocument();
    expect(screen.getByText(/8 unanswered beyond the first 12/)).toBeInTheDocument();

    await user.clear(screen.getByLabelText("Wrong"));
    await user.type(screen.getByLabelText("Wrong"), "1.5");
    expect(screen.getByText(/Enter whole numbers from 0 to 100/)).toBeInTheDocument();
    expect(screen.getByLabelText("Wrong")).toHaveAttribute("aria-invalid", "true");
  });
});
