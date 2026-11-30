import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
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

function renderPage(node: React.ReactNode) {
  return render(
    <HelmetProvider>
      <MemoryRouter>{node}</MemoryRouter>
    </HelmetProvider>,
  );
}

afterEach(() => {
  useAuthStore.setState({ isAuthenticated: false, isLoginToggle: false });
  localStorage.clear();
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
  it("shows a few sample answers, locks the rest until login", () => {
    renderPage(<Cat2026AnswerKey />);
    // Sample answers stay open (Q1 of Number system: 22).
    expect(screen.getByText("Answer: B. 22")).toBeInTheDocument();
    // Later answers are not in the page at all while signed out.
    expect(screen.queryByText("Answer: B. 702")).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Log in free to see the answer and solution" }).length).toBeGreaterThan(10);

    act(() => useAuthStore.setState({ isAuthenticated: true }));
    expect(screen.getByText("Answer: B. 702")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Log in free to see the answer and solution" })).not.toBeInTheDocument();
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
