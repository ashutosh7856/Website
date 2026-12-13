import type { ReactNode } from "react";
import QuickLeadForm from "@/components/leads/QuickLeadForm";
import { Container, Crumbs, LinkCards, Section, type LinkItem } from "@/components/mba-public/MbaPublicUi";
import type { Crumb } from "@/lib/mbaPublic";
import {
  JEE_ADMIT_CARD_PATH,
  JEE_ANSWER_KEY_PATH,
  JEE_MARKS_PERCENTILE_PATH,
  JEE_SCORE_CALCULATOR_PATH,
  JEE_SHIFT_PERCENTILE_PATH,
} from "@/lib/jeeResultRoutes.mjs";
import { FREE_MOCK_PAGES } from "@/lib/freeMockRoutes.mjs";

/**
 * Shared pieces of the JEE Main exam-season pages (/jee-main-2027-admit-card,
 * /jee-main-2027-answer-key, /jee-main-marks-vs-percentile, /jee-main-score-calculator): the hero with the callback form beside it and
 * the "what to do next" links. Visual language of the public MBA / free mock
 * pages (MbaPublicUi), with 16px body text for phones.
 */

const JEE_MOCK_PATH = FREE_MOCK_PAGES.find((p) => p.slug === "jee-main")?.path ?? "/free-jee-main-mock-test";

const NEXT_STEPS: LinkItem[] = [
  { to: JEE_ADMIT_CARD_PATH, label: "JEE Main 2027 admit card", detail: "City slip and admit card dates, what to carry" },
  { to: JEE_SCORE_CALCULATOR_PATH, label: "JEE Main score calculator", detail: "Marks from your correct and wrong answers" },
  { to: JEE_MARKS_PERCENTILE_PATH, label: "Marks vs percentile", detail: "What your score meant in 2025 and 2026" },
  { to: JEE_SHIFT_PERCENTILE_PATH, label: "Shift-wise percentile predictor", detail: "Percentile for your marks in your own shift" },
  { to: JEE_ANSWER_KEY_PATH, label: "JEE Main 2027 answer key", detail: "Shift-wise key, objections and scoring" },
  { to: "/jee-rank-predictor", label: "JEE Main rank predictor", detail: "Your expected rank from your marks" },
  { to: "/jee-college-predictor", label: "JEE Main college predictor", detail: "NITs, IIITs and GFTIs for your rank" },
  { to: JEE_MOCK_PATH, label: "Free JEE Main mock test", detail: "Full-length, +4/−1, with solutions" },
  { to: "/exams/jee-main", label: "JEE Main exam guide", detail: "Dates, pattern, eligibility and colleges" },
];

export function JeeNextSteps({ current, title = "What to do next" }: { current: string; title?: string }) {
  return (
    <Section id="next-steps" title={title}>
      <LinkCards label="JEE Main tools" items={NEXT_STEPS.filter((s) => s.to !== current)} />
    </Section>
  );
}

export function JeeHero({
  crumbs,
  eyebrow,
  h1,
  answer,
  updated,
  formId,
  intent,
  leadHeading,
  leadSubheading,
  children,
}: {
  crumbs: Crumb[];
  eyebrow: string;
  h1: string;
  answer: ReactNode;
  updated: { iso: string; label: string };
  formId: string;
  intent: string;
  leadHeading: string;
  leadSubheading: string;
  children?: ReactNode;
}) {
  return (
    <section className="border-b border-slate-200 bg-white">
      <Container className="pb-9 pt-7 md:pb-12 md:pt-9">
        <Crumbs items={crumbs} />
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-10">
          <div className="min-w-0">
            <p className="mt-6 text-[14px] text-slate-500">{eyebrow}</p>
            <h1 className="mt-2 max-w-3xl font-[Poppins] text-[28px] font-semibold leading-tight sm:text-[36px]">{h1}</h1>
            <div className="mt-4 max-w-3xl text-[16px] leading-7 text-slate-700">{answer}</div>
            {children}
            <p className="mt-4 text-[13px] text-slate-500">
              Updated <time dateTime={updated.iso}>{updated.label}</time>
            </p>
          </div>
          <aside aria-label="Get JEE counselling help" className="mt-8 lg:mt-6">
            <QuickLeadForm
              intent={intent}
              course="Engineering Counselling"
              exam="JEE Main"
              formId={formId}
              heading={leadHeading}
              subheading={leadSubheading}
            />
          </aside>
        </div>
      </Container>
    </section>
  );
}

/** Body copy at 16px on phones (the shared Section lead is 14.5px). */
export function Prose({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`max-w-3xl space-y-3 text-[16px] leading-7 text-slate-700 ${className}`}>{children}</div>;
}
