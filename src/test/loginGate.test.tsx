import { afterEach, describe, expect, it, vi } from "vitest";
const captureLeadFromUser = vi.hoisted(() => vi.fn());
vi.mock("@/api/leads", async (original) => ({ ...(await original<typeof import("@/api/leads")>()), captureLeadFromUser }));
import { act, fireEvent, render, screen } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { useAuthStore } from "@/store/AuthStore";
import LoginGate from "@/components/leads/LoginGate";
import Cat2026AnswerKey from "@/pages/mba-public/Cat2026AnswerKey";
import CatPercentilePredictor from "@/pages/mba-public/CatPercentilePredictor";

/**
 * Free tools: pages are open to read, results need a free login (30 Nov 2026).
 * The lock opens the login dialog and saves the search for the login lead.
 */

vi.mock("@/components/leads/QuickLeadForm", () => ({ default: () => <div data-testid="quick-lead-form" /> }));
// Made-up answers: the real ones are only in the API (never in this public repository).
const answerKeyGet = vi.hoisted(() =>
  vi.fn(async () => ({
    data: {
      id: "cat-2026",
      exam: "CAT",
      updated: "2026-12-07",
      answers: {
        "s1-va-01": { answer: "TEST ANSWER ONE", solution: "Test solution one." },
        "s1-qa-01": { answer: "TEST ANSWER TWO", solution: "Test solution two." },
      },
    },
  })),
);
vi.mock("@/api/procounselApi", () => ({ procounselApi: { get: answerKeyGet } }));

