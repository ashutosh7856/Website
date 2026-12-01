import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { mbaApi, type MbaDashboard as Dashboard, type MbaProfile } from "@/api/mba";
import { mbaInsightsApi } from "@/api/mbaInsights";
import { mbaApplicationsApi, type Application } from "@/api/mbaApplications";
import { mbaExamUpdatesApi } from "@/api/mbaExamUpdates";
import { plannerApi } from "@/api/mbaPlanner";
import { interviewAnswersApi, type AnswersResponse, type AnswerSet } from "@/api/mbaInterviewAnswers";
import { liveInterviewApi } from "@/api/mbaLiveInterview";
import type { MbaShellContext } from "@/lib/mbaShellContext";
import { navItemsFor } from "@/lib/mbaNav";
import { candidateFromProfile, eligibilityInputFromProfile, workChoice } from "@/lib/mbaCandidateProfile";
import { catSeasonYear, catYearFor, currentCatResult, detailsDraftFrom, detailsFrom, isEarlierCat } from "@/lib/mbaProfileDetails";
import MbaDashboard from "@/pages/mba/MbaDashboard";
import MbaGdpiTmay from "@/pages/mba/MbaGdpiTmay";
import MbaLiveInterview from "@/pages/mba/MbaLiveInterview";
import ApplicationOutcome from "@/components/mba/ApplicationOutcome";
import ProfileForm from "@/components/mba/ProfileForm";

/** After CAT: the season home by phase, result entry, Profile 2.0, nav order, TMAY builder, interview dates. */

const profile: MbaProfile = {
  userId: "u1",
  targetExam: "cat",
  examDate: "2026-11-29",
  currentLevel: "intermediate",
  weeklyStudyHours: 10,
  studyDays: [1, 2],
  createdAt: "",
  updatedAt: "",
};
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
  interviews: [],
  applications: { shortlisted: 0, applied: 0, calls: 0, interviewsDone: 0, admits: 0, waitlists: 0 },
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
    { kind: "tmay", title: "Build 'Tell me about yourself'", detail: "60 to 90 seconds.", href: "/mba/gdpi/tmay" },
  ],
  streak: { current: 0, lastActiveDate: null },
};

function wrap(path: string, routes: ReactNode, context: MbaShellContext = { profile, firstName: "Asha", phone: null }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route element={<Outlet context={context} />}>{routes}</Route>
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  vi.restoreAllMocks();
  vi.spyOn(mbaInsightsApi, "getInsights").mockResolvedValue({ topics: [], weakTopics: [], lowEvidenceCount: 0, trend: [], rules: { minAttempts: 8, weakBelow: 0.6, strongFrom: 0.8 } });
  vi.spyOn(mbaApplicationsApi, "getCounsellorRequests").mockResolvedValue({ requests: [] } as never);
  vi.spyOn(mbaExamUpdatesApi, "getMine").mockResolvedValue({ exams: ["cat"], updates: [] } as never);
  vi.spyOn(plannerApi, "getPlan").mockRejectedValue(new Error("not needed"));
});

const renderDashboard = (data: Dashboard, context?: MbaShellContext) => {
  vi.spyOn(mbaApi, "getDashboard").mockResolvedValue(data);
  return wrap("/mba/dashboard", <Route path="/mba/dashboard" element={<MbaDashboard />} />, context);
};

const stepper = async () => screen.findByRole("navigation", { name: "Your admission season" });

