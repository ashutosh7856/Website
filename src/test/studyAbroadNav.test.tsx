import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import RevampHeader from "@/components/Revamp/RevampHeader";

/**
 * Visitors have to be able to find the study-abroad universities from any page,
 * not only from the footer. The header's Study Abroad menu carries them: a
 * panel on desktop (in the DOM even while closed, so crawlers follow it) and a
 * bottom sheet on phones.
 */

const UNIVERSITY_LINKS = [
  "/study-abroad/universities/uk",
  "/study-abroad/universities/usa",
  "/study-abroad/universities/australia",
  "/study-abroad/universities/ireland",
  "/study-abroad/universities",
];

const renderHeader = () =>
  render(
    <MemoryRouter initialEntries={["/admissions"]}>
      <RevampHeader />
    </MemoryRouter>,
  );

describe("header: Study Abroad menu", () => {
  it("desktop: the panel links every country list, all universities, counselling and the predictor", async () => {
    renderHeader();
    const panel = document.getElementById("study-abroad-menu")!;
    expect(panel).not.toBeNull();
    const hrefs = within(panel)
      .getAllByRole("link")
      .map((a) => a.getAttribute("href"));
    for (const href of [...UNIVERSITY_LINKS, "/study-abroad", "/study-abroad/university-predictor"]) {
      expect(hrefs).toContain(href);
    }

    const toggle = screen.getByRole("button", { name: "Study abroad menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{Escape}");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("phones: the Study Abroad tab opens a sheet with the same links", async () => {
    renderHeader();
    const tab = screen
      .getAllByRole("link")
      .find((a) => a.getAttribute("href") === "/study-abroad" && a.getAttribute("aria-haspopup") === "dialog")!;
    expect(tab).toBeDefined();
    await userEvent.click(tab);
    const sheet = screen.getByRole("dialog", { name: "Study abroad" });
    const hrefs = within(sheet)
      .getAllByRole("link")
      .map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual(expect.arrayContaining([...UNIVERSITY_LINKS, "/study-abroad", "/study-abroad/university-predictor"]));
    await userEvent.click(within(sheet).getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog", { name: "Study abroad" })).toBeNull();
  });
});
