import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

/** Home page "Explore colleges": partner colleges first, each with Apply now. */

vi.mock("@/api/config", () => ({ API_CONFIG: { baseUrl: "https://backend.test" } }));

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

describe("home page colleges", () => {
  it("opens on Partner colleges: badge, verified facts, Apply now to the official site until a link is added", async () => {
    serve([]); // nothing imported yet: the bundled partners
    renderSection();
    expect(screen.getByRole("tab", { name: /Partner colleges/ })).toHaveAttribute("aria-selected", "true");
    const list = screen.getByRole("list");
    expect(within(list).getAllByRole("listitem")).toHaveLength(8);
    await userEvent.click(screen.getByRole("button", { name: /Show all 18 partner colleges/ }));
    const all = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(all).toHaveLength(18);
    const iims = all.find((li) => within(li).queryByRole("link", { name: "IIMS Pune" }))!;
    expect(iims).toHaveTextContent("Partner");
    expect(iims).toHaveTextContent("Admissions 2027");
    expect(iims).toHaveTextContent(/Total fees*₹9.72 lakh/);
    const apply = within(iims).getByRole("link", { name: "Apply now to IIMS Pune" });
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
    await waitFor(() => expect(within(screen.getByRole("list")).getAllByRole("listitem")).toHaveLength(3));
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("IIMS Pune");
    const iims = screen.getByRole("link", { name: "Apply now to IIMS Pune" });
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
});