describe("post-exam home by phase", () => {
  it("waiting for results: the step, three priorities, the result prompt and a counsellor for shortlisting", async () => {
    renderDashboard(base);
    const steps = await stepper();
    expect(within(steps).getByText("Waiting for results").closest("li")).toHaveAttribute("aria-current", "step");
    const now = screen.getByRole("heading", { name: "What matters now" }).closest("section")!;
    expect(within(now).getAllByRole("link")).toHaveLength(3);
    expect(within(now).getByRole("link", { name: /Build 'Tell me about yourself'/ })).toHaveAttribute("href", "/mba/gdpi/tmay");
    const card = screen.getByRole("heading", { name: "Got your scorecard? Add your CAT result" }).closest("section")!;
    expect(within(card).getByText(/likely by the first week of January 2027 \(tentative\)/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Request a call/ })).toHaveAttribute("href", "/mba/shortlist?request=shortlisting#counsellor");
    // No practice drills: the camp card and section rings are gone for a CAT-only student.
    expect(screen.queryByRole("heading", { name: "Ridge", level: 2 })).not.toBeInTheDocument();
  });

  it("calls: the entered percentile in the hero and a summary card; counsellor for applications", async () => {
    const withResult = { ...profile, catResult: { overall: 97.5, varc: 95.1, dilr: null, qa: 98.2, year: 2026 } };
    renderDashboard({
      ...base,
      phase: "calls",
      profile: withResult,
      priorities: [
        { kind: "check_eligibility", title: "Check IIM minimums for 97.5 percentile", detail: "x", href: "/mba/colleges" },
        { kind: "track_applications", title: "Track applications and calls", detail: "x", href: "/mba/shortlist" },
        { kind: "tmay", title: "Build 'Tell me about yourself'", detail: "x", href: "/mba/gdpi/tmay" },
      ],
    }, { profile: withResult, firstName: "Asha", phone: null });
    const steps = await stepper();
    expect(within(steps).getByText("Calls").closest("li")).toHaveAttribute("aria-current", "step");
    expect(within(steps).getByText("(done)", { exact: false })).toBeInTheDocument();
    const hero = screen.getByRole("heading", { name: "Road to IIM" }).closest("section")!;
    expect(within(hero).getByText("97.5 percentile")).toBeInTheDocument();
    expect(within(hero).getByRole("link", { name: /Check IIM minimums/ })).toHaveAttribute("href", "/mba/colleges");
    const card = screen.getByRole("heading", { name: "Your CAT 2026 result" }).closest("section")!;
    expect(within(card).getByText("98.2")).toBeInTheDocument();
    expect(within(card).getByText("—")).toBeInTheDocument(); // DILR not entered
    expect(screen.getByRole("link", { name: /Request a call/ })).toHaveAttribute("href", "/mba/shortlist?request=applications#counsellor");
  });

  it("interviews: the next interview in the hero, the list, and a counsellor mock interview", async () => {
    renderDashboard({
      ...base,
      phase: "interviews",
      interviews: [{ slug: "iim-test", name: "IIM Test", date: "2027-02-01", daysLeft: 12 }],
    });
    await stepper();
    const hero = screen.getByRole("heading", { name: "Road to IIM" }).closest("section")!;
    expect(within(hero).getByText("IIM Test: in 12 days")).toBeInTheDocument();
    expect(within(hero).getByRole("link", { name: /Rehearse 'Tell me about yourself'/ })).toHaveAttribute("href", "/mba/gdpi/tmay");
    const list = screen.getByRole("heading", { name: "Upcoming interviews" }).closest("section")!;
    expect(within(list).getByText("IIM Test")).toBeInTheDocument();
    expect(within(list).getByText("12 days")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Book a mock interview/ })).toHaveAttribute("href", "/mba/shortlist?request=mock_interview#counsellor");
  });

  it("interviews with a date passed and not marked done: asks how it went, not for a date", async () => {
    renderDashboard({
      ...base,
      phase: "interviews",
      interviews: [],
      applications: { ...base.applications!, calls: 1, interviewsToMark: 1 },
    });
    await stepper();
    const hero = screen.getByRole("heading", { name: "Road to IIM" }).closest("section")!;
    expect(within(hero).getByText("How did your interview go?")).toBeInTheDocument();
    expect(within(hero).queryByText("Interviews ahead")).not.toBeInTheDocument();
    expect(within(hero).queryByText(/Add each interview date/)).not.toBeInTheDocument();
  });

  it("interviews with calls that have no date yet: asks for the dates", async () => {
    renderDashboard({ ...base, phase: "interviews", interviews: [], applications: { ...base.applications!, calls: 1 } });
    await stepper();
    expect(screen.getByText("Interviews ahead")).toBeInTheDocument();
  });

  it("decisions: admits counted, last step current", async () => {
    renderDashboard({ ...base, phase: "decisions", applications: { ...base.applications!, admits: 1 } });
    const steps = await stepper();
    expect(within(steps).getByText("Decisions").closest("li")).toHaveAttribute("aria-current", "step");
    expect(screen.getByText("1 admit so far")).toBeInTheDocument();
  });

  it("once results are out, the result card shows in any phase until it is entered", async () => {
    renderDashboard({ ...base, phase: "interviews", result: { ...RESULT, declared: true } });
    expect(await screen.findByRole("heading", { name: "CAT results are out: add yours" })).toBeInTheDocument();
  });

  it("students also writing other exams keep their practice numbers below", async () => {
    const multi = { ...profile, targetExams: ["cat" as const, "xat" as const] };
    renderDashboard({ ...base, profile: multi }, { profile: multi, firstName: null, phone: null });
    expect(await screen.findByRole("heading", { name: "Still writing XAT?" })).toBeInTheDocument();
  });

  it("an active counsellor request is shown instead of a second request button", async () => {
    vi.spyOn(mbaApplicationsApi, "getCounsellorRequests").mockResolvedValue({
      requests: [{ id: "r1", status: "new", counsellorName: "Priya S", topic: "shortlisting" }],
    } as never);
    renderDashboard(base);
    expect(await screen.findByText(/Priya S is your counsellor/)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Request a call/ })).not.toBeInTheDocument();
  });
});

