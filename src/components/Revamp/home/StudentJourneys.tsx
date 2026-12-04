import { useState } from "react";
import { ArrowRight, Briefcase, Cog, HeartPulse, type LucideIcon } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import LeadDialog from "./LeadDialog";
import SectionLabel from "./SectionLabel";

/**
 * "How students use ProCounsel": three example journeys built on situations our
 * counsellors see every season. They are labelled as examples on the page;
 * they are not individual students' stories or results, and must never be
 * presented as such. Replace or add real stories only with the student's
 * written permission.
 */
const JOURNEYS: { icon: LucideIcon; tint: string; tag: string; situation: string; steps: string[]; outcome: string }[] = [
  {
    icon: Briefcase,
    tint: "bg-[#EEF0FE] text-[#2F43F2]",
    tag: "MBA · after CAT",
    situation: "92 percentile in CAT, engineering graduate, no work experience, unsure which calls are realistic.",
    steps: [
      "Checked the score against every IIM's published minimums and sectional cut-offs",
      "Built a shortlist of safe, target and dream colleges, IIM and non-IIM",
      "Planned XAT and SNAP as back-ups and started GD-PI practice early",
    ],
    outcome: "A clear list of where to apply and what to prepare for, before results are out.",
  },
  {
    icon: HeartPulse,
    tint: "bg-[#FDECF3] text-[#B4235F]",
    tag: "NEET · counselling",
    situation: "520 in NEET UG, Maharashtra domicile, confused between all-India and state counselling.",
    steps: [
      "Compared MCC all-India quota and state quota cut-offs for the score",
      "Registered for both processes and ordered choices by fees and location",
      "Tracked every round, including the stray vacancy round",
    ],
    outcome: "No round missed, and every choice filled with a reason behind it.",
  },
  {
    icon: Cog,
    tint: "bg-[#E6F4FB] text-[#0B6A94]",
    tag: "Engineering · JEE + MHT-CET",
    situation: "JEE Main 92 percentile and MHT-CET 97 percentile, torn between branch and college.",
    steps: [
      "Used both exams: JoSAA for NITs and IIITs, Maharashtra CAP for state colleges",
      "Weighed branch against college with placement and fee data",
      "Filled the option form in the right order before each deadline",
    ],
    outcome: "Two counselling processes handled together, without losing a seat to a missed date.",
  },
];

export default function StudentJourneys() {
  const [open, setOpen] = useState(false);
  return (
    <section aria-labelledby="journeys-heading" className="w-full bg-[#F5F7FB] py-10 md:py-16">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <SectionLabel>Student journeys</SectionLabel>
        <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 id="journeys-heading" className="font-[Poppins] text-[22px] md:text-[30px] font-bold leading-tight text-[#0E1629]">
              How students use ProCounsel
            </h2>
            <p className="mt-1 font-[Poppins] text-[14px] md:text-[15px] text-[#4B5563]">
              Example journeys based on situations our counsellors handle every season.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setOpen(true);
              trackEvent("home_tool_click", { exam: "all", tool: "counselling_call", location: "student_journeys" });
            }}
            className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-xl bg-[#FA660F] px-5 font-[Poppins] text-[14px] font-semibold text-white hover:bg-[#e85a07] cursor-pointer"
          >
            Plan my journey <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <ul className="mt-8 grid gap-4 md:grid-cols-3 md:gap-6">
          {JOURNEYS.map((j) => (
            <li key={j.tag} className="flex flex-col rounded-[20px] border border-[#E3E7F0] bg-white p-5 md:p-6 shadow-[0_2px_6px_rgba(15,23,42,0.04)]">
              <div className="flex items-center gap-3">
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${j.tint}`}>
                  <j.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="rounded-full bg-[#F5F7FB] px-3 py-1 font-[Poppins] text-[12px] font-semibold text-[#0E1629]">{j.tag}</span>
              </div>
              <p className="mt-4 font-[Poppins] text-[12px] font-semibold uppercase tracking-wider text-[#6B7280]">The situation</p>
              <h3 className="mt-1 font-[Poppins] text-[16px] font-semibold leading-snug text-[#0E1629]">{j.situation}</h3>
              <p className="mt-4 font-[Poppins] text-[12px] font-semibold uppercase tracking-wider text-[#6B7280]">What the counsellor did</p>
              <ol className="mt-2 space-y-2">
                {j.steps.map((s, i) => (
                  <li key={s} className="flex gap-2 font-[Poppins] text-[13.5px] leading-relaxed text-[#374151]">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2F43F2] text-[11px] font-semibold text-white">
                      {i + 1}
                    </span>
                    {s}
                  </li>
                ))}
              </ol>
              <p className="mt-auto pt-4 font-[Poppins] text-[13.5px] font-medium leading-relaxed text-emerald-800">
                <span className="mr-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[11.5px] font-semibold uppercase tracking-wide text-emerald-700">Outcome</span>
                {j.outcome}
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-4 font-[Poppins] text-[12px] text-[#6B7280]">
          These are illustrative examples of common situations, not individual students&rsquo; stories or results. Every student&rsquo;s plan is different.
        </p>
      </div>
      {open && (
        <LeadDialog
          title="Plan your admission journey"
          subheading="Tell us your exam and score. A ProCounsel counsellor will call you back and plan your next steps with you. Free."
          intent="Home page: student journeys"
          formId="home_student_journeys"
          askCourse
          onClose={() => setOpen(false)}
        />
      )}
    </section>
  );
}
