import { afterEach, describe, expect, it } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import AppInstallBanner from "@/components/shared/AppInstallBanner";

/** The app popup: late, at most once a week, and gone for 30 days once closed. */

const DAY = 24 * 60 * 60 * 1000;

function scrollTo(y: number) {
  Object.defineProperty(window, "scrollY", { value: y, configurable: true });
  act(() => {
    window.dispatchEvent(new Event("scroll"));
  });
}

function renderBanner() {
  return render(
    <MemoryRouter initialEntries={["/"]}>
      <AppInstallBanner />
    </MemoryRouter>,
  );
}

afterEach(() => scrollTo(0));

describe("app install popup", () => {
  it("waits until the visitor is well into the page", () => {
    renderBanner();
    scrollTo(900);
    expect(screen.queryByText("Exclusive Offers On App!")).not.toBeInTheDocument();
    scrollTo(1700);
    expect(screen.getByText("Exclusive Offers On App!")).toBeInTheDocument();
  });

  it("does not come back within a week of being shown", () => {
    localStorage.setItem("pc_app_banner_shown_at", String(Date.now() - 2 * DAY));
    renderBanner();
    scrollTo(1700);
    expect(screen.queryByText("Exclusive Offers On App!")).not.toBeInTheDocument();
  });

  it("stays away for 30 days once closed", () => {
    renderBanner();
    scrollTo(1700);
    act(() => screen.getByRole("button", { name: "Dismiss app download banner" }).click());
    expect(screen.queryByText("Exclusive Offers On App!")).not.toBeInTheDocument();
    expect(Number(localStorage.getItem("pc_app_banner_dismissed_at"))).toBeGreaterThan(Date.now() - 60_000);
    localStorage.removeItem("pc_app_banner_shown_at"); // even a week later…
    renderBanner();
    scrollTo(1800);
    expect(screen.queryByText("Exclusive Offers On App!")).not.toBeInTheDocument();
  });

  it("comes back after a week if it was never closed", () => {
    localStorage.setItem("pc_app_banner_shown_at", String(Date.now() - 8 * DAY));
    renderBanner();
    scrollTo(1700);
    expect(screen.getByText("Exclusive Offers On App!")).toBeInTheDocument();
  });
});
