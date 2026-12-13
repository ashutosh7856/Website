import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import { Container, Crumbs, FaqList, LinkCards, PageShell, Section } from "@/components/mba-public/MbaPublicUi";
import { FREE_MOCKS } from "@/content/freeMocks";
import { FREE_MOCK_TESTS_PATH } from "@/lib/freeMockRoutes.mjs";
import { ADMISSION_YEAR } from "@/lib/admissionYear";
import { faqJsonLd, type Faq } from "@/lib/mbaPublic";
import { webPageJsonLd } from "@/lib/webPageSchema";
import { EXAM_MOCKS, FREE_MOCK_EXAMS } from "@/content/examFreeMocks";
import { examInfo, isPublished } from "@/lib/mbaPublic";
import { freeMockPath } from "@/lib/mbaRoutes.mjs";

/** /free-mock-tests: every free mock on the site (JEE Main, NEET UG, CAT, XAT, SNAP, NMAT, CMAT), one card each. */

const Y = ADMISSION_YEAR;
const TITLE = `Free Mock Tests ${Y}: JEE Main, NEET, CAT & MBA Exams`;
const DESCRIPTION = `Free full-length mock tests for JEE Main, NEET UG, CAT, XAT, SNAP, NMAT and CMAT in each exam's latest pattern, with instant scores and solutions.`;

const EXAMS = [
  ...FREE_MOCKS.map((m) => {
    const [full, ...subjects] = m.papers[0].tests;
    const n = m.papers.length;
    const shape = `${full.questions} questions in ${full.minutes / 60} hours for ${full.marks} marks`;
    const names = subjects.map((t) => t.name.replace(/ test$/, "")).join(", ");
    return {
      to: m.path,
      name: m.name,
      body:
        n > 1
          ? `${n} full mocks of ${shape}, each with ${subjects.length} subject tests (${names}).`
          : `${shape}, plus ${subjects.length} subject tests (${names}).`,
    };
  }),
  {
    to: "/free-cat-mock-test",
    name: "CAT",
    body: "Full-length CAT mocks and sectional tests for VARC, DILR and QA in the CAT pattern, with solutions and section-wise results.",
  },
  // The other MBA entrance exams with published ProCounsel mocks (src/content/examFreeMocks.ts).
  ...FREE_MOCK_EXAMS.filter((id) => isPublished(freeMockPath(id))).map((id) => {
    const m = EXAM_MOCKS[id];
    return {
      to: freeMockPath(id),
      name: examInfo(id)?.shortName ?? id.toUpperCase(),
      body: `${m.questions} questions in ${m.minutes} minutes across ${m.sections.length} sections, timed and marked like the real test, with solutions and section-wise results.`,
    };
  }),
];

const FAQS: Faq[] = [
  {
    q: "Are these mock tests free?",
    a: "Yes. Every mock test, result and solution on this page is free. You need a free ProCounsel account so your answers and timer can be saved while you take a test.",
  },
  {
    q: "Do the mocks follow the real exam pattern?",
    a: "Yes. Each mock uses the number of questions, timing and marking of its exam in recent sessions: JEE Main Paper 1 (75 questions, 3 hours, +4/−1), NEET UG (180 questions, 3 hours, +4/−1), CAT (three timed sections), and XAT, SNAP, NMAT and CMAT in their official patterns.",
  },
  {
    q: "Are the questions taken from past papers?",
    a: "No. The questions are originals written by ProCounsel in each exam's pattern and syllabus, each with a worked solution. They are not official papers of NTA, the IIMs or any other exam body.",
  },
  {
    q: "What happens after I submit a test?",
    a: "You see your score straight away, with marks and accuracy for each subject or section, how you compare with other ProCounsel students who took the same test, and the answer and solution for every question.",
  },
];

export default function FreeMockTestsHub() {
  const crumbs = [{ name: "Home", to: "/" }, { name: "Free mock tests" }];
  const jsonLd = [
    ...webPageJsonLd({ name: TITLE, description: DESCRIPTION, path: FREE_MOCK_TESTS_PATH, crumbs: [{ name: "Free mock tests" }], type: "CollectionPage" }),
    faqJsonLd(FAQS),
  ];
  return (
    <>
      <PageSEO title={TITLE} description={DESCRIPTION} canonical={FREE_MOCK_TESTS_PATH} jsonLd={jsonLd} />
      <PageShell>
        <section className="border-b border-slate-200 bg-white">
          <Container className="pb-10 pt-7 md:pb-14 md:pt-9">
            <Crumbs items={crumbs} />
            <h1 className="mt-6 max-w-3xl font-[Poppins] text-[28px] font-semibold leading-tight sm:text-[36px]">Free Mock Tests {Y}</h1>
            <p className="mt-4 max-w-3xl text-[15px] leading-7 text-slate-700">
              Take full-length online mock tests for JEE Main, NEET UG, CAT, XAT, SNAP, NMAT and CMAT for free, in each exam's latest pattern and
              marking. Every test is timed like the real exam, scores you the moment you submit and comes with a solution
              for every question, so you know exactly what to revise next.
            </p>
          </Container>
        </section>

        <Container className="space-y-12 pt-8">
          <Section id="exams" title="Choose your exam">
            <ul className="grid gap-4 md:grid-cols-3">
              {EXAMS.map((e) => (
                <li key={e.to}>
                  <Link
                    to={e.to}
                    className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2F43F2]/40 hover:shadow-[0_10px_30px_-14px_rgba(47,67,242,0.35)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                  >
                    <h3 className="font-[Poppins] text-[20px] font-semibold">Free {e.name} mock test</h3>
                    <p className="mt-2 flex-1 text-[14px] leading-6 text-slate-600">{e.body}</p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#2F43F2]">
                      See the {e.name} mocks
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="faq" title="Frequently asked questions">
            <FaqList faqs={FAQS} />
          </Section>

          <Section id="related" title="Free predictors and exam guides">
            <LinkCards
              label="Free predictors and exam guides"
              items={[
                { to: "/jee-rank-predictor", label: "JEE Main rank predictor" },
                { to: "/neet-rank-predictor", label: "NEET rank predictor" },
                { to: "/predictors", label: "All college predictors" },
                { to: "/exams", label: "Entrance exam guides" },
              ]}
            />
          </Section>
        </Container>
      </PageShell>
    </>
  );
}
