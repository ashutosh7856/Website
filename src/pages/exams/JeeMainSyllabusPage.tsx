import { Link } from "react-router-dom";
import { ChevronDown, ExternalLink } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import QuickLeadForm from "@/components/leads/QuickLeadForm";
import { Container, Crumbs, FaqList, LinkCards, PageShell, Section, TableWrap, Td, Th } from "@/components/mba-public/MbaPublicUi";
import {
  JEE_MAIN_SYLLABUS_PATH,
  JEE_PATTERN,
  JEE_SYLLABUS_CONTENT as C,
  JEE_SYLLABUS_FAQS,
  JEE_SYLLABUS_OFFICIAL,
  JEE_SYLLABUS_SUBJECTS,
  JEE_SYLLABUS_UPDATED,
  JEE_SYLLABUS_YEAR as Y,
  REMOVED_UNITS,
  type SyllabusSubject,
} from "@/content/jeeMainSyllabus";
import { JEE_MAIN_PYQ_PATH } from "@/content/jeeMainPyq";
import { JEE_SESSION1 } from "@/data/homeExams";
import { EXAMS_HUB_PATH, examGuidePath } from "@/lib/examGuideRoutes.mjs";
import { faqJsonLd } from "@/lib/mbaPublic";
import { webPageJsonLd } from "@/lib/webPageSchema";

/**
 * /jee-main-syllabus: the JEE Main Paper 1 syllabus, unit by unit, with the pattern and what was removed.
 * Copy and sources in src/content/jeeMainSyllabus.ts. Units are native <details> so every topic is in
 * the prerendered HTML and works without JavaScript.
 */

const GUIDE_PATH = examGuidePath("jee-main");
const MOCK_PATH = "/free-jee-main-mock-test";

const TABS = [
  ...JEE_SYLLABUS_SUBJECTS.map((s) => ({ label: s.id === "mathematics" ? "Maths" : s.name, anchor: s.id })),
  { label: "Exam pattern", anchor: "pattern" },
  { label: "Removed chapters", anchor: "removed" },
  { label: "FAQs", anchor: "faq" },
];

const TOOLS = [
  { to: MOCK_PATH, label: "Free JEE Main mock test", detail: "75 questions in 3 hours, with solutions" },
  { to: JEE_MAIN_PYQ_PATH, label: "JEE Main previous year papers", detail: "2026, 2025 and 2024 papers by shift" },
  { to: "/jee-rank-predictor", label: "JEE Main rank predictor", detail: "Your expected rank from your marks" },
  { to: "/jee-college-predictor", label: "JEE Main college predictor", detail: "NITs, IIITs and GFTIs for your percentile" },
  { to: GUIDE_PATH, label: `JEE Main ${Y} exam guide`, detail: "Dates, eligibility, pattern and colleges" },
];

