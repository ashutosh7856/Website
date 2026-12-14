import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BUILD_DATE } from "@/lib/clientReady";
import { CAT_2026_DATES, catPhase, isoDaysBetween } from "@/lib/catSeason";
import { isDeadlinePast } from "@/lib/deadlineStatus.mjs";
import { MBA_PROFILE_FOR_COLLEGE } from "@/lib/collegeProfileAlias.mjs";
import { EXAM_DATES, catWhenAnswer, examFaqs, examStatus } from "@/data/homeExams";
import { homeContent, homeFaqs } from "@/components/SEO/homeSeoContent";
import { MBA_GUIDES } from "@/content/mbaGuides";
import { COUNSELLING_EXAMS } from "@/lib/counsellingExams";
import { DEADLINES_SNAPSHOT } from "@/data/contentSnapshot";
import ExamSeasonStrip from "@/components/Revamp/home/ExamSeasonStrip";
import ExamDates from "@/components/Revamp/home/ExamDates";
import MbaAdmissionGuide from "@/pages/mba-public/MbaAdmissionGuide";
import CatExamPattern from "@/pages/mba-public/CatExamPattern";
import Cat2026AnswerKey from "@/pages/mba-public/Cat2026AnswerKey";
import FreeCatMockTest from "@/pages/mba-public/FreeCatMockTest";
import MbaCollegeSlug from "@/pages/mba-public/MbaCollegeSlug";
import DeadlineDetailPage from "@/pages/Revamp/DeadlineDetailPage";
import { getPrerenderRoutes, liveDeadlineIds } from "../../scripts/site-routes.mjs";

/**
 * CAT 2026 was held on 29 Nov 2026. Once a build is past that day, nothing on
 * the home page or the MBA pages may still call it upcoming, the exam-day
 * checklist must be gone, and held exams/deadlines must not be presented (or
 * submitted to search engines) as upcoming.
 */

vi.mock("@/components/leads/QuickLeadForm", () => ({ default: () => <div data-testid="quick-lead-form" /> }));

const FUTURE_TENSE = [
  /CAT 2026 (is|will be) (on|held|conducted|scheduled)/i,
  /CAT 2026 is (in|tomorrow|today)\b/i,
  /CAT 2026 exam-day checklist/i,
];
const HELD = BUILD_DATE > CAT_2026_DATES.exam;

function renderPage(path: string, element: React.ReactNode, pattern = path) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <HelmetProvider>
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path={pattern} element={element} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

const pageText = () => `${document.title}\n${document.body.textContent ?? ""}\n${[...document.head.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent).join("\n")}`;

afterEach(() => cleanup());

describe("CAT 2026 phases", () => {
  it("moves from countdown to exam day to the post-exam steps", () => {
    expect(catPhase("2026-11-20")).toBe("before");
    expect(catPhase("2026-11-29")).toBe("examDay");
    expect(catPhase("2026-12-01")).toBe("held");
    expect(catPhase("2026-12-03")).toBe("keyOut");
    expect(catPhase("2026-12-08")).toBe("objections");
    expect(catPhase("2026-12-10")).toBe("objections");
    expect(catPhase("2026-12-11")).toBe("resultAwaited");
    expect(catPhase("2027-01-08")).toBe("selection");
    expect(isoDaysBetween("2026-11-19", "2026-11-29")).toBe(10);
  });

  it("gives each exam a status instead of calling past exams upcoming", () => {
    const status = (name: string) => examStatus(EXAM_DATES.find((e) => e.name === name)!, "2026-12-07");
    expect(status("CAT 2026")).toBe("Held");
    expect(status("NMAT")).toBe("Ongoing");
    expect(status("XAT 2027")).toBe("Upcoming");
    expect(status("CMAT 2027")).toBe("Upcoming"); // 7 Feb 2027 on the NTA calendar
  });

  it("answers 'When is CAT 2026?' in the right tense, never with a result date", () => {
    expect(catWhenAnswer("2026-11-20")).toMatch(/^CAT 2026 is on Sunday, 29 November 2026/);
    const after = catWhenAnswer("2026-12-07");
    expect(after).toMatch(/^CAT 2026 was held on Sunday, 29 November 2026/);
    expect(after).toMatch(/objections/);
    expect(after).toMatch(/result date is not announced/);
    expect(after).toMatch(/CAT 2027 dates are not announced/);
  });
});

