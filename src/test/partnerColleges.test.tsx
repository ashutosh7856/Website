import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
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
// The stand-in form shows what the real one shows after a successful submit
// (the application link), plus the lead remark, so the Apply flow is checkable.
vi.mock("@/components/leads/QuickLeadForm", () => ({
  default: (p: { intent: string; afterSubmit?: React.ReactNode }) => (
    <div data-testid="quick-lead-form" data-intent={p.intent}>
      {p.afterSubmit}
    </div>
  ),
}));

/** Click an Apply button; return the dialog's form remark and the link shown after submitting. */
function apply(button: HTMLElement) {
  fireEvent.click(button);
  const dialog = screen.getByRole("dialog");
  const intent = within(dialog).getByTestId("quick-lead-form").getAttribute("data-intent");
  const link = within(dialog).getByRole("link", { name: /open the .* application|go to the .* website/i });
  const out = { intent, href: link.getAttribute("href"), rel: link.getAttribute("rel") || "", target: link.getAttribute("target") };
  fireEvent.keyDown(window, { key: "Escape" });
  return out;
}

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

// Apply turns into "Applications closed" after a college's deadline (SCMHRD: 12 Dec 2026),
// so these tests run on a fixed day.
beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-04T06:00:00Z"));
});
afterAll(() => vi.useRealTimers());

describe("partner college pages", () => {
  it("a non-partner college shows no partner label or apply link", () => {
    partner.value = null;
    renderCollege();
    expect(screen.queryByText(/ProCounsel partner institute/)).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /^Apply/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Apply/ })).not.toBeInTheDocument();
    expect(screen.queryByText(/Can ProCounsel help me apply/)).not.toBeInTheDocument();
  });

  it("one link: the label, a partner FAQ, and Apply opens our form, then the sponsored link", async () => {
    partner.value = { applyLinks: [{ label: "MBA", url: "https://example.edu/apply?utm_campaign=ProCounsel" }] };
    renderCollege();
    expect(screen.getByText("ProCounsel partner institute.")).toBeInTheDocument();
    // AEO: the partner question is answered visibly and in the FAQPage schema.
    expect(screen.getByText("Can ProCounsel help me apply to SCMHRD?")).toBeInTheDocument();
    await waitFor(() => expect(faqQuestions()).toContain("Can ProCounsel help me apply to SCMHRD?"));
    // "Apply now" in the hero and in the phone bar: our short form, then the institute's link.
    const applies = screen.getAllByRole("button", { name: /^Apply now/ });
    expect(applies.length).toBe(2);
    for (const button of applies) {
      const out = apply(button);
      expect(out.intent).toMatch(/^Partner application: .*SCMHRD.* — MBA$|^Partner application: Symbiosis .* — MBA$/);
      expect(out.href).toBe("https://example.edu/apply?utm_campaign=ProCounsel");
      expect(out.rel).toContain("sponsored");
      expect(out.target).toBe("_blank");
    }
  });

  it("no link yet: Apply now opens our form, then the official website (not marked sponsored)", () => {
    partner.value = { applyLinks: [] };
    renderCollege();
    const applies = screen.getAllByRole("button", { name: /^Apply now/ });
    expect(applies.length).toBe(2);
    for (const button of applies) {
      const out = apply(button);
      expect(out.intent).toMatch(/ — All programmes$/);
      expect(out.href).toMatch(/^https:\/\/(www\.)?scmhrd\.edu/);
      expect(out.rel).not.toContain("sponsored");
      expect(out.target).toBe("_blank");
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
    const buttons = within(section).getAllByRole("button", { name: /^Apply/ });
    const outs = buttons.map(apply);
    expect(outs.map((o) => o.href)).toEqual(["https://example.edu/a", "https://example.edu/b"]);
    expect(outs.map((o) => o.intent?.split(" — ").pop())).toEqual(["Programme A", "Programme B"]);
    outs.forEach((o) => expect(o.rel).toContain("sponsored"));
    // The hero's Apply now jumps to this list.
    expect(screen.getAllByRole("link", { name: /^Apply now/ })[0]).toHaveAttribute("href", "#apply");
  });
  it("after the application deadline: Applications closed instead of Apply", () => {
    vi.setSystemTime(new Date("2026-12-13T06:00:00Z")); // SCMHRD's deadline was 12 Dec
    partner.value = { applyLinks: [{ label: "MBA", url: "https://example.edu/apply" }] };
    renderCollege();
    expect(screen.queryByRole("button", { name: /^Apply now/ })).not.toBeInTheDocument();
    expect(screen.getAllByText("Applications closed").length).toBe(2);
    vi.setSystemTime(new Date("2026-12-04T06:00:00Z"));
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