describe("result day", () => {
  it("saves the percentiles once with PATCH /me/profile", async () => {
    const patch = vi.spyOn(mbaApi, "patchProfile").mockResolvedValue({ ...profile, catResult: { overall: 97.82, qa: 99.1, year: 2026 } });
    renderDashboard({ ...base, result: { ...RESULT, declared: true, declaredSourceUrl: "https://iimcat.ac.in/" } });
    const user = userEvent.setup();
    const card = (await screen.findByRole("heading", { name: "CAT results are out: add yours" })).closest("section")!;
    await user.type(within(card).getByLabelText("VARC"), "90");
    await user.click(within(card).getByRole("button", { name: "Save my result" }));
    expect(within(card).getByText("Enter your overall percentile too.")).toBeInTheDocument();
    expect(patch).not.toHaveBeenCalled();
    await user.clear(within(card).getByLabelText("VARC"));
    await user.type(within(card).getByLabelText("Overall percentile"), "97.82");
    await user.type(within(card).getByLabelText("QA"), "99.1");
    await user.click(within(card).getByRole("button", { name: "Save my result" }));
    await waitFor(() => expect(patch).toHaveBeenCalled());
    expect(patch.mock.calls[0][0]).toEqual({ catResult: { overall: 97.82, varc: null, dilr: null, qa: 99.1, year: 2026 } });
    expect(await within(card).findByText(/Saved\./)).toBeInTheDocument();
  });

  it("a result saved for an earlier CAT asks for this season's, starting blank", async () => {
    const retake = { ...profile, examDate: "2027-11-28", catResult: { overall: 91, varc: 88, year: 2026 } };
    const patch = vi.spyOn(mbaApi, "patchProfile").mockResolvedValue({ ...retake, catResult: { overall: 98, year: 2027 } });
    renderDashboard(
      { ...base, profile: retake, examDate: "2027-11-28", result: { ...RESULT, declared: true } },
      { profile: retake, firstName: null, phone: null },
    );
    const card = (await screen.findByRole("heading", { name: "CAT results are out: add yours" })).closest("section")!;
    expect(within(card).getByText(/Your saved result is for CAT 2026\./)).toBeInTheDocument();
    expect(within(card).getByLabelText("Overall percentile")).toHaveValue("");
    // The hero does not show last year's percentile as this season's.
    expect(screen.queryByText("91 percentile")).not.toBeInTheDocument();
    const user = userEvent.setup();
    await user.type(within(card).getByLabelText("Overall percentile"), "98");
    await user.click(within(card).getByRole("button", { name: "Save my result" }));
    await waitFor(() => expect(patch).toHaveBeenCalled());
    expect(patch.mock.calls[0][0]).toEqual({ catResult: { overall: 98, varc: null, dilr: null, qa: null, year: 2027 } });
  });

  it("stores the CAT year of the season, not the year of a January exam", async () => {
    const xat = { ...profile, examDate: "2027-01-04" };
    const patch = vi.spyOn(mbaApi, "patchProfile").mockResolvedValue({ ...xat, catResult: { overall: 97, year: 2026 } });
    renderDashboard({ ...base, profile: xat, examDate: "2027-01-04", examLabel: "your exam", result: null }, { profile: xat, firstName: null, phone: null });
    const card = (await screen.findByRole("heading", { name: "Got your scorecard? Add your CAT result" })).closest("section")!;
    const user = userEvent.setup();
    await user.type(within(card).getByLabelText("Overall percentile"), "97");
    await user.click(within(card).getByRole("button", { name: "Save my result" }));
    await waitFor(() => expect(patch).toHaveBeenCalled());
    expect(patch.mock.calls[0][0]).toMatchObject({ catResult: { overall: 97, year: 2026 } });
  });
});

