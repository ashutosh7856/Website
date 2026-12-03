import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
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

function renderCollege(slug = "scmhrd-pune") {
  return render(
    <HelmetProvider>
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter initialEntries={[`/mba-colleges/${slug}`]}>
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
    expect(screen.queryByText(/Can ProCounsel help me apply/)).not.toBeInTheDocument();
  });

  it("one link: the label, a partner FAQ and a single sponsored Apply button in the hero", async () => {
    partner.value = { applyLinks: [{ label: "MBA", url: "https://example.edu/apply?utm_campaign=ProCounsel" }] };
    renderCollege();
    expect(screen.getByText("ProCounsel partner institute.")).toBeInTheDocument();
    // AEO: the partner question is answered visibly and in the FAQPage schema.
    expect(screen.getByText("Can ProCounsel help me apply to SCMHRD?")).toBeInTheDocument();
    await waitFor(() => expect(faqQuestions()).toContain("Can ProCounsel help me apply to SCMHRD?"));
    // "Apply now" in the hero and in the phone bar: both are the institute's link.
    const applies = screen.getAllByRole("link", { name: /^Apply now/ });
    expect(applies.length).toBeGreaterThan(0);
    for (const apply of applies) {
      expect(apply).toHaveAttribute("href", "https://example.edu/apply?utm_campaign=ProCounsel");
      expect(apply.getAttribute("rel")).toContain("sponsored");
      expect(apply).toHaveAttribute("target", "_blank");
    }
  });

  it("no link yet: Apply now opens the official website (not marked sponsored)", () => {
    partner.value = { applyLinks: [] };
    renderCollege();
    const applies = screen.getAllByRole("link", { name: /^Apply now/ });
    expect(applies.length).toBeGreaterThan(0);
    for (const apply of applies) {
      expect(apply.getAttribute("href")).toMatch(/^https:\/\/(www\.)?scmhrd\.edu/);
      expect(apply.getAttribute("rel")).not.toContain("sponsored");
      expect(apply).toHaveAttribute("target", "_blank");
    }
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

const ld = () =>
  Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map((n) => JSON.parse(n.textContent || "null"));
const faqQuestions = (): string[] =>
  ld().flatMap((d) => (d?.["@type"] === "FAQPage" ? d.mainEntity.map((q: { name: string }) => q.name) : []));

describe("per-college SEO and AEO (real partner data)", () => {
  it("RIIM Pune: AICTE, seats and admission-process answers, a specific description and programme schema", async () => {
    partner.value = null;
    renderCollege("riim-pune");
    expect(screen.getByText("Is RIIM Pune approved by AICTE?")).toBeInTheDocument();
    expect(screen.getByText("How many seats does RIIM Pune have?")).toBeInTheDocument();
    expect(screen.getByText("What is the admission process at RIIM Pune?")).toBeInTheDocument();
    await waitFor(() => expect(faqQuestions()).toContain("Is RIIM Pune approved by AICTE?"));
    const programme = ld().find((d) => d?.["@type"] === "EducationalOccupationalProgram");
    const org = ld().find((d) => d?.["@type"] === "EducationalOrganization");
    expect(programme.provider["@id"]).toBe(org["@id"]);
    expect(programme.offers).toMatchObject({ price: 860000, priceCurrency: "INR" });
    expect(programme.timeToComplete).toBe("P2Y");
    const description = document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "";
    // RIIM publishes a CAT cut-off, so its description leads with it.
    expect(description).toMatch(/^RIIM Pune CAT cut-off/);
    expect(description.length).toBeLessThanOrEqual(155);
  });

  it("IIMS Pune (no CAT cut-off): the description names the degree and the exams", async () => {
    partner.value = null;
    renderCollege("iims-pune");
    await waitFor(() => expect(document.querySelector('meta[name="description"]')).not.toBeNull());
    const description = document.querySelector('meta[name="description"]')!.getAttribute("content")!;
    expect(description).toMatch(/^IIMS Pune: PGDM admission via CAT, XAT, CMAT, MAT\. Fee ₹9,72,000\./);
    expect(description.length).toBeLessThanOrEqual(155);
  });

  it("Masters' Union: programmes listed with months, never called an MBA in the description", async () => {
    partner.value = null;
    renderCollege("masters-union-gurugram");
    expect(screen.getByText("Which programmes does Masters' Union offer?")).toBeInTheDocument();
    await waitFor(() => expect(document.querySelector('meta[name="description"]')).not.toBeNull());
    const description = document.querySelector('meta[name="description"]')!.getAttribute("content")!;
    expect(description).toMatch(/PG Diploma admission/);
    expect(description).not.toMatch(/\bMBA\b/);
    expect(ld().find((d) => d?.name?.startsWith("PG Diploma - HR"))?.timeToComplete).toBe("P16M");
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
