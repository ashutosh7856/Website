import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { PARTNER_COLLEGES } from "@/data/partnerColleges";

/**
 * Partner (tie-up) institutes: an honest "ProCounsel partner institute" label
 * and the institute's own application link(s), marked rel="sponsored"; the
 * official facts on the page are unchanged. Uses an existing published college
 * (SCMHRD) as the stand-in, with one link and with several.
 */

const partner = vi.hoisted(() => ({ value: null as null | { applyLinks: { label: string; url: string }[] } }));
vi.mock("@/data/partnerColleges", async (original) => {
  const actual = await original<typeof import("@/data/partnerColleges")>();
  return { ...actual, partnerFor: (slug: string) => (slug === "scmhrd-pune" ? partner.value : null) };
});
vi.mock("@/components/leads/QuickLeadForm", () => ({ default: () => <div data-testid="quick-lead-form" /> }));

import MbaCollegeSlug from "@/pages/mba-public/MbaCollegeSlug";

function renderCollege() {
  return render(
    <HelmetProvider>
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter initialEntries={["/mba-colleges/scmhrd-pune"]}>
          <Routes>
            <Route path="/mba-colleges/:slug" element={<MbaCollegeSlug />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

describe("partner college pages", () => {
  it("a non-partner college shows no partner label or apply link", () => {
    partner.value = null;
    renderCollege();
    expect(screen.queryByText(/ProCounsel partner institute/)).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /^Apply/ })).not.toBeInTheDocument();
  });

  it("one link: the label and a single sponsored Apply button in the hero", () => {
    partner.value = { applyLinks: [{ label: "MBA", url: "https://example.edu/apply?utm_campaign=ProCounsel" }] };
    renderCollege();
    expect(screen.getByText(/ProCounsel partner institute/)).toBeInTheDocument();
    const apply = screen.getByRole("link", { name: /^Apply to SCMHRD/ });
    expect(apply).toHaveAttribute("href", "https://example.edu/apply?utm_campaign=ProCounsel");
    expect(apply.getAttribute("rel")).toContain("sponsored");
    expect(apply).toHaveAttribute("target", "_blank");
  });

  it("several links: a programme list with one sponsored Apply per programme", () => {
    partner.value = {
      applyLinks: [
        { label: "Programme A", url: "https://example.edu/a" },
        { label: "Programme B", url: "https://example.edu/b" },
      ],
    };
    renderCollege();
    const section = screen.getByRole("heading", { name: /How do you apply to SCMHRD/ }).closest("section")!;
    const links = within(section).getAllByRole("link", { name: /^Apply/ });
    expect(links.map((a) => a.getAttribute("href"))).toEqual(["https://example.edu/a", "https://example.edu/b"]);
    links.forEach((a) => expect(a.getAttribute("rel")).toContain("sponsored"));
  });
});

describe("partner link data", () => {
  it("every link is https and carries ProCounsel tracking", () => {
    for (const [slug, p] of Object.entries(PARTNER_COLLEGES)) {
      for (const l of p.applyLinks) {
        const u = new URL(l.url);
        expect(u.protocol, `${slug}: ${l.url}`).toBe("https:");
        expect(u.searchParams.get("utm_campaign"), `${slug}: ${l.url}`).toBe("ProCounsel");
        expect(u.searchParams.get("utm_medium"), `${slug}: ${l.url}`).toBeTruthy();
        expect(l.label.trim()).not.toBe("");
      }
    }
  });
});
