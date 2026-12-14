import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import EnquiryPopup from "@/components/Revamp/shared/EnquiryPopup";
import LoginPromptPopup from "@/components/Revamp/shared/LoginPromptPopup";
import { useAuthStore } from "@/store/AuthStore";

/** The two auto-opening pop-ups never show together (both appeared at once on /admissions/blogs). */

const stubWidth = (desktop: boolean) =>
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: desktop,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  }));

const renderBoth = () =>
  render(
    <MemoryRouter initialEntries={["/admissions/blogs"]}>
      <EnquiryPopup />
      <LoginPromptPopup />
    </MemoryRouter>,
  );

beforeEach(() => {
  vi.useFakeTimers();
  useAuthStore.setState({ isAuthenticated: false, isLoginToggle: false });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

describe("auto-opening pop-ups", () => {
  it("opens only one when both timers fire in the same tick, as in a background tab catching up", () => {
    stubWidth(true);
    renderBoth();
    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    expect(screen.getByText("Quick Enquiry")).toBeTruthy();
    expect(screen.queryByText("Get Free Counselling")).toBeNull();
  });

  it("shows the login prompt once the enquiry pop-up is closed", () => {
    stubWidth(true);
    renderBoth();
    act(() => {
      vi.advanceTimersByTime(15_000);
    });
    act(() => {
      screen.getByRole("button", { name: /close/i }).click();
    });
    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    expect(screen.queryByText("Quick Enquiry")).toBeNull();
    expect(screen.getByText("Get Free Counselling")).toBeTruthy();
  });

  it("on a phone the desktop-only enquiry pop-up stays shut, so the login prompt is not held back", () => {
    stubWidth(false);
    renderBoth();
    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    expect(screen.queryByText("Quick Enquiry")).toBeNull();
    expect(screen.getByText("Get Free Counselling")).toBeTruthy();
  });
});
