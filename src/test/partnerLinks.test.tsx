import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { parseLivePartners, resolvePartner, resolvePartnerList } from "@/lib/partnerLinks";
import { partnerFor } from "@/data/partnerColleges";
import { INDIA_CAMPUS_SLUGS } from "@/lib/indiaCampusRoutes.mjs";
import { DUBAI_CAMPUS_SLUGS } from "@/lib/dubaiCampusRoutes.mjs";

/**
 * Partner links managed in the admin panel: the live list from the backend is
 * the truth when it answers; the bundled list covers outages.
 */

vi.mock("@/api/config", () => ({ API_CONFIG: { baseUrl: "https://backend.test" } }));
// The stand-in form shows what the real one shows after a submit (the application link).
vi.mock("@/components/leads/QuickLeadForm", () => ({
  default: (p: { afterSubmit?: React.ReactNode }) => <div data-testid="quick-lead-form">{p.afterSubmit}</div>,
}));

/** Click an Apply button; return the link the dialog shows after the form. */
function applyTarget(button: HTMLElement) {
  fireEvent.click(button);
  const link = within(screen.getByRole("dialog")).getByRole("link", { name: /open the .* application|go to the .* website/i });
  const out = { href: link.getAttribute("href"), rel: link.getAttribute("rel") || "" };
  fireEvent.keyDown(window, { key: "Escape" });
  return out;
}

beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-04T06:00:00Z"));
});
afterAll(() => vi.useRealTimers());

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
  it("uses the live list when the admin panel has partners, even to remove a bundled partner", () => {
    const other = { slug: "riim-pune", applyLinks: [], coverUrl: null, logoUrl: null, gallery: [] };
    expect(resolvePartner("iims-pune", [other])).toBeNull();
    const live = { slug: "iims-pune", applyLinks: [{ label: "PGDM", url: "https://a.test/x" }], coverUrl: null, logoUrl: null, gallery: [] };
    expect(resolvePartner("iims-pune", [live])).toEqual({
      applyLinks: [{ label: "PGDM", url: "https://a.test/x" }],
      coverUrl: null,
      logoUrl: null,
      gallery: [],
    });
  });

  it("keeps the international campuses as partners when the admin list has no entry for them", () => {
    const other = { slug: "riim-pune", applyLinks: [], coverUrl: null, logoUrl: null, gallery: [] };
    for (const slug of INDIA_CAMPUS_SLUGS) expect(resolvePartner(slug, [other]), slug).toEqual(partnerFor(slug));
    const list = resolvePartnerList([other]).map((p) => p.slug);
    expect(list).toEqual(["riim-pune", ...DUBAI_CAMPUS_SLUGS, ...INDIA_CAMPUS_SLUGS]);
    const york = { slug: "university-of-york-mumbai", applyLinks: [{ label: "Apply", url: "https://a.test/york" }], coverUrl: null, logoUrl: null, gallery: [] };
    expect(resolvePartner(york.slug, [other, york])?.applyLinks).toEqual(york.applyLinks);
    expect(resolvePartnerList([other, york]).filter((p) => p.slug === york.slug)).toEqual([york]);
  });

  it("falls back to the bundled list when there is no live answer or nothing imported yet", () => {
    expect(resolvePartner("iims-pune", undefined)).toEqual({ applyLinks: [] });
    expect(resolvePartner("iims-pune", [])).toEqual({ applyLinks: [] });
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
    ).toEqual([{ slug: "a", applyLinks: [{ label: "Ok", url: "https://a.test/" }], coverUrl: null, logoUrl: null, gallery: [] }]);
  });

  it("keeps only https photos", () => {
    expect(
      parseLivePartners([
        {
          slug: "a",
          applyLinks: [],
          coverUrl: "javascript:alert(1)",
          logoUrl: "https://storage.googleapis.com/b/partnerColleges/a/logo.webp",
          gallery: [{ url: "http://x.test/1.jpg", caption: "No" }, { url: "https://storage.googleapis.com/b/partnerColleges/a/g.webp", caption: " Library " }],
        },
      ])[0],
    ).toMatchObject({
      coverUrl: null,
      logoUrl: "https://storage.googleapis.com/b/partnerColleges/a/logo.webp",
      gallery: [{ url: "https://storage.googleapis.com/b/partnerColleges/a/g.webp", caption: "Library" }],
    });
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
    // First render uses the bundled list (official website); the live link replaces it.
    await waitFor(() => expect(screen.getAllByRole("button", { name: /^Apply now: PGDM/ }).length).toBeGreaterThan(0), { timeout: 4000 });
    const target = applyTarget(screen.getAllByRole("button", { name: /^Apply now/ })[0]);
    expect(target.href).toBe("https://iimspune.edu.in/apply?utm_campaign=ProCounsel");
    expect(target.rel).toContain("sponsored");
    expect(spy).toHaveBeenCalledWith("https://backend.test/api/partnerColleges", expect.anything());
  });

  it("a college switched off in the admin panel loses the label", async () => {
    const others = JSON.stringify([{ slug: "riim-pune", applyLinks: [] }]);
    mockFetch(async () => new Response(others, { status: 200, headers: { "Content-Type": "application/json" } }));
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

describe("partner page design", () => {
  const COVER = "https://storage.googleapis.com/b/partnerColleges/iims-pune/cover_1.webp";
  const LOGO = "https://storage.googleapis.com/b/partnerColleges/iims-pune/logo_1.webp";
  const PHOTO = "https://storage.googleapis.com/b/partnerColleges/iims-pune/gallery_1.webp";

  function serve(body: unknown) {
    mockFetch(async () => new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } }));
  }

  it("shows the institute's photos, key numbers, timeline, programme cards and a sticky Apply bar", async () => {
    serve([
      {
        slug: "iims-pune",
        applyLinks: [{ label: "PGDM", url: "https://iimspune.edu.in/apply?utm_campaign=ProCounsel" }],
        coverUrl: COVER,
        logoUrl: LOGO,
        gallery: [{ url: PHOTO, caption: "Library" }],
      },
    ]);
    renderCollege("iims-pune");
    const cover = await screen.findByAltText(/campus$/);
    expect(cover).toHaveAttribute("src", COVER);
    expect(screen.getByAltText("IIMS Pune logo")).toHaveAttribute("src", LOGO);
    expect(screen.getByAltText("IIMS Pune: Library")).toHaveAttribute("loading", "lazy");
    expect(screen.getByText("Photos provided by IIMS Pune.")).toBeInTheDocument();
    // Key numbers come from the verified data (IIMS PGDM: ₹9,72,000; 360 seats across 4 programmes).
    expect(screen.getByRole("region", { name: "IIMS Pune key numbers" })).toHaveTextContent("₹9.72 lakh");
    expect(screen.getByRole("region", { name: "IIMS Pune key numbers" })).toHaveTextContent("360");
    expect(screen.getByRole("heading", { name: "What approvals and accreditation does IIMS Pune have?" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Post Graduate Diploma in Management (PGDM)", level: 3 })).toBeInTheDocument();
    // Hero and sticky bar: Apply (form, then the sponsored link) and a jump to the callback form.
    const applies = screen.getAllByRole("button", { name: /^Apply/ });
    expect(applies).toHaveLength(2);
    expect(applies.map(applyTarget).every((t) => t.rel.includes("sponsored"))).toBe(true);
    expect(screen.getByRole("link", { name: "Get a free call about IIMS Pune" })).toHaveAttribute("href", "#partner-help");
    // Still exactly one H1, and no "not affiliated" line on a partner page.
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.queryByText(/not affiliated with IIMS Pune/)).not.toBeInTheDocument();
    expect(screen.getByText(/is a ProCounsel partner\s+institute; the facts above/)).toBeInTheDocument();
  });

  it("a partner without photos gets a styled cover with its initials, not a broken image", async () => {
    serve([{ slug: "iims-pune", applyLinks: [], coverUrl: null, logoUrl: null, gallery: [] }]);
    renderCollege("iims-pune");
    await screen.findByText("ProCounsel partner institute.");
    expect(screen.queryByAltText(/campus$/)).not.toBeInTheDocument();
    expect(screen.getAllByText("IIMS").length).toBeGreaterThan(0);
    expect(screen.queryByRole("heading", { name: /look like\?/ })).not.toBeInTheDocument();
  });

  it("before the admin import (empty live list) the bundled partners keep their label and Apply now", async () => {
    serve([]);
    renderCollege("iims-pune");
    await screen.findByText("ProCounsel partner institute.");
    const [apply] = screen.getAllByRole("button", { name: /^Apply now/ });
    expect(applyTarget(apply).href).toMatch(/^https:\/\/(www\.)?iimspune\.edu\.in/);
  });

  it("a college that is not a partner keeps the standard layout", async () => {
    serve([]);
    renderCollege("iim-ahmedabad");
    await waitFor(() => expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1));
    expect(screen.queryByRole("region", { name: /key numbers/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Get a free call about/ })).not.toBeInTheDocument();
  });
});
