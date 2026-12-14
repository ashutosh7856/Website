import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

/** Home page "Explore colleges": partner colleges first, each with Apply now. */

vi.mock("@/api/config", async (original) => {
  const actual = await original<typeof import("@/api/config")>();
  return { ...actual, API_CONFIG: { ...actual.API_CONFIG, baseUrl: "https://backend.test" } };
});

import HomeColleges from "@/components/Revamp/home/HomeColleges";

function renderSection() {
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter>
        <HomeColleges />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function serve(body: unknown) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } })),
  );
}

afterEach(() => vi.unstubAllGlobals());
// Apply depends on each college's deadline: run on a fixed day.
beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-04T06:00:00Z"));
});
afterAll(() => vi.useRealTimers());

/** Apply now opens the short form; after a submit it shows where the student goes next. */
async function applyThrough(button: HTMLElement) {
  await userEvent.click(button);
  const dialog = screen.getByRole("dialog");
  await userEvent.type(within(dialog).getByLabelText("Your name"), "Asha Patil");
  await userEvent.type(within(dialog).getByLabelText("Mobile number"), "7000000001");
  await userEvent.click(within(dialog).getByRole("checkbox"));
  await userEvent.click(within(dialog).getByRole("button", { name: "Continue to apply" }));
  const link = await within(dialog).findByRole("link", { name: /open the .* application|go to the .* website/i });
  return link;
}

describe("home page colleges", () => {
  it("opens on Partner colleges: badge, verified facts, Apply now (form, then the official site until a link is added)", async () => {
    serve([]); // nothing imported yet: the bundled partners (18 MBA colleges, 2 Dubai and 6 international campuses)
    renderSection();
    expect(screen.getByRole("tab", { name: /Partner colleges/ })).toHaveAttribute("aria-selected", "true");
    const list = screen.getByRole("list");
    expect(within(list).getAllByRole("listitem")).toHaveLength(8);
    await userEvent.click(screen.getByRole("button", { name: /Show all 26 partner colleges/ }));
    const all = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(all).toHaveLength(26);
    // The Dubai campuses are promoted first.
    expect(all[0]).toHaveTextContent("SIU Dubai");
    expect(all[1]).toHaveTextContent("SP Jain Dubai");
    const iims = all.find((li) => within(li).queryByRole("link", { name: "IIMS Pune" }))!;
    expect(iims).toHaveTextContent("Partner");
    expect(iims).toHaveTextContent("Admissions 2027");
    expect(iims).toHaveTextContent(/Total fees*₹9.72 lakh/);
    const apply = await applyThrough(within(iims).getByRole("button", { name: "Apply now to IIMS Pune" }));
    expect(apply).toHaveAttribute("href", "https://iimspune.edu.in/");
    expect(apply.getAttribute("rel")).not.toContain("sponsored");
  });

  it("uses the institute's own link (sponsored) when the admin panel has one, and lists those first", async () => {
    serve([
      { slug: "riim-pune", applyLinks: [] },
      { slug: "iims-pune", applyLinks: [{ label: "PGDM", url: "https://iimspune.edu.in/apply?utm_campaign=ProCounsel" }] },
      { slug: "masters-union-gurugram", applyLinks: [{ label: "A", url: "https://a.test/" }, { label: "B", url: "https://b.test/" }] },
    ]);
    renderSection();
    // The three live partners, plus the Dubai and international campuses (always partners), up to the section's 8.
    const LIVE = ["/mba-colleges/riim-pune", "/mba-colleges/iims-pune", "/mba-colleges/masters-union-gurugram"];
    const hrefs = () =>
      within(screen.getByRole("list"))
        .getAllByRole("listitem")
        .map((li) => li.querySelector("a")?.getAttribute("href") ?? "");
    await waitFor(() => {
      const h = hrefs();
      expect(h.every((x) => LIVE.includes(x) || x.startsWith("/international-campuses/") || x.startsWith("/dubai-colleges/")), h.join(" ")).toBe(true);
      for (const x of LIVE) expect(h).toContain(x);
    });
    expect(hrefs()).toHaveLength(8);
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    // Dubai campuses first (promoted), then partners with their own link.
    expect(items[0]).toHaveTextContent("SIU Dubai");
    expect(items[1]).toHaveTextContent("SP Jain Dubai");
    expect(items[2]).toHaveTextContent("IIMS Pune");
    const iims = await applyThrough(screen.getByRole("button", { name: "Apply now to IIMS Pune" }));
    expect(iims).toHaveAttribute("href", "https://iimspune.edu.in/apply?utm_campaign=ProCounsel");
    expect(iims.getAttribute("rel")).toContain("sponsored");
    // Several programme links: Apply now opens the programme list on the college page.
    expect(screen.getByRole("link", { name: "Apply now to Masters' Union" })).toHaveAttribute("href", "/mba-colleges/masters-union-gurugram#apply");
  });

  it("still shows All, MBA and Engineering", async () => {
    serve([]);
    renderSection();
    await userEvent.click(screen.getByRole("tab", { name: "Engineering" }));
    expect(screen.getByRole("tab", { name: "Engineering" })).toHaveAttribute("aria-selected", "true");
    expect(within(screen.getByRole("list")).getAllByRole("listitem").length).toBeGreaterThan(0);
    expect(screen.queryByText("Admissions 2027")).not.toBeInTheDocument();
  });

  it("has a Law tab linking the verified law college profiles and the law hub", async () => {
    serve([]);
    renderSection();
    await userEvent.click(screen.getByRole("tab", { name: "Law" }));
    const links = within(screen.getByRole("list")).getAllByRole("link");
    expect(links).toHaveLength(8);
    for (const a of links) expect(a.getAttribute("href")).toMatch(/^\/law-colleges\/[a-z0-9-]+$/);
    expect(screen.getByRole("link", { name: /View all 15 law colleges/ })).toHaveAttribute("href", "/law-colleges");
  });
});
