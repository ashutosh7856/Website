import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { useLocation } from "react-router-dom";
import { createForeignStudent } from "@/api/foreignStudent";
import DialogShell from "@/components/Revamp/home/DialogShell";
import type { AbroadUniversity } from "@/data/abroadUniversities";
import { abroadCountry, routeLabel } from "@/lib/abroadUniversities";
import { getTrackedSource } from "@/lib/leadSource";
import { normalizeIndianMobile } from "@/lib/quickLead";
import { canonicalPath } from "@/lib/siteUrl.mjs";
import { INTAKES, QUALIFICATIONS, startYearOf } from "@/lib/studyAbroad";

/**
 * Apply for one university (study-abroad university pages). Login-free. Saves
 * one record to the study-abroad desk (POST /api/foreignStudent/createForeignStudent,
 * the admin panel's Study Abroad Leads) with the university, country, level,
 * intake and route, never to the counselling CRM. A counsellor then calls to
 * shortlist courses and check entry requirements and fees, which this page
 * does not list.
 */

const field =
  "h-11 w-full rounded-xl border border-gray-200 bg-white px-3.5 text-[14px] text-[#0E1629] outline-none focus:border-[#2F43F2] focus:ring-2 focus:ring-[#2F43F2]/15";
const label = "mb-1.5 block text-[12.5px] font-medium text-gray-600";

export function AbroadApplyDialog({ university, onClose }: { university: AbroadUniversity; onClose: () => void }) {
  const { pathname } = useLocation();
  const country = abroadCountry(university.country);
  const levelOptions = [
    ...university.levels.filter((l) => l !== "All study levels"),
    ...(university.levels.includes("All study levels") ? ["Undergraduate", "Postgraduate"] : []),
  ].filter((l, i, all) => all.indexOf(l) === i);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [qualification, setQualification] = useState<string>(QUALIFICATIONS[2]);
  const [level, setLevel] = useState<string>(levelOptions[0] ?? "Not sure yet");
  const [intake, setIntake] = useState<string>(INTAKES[1]);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const digits = normalizeIndianMobile(phone);
    if (name.trim().length < 2) return setError("Enter your full name");
    if (!digits) return setError("Enter a valid 10-digit mobile number");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setError("Enter a valid email address");
    if (!consent) return setError("Please agree to be contacted about your application");
    setError("");
    const { source, landingPage } = getTrackedSource();
    const routes = university.routes.map(routeLabel).join("; ");
    const remarks = [
      `Help applying to: ${university.name} (${country?.name ?? university.country})`,
      `Level: ${level}`,
      `Intake: ${intake}`,
      `Routes listed: ${routes}`,
      university.campuses.length ? `Campuses: ${university.campuses.join(", ")}` : "",
      `Page: ${canonicalPath(pathname)}`,
      source ? `Source: ${source}` : "",
      landingPage ? `Landing page: ${landingPage}` : "",
    ]
      .filter(Boolean)
      .join(". ");
    setSending(true);
    try {
      await createForeignStudent({
        name: name.trim(),
        phone: digits,
        email: email.trim(),
        qualification,
        interestedCountry: country?.name ?? university.country,
        startYear: startYearOf(intake),
        interestedUniversity: university.name,
        remarks,
      });
    } catch (err) {
      console.error("[ProCounsel] University application failed:", err);
      setSending(false);
      setError("That did not go through. Check your connection and send it again.");
      return;
    }
    setSending(false);
    const w = window as Window & { dataLayer?: Record<string, unknown>[] };
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ event: "study_abroad_lead_submitted", form_id: "abroad_university_apply", lead_source: source || "direct" });
    setDone(true);
  };

  return (
    <DialogShell label={`Get help applying to ${university.name}`} onClose={onClose}>
      {done ? (
        <div className="p-6" role="status">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#2F43F2]/10">
            <Check className="h-5 w-5 text-[#2F43F2]" aria-hidden />
          </div>
          <h2 className="mt-4 font-[Poppins] text-[19px] font-semibold text-[#0E1629]">Thanks, {name.trim().split(/\s+/)[0]}.</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-gray-600">
            A ProCounsel study-abroad counsellor will call you about {university.name}: the right course, entry requirements,
            fees and deadlines for {intake === "Not decided yet" ? "your intake" : intake}, and the application itself. Free.
          </p>
        </div>
      ) : (
        <form onSubmit={submit} className="p-6" noValidate>
          <h2 className="pr-8 font-[Poppins] text-[19px] font-semibold leading-snug text-[#0E1629]">
            Get help applying to {university.name}
          </h2>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-gray-600">
            {country?.name}. A ProCounsel study-abroad counsellor will call you to check the right course, entry requirements
            and fees, and help with your application. Free, no login.
          </p>
          <div className="mt-5 space-y-3.5">
            <div>
              <label className={label} htmlFor="apply-name">Your name</label>
              <input id="apply-name" className={field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
            </div>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className={label} htmlFor="apply-phone">Mobile number</label>
                <input id="apply-phone" className={field} type="tel" inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="10-digit mobile" />
              </div>
              <div>
                <label className={label} htmlFor="apply-email">Email</label>
                <input id="apply-email" className={field} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <div>
                <label className={label} htmlFor="apply-qualification">Completed</label>
                <select id="apply-qualification" className={field} value={qualification} onChange={(e) => setQualification(e.target.value)}>
                  {QUALIFICATIONS.map((q) => (
                    <option key={q}>{q}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={label} htmlFor="apply-level">Study level</label>
                <select id="apply-level" className={field} value={level} onChange={(e) => setLevel(e.target.value)}>
                  {[...levelOptions, "Not sure yet"].map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={label} htmlFor="apply-intake">Intake</label>
                <select id="apply-intake" className={field} value={intake} onChange={(e) => setIntake(e.target.value)}>
                  {INTAKES.map((i) => (
                    <option key={i}>{i}</option>
                  ))}
                </select>
              </div>
            </div>
            <label className="flex cursor-pointer items-start gap-2.5 text-[12.5px] leading-snug text-gray-600">
              <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#2F43F2]" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              I agree to be contacted by ProCounsel about this application.
            </label>
            {error && (
              <p className="text-[13px] text-red-600" role="alert">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={sending}
              className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#2F43F2] font-[Poppins] text-[15px] font-semibold text-white hover:bg-[#2335d0] disabled:opacity-60"
            >
              {sending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
              Request a counsellor call
            </button>
            <p className="text-[11.5px] leading-snug text-gray-500">
              {university.name} sets its own entry requirements and makes its own admission decision. ProCounsel helps you
              prepare and submit the application.
            </p>
          </div>
        </form>
      )}
    </DialogShell>
  );
}