describe.runIf(HELD)("after CAT 2026 (build date past 29 Nov 2026)", () => {
  it("home and MBA content never calls CAT 2026 upcoming", () => {
    const corpus = JSON.stringify([
      homeFaqs,
      examFaqs(),
      homeContent,
      MBA_GUIDES,
      COUNSELLING_EXAMS.find((c) => c.slug === "cat-counselling"),
    ]);
    for (const re of FUTURE_TENSE) expect(corpus).not.toMatch(re);
    expect(homeFaqs.find((f) => f.question === "When is CAT 2026?")?.answer).toMatch(/was held/);
  });

  it.each([
    ["/mba-admission-2027", <MbaAdmissionGuide />],
    ["/mba-entrance-exams/cat", <CatExamPattern />],
    ["/cat-2026-answer-key", <Cat2026AnswerKey />],
    ["/free-cat-mock-test", <FreeCatMockTest />],
  ] as const)("%s is in the past tense", (path, element) => {
    renderPage(path, element);
    const text = pageText();
    for (const re of FUTURE_TENSE) expect(text).not.toMatch(re);
  });

  it("the home strip shows the post-exam steps, not the exam-day checklist", () => {
    render(
      <MemoryRouter>
        <ExamSeasonStrip />
      </MemoryRouter>,
    );
    const hrefs = screen.queryAllByRole("link").map((a) => a.getAttribute("href"));
    expect(hrefs).not.toContain("/?exam=mba#daily-boost");
    if (BUILD_DATE <= CAT_2026_DATES.seasonEnds) {
      expect(hrefs).toEqual(expect.arrayContaining(["/cat-percentile-predictor", "/iim-call-predictor", "/mba-resources/how-to-prepare-for-gdpi-after-cat"]));
    }
  });

  it("the home dates table marks CAT 2026 as held", () => {
    render(
      <MemoryRouter>
        <ExamDates />
      </MemoryRouter>,
    );
    const row = screen.getByRole("rowheader", { name: /CAT 2026/ }).closest("tr")!;
    expect(row.textContent).toMatch(/Held/);
  });

  it("the answer key page explains the official key, objections and the score path, with answers still gated", () => {
    renderPage("/cat-2026-answer-key", <Cat2026AnswerKey />);
    expect(screen.getByRole("heading", { name: /Official CAT 2026 answer key and objections/ })).toBeTruthy();
    const hrefs = screen.getAllByRole("link").map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual(expect.arrayContaining(["/cat-score-calculator", "/cat-percentile-predictor"]));
    expect(hrefs.some((h) => h?.startsWith("https://iimcat.ac.in"))).toBe(true);
    expect(screen.queryByText(/^Answer: /)).toBeNull();
  });
});

describe("expired admission deadlines", () => {
  it("are past only once their last day is before the build day", () => {
    expect(isDeadlinePast({ startDate: "2026-06-07", endDate: "2026-06-07" }, "2026-06-07")).toBe(false);
    expect(isDeadlinePast({ startDate: "2026-06-07", endDate: "2026-06-07" }, "2026-06-08")).toBe(true);
    expect(isDeadlinePast({ startDate: "2026-06-07", endDate: "" }, "2026-06-08")).toBe(true);
    expect(isDeadlinePast({ startDate: "", endDate: "" }, "2030-01-01")).toBe(false);
    expect(isDeadlinePast(null, "2030-01-01")).toBe(false);
  });

  it("leave the sitemap, deterministically by build day", () => {
    const store: Record<string, { endDate: string }> = { held: { endDate: "2026-05-01" }, open: { endDate: "2027-02-01" } };
    const read = (id: string) => store[id] ?? null;
    expect(liveDeadlineIds(["held", "open", "unknown"], read, "2026-12-07")).toEqual(["open", "unknown"]);
    expect(liveDeadlineIds(["held", "open"], read, "2026-04-30")).toEqual(["held", "open"]);
  });

  it("render noindex,follow with a note and no Event schema", async () => {
    const past = DEADLINES_SNAPSHOT.find((d) => isDeadlinePast(d, BUILD_DATE));
    if (!past) return;
    const api = await import("@/api/deadlines");
    vi.spyOn(api, "getEventById").mockResolvedValue(past as never);
    vi.spyOn(api, "getDeadlines").mockResolvedValue(DEADLINES_SNAPSHOT as never);
    renderPage(`/admissions/deadlines/${past.id}`, <DeadlineDetailPage />, "/admissions/deadlines/:id");
    await waitFor(() => expect(screen.getByRole("note").textContent).toMatch(/has been held|has passed/));
    await waitFor(() => expect(document.head.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex,follow"));
    const ld = [...document.head.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent ?? "");
    expect(ld.some((t) => t.includes('"Event"'))).toBe(false);
    vi.restoreAllMocks();
  });
});

describe("directory duplicates of MBA profiles", () => {
  const redirects = readFileSync(resolve(__dirname, "../../public/_redirects"), "utf8");

  it.each(Object.entries(MBA_PROFILE_FOR_COLLEGE))("/college-details/%s 301s to its MBA profile and is not prerendered", (id, slug) => {
    for (const from of [`/college-details/${id}`, `/college-details/${id}/`]) {
      expect(redirects).toMatch(new RegExp(`^${from}\\s+/mba-colleges/${slug}/\\s+301$`, "m"));
    }
    expect(getPrerenderRoutes()).not.toContain(`/college-details/${id}`);
  });

  it("IIM Nagpur's profile shows no internal research notes", () => {
    renderPage("/mba-colleges/iim-nagpur", <MbaCollegeSlug />, "/mba-colleges/:slug");
    const text = document.body.textContent ?? "";
    expect(text).not.toMatch(/recorded here with category/);
    expect(text).not.toMatch(/Stage: shortlisting/);
  });
});
