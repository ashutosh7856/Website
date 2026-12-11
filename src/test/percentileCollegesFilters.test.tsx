import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import PercentileColleges from "@/pages/mba-public/PercentileColleges";
import { percentileRows } from "@/lib/mbaPublic";
import { percentilePath } from "@/lib/mbaRoutes.mjs";
import { rowFacts } from "@/lib/percentileFilters";

vi.mock("@/components/leads/QuickLeadForm", () => ({ default: () => <div data-testid="quick-lead-form" /> }));
const trackEvent = vi.fn();
vi.mock("@/lib/analytics", async (orig) => ({
  ...(await orig<typeof import("@/lib/analytics")>()),
  trackEvent: (...args: unknown[]) => trackEvent(...args),
}));

const P = 90;
const PATH = percentilePath(P);
const ROWS = percentileRows("General");

function page() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter initialEntries={[PATH]}>
          <PercentileColleges p={P} />
        </MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>
  );
}

/** Programme rows across the band tables (each programme's first line carries its name cell). */
const tableRows = () => Array.from(document.querySelectorAll("#meets tbody tr, #above tbody tr, #sectional-only tbody tr"));

afterEach(() => {
  cleanup();
  trackEvent.mockClear();
  window.history.replaceState(null, "", "/");
});

describe("MBA colleges at N percentile: filters", () => {
  it("renders the full unfiltered list by default", () => {
    render(page());
    expect(tableRows()).toHaveLength(ROWS.length);
    expect(screen.getByText(`All ${ROWS.length} programmes`)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Clear filters" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "true");
  });

  it("the server render ignores a filter query string, so hydration matches the prerender", () => {
    window.history.replaceState(null, "", `${PATH}?type=iim&fee=under-10`);
    const html = renderToString(page());
    for (const r of ROWS.filter((x) => !x.isIim)) expect(html).toContain(r.name.replace(/&/g, "&amp;"));
    expect(html).not.toContain("Showing");
  });

  it("applies a shared query string after mount", () => {
    window.history.replaceState(null, "", `${PATH}?type=iim`);
    render(page());
    expect(tableRows()).toHaveLength(ROWS.filter((r) => r.isIim).length);
    expect(screen.getByRole("button", { name: "IIMs only" })).toHaveAttribute("aria-pressed", "true");
  });

  it("filters to IIMs, reflects it in the URL and tracks the event", () => {
    render(page());
    fireEvent.click(screen.getByRole("button", { name: "IIMs only" }));
    const iims = ROWS.filter((r) => r.isIim).length;
    expect(tableRows()).toHaveLength(iims);
    expect(screen.getByText(`Showing ${iims} of ${ROWS.length} programmes`)).toBeInTheDocument();
    expect(window.location.search).toBe("?type=iim");
    expect(trackEvent).toHaveBeenCalledWith("mba_percentile_filter", { percentile: P, filter: "type", value: "iim", results: iims });
    // The canonical is still the bare page URL.
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).not.toContain("?");

    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(tableRows()).toHaveLength(ROWS.length);
    expect(window.location.search).toBe("");
  });

  it("lists rows with no published fee separately instead of dropping them", () => {
    render(page());
    fireEvent.click(screen.getByRole("button", { name: "₹20–25 L" }));
    const inBand = ROWS.filter((r) => {
      const f = rowFacts(r).feeTotal;
      return f !== null && f >= 2_000_000 && f < 2_500_000;
    });
    expect(tableRows()).toHaveLength(inBand.length);
    expect(screen.getAllByText(/Fee not published/).length).toBeGreaterThan(0);
    const noFee = ROWS.filter((r) => rowFacts(r).feeTotal === null);
    for (const r of noFee) expect(screen.getAllByText(r.name).length).toBeGreaterThan(0);
  });

  it("shows a designed empty state when nothing matches, and can reset", () => {
    render(page());
    fireEvent.click(screen.getByRole("button", { name: "IIMs only" }));
    fireEvent.click(screen.getByRole("button", { name: "Under ₹10 L" }));
    expect(tableRows()).toHaveLength(0);
    expect(screen.getByText("No programme matches all of these filters")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: `Show all ${ROWS.length} programmes` }));
    expect(tableRows()).toHaveLength(ROWS.length);
  });
});
