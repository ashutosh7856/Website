import { useEffect, useState } from "react";
import { X } from "lucide-react";
import toast from "react-hot-toast";
import { useLocation } from "react-router-dom";
import { captureLead } from "@/api/leads";
import { sendAbroadQuickEnquiry } from "@/api/foreignStudent";
import { ABROAD_ENQUIRY_COUNTRIES, isStudyAbroadPath } from "@/lib/abroadCountries";
import { trackEvent } from "@/lib/analytics";
import { getTrackedSource, markLeadCaptured } from "@/lib/leadSource";
import { getPredictorSearch } from "@/lib/predictorIntent";
import { buildQuickLeadPayload, COURSE_CHOICES, normalizeIndianMobile } from "@/lib/quickLead";
import { canonicalPath } from "@/lib/siteUrl.mjs";
import { useAuthStore } from "@/store/AuthStore";
import { claimPopupSlot, releasePopupSlot } from "@/lib/popupSlot";

const ENQUIRY_AUTO_SHOWN_KEY = "revamp-enquiry-auto-shown";
const SHOW_DELAY_MS = 14000;

export default function EnquiryPopup() {
  const [isVisible, setIsVisible] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [course, setCourse] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { pathname } = useLocation();
  const abroad = isStudyAbroadPath(pathname);
  // The select holds a course on most pages and a country on study-abroad
  // pages: start again when the visitor crosses between the two.
  useEffect(() => {
    setCourse("");
  }, [abroad]);

  useEffect(() => {
    const hasAutoShown = sessionStorage.getItem(ENQUIRY_AUTO_SHOWN_KEY) === "true";
    if (hasAutoShown) return;

    let timerId = 0;
    const show = () => {
      // The pop-up is desktop-only (hidden below md). Opening it on a phone
      // showed nothing, yet its hidden copy kept the login prompt waiting.
      if (!window.matchMedia?.("(min-width: 768px)").matches) return;
      // Never on top of the login dialog, and not for someone signed in: they
      // are already a known lead. Checked when the timer fires, so logging in
      // during the wait also counts. (The side "Enquiry" tab still works.)
      const { isAuthenticated, isLoginToggle } = useAuthStore.getState();
      if (isAuthenticated || isLoginToggle) return;
      // Not while they are typing into a calculator or form: it stole the
      // click on "Calculate my score". Try again a little later instead.
      const active = document.activeElement;
      if ((active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName)) || !claimPopupSlot("enquiry")) {
        timerId = window.setTimeout(show, 10000);
        return;
      }
      setIsVisible(true);
      sessionStorage.setItem(ENQUIRY_AUTO_SHOWN_KEY, "true");
    };
    timerId = window.setTimeout(show, SHOW_DELAY_MS);

    return () => window.clearTimeout(timerId);
  }, []);

  // Hold the pop-up slot while open (also when opened from the side tab), so
  // the login prompt waits its turn; free it on close or unmount.
  useEffect(() => {
    if (!isVisible) return;
    claimPopupSlot("enquiry");
    return () => releasePopupSlot("enquiry");
  }, [isVisible]);

  const handleClose = () => {
    setIsVisible(false);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const mobile = normalizeIndianMobile(phone);

    if (!trimmedName || !mobile || !course) {
      toast.error(
        abroad
          ? "Please enter your name, a valid mobile number and the country you are interested in."
          : "Please enter your name, a valid mobile number and the course you need help with.",
      );
      return;
    }

    // On study-abroad pages the enquiry belongs to the study-abroad desk
    // (admin: Study Abroad Leads), like every other form on those pages.
    if (abroad) {
      const { source, landingPage } = getTrackedSource();
      const pagePath = canonicalPath(pathname);
      setIsSubmitting(true);
      try {
        await sendAbroadQuickEnquiry({
          name: trimmedName,
          phone: mobile,
          email: trimmedEmail,
          country: course === "Not decided yet" ? "" : course,
          remarks: [`Enquiry pop-up on ${pagePath}`, source ? `Source: ${source}` : "", landingPage ? `Landing page: ${landingPage}` : ""]
            .filter(Boolean)
            .join(". "),
        });
      } catch {
        setIsSubmitting(false);
        toast.error("That did not go through. Please try again, or phone +91 70047 89484.", { duration: 8000 });
        return;
      }
      setIsSubmitting(false);
      trackEvent("generate_lead", { form_id: "enquiry_popup_abroad", page_path: pagePath, course: "Study Abroad", lead_source: source || "direct" });
      toast.success("Thanks. A study-abroad counsellor will contact you soon.");
      setIsVisible(false);
      setName("");
      setPhone("");
      setEmail("");
      setCourse("");
      return;
    }

    // One place: the Leads list every other form on the site files to (with
    // page, source, course and exam; retried, and kept on this device if the
    // backend is down). The old separate Enquiries list is retired.
    const { source, landingPage } = getTrackedSource();
    const pagePath = canonicalPath(pathname);
    const exam = getPredictorSearch()?.exam;
    const lead = buildQuickLeadPayload(
      { name: trimmedName, phone: mobile },
      { pagePath, intent: "Desktop enquiry popup", source, landingPage, exam, course },
    );
    if (trimmedEmail) lead.email = trimmedEmail;

    setIsSubmitting(true);
    let sent = true;
    try {
      await captureLead(lead);
    } catch {
      sent = false;
    }
    setIsSubmitting(false);

    if (sent) {
      markLeadCaptured(mobile);
      trackEvent("generate_lead", { form_id: "enquiry_popup", page_path: pagePath, course, exam, lead_source: source || "direct" });
      toast.success("Thanks for your enquiry. We will contact you soon.");
      setIsVisible(false);
      setName("");
      setPhone("");
      setEmail("");
      setCourse("");
    } else {
      // The CRM lead is kept on this device and re-sent on the next visit.
      toast.error("Our server didn't respond. We've saved your details; for a call back now, phone +91 70047 89484.", { duration: 8000 });
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsVisible(true)}
        className="hidden md:flex fixed right-0 top-1/2 -translate-y-1/2 z-40 h-40 w-12 items-center justify-center rounded-l-2xl bg-[#0E1629] text-white font-poppins text-[13px] font-semibold tracking-[0.08em] cursor-pointer shadow-[-10px_10px_25px_rgba(14,22,41,0.3)] transition-colors hover:bg-[#1a2645]"
      >
        <span className="rotate-270 whitespace-nowrap">Enquiry</span>
      </button>

      {isVisible && (
        <div data-enquiry-popup="" className="hidden md:flex fixed inset-0 z-50 items-center justify-center bg-[#0E1629]/35 backdrop-blur-[2px]">
          <div className="w-107.5 rounded-2xl border border-[#DDE3F0] bg-white shadow-[0_24px_54px_rgba(14,22,41,0.25)] overflow-hidden">
            <div className="flex items-center justify-between bg-[#0E1629] px-5 py-4">
              <h3 className="font-poppins text-[17px] font-semibold text-white">
                Quick Enquiry
              </h3>
              <button
                type="button"
                onClick={handleClose}
                className="cursor-pointer rounded-full p-1 text-white/80 hover:bg-white/10 hover:text-white"
                aria-label="Close enquiry form"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-5">
              <p className="font-poppins text-[14px] text-[#6B7280]">
                Share your details and our team will contact you shortly.
              </p>

              <input
                type="text"
                name="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
                className="h-12 rounded-xl border border-[#E5E7EB] px-4 font-poppins text-[14px] outline-none focus:border-[#2F43F2]"
              />

              <input
                type="tel"
                name="phone"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="Phone number"
                className="h-12 rounded-xl border border-[#E5E7EB] px-4 font-poppins text-[14px] outline-none focus:border-[#2F43F2]"
              />

              <input
                type="email"
                name="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Email address (optional)"
                className="h-12 rounded-xl border border-[#E5E7EB] px-4 font-poppins text-[14px] outline-none focus:border-[#2F43F2]"
              />

              <select
                name="course"
                value={course}
                onChange={(event) => setCourse(event.target.value)}
                aria-label={abroad ? "Country you are interested in" : "Course you need help with"}
                className={`h-12 rounded-xl border border-[#E5E7EB] bg-white px-4 font-poppins text-[14px] outline-none focus:border-[#2F43F2] ${course ? "text-[#0E1629]" : "text-[#9CA3AF]"}`}
              >
                <option value="" disabled>
                  {abroad ? "Country you are interested in" : "Course you need help with"}
                </option>
                {(abroad ? ABROAD_ENQUIRY_COUNTRIES : COURSE_CHOICES).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-1 h-12 cursor-pointer rounded-xl bg-[#2F43F2] font-poppins text-[15px] font-semibold text-white transition-colors hover:bg-[#2437d1] disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Submitting..." : "Submit"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
