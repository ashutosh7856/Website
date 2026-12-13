import { Link } from "react-router-dom";
import { FileText } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import QuickLeadForm from "@/components/leads/QuickLeadForm";
import { Container, Crumbs, FaqList, LinkCards, PageShell, Section, TableWrap, Td, Th } from "@/components/mba-public/MbaPublicUi";
import { JEE_MAIN_SYLLABUS_PATH } from "@/content/jeeMainSyllabus";
import {
  JEE_MAIN_PYQ_PATH,
  JEE_PYQ_CONTENT as C,
  JEE_PYQ_FAQS,
  JEE_PYQ_HOW_TO,
  JEE_PYQ_SOURCES,
  JEE_PYQ_UPDATED,
  JEE_PYQ_WEIGHTAGE,
  JEE_PYQ_YEARS,
  SHIFT_TIMES,
  type Difficulty,
  type PyqShift,
  type PyqYear,
} from "@/content/jeeMainPyq";
import { EXAMS_HUB_PATH, examGuidePath } from "@/lib/examGuideRoutes.mjs";
import { faqJsonLd } from "@/lib/mbaPublic";
import { webPageJsonLd } from "@/lib/webPageSchema";

/**
 * /jee-main-previous-year-papers: JEE Main Paper 1 papers by year, session, date and shift, with
 * the official question paper where a public copy exists, each shift's reported difficulty, and
 * chapter weightage. Copy and sources in src/content/jeeMainPyq.ts. No answers or solutions here.
 */

const GUIDE_PATH = examGuidePath("jee-main");
const MOCK_PATH = "/free-jee-main-mock-test";

const TABS = [
  ...JEE_PYQ_YEARS.map((y) => ({ label: String(y.year), anchor: `jee-main-${y.year}` })),
  { label: "Chapter weightage", anchor: "weightage" },
  { label: "How to use them", anchor: "how-to-use" },
  { label: "FAQs", anchor: "faq" },
];

const TOOLS = [
  { to: MOCK_PATH, label: "Free JEE Main mock test", detail: "75 questions in 3 hours, with solutions" },
  { to: JEE_MAIN_SYLLABUS_PATH, label: "JEE Main syllabus", detail: "Every Physics, Chemistry and Maths unit" },
  { to: "/jee-main-marks-vs-percentile", label: "JEE Main marks vs percentile", detail: "What your score is worth" },
  { to: "/jee-college-predictor", label: "JEE Main college predictor", detail: "NITs, IIITs and GFTIs for your percentile" },
  { to: GUIDE_PATH, label: "JEE Main exam guide", detail: "Dates, eligibility, pattern and colleges" },
];

const DIFFICULTY_STYLE: Record<Difficulty, string> = {
  Easy: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  "Easy to moderate": "bg-emerald-50 text-emerald-800 ring-emerald-200",
  Moderate: "bg-sky-50 text-sky-800 ring-sky-200",
  "Moderate to difficult": "bg-amber-50 text-amber-900 ring-amber-200",
  Difficult: "bg-rose-50 text-rose-800 ring-rose-200",
};

const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

