import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { PARTNER_LINKS_QUERY_KEY } from "@/lib/partnerLinks";
import { useAuthStore } from "@/store/AuthStore";
import IimCallPredictor from "@/pages/mba-public/IimCallPredictor";
import IimShortlistingCriteria from "@/pages/mba-public/IimShortlistingCriteria";
import IimShortlistingCollege from "@/pages/mba-public/IimShortlistingCollege";
import { MBA_PATHS, shortlistingPath } from "@/lib/mbaRoutes.mjs";

/**
 * The IIM call predictor: the form, the formulas and the FAQs are public (and
 * prerendered); the result needs a free login and carries the profile to the lead.
 */

vi.mock("@/components/leads/QuickLeadForm", () => ({ default: () => <div data-testid="quick-lead-form" /> }));

function renderAt(path: string) {
  // The partner strip at the top reads the partner list: the bundled one here (no network).
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(PARTNER_LINKS_QUERY_KEY, []);
  return render(
    <QueryClientProvider client={client}>
      <HelmetProvider>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/iim-call-predictor" element={<IimCallPredictor />} />
            <Route path="/mba-resources/iim-shortlisting-criteria" element={<IimShortlistingCriteria />} />
            <Route path="/mba-colleges/:slug/shortlisting-criteria" element={<IimShortlistingCollege />} />
            <Route path="/mba-colleges/:slug" element={<div data-testid="profile">profile</div>} />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>
    </QueryClientProvider>,
  );
}

afterEach(() => {
  useAuthStore.setState({ isAuthenticated: false, isLoginToggle: false, role: null, userId: null });
  localStorage.clear();
});

function fillAndSubmit() {
  const type = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
  type(/^Overall percentile/, "99");
  type(/^VARC percentile/, "98");
  type(/^DILR percentile/, "98");
  type(/^QA percentile/, "98");
  fireEvent.change(screen.getByLabelText(/^Gender/), { target: { value: "Male" } });
  type(/^Class 10 %/, "92");
  type(/^Class 12 %/, "85");
  type(/^Graduation %/, "75");
  fireEvent.change(screen.getByLabelText(/^Graduation discipline/), { target: { value: "engineering" } });
  type(/^Work experience/, "24");
  fireEvent.click(screen.getByRole("button", { name: "Predict my IIM calls" }));
}

describe("IIM call predictor", () => {
  it("public before any input: method, weights table and FAQs; no result", () => {
    renderAt(MBA_PATHS.callPredictor);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("IIM Call Predictor");
    expect(screen.getByText("Free tool · estimate")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "How is the estimate worked out?" })).toBeInTheDocument();
    expect(screen.getByRole("table", { name: "IIM shortlisting score weights" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Frequently asked questions" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Your estimate, IIM by IIM" })).not.toBeInTheDocument();
  }, 30_000);

  it("validates the form and names what is missing", () => {
    renderAt(MBA_PATHS.callPredictor);
    fireEvent.click(screen.getByRole("button", { name: "Predict my IIM calls" }));
    expect(screen.getByText("Enter your overall percentile.")).toBeInTheDocument();
    expect(screen.getByText(/Choose your gender/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Log in to see my IIM calls" })).not.toBeInTheDocument();
  }, 30_000);

  it("signed out: the result is locked and the profile is saved for the lead; signed in: the result opens", () => {
    Element.prototype.scrollIntoView = vi.fn();
    renderAt(MBA_PATHS.callPredictor);
    fillAndSubmit();

    expect(screen.getByRole("button", { name: "Log in to see my IIM calls" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Your estimate, IIM by IIM" })).not.toBeInTheDocument();
    const saved = JSON.parse(localStorage.getItem("pc_predictor_search") || "null");
    expect(saved).toMatchObject({ exam: "CAT", tool: "IIM Call Predictor" });
    expect(saved.summary).toMatch(/^CAT 99 %ile .* → clears official minimums at \d+ of 21 IIMs \(estimate\)$/);

    act(() => useAuthStore.setState({ isAuthenticated: true }));
    expect(screen.getByRole("heading", { name: "Your estimate, IIM by IIM" })).toBeInTheDocument();
    // IIM Ahmedabad: 65 × 0.99 + 35 × 25.6 / 38
    expect(screen.getByText("87.93 / 100")).toBeInTheDocument();
    expect(screen.getAllByText(/Not computable from your figures/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/publishes no weights/).length).toBe(3);
    // NIRF order, each with its rank; never sorted by the margin over a minimum.
    const names = Array.from(document.querySelectorAll("#result ol > li > div:first-child a")).map((a) => a.textContent);
    expect(names.slice(0, 3)).toEqual(["IIM Ahmedabad", "IIM Bangalore", "IIM Kozhikode"]);
    expect(screen.getByText(/NIRF 2025 rank 1$/)).toBeInTheDocument();
    expect(screen.getByText(/IIMs are listed in NIRF 2025 Management rank order, not by your chances/)).toBeInTheDocument();
  }, 30_000);
});

describe("IIM shortlisting criteria pages", () => {
  it("the hub compares every IIM with its source", () => {
    renderAt(MBA_PATHS.shortlistingCriteria);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("IIM Shortlisting Criteria for CAT 2026");
    const table = screen.getByRole("table", { name: "IIM shortlisting composite score weights" });
    expect(table.querySelectorAll("tbody tr")).toHaveLength(21);
    expect(table.querySelectorAll('a[href^="http"]').length).toBe(21);
  });

  it("an IIM page: formula, worked example, minimums, predictor link, source", async () => {
    renderAt(shortlistingPath("iim-ahmedabad"));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("IIM Ahmedabad Shortlisting Criteria");
    expect(screen.getByRole("table", { name: "IIM Ahmedabad shortlisting formula" })).toBeInTheDocument();
    expect(screen.getByText("86.09 out of 100")).toBeInTheDocument();
    expect(screen.getByRole("table", { name: "IIM Ahmedabad minimum CAT percentiles" })).toBeInTheDocument();
    const hrefs = Array.from(document.querySelectorAll("a[href]")).map((a) => a.getAttribute("href"));
    expect(hrefs).toContain(MBA_PATHS.callPredictor);
    expect(hrefs).toContain("https://www.iima.ac.in/sites/default/files/2026-09/AdmissionProcedure_PGP_1109_2026.pdf");
    await waitFor(() => expect(document.title).toBe("IIM Ahmedabad Shortlisting Criteria 2027-29 | ProCounsel"));
  });

  it("a page from last year's policy says so up front", () => {
    renderAt(shortlistingPath("iim-kozhikode"));
    expect(screen.getByText(/This is the 2026-28 policy \(CAT 2025\)/)).toBeInTheDocument();
    expect(screen.getAllByText("Not computable by a student").length).toBeGreaterThan(0);
  });

  it("an IIM with no published weights has no page: it goes to the profile", () => {
    renderAt(shortlistingPath("iim-nagpur"));
    expect(screen.getByTestId("profile")).toBeInTheDocument();
  });
});
