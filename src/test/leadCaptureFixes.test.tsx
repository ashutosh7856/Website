import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const captureLead = vi.hoisted(() => vi.fn(() => Promise.resolve({ ok: true })));
vi.mock("@/api/leads", async (original) => ({ ...(await original<typeof import("@/api/leads")>()), captureLead }));

import { applicationsClosed, partnerApplicationIntent } from "@/lib/partnerApply";
import { PartnerApplyTrigger } from "@/components/mba-public/PartnerApplyDialog";
import { contactMethodOf } from "@/lib/contactTracking";
import { chatLeadIntent } from "@/lib/chatLead";
import { getPredictorSearch, persistPredictorSearch } from "@/lib/predictorIntent";
import { noteLeadActivity } from "@/api/leads";
import { getCounsellingIntent, persistCounsellingIntent } from "@/lib/counsellingIntent";
import { useAuthStore } from "@/store/AuthStore";

/** Batch 1 of the lead audit: partner applications, study abroad, chatbot, activity on the lead. */

afterEach(() => {
  captureLead.mockClear();
  localStorage.clear();
});

describe("applicationsClosed", () => {
  // 4 Dec 2026, 10:00 in India.
  const now = new Date("2026-12-04T04:30:00Z");
  it.each([
    [null, false],
    ["", false],
    ["2026-12-04", false], // open through the deadline day
    ["2026-12-03", true],
    ["2027-01-15", false],
    ["2026-12", false], // open through the end of the month
    ["2026-11", true],
    ["Rolling", false],
  ])("%s → %s", (deadline, closed) => {
    expect(applicationsClosed(deadline, now)).toBe(closed);
  });

  it("uses India's date, not UTC: 23:30 UTC on the 3rd is already the 4th in India", () => {
    expect(applicationsClosed("2026-12-03", new Date("2026-12-03T19:00:00Z"))).toBe(true);
    expect(applicationsClosed("2026-12-03", new Date("2026-12-03T18:00:00Z"))).toBe(false);
  });
});

describe("<PartnerApplyTrigger />", () => {
  const renderTrigger = (deadline: string | null, sponsored = true) =>
    render(
      <MemoryRouter>
        <PartnerApplyTrigger
          slug="iims-pune"
          collegeName="International Institute of Management Studies, Pune"
          programme={sponsored ? "PGDM" : "All programmes"}
          target={{ url: "https://iims.example.ac.in/apply", sponsored }}
          deadline={deadline}
          formId="test_partner"
          className="btn"
        >
          Apply now
        </PartnerApplyTrigger>
      </MemoryRouter>,
    );

  it("opens a name-and-mobile form, files an MBA lead for the college and programme, then shows the application link", async () => {
    renderTrigger("2099-01-01");
    fireEvent.click(screen.getByRole("button", { name: "Apply now" }));
    expect(screen.getByRole("dialog")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Your name"), { target: { value: "Asha Patil" } });
    fireEvent.change(screen.getByLabelText("Mobile number"), { target: { value: "9876543210" } });
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "Continue to apply" }));

    const link = await screen.findByRole("link", { name: /open the .* application/i });
    expect(link.getAttribute("href")).toBe("https://iims.example.ac.in/apply");
    expect(link.getAttribute("rel")).toContain("sponsored");
    expect(captureLead).toHaveBeenCalledTimes(1);
    expect(captureLead.mock.calls[0]).toEqual([
      expect.objectContaining({
        phoneNumber: "9876543210",
        interestedCourseName: "MBA",
        interestedCollegeName: "International Institute of Management Studies, Pune",
        remarks: expect.stringContaining(partnerApplicationIntent("International Institute of Management Studies, Pune", "PGDM")),
      }),
    ]);
  });

  it("without an application link: the official website afterwards, not rel=sponsored", async () => {
    renderTrigger(null, false);
    fireEvent.click(screen.getByRole("button", { name: "Apply now" }));
    fireEvent.change(screen.getByLabelText("Your name"), { target: { value: "Asha Patil" } });
    fireEvent.change(screen.getByLabelText("Mobile number"), { target: { value: "9876543210" } });
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "Continue to apply" }));
    const link = await screen.findByRole("link", { name: /go to the .* website/i });
    expect(link.getAttribute("rel")).not.toContain("sponsored");
  });

  it("after the deadline: Applications closed, no button", () => {
    renderTrigger("2020-01-01");
    expect(screen.getByText("Applications closed")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Apply now" })).toBeNull();
  });
});

