import { Link, Navigate } from "react-router-dom";
import PageSEO from "@/components/SEO/PageSEO";
import {
  Card,
  Cite,
  Container,
  FaqList,
  Hero,
  HowToSteps,
  LinkChips,
  MbaConversion,
  PageShell,
  RelatedMbaPages,
  Section,
  SourcesList,
  StartCatPrepButton,
  TableWrap,
  Td,
  Th,
} from "@/components/mba-public/MbaPublicUi";
import {
  breadcrumbJsonLd,
  examInfo,
  faqJsonLd,
  howToJsonLd,
  isPublished,
  mbaCrumbs,
  type Faq,
} from "@/lib/mbaPublic";
import { MBA_PATHS, PUBLISHED_MOCKS, examPath, freeMockPath } from "@/lib/mbaRoutes.mjs";
import { EXAM_MOCKS, FREE_MOCK_EXAMS, type FreeMockExamId } from "@/content/examFreeMocks";
import type { ExamInfo } from "@/data/mbaSnapshotTypes";

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

function Page({ e, examId }: { e: ExamInfo; examId: FreeMockExamId }) {
  const m = EXAM_MOCKS[examId];
  const name = e.shortName;
  const path = freeMockPath(examId);
  const mocks = PUBLISHED_MOCKS[examId] ?? 0;
  const sectionals = mocks * m.sectionalsPerMock;
  const studentTo = `/mba/mocks?exam=${encodeURIComponent(examId)}`;
  const crumbs = mbaCrumbs({ name: "Entrance exams", to: MBA_PATHS.exams }, { name: `Free ${name} mock test` });
  const examDays = e.dates.filter((d) => m.examDayLabel.test(d.label));
  const mockLine = `${mocks === 1 ? "a full-length" : `${mocks} full-length`} ${name} ${mocks === 1 ? "mock" : "mocks"}`;
  const others = FREE_MOCK_EXAMS.filter((id) => id !== examId && isPublished(freeMockPath(id)));

  const features: { title: string; body: string }[] = [
    {
      title: mocks === 1 ? `A full-length ${name} mock` : `${mocks} full-length ${name} mocks`,
      body: `${m.questions} questions in ${m.minutes} minutes, in the ${name} sections: ${m.sections.map((s) => s.name).join(", ")}.`,
    },
    ...(sectionals > 0 && m.sectionalsText ? [{ title: plural(sectionals, "sectional test"), body: m.sectionalsText }] : []),
    { title: `Timed the way ${name} is`, body: m.timing },
    { title: `Marked the ${name} way`, body: m.scoring },
    {
      title: "Solutions for every question",
      body: "Every question has a step-by-step solution, shown after you submit the test.",
    },
    {
      title: "Results by section",
      body: "Score, attempts, accuracy and time for each section after every test.",
    },
    {
      title: "Resume after a break in connection",
      body: "Your answers and timer are saved on our server, so you can close the tab and come back to the same point. The clock keeps running.",
    },
  ];

  const faqs: Faq[] = [
    {
      q: `Is the ${name} mock test really free?`,
      a: `Yes. The full-length mock${mocks === 1 ? "" : "s"}${sectionals > 0 ? ", the sectional tests" : ""}, solutions and results are free. You need a free ProCounsel account so your answers and timer can be saved.`,
    },
    {
      q: `Are the questions from past ${name} papers?`,
      a: `No. Every question is an original written by ProCounsel in the ${name} pattern: the same sections, number of questions, timing and marking. They are not past ${name} papers and not official material from ${e.conductingBody ?? "the exam body"}.`,
    },
    {
      q: `What pattern does the ${name} mock follow?`,
      a: `${m.questions} questions in ${m.minutes} minutes across ${m.sections.length} sections (${m.sections.map((s) => `${s.name} ${s.questions}`).join(", ")}). ${m.timing}`,
    },
    ...m.faqs,
    ...(examDays.length > 0
      ? [
          {
            q: `When is ${name} ${m.cycle}?`,
            a: `${examDays.map((d) => `${d.label}: ${d.value}`).join("; ")}, as published by ${e.conductingBody ?? "the exam body"}. Take your last full mock a few days before, not the day before.`,
          },
        ]
      : []),
    {
      q: `Will my mock score tell me my ${name} percentile?`,
      a: `No. A mock score shows how you did on our questions; it cannot predict an official ${name} score or percentile. Use it to find weak sections and track progress from one mock to the next.`,
    },
  ];

  const jsonLd = [
    faqJsonLd(faqs),
    howToJsonLd(`How to take and analyse a ${name} mock test`, path, m.tips),
    breadcrumbJsonLd(crumbs, path),
  ];

  return (
    <>
      <PageSEO
        title={`Free ${name} Mock Test ${m.cycle} with Solutions`}
        description={
          mocks > 1
            ? `Free ${name} mock tests: ${mocks} full-length mocks of ${m.questions} original questions each in the official ${name} pattern, timed and marked like the real test, with solutions.`
            : `Free ${name} mock test with ${m.questions} original questions in the official ${name} pattern, timed and marked like the real test, with step-by-step solutions.`
        }
        canonical={path}
        jsonLd={jsonLd}
      />
      <PageShell>
        <Hero
          crumbs={crumbs}
          eyebrow={`Free ${name} prep · ${name} ${m.cycle}`}
          title={`Free ${name} Mock Test ${m.cycle}`}
          officialData={false}
          answer={
            <p>
              ProCounsel gives you {mockLine} for free{mocks > 1 ? ", each with" : ":"} {m.questions} original questions in {m.minutes} minutes, in the
              official {name} pattern, with step-by-step solutions and section-wise results.{" "}
              {sectionals > 0 && m.sectionalsText ? `${m.sectionalsText} ` : ""}
              The questions are our own originals written in the {name} pattern, not past {name} papers.
            </p>
          }
        >
          <div className="mt-6">
            <StartCatPrepButton
              label={`Start a free ${name} mock`}
              studentTo={studentTo}
              switchHeading={`Free ${name} mocks are for MBA accounts`}
            />
          </div>
        </Hero>

        <Container className="mt-8 space-y-12">
          <Section id="what-you-get" title={`What do you get in the free ${name} mock test?`}>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((f) => (
                <li key={f.title} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <h3 className="font-[Poppins] text-[15.5px] font-semibold">{f.title}</h3>
                  <p className="mt-2 text-[13.5px] leading-6 text-slate-600">{f.body}</p>
                </li>
              ))}
            </ul>
          </Section>

          <Section
            id="pattern"
            title={`What pattern does the ${name} mock follow?`}
            lead={<p>Each full-length mock has the sections and question counts of the official {name} pattern.</p>}
          >
            <TableWrap caption={`ProCounsel ${name} mock: sections, questions and timing`}>
              <thead>
                <tr>
                  <Th>Section</Th>
                  <Th className="text-right">Questions</Th>
                  <Th className="text-right">Time</Th>
                </tr>
              </thead>
              <tbody>
                {m.sections.map((s) => (
                  <tr key={s.name}>
                    <Td>{s.name}</Td>
                    <Td className="text-right tabular-nums">{s.questions}</Td>
                    <Td className="text-right tabular-nums">{s.minutes ? `${s.minutes} min` : "Shared"}</Td>
                  </tr>
                ))}
                <tr>
                  <Td className="font-semibold">Total</Td>
                  <Td className="text-right font-semibold tabular-nums">{m.questions}</Td>
                  <Td className="text-right font-semibold tabular-nums">{m.minutes} min</Td>
                </tr>
              </tbody>
            </TableWrap>
            <p className="mt-3 max-w-3xl text-[14px] leading-7 text-slate-700">{m.timing}</p>
            {e.markingText && (
              <p className="mt-3 max-w-3xl text-[14px] leading-7 text-slate-700">
                Official marking: {e.markingText} {e.patternSource && <Cite source={e.patternSource} />}
              </p>
            )}
            {isPublished(examPath(examId)) && (
              <p className="mt-3 text-[13.5px]">
                <Link to={examPath(examId)} className="font-medium text-[#2F43F2] hover:underline">
                  {name} {m.cycle} dates, eligibility, pattern and accepting colleges
                </Link>
              </p>
            )}
          </Section>

          <HowToSteps title={`How do you get the most out of a ${name} mock?`} steps={m.tips} />

          <Card className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-[Poppins] text-[18px] font-semibold">Ready to take a {name} mock?</h2>
              <p className="mt-1 text-[14px] text-slate-600">
                Sign in for free, pick {name} and start. Your answers save as you go.
              </p>
            </div>
            <StartCatPrepButton
              label={`Start a free ${name} mock`}
              studentTo={studentTo}
              switchHeading={`Free ${name} mocks are for MBA accounts`}
            />
          </Card>

          <Section id="faq" title="Frequently asked questions">
            <FaqList faqs={faqs} />
          </Section>

          <Section id="more-mocks" title="Free mock tests for other MBA exams">
            <LinkChips
              label="Free mock tests for other MBA exams"
              items={[
                ...(isPublished(MBA_PATHS.freeMocks) ? [{ label: "Free CAT mock tests", to: MBA_PATHS.freeMocks }] : []),
                ...others.map((id) => ({ label: `Free ${examInfo(id)?.shortName ?? id.toUpperCase()} mock test`, to: freeMockPath(id) })),
              ]}
            />
          </Section>

          <RelatedMbaPages current={path} />

          <MbaConversion
            intent={`Free ${name} mock test enquiry`}
            formId={`free_${examId}_mock_test_page`}
            subheading={`Get help planning your last weeks before ${name} and choosing where to apply. Free call, no login needed. We guide; admission decisions are always the institute's.`}
          />

          {e.patternSource && <SourcesList sources={[e.patternSource]} />}
        </Container>
      </PageShell>
    </>
  );
}

export default function FreeExamMockTest({ examId }: { examId: FreeMockExamId }) {
  const e = examInfo(examId);
  if (!e || !isPublished(freeMockPath(examId))) return <Navigate to={MBA_PATHS.exams} replace />;
  return <Page e={e} examId={examId} />;
}
