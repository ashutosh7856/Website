import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { mbaApi, type MbaDashboard as Dashboard } from "@/api/mba";
import { mbaInsightsApi } from "@/api/mbaInsights";
import type { MbaShellContext } from "@/lib/mbaShellContext";
import { resolvePhase, todayIst } from "@/lib/mbaPhase";
import MbaDashboard from "@/pages/mba/MbaDashboard";

/** After CAT (29 Nov 2026): the hero stops counting down and says what happens next. */

const profile = {
  userId: "u1",
  targetExam: "cat" as const,
  examDate: "2026-11-29",
  currentLevel: "intermediate" as const,
  weeklyStudyHours: 10,
  studyDays: [1, 2],
  createdAt: "",
  updatedAt: "",
};
const context: MbaShellContext = { profile, firstName: "Asha", phone: null };
const RESULT = {
  expectedText: "Likely by the first week of January 2027",
  tentative: true,
  sourceTitle: "CAT 2026 Information Bulletin (26-07-26)",
  sourceUrl: "https://cdn.digialm.com/bulletin.pdf",
  declared: false,
  declaredSourceUrl: null,
};
const base: Dashboard = {
  profile,
  daysToExam: null,
  phase: "awaiting_result",
  examDate: "2026-11-29",
  examDateSource: "profile",
  examLabel: "CAT",
  daysSinceExam: 2,
  result: RESULT,
  sections: [
    { id: "VARC", attempted: 20, correct: 12, accuracy: 0.6 },
    { id: "DILR", attempted: 8, correct: 3, accuracy: 0.375 },
    { id: "QA", attempted: 10, correct: 7, accuracy: 0.7 },
  ],
  totals: { questionsAttempted: 38, correct: 22, bookmarked: 2, mistakesDue: 3, mocksCompleted: 1 },
  recentAttempts: [],
  inProgressAttempt: null,
  priorities: [
    { kind: "check_percentile", title: "Estimate your CAT percentile", detail: "While you wait.", href: "/cat-percentile-predictor" },
    { kind: "explore_colleges", title: "See which colleges fit", detail: "Minimums.", href: "/mba/colleges" },
    { kind: "interview_prep", title: "Start interview prep", detail: "WAT and PI.", href: "/mba/gdpi" },
  ],
  streak: { current: 0, lastActiveDate: null },
};

function renderDashboard(data: Dashboard) {
  vi.spyOn(mbaApi, "getDashboard").mockResolvedValue(data);
  vi.spyOn(mbaInsightsApi, "getInsights").mockResolvedValue({ topics: [], weakTopics: [], lowEvidenceCount: 0, trend: [], rules: { minAttempts: 8, weakBelow: 0.6, strongFrom: 0.8 } });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={["/mba/dashboard"]}>
        <Routes>
          <Route element={<Outlet context={context} />}>
            <Route path="/mba/dashboard" element={<MbaDashboard />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const hero = async () => (await screen.findByRole("heading", { name: "Road to IIM" })).closest("section")!;

afterEach(() => vi.useRealTimers());

describe("post-exam hero", () => {
  it("waiting for results: the bulletin's wording, no countdown, and the next steps", async () => {
    renderDashboard(base);
    const h = await hero();
    expect(within(h).getByText("CAT done · 29 Nov 2026")).toBeInTheDocument();
    expect(within(h).getByText("Results next")).toBeInTheDocument();
    expect(
      within(h).getByText(/Likely by the first week of January 2027 \(tentative, per the CAT 2026 Information Bulletin\)/),
    ).toBeInTheDocument();
    expect(within(h).queryByText(/CAT is today/)).not.toBeInTheDocument();
    expect(within(h).queryByText(/days? to CAT/)).not.toBeInTheDocument();
    const steps = within(h).getByRole("navigation", { name: "Next steps after the exam" });
    expect(within(steps).getByRole("link", { name: /Estimate my percentile/ })).toHaveAttribute("href", "/cat-percentile-predictor");
    expect(within(steps).getByRole("link", { name: /Colleges for my percentile/ })).toHaveAttribute("href", "/mba/colleges");
    expect(within(steps).getByRole("link", { name: /Interview prep/ })).toHaveAttribute("href", "/mba/gdpi");
    // Priorities keep a public site path too.
    expect(screen.getByRole("link", { name: /Estimate your CAT percentile/ })).toHaveAttribute("href", "/cat-percentile-predictor");
  });

  it("exam day: wishes luck, no next-step links yet", async () => {
    renderDashboard({ ...base, phase: "exam_day", daysToExam: 0, daysSinceExam: null });
    const h = await hero();
    expect(within(h).getByText("CAT is today")).toBeInTheDocument();
    expect(within(h).queryByRole("navigation", { name: "Next steps after the exam" })).not.toBeInTheDocument();
  });

  it("results declared: points to the official notice", async () => {
    renderDashboard({ ...base, result: { ...RESULT, declared: true, declaredSourceUrl: "https://iimcat.ac.in/" } });
    const h = await hero();
    expect(within(h).getByText("CAT results are out")).toBeInTheDocument();
    const link = within(h).getByRole("link", { name: /See the official notice/ });
    expect(link).toHaveAttribute("href", "https://iimcat.ac.in/");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("another exam's date: generic, no CAT result line", async () => {
    renderDashboard({ ...base, examDate: "2027-01-04", examLabel: "your exam", result: null, profile: { ...profile, examDate: "2027-01-04" } });
    const h = await hero();
    expect(within(h).getByText("Your exam done on 4 Jan 2027")).toBeInTheDocument();
    expect(within(h).queryByText(/January 2027/)).not.toBeInTheDocument();
  });

  it("an older API (no phase, daysToExam stuck at 0) is read from the exam date instead", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-01T06:00:00Z"));
    const old = { ...base, daysToExam: 0 } as Dashboard;
    delete old.phase;
    delete old.examDate;
    delete old.examLabel;
    delete old.result;
    renderDashboard(old);
    const h = await hero();
    expect(within(h).queryByText(/CAT is today/)).not.toBeInTheDocument();
    expect(within(h).getByText("CAT done on 29 Nov 2026")).toBeInTheDocument();
  });
});

describe("resolvePhase", () => {
  it("trusts the server, else derives from the exam date in India time", () => {
    expect(resolvePhase({ phase: "exam_day", profile: null }).phase).toBe("exam_day");
    const p = { profile: { ...profile } };
    expect(resolvePhase(p, "2026-11-28").phase).toBe("preparing");
    expect(resolvePhase(p, "2026-11-29").phase).toBe("exam_day");
    expect(resolvePhase(p, "2026-11-30").phase).toBe("awaiting_result");
    expect(resolvePhase({ profile: null }, "2026-11-30").phase).toBe("preparing");
    // 20:00 UTC on 29 Nov is already 30 Nov in India.
    expect(todayIst(Date.parse("2026-11-29T20:00:00Z"))).toBe("2026-11-30");
  });
});
