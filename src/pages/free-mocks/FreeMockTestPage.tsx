import { Link } from "react-router-dom";
import { Clock3, ExternalLink, FileText, ListChecks } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import QuickLeadForm from "@/components/leads/QuickLeadForm";
import StartMockButton from "@/components/free-mocks/StartMockButton";
import {
  Container,
  Crumbs,
  FaqList,
  HowToSteps,
  LinkCards,
  PageShell,
  Section,
  TableWrap,
  Td,
  Th,
} from "@/components/mba-public/MbaPublicUi";
import { FREE_MOCKS, freeMock, mockCountLine, type FreeMockContent, type MockPaperCard, type MockTestCard } from "@/content/freeMocks";
import { FREE_MOCK_TESTS_PATH, type FreeMockSlug } from "@/lib/freeMockRoutes.mjs";
import { faqJsonLd, howToJsonLd } from "@/lib/mbaPublic";
import { webPageJsonLd } from "@/lib/webPageSchema";

/**
 * /free-jee-main-mock-test and /free-neet-mock-test: what the free mock contains, its pattern
 * and coverage, and a Start button per test (login first; the test itself runs at /mock-test/<id>).
 * Copy in src/content/freeMocks.ts. No question, answer or solution is on this page.
 */

/** When this page's copy was last edited (WebPage dateModified and the visible date). */
const UPDATED = { iso: "2026-12-13", label: "13 Dec 2026" };

const TABS = [
  { label: "Tests", anchor: "tests" },
  { label: "Pattern", anchor: "pattern" },
  { label: "Syllabus covered", anchor: "coverage" },
  { label: "How to use it", anchor: "how-to-use" },
  { label: "FAQs", anchor: "faq" },
];

function Meta({ test }: { test: MockTestCard }) {
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-slate-600">
      <span className="inline-flex items-center gap-1.5">
        <ListChecks className="h-4 w-4 text-slate-400" aria-hidden />
        {test.questions} questions
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Clock3 className="h-4 w-4 text-slate-400" aria-hidden />
        {test.minutes >= 60 && test.minutes % 60 === 0 ? `${test.minutes / 60} hour${test.minutes > 60 ? "s" : ""}` : `${test.minutes} min`}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <FileText className="h-4 w-4 text-slate-400" aria-hidden />
        {test.marks} marks
      </span>
    </p>
  );
}

