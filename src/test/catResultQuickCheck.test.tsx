import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import PercentileQuickCheck from "@/components/mba-public/PercentileQuickCheck";
import { bandFor } from "@/lib/percentileQuickCheck";
import Cat2026Result from "@/pages/mba-public/Cat2026Result";
import { overallRange } from "@/lib/mbaPublic";

vi.mock("@/components/leads/QuickLeadForm", () => ({ default: () => <div data-testid="quick-lead-form" /> }));

afterEach(() => cleanup());

function check(value: string, category = "General") {
  render(
    <MemoryRouter>
      <PercentileQuickCheck />
    </MemoryRouter>,
  );
  fireEvent.change(screen.getByLabelText("Overall percentile"), { target: { value } });
  fireEvent.change(screen.getByLabelText("Category"), { target: { value: category } });
  fireEvent.click(screen.getByRole("button", { name: "Check" }));
}

describe("CAT result-day percentile check", () => {
  it("100 percentile clears every IIM's General minimum", () => {
    check("100");
    const line = screen.getByText(/minimum cleared at \d+ of \d+ IIMs/);
    const [, cleared, total] = line.textContent!.match(/at (\d+) of (\d+)/)!;
    expect(Number(total)).toBeGreaterThan(10);
    expect(cleared).toBe(total);
  });

  it("a percentile under every minimum clears none", () => {
    const { min } = overallRange("General");
    check(String(Math.max(0, min - 1)));
    expect(screen.getByText(/minimum cleared at 0 of/)).toBeTruthy();
  });

  it("links to the full predictor with the percentile filled in", () => {
    check("91.42");
    const link = screen.getByRole("link", { name: "Check sectionals and every programme" });
    expect(link.getAttribute("href")).toBe("/cat-college-predictor?percentile=91.42");
  });

  it("rejects an out-of-range percentile", () => {
    check("140");
    expect(screen.getByText(/between 0 and 100/)).toBeTruthy();
    expect(screen.queryByText(/minimum cleared at/)).toBeNull();
  });

  it("picks the right colleges-at-percentile band", () => {
    expect(bandFor(92.3)).toBe(90);
    expect(bandFor(59)).toBeNull();
  });

  it("is on the CAT result page", () => {
    const client = new QueryClient();
    render(
      <HelmetProvider>
        <QueryClientProvider client={client}>
          <MemoryRouter>
            <Cat2026Result />
          </MemoryRouter>
        </QueryClientProvider>
      </HelmetProvider>,
    );
    expect(screen.getByRole("heading", { name: /Got your percentile/ })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Check which IIMs your percentile clears" }).getAttribute("href")).toBe("#check-percentile");
  });
});