function ShiftRow({ s }: { s: PyqShift }) {
  return (
    <li className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
      <div className="min-w-0 flex-1">
        <p className="font-[Poppins] text-[16px] font-medium leading-snug text-[#0E1629]">
          <time dateTime={s.date}>{fmtDate(s.date)}</time>
          <span className="text-slate-400"> · </span>
          Shift {s.shift}
        </p>
        <p className="mt-0.5 text-[14px] text-slate-500">
          {SHIFT_TIMES[s.shift]}
          {s.toughest ? <> · Toughest: {s.toughest}</> : null}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
        {s.difficulty && (
          <span className={`inline-flex min-h-8 items-center rounded-full px-3 text-[13px] font-medium ring-1 ring-inset ${DIFFICULTY_STYLE[s.difficulty]}`}>
            {s.difficulty}
          </span>
        )}
        {s.paperUrl && (
          <a
            href={s.paperUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#2F43F2]/25 bg-white px-4 text-[14.5px] font-semibold text-[#2F43F2] transition-colors hover:border-[#2F43F2] hover:bg-[#2F43F2]/5"
          >
            <FileText className="h-4 w-4" aria-hidden />
            Question paper
            <span className="sr-only">
              {" "}
              for {fmtDate(s.date)} shift {s.shift} (PDF)
            </span>
          </a>
        )}
      </div>
    </li>
  );
}

function YearSection({ y }: { y: PyqYear }) {
  return (
    <Section id={`jee-main-${y.year}`} title={`JEE Main ${y.year} question papers`} lead={<p>{y.intro}</p>}>
      <div className="space-y-6">
        {y.sessions.map((session) => (
          <div key={session.name}>
            <h3 className="font-[Poppins] text-[17px] font-semibold text-[#0E1629]">
              {session.name} <span className="font-normal text-slate-500">· {session.shifts.length} shifts</span>
            </h3>
            {session.note && <p className="mt-1 max-w-3xl text-[14.5px] leading-6 text-slate-600">{session.note}</p>}
            <ul className="mt-3 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {session.shifts.map((s) => (
                <ShiftRow key={`${s.date}-${s.shift}`} s={s} />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

export default function JeeMainPyqPage() {
  const crumbs = [
    { name: "Home", to: "/" },
    { name: "Entrance exams", to: EXAMS_HUB_PATH },
    { name: "JEE Main", to: GUIDE_PATH },
    { name: "Previous year papers" },
  ];
  const jsonLd = [
    ...webPageJsonLd({
      name: C.h1,
      description: C.description,
      path: JEE_MAIN_PYQ_PATH,
      crumbs: [
        { name: "Entrance exams", path: EXAMS_HUB_PATH },
        { name: "JEE Main", path: GUIDE_PATH },
        { name: "Previous year papers" },
      ],
      dateModified: JEE_PYQ_UPDATED.iso,
    }),
    faqJsonLd(JEE_PYQ_FAQS),
  ];

  return (
    <>
      <PageSEO title={C.title} description={C.description} canonical={JEE_MAIN_PYQ_PATH} jsonLd={jsonLd} />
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
                    to={JEE_MAIN_SYLLABUS_PATH}
                    className="inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-[15px] font-semibold text-[#2F43F2] hover:bg-[#2F43F2]/5"
                  >
                    See the JEE Main syllabus
                  </Link>
                </div>
                <p className="mt-4 text-[13px] text-slate-500">
                  Updated <time dateTime={JEE_PYQ_UPDATED.iso}>{JEE_PYQ_UPDATED.label}</time>
                </p>
              </div>
              <aside aria-label="Get JEE Main counselling help" className="mt-8 lg:mt-6">
                <QuickLeadForm
                  intent="JEE Main previous year papers"
                  course="Engineering Counselling"
                  exam="JEE Main"
                  formId="jee-main-previous-year-papers"
                  heading="Free JEE Main counselling call"
                  subheading="A counsellor calls you back about your preparation, colleges and counselling. Free, no login."
                />
              </aside>
            </div>
          </Container>
        </section>

        <nav aria-label="Page sections" className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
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
          {JEE_PYQ_YEARS.map((y) => (
            <YearSection key={y.year} y={y} />
          ))}

          <Section id="weightage" title="JEE Main chapter weightage by subject" lead={<p>{JEE_PYQ_WEIGHTAGE.basis}</p>}>
            <div className="grid gap-4 lg:grid-cols-3">
              {JEE_PYQ_WEIGHTAGE.subjects.map((subj) => (
                <div key={subj.name} className="min-w-0">
                  <TableWrap caption={`JEE Main ${subj.name} chapter weightage`} fit>
                    <thead>
                      <tr>
                        <Th>{subj.name}</Th>
                        <Th className="w-[34%] text-right">Questions</Th>
                      </tr>
                    </thead>
                    <tbody className="text-[15px]">
                      {subj.rows.map((r) => (
                        <tr key={r.chapter}>
                          <Td>{r.chapter}</Td>
                          <Td className="text-right tabular-nums">{r.questions}</Td>
                        </tr>
                      ))}
                    </tbody>
                  </TableWrap>
                </div>
              ))}
            </div>
            <p className="mt-4 max-w-3xl text-[15px] leading-7 text-slate-600">{JEE_PYQ_WEIGHTAGE.note}</p>
          </Section>

          <Section id="how-to-use" title="How to use JEE Main previous year papers">
            <ol className="grid gap-3 sm:grid-cols-2">
              {JEE_PYQ_HOW_TO.map((step, i) => (
                <li key={step.title} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <p className="flex items-center gap-3 font-[Poppins] text-[16px] font-semibold text-[#0E1629]">
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2F43F2]/[0.07] text-[13px] tabular-nums text-[#2F43F2]"
                      aria-hidden
                    >
                      {i + 1}
                    </span>
                    {step.title}
                  </p>
                  <p className="mt-2 text-[15.5px] leading-7 text-slate-700">{step.body}</p>
                </li>
              ))}
            </ol>
            <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-[#2F43F2]/20 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <h3 className="font-[Poppins] text-[16px] font-semibold">Finished the papers? Try a fresh full-length mock</h3>
                <p className="mt-1 text-[15px] leading-6 text-slate-600">
                  New questions in the current 75-question pattern, timed, with a solution for every question.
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

          <Section id="faq" title="Frequently asked questions">
            <FaqList faqs={JEE_PYQ_FAQS} />
          </Section>

          <Section id="tools" title="Free JEE Main tools">
            <LinkCards label="JEE Main tools and guides" items={TOOLS} />
          </Section>

          <Section id="sources" title="Sources">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <p className="text-[14px] text-slate-600">
                Shift dates, difficulty and chapter weightage were checked against these on {JEE_PYQ_UPDATED.label}.
              </p>
              <ul className="mt-3 space-y-1.5 text-[14px] leading-6">
                {JEE_PYQ_SOURCES.map((src) => (
                  <li key={src.url}>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-600 underline decoration-dotted underline-offset-2 [overflow-wrap:anywhere] hover:text-[#2F43F2]"
                    >
                      {src.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </Section>
        </Container>
      </PageShell>
    </>
  );
}