describe("Profile 2.0 helpers", () => {
  it("works out the CAT year of the season and spots an earlier CAT's result", () => {
    expect(catSeasonYear("2026-11-29")).toBe(2026);
    expect(catSeasonYear("2027-01-04")).toBe(2026);
    expect(catSeasonYear("2026-12-14")).toBe(2026);
    expect(catSeasonYear(null)).toBeNull();
    expect(isEarlierCat({ overall: 90, year: 2026 }, "2027-11-28")).toBe(true);
    expect(isEarlierCat({ overall: 90, year: 2026 }, "2027-01-04")).toBe(false);
    expect(isEarlierCat({ overall: 90 }, "2027-11-28")).toBe(false);
    expect(currentCatResult({ ...profile, catResult: { overall: 90, year: 2025 } }, "2026-11-29")).toBeNull();
    // The profile form keeps the stored year while the percentiles are unchanged, else uses the season's CAT.
    const p = { ...profile, examDate: "2027-11-28", catResult: { overall: 90, varc: 85, year: 2026 } };
    expect(catYearFor(p, detailsDraftFrom(p), p.examDate)).toBe(2026);
    expect(catYearFor(p, { ...detailsDraftFrom(p), overall: "95" }, p.examDate)).toBe(2027);
    expect(catYearFor(null, { ...detailsDraftFrom(null), overall: "95" }, "2027-01-04")).toBe(2026);
  });


  it("names a call predictor can prefill from", () => {
    const p = { ...profile, catResult: { overall: 99.1, varc: 98, year: 2026 }, workExMonths: 20, category: "EWS" as const, gender: "Female" as const };
    expect(candidateFromProfile(p)).toEqual({
      overall: 99.1, varc: 98, dilr: null, qa: null, catYear: 2026, class10Percent: null, class12Percent: null,
      graduationPercent: null, graduationDiscipline: null, workExMonths: 20, category: "EWS", gender: "Female", pwd: null,
    });
    expect(eligibilityInputFromProfile(p)).toEqual({ category: "EWS", pwd: false, overall: 99.1, gender: "Female", varc: 98 });
    expect(eligibilityInputFromProfile(profile)).toBeNull();
    expect([0, 5, 12, 13, 30, 61].map(workChoice)).toEqual([0, 6, 6, 18, 36, 72]);
  });

  it("validates the form and clears blanks", () => {
    const bad = detailsFrom({ ...detailsDraftFrom(null), class10: "101", workMonths: "2.5" }, 2026);
    expect(bad.details).toBeUndefined();
    expect(bad.errors).toMatchObject({ class10: expect.any(String), workMonths: expect.any(String) });
    const ok = detailsFrom({ ...detailsDraftFrom(null), overall: "95.555", discipline: "commerce", pwd: "no" }, 2026);
    expect(ok.details).toMatchObject({ catResult: { overall: 95.56, year: 2026 }, graduationDiscipline: "commerce", pwd: false, category: null });
  });

  it("the profile form sends the background with the onboarding answers", async () => {
    const put = vi.spyOn(mbaApi, "putProfile").mockImplementation(async (b) => ({ ...profile, ...b }) as MbaProfile);
    wrap("/p", <Route path="/p" element={<ProfileForm initial={profile} submitLabel="Save changes" />} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /Your background and CAT result/ }));
    await user.type(screen.getByLabelText("Work experience (months)"), "26");
    await user.selectOptions(screen.getByLabelText("Degree"), "engineering");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(put).toHaveBeenCalled());
    expect(put.mock.calls[0][0]).toMatchObject({ currentLevel: "intermediate", workExMonths: 26, graduationDiscipline: "engineering", catResult: null });
    // Category, gender and PwD go to a counsellor only with their own tick, off by default.
    expect(put.mock.calls[0][0]).toMatchObject({ shareCategoryWithCounsellor: false });
  });

  it("asks separately before a counsellor may see category, gender and PwD", async () => {
    const put = vi.spyOn(mbaApi, "putProfile").mockImplementation(async (b) => ({ ...profile, ...b }) as MbaProfile);
    wrap("/p", <Route path="/p" element={<ProfileForm initial={profile} submitLabel="Save changes" detailsOpen />} />);
    const user = userEvent.setup();
    expect(screen.getByText(/The AI never sees them/)).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText("Category"), "EWS");
    await user.click(screen.getByRole("checkbox", { name: /Let my counsellor see my category, gender and PwD/ }));
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(put).toHaveBeenCalled());
    expect(put.mock.calls[0][0]).toMatchObject({ category: "EWS", shareCategoryWithCounsellor: true });
    expect(detailsDraftFrom({ ...profile, shareCategoryWithCounsellor: true }).shareCategory).toBe(true);
  });
});

