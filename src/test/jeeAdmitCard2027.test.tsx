import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { JEE_SESSION1 } from "@/data/homeExams";
import { EXAM_GUIDES } from "@/content/examGuides";
import * as admitCard from "@/content/jeeMain2027AdmitCard";
import { JEE_ADMIT_CARD_PATH, JEE_ANSWER_KEY_PATH, JEE_MARKS_PERCENTILE_PATH, JEE_RESULT_ROUTES } from "@/lib/jeeResultRoutes.mjs";
import { JEE_PAGES } from "@/lib/jeeTools";
import { searchSite } from "@/lib/siteSearch";
import JeeAdmitCard2027 from "@/pages/jee/JeeAdmitCard2027";
import JeeAnswerKey2027 from "@/pages/jee/JeeAnswerKey2027";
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
            <Route path={JEE_ADMIT_CARD_PATH} element={<JeeAdmitCard2027 />} />
            <Route path={JEE_ANSWER_KEY_PATH} element={<JeeAnswerKey2027 />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

const hrefs = () => screen.getAllByRole("link").map((a) => a.getAttribute("href"));
const mainText = () => document.querySelector("main")!.textContent ?? "";

/** Words that describe how the site works rather than the exam: never on a public page. */
const INTERNAL = /data file|deploy|placeholder|TODO|lorem|\bAPI\b|slug|content file|flip/i;

const initialStatus = structuredClone(admitCard.STATUS);

beforeEach(() => {
  document.head.innerHTML = "";
});

afterEach(() => {
  cleanup();
  admitCard.STATUS.citySlip.out = initialStatus.citySlip.out;
  admitCard.STATUS.admitCard.out = initialStatus.admitCard.out;
});

describe("JEE Main 2027 admit card: route and SEO", () => {
  it("is prerendered, in the sitemap at 0.9, in the app routes, search and llms.txt", () => {
    expect(JEE_RESULT_ROUTES).toContain(JEE_ADMIT_CARD_PATH);
    expect(STATIC_ROUTES).toContain(JEE_ADMIT_CARD_PATH);
    expect(new Set(getPrerenderRoutes()).has(JEE_ADMIT_CARD_PATH)).toBe(true);
    expect(SITEMAP_EXCLUDED_ROUTES.has(JEE_ADMIT_CARD_PATH)).toBe(false);
    expect(routeToPriority(JEE_ADMIT_CARD_PATH)).toBe("0.9");

    expect(readFileSync("src/routes/AppRoutes.tsx", "utf8")).toContain(`path='${JEE_ADMIT_CARD_PATH}'`);
    expect(readFileSync("public/llms.txt", "utf8")).toContain(`https://procounsel.co.in${JEE_ADMIT_CARD_PATH}/`);
    const urls = (q: string) => searchSite(q).flatMap((g) => g.hits.map((h) => h.url));
    expect(urls("jee main admit card")).toContain(JEE_ADMIT_CARD_PATH);
    expect(urls("jee main city intimation slip")).toContain(JEE_ADMIT_CARD_PATH);
  });

  it("title fits 60 characters with the site name; description fits 160", () => {
    expect(`${admitCard.TITLE} | ProCounsel`.length).toBeLessThanOrEqual(60);
    expect(admitCard.DESCRIPTION.length).toBeLessThanOrEqual(160);
  });

  it("is linked from the JEE Main exam guide, the JEE tools and the answer key page", () => {
    const guide = EXAM_GUIDES.find((g) => g.slug === "jee-main")!;
    expect(guide.tools.map((t) => t.to)).toContain(JEE_ADMIT_CARD_PATH);
    expect(JEE_PAGES.map((p) => p.to)).toContain(JEE_ADMIT_CARD_PATH);
    renderAt(JEE_ANSWER_KEY_PATH);
    expect(hrefs()).toContain(JEE_ADMIT_CARD_PATH);
  });

  it("uses the Session 1 exam days from JEE_SESSION1", () => {
    expect(admitCard.FIRST_EXAM_DAY.iso).toBe(JEE_SESSION1.start);
    expect(admitCard.LATER_EXAM_DAY.iso).toBe(JEE_SESSION1.end);
    expect(admitCard.FIRST_EXAM_DAY.label).toBe("20 January 2027");
    // Both documents come before the first exam day.
    expect(admitCard.STATUS.citySlip.scheduled.iso < admitCard.STATUS.admitCard.scheduled.iso).toBe(true);
    expect(admitCard.STATUS.admitCard.scheduled.iso < JEE_SESSION1.start).toBe(true);
  });
});

describe(JEE_ADMIT_CARD_PATH, () => {
  it("renders the answer, both statuses, past dates, exam-day rules, CTAs and FAQ schema", async () => {
    renderAt(JEE_ADMIT_CARD_PATH);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(admitCard.H1);

    const text = document.body.textContent ?? "";
    expect(text).toContain("city intimation slip for 30 December 2026");
    expect(text).toContain("the admit card for 13 January 2027");
    expect(text).toMatch(/application number and password/);

    const status = document.getElementById("status")!;
    expect(within(status).getAllByText("Not out yet")).toHaveLength(2);

    const past = screen.getByRole("table", { name: /city slip and admit card dates in 2025 and 2026/ });
    expect(past).toHaveTextContent("10 Jan 2025");
    expect(past).toHaveTextContent("8 Jan 2026");
    expect(past).toHaveTextContent("18 Jan 2025");
    expect(past).toHaveTextContent("17 Jan 2026");

    const shifts = screen.getByRole("table", { name: /shift timings/ });
    expect(shifts).toHaveTextContent("8:30 AM");
    expect(shifts).toHaveTextContent("2:30 PM");
    expect(text).toMatch(/2 hours before/);
    expect(text).toMatch(/transparent bottle/);

    for (const to of ["/free-jee-main-mock-test", "/jee-main-syllabus", JEE_ANSWER_KEY_PATH, JEE_MARKS_PERCENTILE_PATH]) {
      expect(hrefs(), to).toContain(to);
    }
    expect(mainText()).not.toMatch(INTERNAL);

    await waitFor(() => expect(ld().map((x) => x?.["@type"])).toEqual(expect.arrayContaining(["WebPage", "BreadcrumbList", "FAQPage"])));
    const faq = ld().find((x) => x?.["@type"] === "FAQPage");
    expect(faq.mainEntity.length).toBeGreaterThanOrEqual(4);
    expect(faq.mainEntity.length).toBeLessThanOrEqual(5);
  });

  it("shows a document as out once its status is flipped", () => {
    admitCard.STATUS.citySlip.out = true;
    renderAt(JEE_ADMIT_CARD_PATH);
    const status = document.getElementById("status")!;
    expect(within(status).getByText("Out now")).toBeInTheDocument();
    expect(within(status).getAllByText("Not out yet")).toHaveLength(1);
    expect(document.body.textContent).toContain("city intimation slip is out");
    expect(document.body.textContent).toContain("the admit card is due on 13 January 2027");
    expect(within(status).getByRole("link", { name: /Download on jeemain\.nta\.nic\.in/ })).toHaveAttribute(
      "href",
      admitCard.OFFICIAL_SITE.url,
    );
  });
});
