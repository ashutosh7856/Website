import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const captureLead = vi.hoisted(() => vi.fn(() => Promise.resolve({ ok: true })));
vi.mock("@/api/leads", async (original) => ({ ...(await original<typeof import("@/api/leads")>()), captureLead }));
const sendAbroadQuickEnquiry = vi.hoisted(() => vi.fn(() => Promise.resolve({ status: true })));
vi.mock("@/api/foreignStudent", async (original) => ({
  ...(await original<typeof import("@/api/foreignStudent")>()),
  sendAbroadQuickEnquiry,
}));

import EnquiryPopup from "@/components/Revamp/shared/EnquiryPopup";
import Chatbot from "@/components/chatbot/Chatbot";
import { useAuthStore } from "@/store/AuthStore";
import { useChatStore } from "@/store/ChatStore";

/** The site-wide enquiry popup and the chatbot's guest step (lead audit B6, I1, I2). */

afterEach(() => {
  captureLead.mockClear();
  sendAbroadQuickEnquiry.mockClear();
  localStorage.clear();
  sessionStorage.clear();
  vi.unstubAllGlobals();
});

describe("enquiry popup", () => {
  it("saves one lead (no separate enquiry list), with the course, and email optional", async () => {
    const fetchSpy = vi.fn<(url: RequestInfo | URL) => Promise<Response>>(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchSpy);
    render(
      <MemoryRouter initialEntries={["/blogs"]}>
        <EnquiryPopup />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Enquiry" }));
    fireEvent.change(screen.getByPlaceholderText("Your name"), { target: { value: "Asha Patil" } });
    fireEvent.change(screen.getByPlaceholderText("Phone number"), { target: { value: "7000000001" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(captureLead).not.toHaveBeenCalled(); // course is required

    fireEvent.change(screen.getByLabelText("Course you need help with"), { target: { value: "MBA" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    await waitFor(() => expect(captureLead).toHaveBeenCalledTimes(1));
    expect(captureLead.mock.calls[0]).toEqual([
      expect.objectContaining({ phoneNumber: "7000000001", interestedCourseName: "MBA", remarks: expect.stringContaining("Desktop enquiry popup") }),
    ]);
    expect(fetchSpy.mock.calls.some(([u]) => String(u).includes("submitEnquiry"))).toBe(false);
  });
});

describe("chatbot guest step", () => {
  it("after 3 questions asks for name and mobile (not a login), files a lead with the questions, then answers", async () => {
    Element.prototype.scrollIntoView = vi.fn(); // not in jsdom
    const sendMessage = vi.fn<(question: string) => Promise<void>>(async () => {});
    useAuthStore.setState({ isAuthenticated: false, userId: null, role: null });
    useChatStore.setState({ isChatbotOpen: true, messages: [], sendMessage, visitorMessageCount: 0 });
    render(
      <MemoryRouter>
        <Chatbot />
      </MemoryRouter>,
    );
    const ask = async (q: string) => {
      const box = screen.getByPlaceholderText("Ask me anything...");
      fireEvent.change(box, { target: { value: q } });
      await act(async () => {
        fireEvent.keyPress(box, { key: "Enter", code: "Enter", charCode: 13 });
      });
    };
    for (const q of ["Q1", "Q2", "Q3"]) await ask(q);
    expect(sendMessage).toHaveBeenCalledTimes(3);
    expect(screen.queryByText("Keep chatting, free")).toBeNull();

    act(() => useChatStore.setState({ messages: ["Q1", "Q2", "Q3"].map((text) => ({ text, isUser: true })) }));
    await ask("Which IIMs at 95 percentile?");
    expect(sendMessage).toHaveBeenCalledTimes(3);
    const form = screen.getByText("Keep chatting, free").closest("div")!.parentElement!;
    fireEvent.change(within(form).getByLabelText("Your name"), { target: { value: "Asha Patil" } });
    fireEvent.change(within(form).getByLabelText("Mobile number"), { target: { value: "7000000001" } });
    fireEvent.click(within(form).getByRole("checkbox"));
    fireEvent.click(within(form).getByRole("button", { name: "Continue chatting" }));

    await waitFor(() => expect(sendMessage).toHaveBeenCalledTimes(4));
    expect(sendMessage.mock.calls[3][0]).toBe("Which IIMs at 95 percentile?");
    expect(captureLead.mock.calls[0]).toEqual([
      expect.objectContaining({
        phoneNumber: "7000000001",
        remarks: expect.stringContaining('Chatbot: asked "Q1"; "Q2"; "Q3"; "Which IIMs at 95 percentile?"'),
      }),
    ]);
    expect(localStorage.getItem("pc_chat_guest_lead")).toBe("1");
  });
});

describe("on study-abroad pages, every enquiry goes to the study-abroad desk", () => {
  it("the Enquiry pop-up asks for the country and files a study-abroad enquiry, not a CRM lead", async () => {
    render(
      <MemoryRouter initialEntries={["/study-abroad/universities/uk"]}>
        <EnquiryPopup />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Enquiry" }));
    fireEvent.change(screen.getByPlaceholderText("Your name"), { target: { value: "Asha Patil" } });
    fireEvent.change(screen.getByPlaceholderText("Phone number"), { target: { value: "7000000001" } });
    fireEvent.change(screen.getByLabelText("Country you are interested in"), { target: { value: "United Kingdom" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    await waitFor(() => expect(sendAbroadQuickEnquiry).toHaveBeenCalledTimes(1));
    expect(sendAbroadQuickEnquiry.mock.calls[0]).toEqual([
      expect.objectContaining({
        name: "Asha Patil",
        phone: "7000000001",
        country: "United Kingdom",
        remarks: expect.stringContaining("Enquiry pop-up on /study-abroad/universities/uk/"),
      }),
    ]);
    expect(captureLead).not.toHaveBeenCalled();
  });

  it("the chatbot's name-and-mobile step on a study-abroad page goes to the study-abroad desk", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    const sendMessage = vi.fn<(question: string) => Promise<void>>(async () => {});
    useAuthStore.setState({ isAuthenticated: false, userId: null, role: null });
    useChatStore.setState({
      isChatbotOpen: true,
      messages: ["Q1", "Q2", "Q3"].map((text) => ({ text, isUser: true })),
      sendMessage,
      visitorMessageCount: 3,
    });
    render(
      <MemoryRouter initialEntries={["/study-abroad"]}>
        <Chatbot />
      </MemoryRouter>,
    );
    const box = screen.getByPlaceholderText("Ask me anything...");
    fireEvent.change(box, { target: { value: "UK MS fees?" } });
    await act(async () => {
      fireEvent.keyPress(box, { key: "Enter", code: "Enter", charCode: 13 });
    });
    const form = screen.getByText("Keep chatting, free").closest("div")!.parentElement!;
    fireEvent.change(within(form).getByLabelText("Your name"), { target: { value: "Asha Patil" } });
    fireEvent.change(within(form).getByLabelText("Mobile number"), { target: { value: "7000000001" } });
    fireEvent.click(within(form).getByRole("checkbox"));
    fireEvent.click(within(form).getByRole("button", { name: "Continue chatting" }));
    await waitFor(() => expect(sendAbroadQuickEnquiry).toHaveBeenCalledTimes(1));
    expect(sendAbroadQuickEnquiry.mock.calls[0]).toEqual([
      expect.objectContaining({ name: "Asha Patil", phone: "7000000001", remarks: expect.stringContaining("UK MS fees?") }),
    ]);
    expect(captureLead).not.toHaveBeenCalled();
  });
});