function SubjectSection({ subject }: { subject: SyllabusSubject }) {
  return (
    <Section id={subject.id} title={`JEE Main ${Y} ${subject.name} syllabus`} lead={<p>{subject.intro}</p>}>
      <ol className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {subject.units.map((u, i) => (
          <li key={u.name}>
            <details className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-3 transition-colors hover:bg-slate-50 sm:px-5 [&::-webkit-details-marker]:hidden">
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2F43F2]/[0.07] text-[13px] font-semibold tabular-nums text-[#2F43F2]"
                  aria-hidden
                >
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1 font-[Poppins] text-[16px] font-medium leading-snug text-[#0E1629]">
                  <span className="sr-only">Unit {i + 1}: </span>
                  {u.name}
                </span>
                <ChevronDown className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <ul className="space-y-2 px-4 pb-5 pl-[60px] text-[15.5px] leading-7 text-slate-700 sm:px-5 sm:pl-[64px]">
                {u.topics.map((t) => (
                  <li key={t} className="relative before:absolute before:-left-4 before:top-[0.7em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-slate-300">
                    {t}
                  </li>
                ))}
              </ul>
            </details>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export default function JeeMainSyllabusPage() {
  const crumbs = [
    { name: "Home", to: "/" },
    { name: "Entrance exams", to: EXAMS_HUB_PATH },
    { name: "JEE Main", to: GUIDE_PATH },
    { name: "Syllabus" },
  ];
  const jsonLd = [
    ...webPageJsonLd({
      name: C.h1,
      description: C.description,
      path: JEE_MAIN_SYLLABUS_PATH,
      crumbs: [
        { name: "Entrance exams", path: EXAMS_HUB_PATH },
        { name: "JEE Main", path: GUIDE_PATH },
        { name: "Syllabus" },
      ],
      dateModified: JEE_SYLLABUS_UPDATED.iso,
    }),
    faqJsonLd(JEE_SYLLABUS_FAQS),
  ];

  return (
    <>
      <PageSEO title={C.title} description={C.description} canonical={JEE_MAIN_SYLLABUS_PATH} jsonLd={jsonLd} />
      <PageShell>
        <section className="border-b border-slate-200 bg-white">
          <Container className="pb-9 pt-7 md:pb-12 md:pt-9">
            <Crumbs items={crumbs} />
            <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-10">
              <div className="min-w-0">
                <p className="mt-6 text-[14px] text-slate-500">Paper 1 · B.E./B.Tech</p>
                <h1 className="mt-2 max-w-3xl font-[Poppins] text-[28px] font-semibold leading-tight sm:text-[36px]">{C.h1}</h1>
                <p className="mt-4 max-w-3xl text-[16px] leading-7 text-slate-700">{C.answer}</p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link
                    to={MOCK_PATH}
                    className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#2F43F2] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#2335d0]"
                  >
                    Take a free JEE Main mock
                  </Link>
                  <Link
                    to="/jee-rank-predictor"
                    className="inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-[15px] font-semibold text-[#2F43F2] hover:bg-[#2F43F2]/5"
                  >
                    Predict your JEE Main rank
                  </Link>
                </div>
                <p className="mt-4 text-[13px] text-slate-500">
                  Updated <time dateTime={JEE_SYLLABUS_UPDATED.iso}>{JEE_SYLLABUS_UPDATED.label}</time>
                </p>
              </div>
              <aside aria-label="Get JEE Main counselling help" className="mt-8 lg:mt-6">
                <QuickLeadForm
                  intent="JEE Main syllabus"
                  course="Engineering Counselling"
                  exam="JEE Main"
                  formId="jee-main-syllabus"
                  heading="Free JEE Main counselling call"
                  subheading="A counsellor calls you back about your preparation, colleges and counselling. Free, no login."
                />
              </aside>
            </div>
          </Container>
        </section>

        <nav aria-label="Syllabus sections" className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
          <Container>
            <ul className="flex gap-1 overflow-x-auto py-1 text-[14px] font-medium [scrollbar-width:none]">
              {TABS.map((t) => (
                <li key={t.anchor} className="shrink-0">
                  <a
                    href={`#${t.anchor}`}
                    className="inline-flex min-h-11 items-center rounded-lg px-3 text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#2F43F2]"
                  >
                    {t.label}
                  </a>
                </li>
              ))}
            </ul>
          </Container>
        </nav>

        <Container className="space-y-12 pt-8">
          {JEE_SYLLABUS_SUBJECTS.map((s) => (
            <SubjectSection key={s.id} subject={s} />
          ))}

          <p className="max-w-3xl text-[14px] leading-6 text-slate-600">
            The official syllabus PDF is published by NTA on{" "}
            <a
              href={JEE_SYLLABUS_OFFICIAL.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#2F43F2] underline decoration-[#2F43F2]/30 underline-offset-2 hover:decoration-[#2F43F2]"
            >
              {JEE_SYLLABUS_OFFICIAL.label}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </a>
            .
          </p>

          <Section
            id="pattern"
            title={`JEE Main ${Y} exam pattern (Paper 1)`}
            lead={<p>Session 1 is on {JEE_SESSION1.long}. Session 2 is usually held in April.</p>}
          >
            <TableWrap caption={`JEE Main ${Y} Paper 1 pattern`} fit>
              <thead>
                <tr>
                  <Th>Subject</Th>
                  <Th className="text-right">MCQ</Th>
                  <Th className="text-right">Numerical</Th>
                  <Th className="text-right">Marks</Th>
                </tr>
              </thead>
              <tbody className="text-[15px]">
                {JEE_PATTERN.rows.map((r) => (
                  <tr key={r.subject}>
                    <Td className="font-medium">{r.subject}</Td>
                    <Td className="text-right tabular-nums">{r.mcq}</Td>
                    <Td className="text-right tabular-nums">{r.numerical}</Td>
                    <Td className="text-right tabular-nums">{r.marks}</Td>
                  </tr>
                ))}
                <tr>
                  <Td className="font-semibold">Total ({JEE_PATTERN.total.questions} questions)</Td>
                  <Td className="text-right font-semibold tabular-nums">{JEE_PATTERN.total.mcq}</Td>
                  <Td className="text-right font-semibold tabular-nums">{JEE_PATTERN.total.numerical}</Td>
                  <Td className="text-right font-semibold tabular-nums">{JEE_PATTERN.total.marks}</Td>
                </tr>
              </tbody>
            </TableWrap>
            <ul className="mt-4 max-w-3xl list-disc space-y-2 pl-5 text-[16px] leading-7 text-slate-700">
              {JEE_PATTERN.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
            <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-[#2F43F2]/20 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <h3 className="font-[Poppins] text-[16px] font-semibold">Practise the whole syllabus in this pattern</h3>
                <p className="mt-1 text-[15px] leading-6 text-slate-600">
                  A free full-length timed mock with the same marking, plus a solution for every question.
                </p>
              </div>
              <Link
                to={MOCK_PATH}
                className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-[#2F43F2] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#2335d0]"
              >
                Start the free mock
              </Link>
            </div>
          </Section>

          <Section
            id="removed"
            title="Chapters removed from the JEE Main syllabus"
            lead={
              <p>
                NTA cut the syllabus for JEE Main 2024, and the {Y} syllabus is unchanged from 2026. These whole units are
                no longer in it. A few topics inside the remaining units were dropped too; the unit lists above show only
                what is in the syllabus now.
              </p>
            }
          >
            <div className="grid gap-3 sm:grid-cols-3">
              {REMOVED_UNITS.map((r) => (
                <div key={r.subject} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <h3 className="font-[Poppins] text-[16px] font-semibold">{r.subject}</h3>
                  <ul className="mt-3 space-y-1.5 text-[15px] leading-6 text-slate-700">
                    {r.units.map((u) => (
                      <li key={u}>{u}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="mt-4 max-w-3xl text-[15px] leading-7 text-slate-700">
              Papers from 2023 and earlier still have questions on these chapters, so start with the{" "}
              <Link to={JEE_MAIN_PYQ_PATH} className="font-semibold text-[#2F43F2] hover:underline">
                JEE Main previous year papers from 2024 onward
              </Link>
              .
            </p>
          </Section>

          <Section id="faq" title="Frequently asked questions">
            <FaqList faqs={JEE_SYLLABUS_FAQS} />
          </Section>

          <Section id="tools" title="Free JEE Main tools">
            <LinkCards label="JEE Main tools and guides" items={TOOLS} />
          </Section>
        </Container>
      </PageShell>
    </>
  );
}