function renderPage(node: React.ReactNode) {
  return render(
    <HelmetProvider>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <MemoryRouter>{node}</MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

afterEach(() => {
  useAuthStore.setState({ isAuthenticated: false, isLoginToggle: false, role: null, userId: null, returnToPath: null });
  localStorage.clear();
  captureLeadFromUser.mockClear();
});

describe("LoginGate", () => {
  it("signed out: hides the result, opens login and saves the search; signed in: shows it", () => {
    useAuthStore.setState({ isAuthenticated: false, isLoginToggle: false });
    render(
      <LoginGate tool="test_tool" search={{ exam: "CAT", tool: "Test", summary: "score 90" }} button="Log in to see it">
        <p>secret result</p>
      </LoginGate>,
    );
    expect(screen.getByText("secret result").closest("[aria-hidden]")).not.toBeNull();
    expect(JSON.parse(localStorage.getItem("pc_predictor_search") || "null")).toMatchObject({ exam: "CAT", summary: "score 90" });
    fireEvent.click(screen.getByRole("button", { name: "Log in to see it" }));
    expect(useAuthStore.getState().isLoginToggle).toBe(true);

    act(() => useAuthStore.setState({ isAuthenticated: true, isLoginToggle: false }));
    expect(screen.queryByRole("button", { name: "Log in to see it" })).not.toBeInTheDocument();
    expect(screen.getByText("secret result").closest("[aria-hidden]")).toBeNull();
  });

  it("opening login from a lock clears leftovers that would send the student elsewhere or skip onboarding", () => {
    useAuthStore.setState({ returnToPath: "/mba/mocks", isCounselorSignupFlow: true, skipOnboardingForPromo: true, isLoginToggle: false });
    render(
      <LoginGate tool="test_tool" button="Log in to see it">
        <p>r</p>
      </LoginGate>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Log in to see it" }));
    const s = useAuthStore.getState();
    expect(s.returnToPath).toBeNull();
    expect(s.isCounselorSignupFlow).toBe(false);
    expect(s.skipOnboardingForPromo).toBe(false);
    expect(s.isLoginToggle).toBe(true);
  });

  it("a signed-in student's tool use updates their lead once, and the stored search is then forgotten", () => {
    useAuthStore.setState({ isAuthenticated: true, role: "mbaStudent" as never, userId: "9876543210" });
    const search = { exam: "CAT", tool: "Percentile Predictor", summary: "score 90" };
    const { rerender } = render(
      <LoginGate tool="t" search={search}>
        <p>result</p>
      </LoginGate>,
    );
    expect(screen.queryByRole("button", { name: /log in/i })).not.toBeInTheDocument();
    expect(captureLeadFromUser).toHaveBeenCalledTimes(1);
    const [, phone, opts] = captureLeadFromUser.mock.calls[0] as unknown[];
    expect(phone).toBe("9876543210");
    expect(opts).toEqual({ update: true });
    expect(localStorage.getItem("pc_predictor_search")).toBeNull();
    rerender(
      <LoginGate tool="t" search={search}>
        <p>result</p>
      </LoginGate>,
    );
    expect(captureLeadFromUser).toHaveBeenCalledTimes(1);
  });

  it("a counsellor using a tool is not filed as a student lead", () => {
    useAuthStore.setState({ isAuthenticated: true, role: "counselor" as never, userId: "9876543210" });
    render(
      <LoginGate tool="t" search={{ exam: "CAT", tool: "x", summary: "y" }}>
        <p>result</p>
      </LoginGate>,
    );
    expect(captureLeadFromUser).not.toHaveBeenCalled();
  });

  it("an `unlocked` gate shows the result without login", () => {
    render(
      <LoginGate tool="test_tool" unlocked>
        <p>already a lead</p>
      </LoginGate>,
    );
    expect(screen.queryByRole("button", { name: /log in/i })).not.toBeInTheDocument();
  });
});

describe("CAT 2026 answer key", () => {
  it("locks every answer until login, then fetches them from the API; questions stay readable", async () => {
    answerKeyGet.mockClear();
    renderPage(<Cat2026AnswerKey />);
    // Signed out: no answer is in the page at all and none is requested, but the questions are there.
    expect(screen.queryByText(/^Answer:/)).not.toBeInTheDocument();
    expect(screen.getByText(/four-digit natural number in which the digits 4 and 7/)).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Log in free to see the answer and solution" })).toHaveLength(25);
    expect(answerKeyGet).not.toHaveBeenCalled();

    act(() => useAuthStore.setState({ isAuthenticated: true }));
    expect(await screen.findByText("Answer: TEST ANSWER ONE")).toBeInTheDocument();
    expect(screen.getByText("Answer: TEST ANSWER TWO")).toBeInTheDocument();
    expect(answerKeyGet).toHaveBeenCalledTimes(1);
    expect(answerKeyGet).toHaveBeenCalledWith("/mba/answer-keys/cat-2026");
    // A question the API has no answer for yet says so instead of showing nothing.
    expect(screen.getAllByText(/Our answer to this question is being checked/)).toHaveLength(23);
    expect(screen.queryByRole("button", { name: "Log in free to see the answer and solution" })).not.toBeInTheDocument();
  });

  it("the answers are not in the page's code", async () => {
    const content = await import("@/content/cat2026AnswerKey");
    for (const q of [...content.SLOT_1_QUESTIONS, ...content.SLOT_2_EXTRA_QUESTIONS]) {
      expect(Object.keys(q)).not.toContain("answer");
      expect(Object.keys(q)).not.toContain("solution");
    }
  });
});

describe("CAT percentile predictor", () => {
  it("locks the estimate until login and keeps the scores for the lead", () => {
    Element.prototype.scrollIntoView = vi.fn();
    renderPage(<CatPercentilePredictor />);
    fireEvent.change(screen.getByLabelText(/VARC score/), { target: { value: "38" } });
    fireEvent.change(screen.getByLabelText(/DILR score/), { target: { value: "28" } });
    fireEvent.change(screen.getByLabelText(/QA score/), { target: { value: "24" } });
    fireEvent.click(screen.getByRole("button", { name: "Predict my percentile" }));

    expect(screen.getByRole("button", { name: "Log in to see my percentile" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Your estimated CAT 2026 percentile" })).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("pc_predictor_search") || "null")).toMatchObject({
      exam: "CAT",
      tool: "Percentile Predictor",
    });
    expect(localStorage.getItem("pc_predictor_search")).toContain("score 90");

    act(() => useAuthStore.setState({ isAuthenticated: true }));
    expect(screen.getByRole("heading", { name: "Your estimated CAT 2026 percentile" })).toBeInTheDocument();
    expect(screen.getByText(/98\.6 to 99\.25 percentile/)).toBeInTheDocument();
  });
});