describe("nav after the exam", () => {
  it("puts interview prep right under the dashboard, same items", () => {
    const before = navItemsFor(false).map((i) => i.key);
    const after = navItemsFor(true).map((i) => i.key);
    expect(after.slice(0, 3)).toEqual(["dashboard", "gdpi", "shortlist"]);
    expect([...after].sort()).toEqual([...before].sort());
    expect(before.indexOf("gdpi")).toBeGreaterThan(5);
  });
});

describe("interview dates", () => {
  const app: Application = {
    slug: "iim-test", name: "IIM Test", shortName: "IIM Test", status: "applied", deadline: null, notes: null,
    createdAt: "", updatedAt: "", officialDates: null, effectiveDeadline: null, deadlineSource: null, checklist: [],
    progress: { done: 0, total: 0 },
    outcome: { applied: { date: null }, shortlisted: { date: null, interviewDate: null }, interviewDone: null, result: null, decision: null, updatedAt: null },
  };

  it("accepts an upcoming interview date and sends it with the call", async () => {
    const put = vi.spyOn(mbaApplicationsApi, "putOutcome").mockImplementation(async (_slug, outcome) => ({ ...app, outcome: { ...outcome, updatedAt: null } }));
    wrap("/s", <Route path="/s" element={<ApplicationOutcome app={app} />} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /Admission progress/ }));
    const input = screen.getByLabelText("Interview date (can be upcoming)") as HTMLInputElement;
    const today = new Date(Date.now() + 5.5 * 3_600_000).toISOString().slice(0, 10);
    expect(input.max > today).toBe(true);
    const future = new Date(Date.now() + 5.5 * 3_600_000 + 30 * 86_400_000).toISOString().slice(0, 10);
    await user.type(input, future);
    await user.click(screen.getByRole("button", { name: "Save progress" }));
    await waitFor(() => expect(put).toHaveBeenCalled());
    expect(put.mock.calls[0][1].shortlisted).toEqual({ date: null, interviewDate: future });
    // Stage dates themselves still stop at today.
    expect((screen.getByLabelText("Applied date (optional)") as HTMLInputElement).max).toBe(today);
  });
});

const tmaySet = (over: Partial<AnswerSet> = {}): AnswerSet => ({
  kind: "tmay", label: "Tell me about yourself", notes: null, versions: [], rehearsals: [], updatedAt: null, ...over,
});
const answers = (tmay: AnswerSet, profileFieldsUsed = ["graduationDiscipline"]): AnswersResponse => ({
  items: [tmay, { ...tmaySet(), kind: "why_mba", label: "Why MBA" }],
  lengthGuide: { wordsPerMinute: 140, minSeconds: 60, maxSeconds: 90 },
  profileFieldsUsed,
  remainingToday: 12,
});
const DRAFT = Array.from({ length: 16 }, () => "I studied commerce at [your college] and worked in audit.").join(" ");