describe("contactMethodOf", () => {
  it.each([
    ["tel:+917004789484", "phone"],
    ["mailto:hello@procounsel.co.in", "email"],
    ["https://wa.me/917004789484?text=Hi", "whatsapp"],
    ["https://api.whatsapp.com/send?phone=917004789484", "whatsapp"],
    ["https://wa.me/?text=Look%20at%20this", null], // a share, not a chat with us
    ["https://procounsel.co.in/contact", null],
  ])("%s → %s", (href, method) => {
    expect(contactMethodOf(href)).toBe(method);
  });
});

describe("chatLeadIntent", () => {
  it("lists what the visitor asked, last five, trimmed", () => {
    const msgs = [
      { text: "Which IIMs at 95 percentile?", isUser: true },
      { text: "Here is a list…", isUser: false },
      { text: "Fees  of\nIIM Indore?", isUser: true },
    ];
    const out = chatLeadIntent(msgs, "x".repeat(200));
    expect(out).toContain('"Which IIMs at 95 percentile?"');
    expect(out).toContain('"Fees of IIM Indore?"');
    expect(out).not.toContain("Here is a list");
    expect(out).toContain(`${"x".repeat(137)}...`);
  });
});

describe("study abroad stays out of the counselling CRM", () => {
  it("a stored study-abroad search is dropped, not attached to a lead", () => {
    persistPredictorSearch({ exam: "Study Abroad", tool: "University Predictor", summary: "MS · CS" });
    expect(getPredictorSearch()).toBeNull();
    expect(localStorage.getItem("pc_predictor_search")).toBeNull();
    persistPredictorSearch({ exam: "CAT", tool: "Score Calculator", summary: "raw score 90" });
    expect(getPredictorSearch()?.exam).toBe("CAT");
  });
});

describe("noteLeadActivity", () => {
  it("adds the activity to the signed-in student's lead, leading the remark", async () => {
    // captureLeadFromUser calls the module's own captureLead, so watch the request itself.
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}", { status: 200 }));
    localStorage.setItem("phone", "+917000000001");
    persistPredictorSearch({ exam: "NEET UG", tool: "Rank Predictor", summary: "600 marks" });
    noteLeadActivity("PCSAT registration (GEN, male)", { firstName: "Asha" });
    await vi.waitFor(() => expect(fetchSpy).toHaveBeenCalled());
    const [url, init] = fetchSpy.mock.calls[0] as [string, RequestInit];
    expect(url).toContain("/api/leads/captureLead");
    const payload = JSON.parse(String(init.body)) as Record<string, string>;
    expect(payload.phoneNumber).toBe("7000000001");
    expect(payload.firstName).toBe("Asha");
    expect(payload.remarks.startsWith("PCSAT registration (GEN, male)")).toBe(true);
    expect(payload.remarks).not.toContain("Website login");
    // A stale tool search is not this activity's exam.
    expect(payload.remarks).not.toContain("600 marks");
    expect(payload.interestedExamName).toBeUndefined();
    fetchSpy.mockRestore();
  });

  it("does nothing without a phone", () => {
    noteLeadActivity("ProBuddy call");
    expect(captureLead).not.toHaveBeenCalled();
  });
});

describe("counselling choice on a shared device (lead audit item 8)", () => {
  it("is forgotten at logout", () => {
    persistCounsellingIntent({ slug: "mba-counselling", name: "MBA Counselling", expertise: ["MBA"], fromPath: "/mba-counselling" });
    expect(getCounsellingIntent()?.slug).toBe("mba-counselling");
    useAuthStore.getState().logout();
    expect(getCounsellingIntent()).toBeNull();
  });
});
