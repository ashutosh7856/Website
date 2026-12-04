import { useState } from "react";
import { ArrowRight, ClipboardList, ListChecks, Send, type LucideIcon } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import LeadDialog from "./LeadDialog";
import SectionLabel from "./SectionLabel";

const STEPS: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: ClipboardList,
    title: "Tell us your exam and goals",
    text: "Share your exam, score or rank, budget and the colleges you are considering. It takes two minutes.",
  },
  {
    icon: ListChecks,
    title: "Get a realistic shortlist",
    text: "A counsellor checks official cut-offs, fees and your profile, and builds a safe, target and dream list with you.",
  },
  {
    icon: Send,
    title: "Apply with confidence",
    text: "Get help with forms, deadlines, choice filling and interviews, round by round, until you have a seat.",
  },
];

/** "How ProCounsel works": three steps and the counselling call. */
export default function HowItWorks() {
  const [open, setOpen] = useState(false);
  return (
    <section aria-labelledby="how-it-works-heading" className="w-full bg-white py-10 md:py-16">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <SectionLabel>How it works</SectionLabel>
        <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <h2 id="how-it-works-heading" className="font-[Poppins] text-[22px] md:text-[30px] font-bold leading-tight text-[#0E1629]">
            From score to seat in three steps
          </h2>
          <button
            type="button"
            onClick={() => {
              setOpen(true);
              trackEvent("home_tool_click", { exam: "all", tool: "counselling_call", location: "how_it_works" });
            }}
            className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-xl bg-[#2F43F2] px-5 font-[Poppins] text-[14px] font-semibold text-white hover:bg-[#2335d0] cursor-pointer"
          >
            Start with a free call <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <ol className="mt-8 grid gap-4 md:grid-cols-3 md:gap-6">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative rounded-[20px] border border-[#E3E7F0] bg-[#F8FAFF] p-5 md:p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#2F43F2] text-white">
                  <s.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-[Poppins] text-[13px] font-semibold uppercase tracking-wider text-[#2F43F2]">Step {i + 1}</span>
              </div>
              <h3 className="mt-4 font-[Poppins] text-[17px] md:text-[18px] font-semibold text-[#0E1629]">{s.title}</h3>
              <p className="mt-2 font-[Poppins] text-[14px] leading-relaxed text-[#4B5563]">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
      {open && (
        <LeadDialog
          title="Get a free counselling call"
          subheading="Tell us your exam and what you need help with. A ProCounsel counsellor will call you back. Free."
          intent="Home page: how it works"
          formId="home_how_it_works"
          askCourse
          onClose={() => setOpen(false)}
        />
      )}
    </section>
  );
}