describe("/mba/gdpi/tmay", () => {
  it("drafts with AI, flags the gaps, checks the length and saves an edit as a version", async () => {
    vi.spyOn(interviewAnswersApi, "list").mockResolvedValue(answers(tmaySet()));
    const version = {
      id: "v1", text: DRAFT, source: "ai" as const, basedOn: null, createdAt: "2026-12-01T10:00:00Z",
      length: { words: 144, estimatedSeconds: 62, status: "ok" as const }, placeholders: ["[your college]"],
    };
    const draft = vi.spyOn(interviewAnswersApi, "draft").mockResolvedValue({ set: tmaySet({ versions: [version], notes: "Audit" }), version, remainingToday: 11 });
    const save = vi.spyOn(interviewAnswersApi, "saveVersion").mockImplementation(async (_k, text) =>
      tmaySet({ versions: [{ ...version, id: "v2", text, source: "edited", basedOn: "v1", placeholders: [] }, version] }),
    );
    wrap("/mba/gdpi/tmay", <Route path="/mba/gdpi/tmay" element={<MbaGdpiTmay />} />);
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText(/A few lines in your own words/), "Audit");
    await user.click(screen.getByRole("button", { name: /Draft with AI/ }));
    expect(draft).toHaveBeenCalledWith("tmay", "Audit");
    const editor = await screen.findByLabelText("Your answer");
    expect(editor).toHaveValue(DRAFT);
    expect(screen.getByText(/Fill in this gap with your own details/)).toBeInTheDocument();
    expect(screen.getByRole("meter", { name: /160 words, about 69 seconds; aim for 60 to 90/ })).toBeInTheDocument();
    expect(screen.getAllByText(/Good length/).length).toBeGreaterThan(0);
    // Edit: fill the gap and save a version.
    await user.clear(editor);
    await user.type(editor, "I studied commerce at SRCC and spent two years in audit at a Big Four firm.");
    expect(screen.getByText(/A little short/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Save as a version" }));
    await waitFor(() => expect(save).toHaveBeenCalledWith("tmay", "I studied commerce at SRCC and spent two years in audit at a Big Four firm.", "v1"));
    expect(await screen.findByText("Saved as a new version.")).toBeInTheDocument();
    const history = screen.getByRole("heading", { name: /Your versions/ }).closest("section")!;
    expect(within(history).getAllByRole("listitem")).toHaveLength(2);
  });

  it("asks for profile details when a draft would have nothing to start from", async () => {
    vi.spyOn(interviewAnswersApi, "list").mockResolvedValue(answers(tmaySet(), []));
    wrap("/mba/gdpi/tmay?kind=why_mba", <Route path="/mba/gdpi/tmay" element={<MbaGdpiTmay />} />);
    expect(await screen.findByRole("link", { name: "Profile" })).toHaveAttribute("href", "/mba/profile#background");
    expect(screen.getByRole("tab", { name: "Why MBA" })).toHaveAttribute("aria-selected", "true");
  });
});

describe("live interview setup is prefilled", () => {
  it("uses the profile's degree and work experience and the saved TMAY", async () => {
    const tmayText = "I studied commerce and spent twenty months in audit.";
    vi.spyOn(interviewAnswersApi, "list").mockResolvedValue(
      answers(tmaySet({ versions: [{ id: "v1", text: tmayText, source: "edited", basedOn: null, createdAt: "", length: { words: 9, estimatedSeconds: 4, status: "short" }, placeholders: [] }] })),
    );
    const create = vi.spyOn(liveInterviewApi, "create").mockRejectedValue(new Error("stop here"));
    const p = { ...profile, graduationDiscipline: "commerce" as const, workExMonths: 20 };
    wrap("/mba/gdpi/live", <Route path="/mba/gdpi/live" element={<MbaLiveInterview />} />, { profile: p, firstName: null, phone: null });
    expect(await screen.findByText(/Filled in from your profile/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Commerce" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "1–2 years" })).toHaveAttribute("aria-pressed", "true");
    await waitFor(() => expect(screen.getByPlaceholderText(/B.Com from Nagpur/)).toHaveValue(tmayText));
    await userEvent.setup().click(screen.getByRole("button", { name: "Start the interview" }));
    expect(create.mock.calls[0][0]).toMatchObject({ background: "commerce", workMonths: 18, about: tmayText });
  });
});
