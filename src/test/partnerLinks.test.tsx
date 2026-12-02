import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { parseLivePartners, resolvePartner } from "@/lib/partnerLinks";

/**
 * Partner links managed in the admin panel: the live list from the backend is
 * the truth when it answers; the bundled list covers outages.
 */

vi.mock("@/api/config", () => ({ API_CONFIG: { baseUrl: "https://backend.test" } }));
vi.mock("@/components/leads/QuickLeadForm", () => ({ default: () => <div data-testid="quick-lead-form" /> }));

import MbaCollegeSlug from "@/pages/mba-public/MbaCollegeSlug";

function renderCollege(slug: string) {
  return render(
    <HelmetProvider>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <MemoryRouter initialEntries={[`/mba-colleges/${slug}`]}>
          <Routes>
            <Route path="/mba-colleges/:slug" element={<MbaCollegeSlug />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

function mockFetch(impl: (url: string) => Promise<Response>) {
  const spy = vi.fn((input: RequestInfo | URL) => impl(String(input)));
  vi.stubGlobal("fetch", spy);
  return spy;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("resolvePartner", () => {
  it("uses the live list when the API answered, even to remove a bundled partner", () => {
    expect(resolvePartner("iims-pune", [])).toBeNull();
    expect(resolvePartner("iims-pune", [{ slug: "iims-pune", applyLinks: [{ label: "PGDM", url: "https://a.test/x" }] }])).toEqual({
      applyLinks: [{ label: "PGDM", url: "https://a.test/x" }],
    });
  });

  it("falls back to the bundled list when there is no live answer", () => {
    expect(resolvePartner("iims-pune", undefined)).toEqual({ applyLinks: [] });
    expect(resolvePartner("iim-ahmedabad", undefined)).toBeNull();
  });
});

describe("parseLivePartners", () => {
  it("drops non-https links and malformed rows rather than rendering them", () => {
    expect(
      parseLivePartners([
        { slug: "a", applyLinks: [{ label: "Ok", url: "https://a.test/" }, { label: "Bad", url: "javascript:alert(1)" }, { label: "", url: "https://b.test" }] },
        { slug: 3 },
        null,
      ]),
    ).toEqual([{ slug: "a", applyLinks: [{ label: "Ok", url: "https://a.test/" }] }]);
  });

  it("rejects a body that is not a list (so the bundled list is used)", () => {
    expect(() => parseLivePartners({ message: "down" })).toThrow();
  });
});

describe("college page with live partner links", () => {
  it("shows the admin-panel links for a college", async () => {
    const spy = mockFetch(async () =>
      new Response(JSON.stringify([{ slug: "iims-pune", applyLinks: [{ label: "PGDM", url: "https://iimspune.edu.in/apply?utm_campaign=ProCounsel" }] }]), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    renderCollege("iims-pune");
    const apply = await screen.findByRole("link", { name: /^Apply to IIMS Pune/ });
    expect(apply).toHaveAttribute("href", "https://iimspune.edu.in/apply?utm_campaign=ProCounsel");
    expect(apply.getAttribute("rel")).toContain("sponsored");
    expect(spy).toHaveBeenCalledWith("https://backend.test/api/partnerColleges", expect.anything());
  });

  it("a college switched off in the admin panel loses the label", async () => {
    mockFetch(async () => new Response("[]", { status: 200, headers: { "Content-Type": "application/json" } }));
    renderCollege("iims-pune");
    await waitFor(() => expect(screen.queryByText("ProCounsel partner institute.")).not.toBeInTheDocument());
  });

  it("keeps the bundled label when the API is down", async () => {
    const spy = mockFetch(async () => new Response("oops", { status: 503 }));
    renderCollege("iims-pune");
    await waitFor(() => expect(spy).toHaveBeenCalled());
    expect(screen.getByText("ProCounsel partner institute.")).toBeInTheDocument();
  });
});