/** One paper: its full mock, then its subject tests. `labelled` adds the paper's own heading ("Mock 02"). */
function PaperTests({ mock, paper, labelled }: { mock: FreeMockContent; paper: MockPaperCard; labelled: boolean }) {
  const [full, ...subjects] = paper.tests;
  const Card = labelled ? "h4" : "h3";
  const headingId = `paper-${paper.paperId}`;
  return (
    <section aria-labelledby={labelled ? headingId : undefined} className="space-y-4">
      {labelled && (
        <div className="flex items-center gap-3">
          <h3 id={headingId} className="shrink-0 font-[Poppins] text-[17px] font-semibold text-slate-900 sm:text-[18px]">
            {mock.name} {paper.label}
          </h3>
          <span className="h-px flex-1 bg-slate-200" aria-hidden />
        </div>
      )}
      <article className="relative overflow-hidden rounded-2xl border border-[#2F43F2]/25 bg-white p-5 shadow-[0_1px_2px_rgba(14,22,41,0.04),0_8px_24px_-12px_rgba(47,67,242,0.25)] sm:p-7">
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/3 bg-gradient-to-l from-[#2F43F2]/[0.06] to-transparent sm:block" aria-hidden />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-[#2F43F2]">Full-length · {mock.name} pattern</p>
            <Card className="mt-1 font-[Poppins] text-[20px] font-semibold sm:text-[22px]">
              {mock.name} {full.name.toLowerCase()}
            </Card>
            <div className="mt-2">
              <Meta test={full} />
            </div>
            <p className="mt-3 max-w-xl text-[14px] leading-6 text-slate-600">{full.detail}</p>
          </div>
          <StartMockButton testId={full.testId} label="Start full mock" className="w-full shrink-0 sm:w-auto" />
        </div>
      </article>

      <ul className={`grid gap-3 sm:grid-cols-2 ${subjects.length > 3 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
        {subjects.map((t) => (
          <li key={t.testId} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-md">
            <Card className="font-[Poppins] text-[16px] font-semibold">{t.name}</Card>
            <div className="mt-2">
              <Meta test={t} />
            </div>
            <p className="mt-2 flex-1 text-[13.5px] leading-6 text-slate-600">{t.detail}</p>
            <StartMockButton testId={t.testId} label="Start" variant="secondary" className="mt-4 w-full" />
          </li>
        ))}
      </ul>
    </section>
  );
}

function TestCards({ mock }: { mock: FreeMockContent }) {
  const labelled = mock.papers.length > 1;
  return (
    <div className="space-y-4">
      <div className={labelled ? "space-y-10" : undefined}>
        {mock.papers.map((paper) => (
          <PaperTests key={paper.paperId} mock={mock} paper={paper} labelled={labelled} />
        ))}
      </div>
      <p className="text-[13px] leading-6 text-slate-500">
        {labelled
          ? "Each mock is a different paper. A subject test uses the same questions as that subject in its full mock, so take the full mock first if you want an unseen paper."
          : "A subject test uses the same questions as that subject in the full mock, so take the full mock first if you want an unseen paper."}
      </p>
    </div>
  );
}

export default function FreeMockTestPage({ slug }: { slug: FreeMockSlug }) {
  const mock = freeMock(slug);
  const full = mock.papers[0].tests[0];
  const crumbs = [
    { name: "Home", to: "/" },
    { name: "Free mock tests", to: FREE_MOCK_TESTS_PATH },
    { name: `${mock.name} mock test` },
  ];
  const others = [
    ...FREE_MOCKS.filter((m) => m.slug !== slug).map((m) => ({ to: m.path, label: `Free ${m.name} mock test`, detail: mockCountLine(m) })),
    { to: "/free-cat-mock-test", label: "Free CAT mock tests", detail: "Full-length and sectional, with solutions" },
  ];
  const jsonLd = [
    ...webPageJsonLd({
      name: mock.title,
      description: mock.description,
      path: mock.path,
      crumbs: [{ name: "Free mock tests", path: FREE_MOCK_TESTS_PATH }, { name: `${mock.name} mock test` }],
      dateModified: UPDATED.iso,
    }),
    faqJsonLd(mock.faqs),
    howToJsonLd(`How to take and review a ${mock.name} mock test`, mock.path, mock.steps),
  ];

  return (
    <>
      <PageSEO title={mock.title} description={mock.description} canonical={mock.path} jsonLd={jsonLd} />
      <PageShell>
        <section className="border-b border-slate-200 bg-white">
          <Container className="pb-9 pt-7 md:pb-12 md:pt-9">
            <Crumbs items={crumbs} />
            <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-10">
              <div className="min-w-0">
                <p className="mt-6 text-[14px] text-slate-500">{mock.fullName}</p>
                <h1 className="mt-2 max-w-3xl font-[Poppins] text-[28px] font-semibold leading-tight sm:text-[36px]">{mock.h1}</h1>
                <p className="mt-4 max-w-3xl text-[15px] leading-7 text-slate-700">{mock.answer}</p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <StartMockButton testId={full.testId} label="Start the free mock" />
                  <a
                    href="#tests"
                    className="inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-[14.5px] font-semibold text-[#2F43F2] hover:bg-[#2F43F2]/5"
                  >
                    {mock.papers.length > 1 ? `Or see all ${mock.papers.length} mocks and subject tests` : "Or pick a subject test"}
                  </a>
                </div>
                <p className="mt-4 text-[13px] text-slate-500">
                  Free with a ProCounsel account · Updated <time dateTime={UPDATED.iso}>{UPDATED.label}</time>
                </p>
              </div>
              <aside aria-label={`Get ${mock.name} counselling help`} className="mt-8 lg:mt-6">
                <QuickLeadForm
                  intent={`${mock.name} free mock test`}
                  course={mock.leadCourse}
                  exam={mock.leadExam}
                  formId={`free-mock-${mock.slug}`}
                  heading={`Free ${mock.name} counselling call`}
                  subheading="A counsellor calls you back about your preparation, colleges and counselling. Free, no login."
                />
              </aside>
            </div>
          </Container>
        </section>

        <nav aria-label={`${mock.name} mock test sections`} className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
          <Container>
            <ul className="flex gap-1 overflow-x-auto py-1 text-[14px] font-medium [scrollbar-width:none]">
              {TABS.map((t) => (
                <li key={t.anchor} className="shrink-0">
                  <a href={`#${t.anchor}`} className="inline-flex min-h-11 items-center rounded-lg px-3 text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#2F43F2]">
                    {t.label}
                  </a>
                </li>
              ))}
            </ul>
          </Container>
        </nav>

        <Container className="space-y-12 pt-8">
          <Section id="tests" title={`Free ${mock.name} mock tests`}>
            <TestCards mock={mock} />
          </Section>

          <Section id="pattern" title={`${mock.name} exam pattern used in the mock`} lead={<p>{mock.pattern.intro}</p>}>
            <TableWrap caption={`${mock.name} pattern`} fit>
              <thead>
                <tr>
                  <Th>Subject</Th>
                  <Th className="text-right">Questions</Th>
                  <Th className="text-right">Marks</Th>
                </tr>
              </thead>
              <tbody>
                {mock.pattern.rows.map((r, i) => {
                  const total = i === mock.pattern.rows.length - 1;
                  return (
                    <tr key={r.part}>
                      <Td className={total ? "font-semibold" : "font-medium"}>{r.part}</Td>
                      <Td className={`text-right tabular-nums ${total ? "font-semibold" : ""}`}>{r.questions}</Td>
                      <Td className={`text-right tabular-nums ${total ? "font-semibold" : ""}`}>{r.marks}</Td>
                    </tr>
                  );
                })}
              </tbody>
            </TableWrap>
            <ul className="mt-4 max-w-3xl list-disc space-y-2 pl-5 text-[14px] leading-7 text-slate-700">
              {mock.pattern.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
            <p className="mt-3 text-[13.5px] text-slate-600">
              The official pattern for each session is in NTA's information bulletin:{" "}
              <a
                href={mock.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#2F43F2] underline decoration-[#2F43F2]/30 underline-offset-2 hover:decoration-[#2F43F2]"
              >
                {mock.source.label}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              </a>
              . Dates, eligibility and colleges are in the{" "}
              <Link to={mock.guidePath} className="font-semibold text-[#2F43F2] hover:underline">
                {mock.name} guide
              </Link>
              .
            </p>
          </Section>

          <Section
            id="coverage"
            title={`Which ${mock.name} chapters does the mock cover?`}
            lead={<p>Questions are spread across the syllabus, weighted towards the chapters that carry the most marks.</p>}
          >
            <div className={`grid gap-3 ${mock.coverage.length > 3 ? "sm:grid-cols-2" : "lg:grid-cols-3"}`}>
              {mock.coverage.map((c) => (
                <div key={c.subject} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <h3 className="font-[Poppins] text-[16px] font-semibold">{c.subject}</h3>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {c.chapters.map((ch) => (
                      <li key={ch} className="rounded-full bg-slate-100 px-2.5 py-1 text-[12.5px] text-slate-700">
                        {ch}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            {mock.syllabusPath && (
              <p className="mt-3 text-[14px] text-slate-700">
                The full list of units and topics is in the{" "}
                <Link to={mock.syllabusPath} className="font-semibold text-[#2F43F2] hover:underline">
                  {mock.name} syllabus
                </Link>
                .
              </p>
            )}
            {mock.pyqPath && (
              <p className="mt-2 text-[14px] text-slate-700">
                Real papers from past shifts, with chapter weightage:{" "}
                <Link to={mock.pyqPath} className="font-semibold text-[#2F43F2] hover:underline">
                  {mock.name} previous year papers
                </Link>
                .
              </p>
            )}
          </Section>

          <HowToSteps title={`How do you get the most out of a ${mock.name} mock?`} steps={mock.steps} />

          <Section id="faq" title="Frequently asked questions">
            <FaqList faqs={mock.faqs} />
          </Section>

          <Section id="related" title={`More free ${mock.name} tools`}>
            <LinkCards label={`${mock.name} guides and predictors`} items={mock.related} />
          </Section>

          <Section id="more-mocks" title="Other free mock tests">
            <LinkCards label="Other free mock tests" items={others} />
          </Section>
        </Container>
      </PageShell>
    </>
  );
}
