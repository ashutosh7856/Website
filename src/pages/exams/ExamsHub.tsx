import { ExternalLink } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import QuickLeadForm from "@/components/leads/QuickLeadForm";
import { Container, Crumbs, LinkCards, LinkChips, PageShell, Section, TableWrap, Td, Th } from "@/components/mba-public/MbaPublicUi";
import { EXAM_GUIDES, OTHER_EXAM_GUIDES } from "@/content/examGuides";
import { EXAM_DATES, examStatus } from "@/data/homeExams";
import { useToday } from "@/lib/clientReady";
import { ADMISSION_YEAR } from "@/lib/admissionYear";
import { EXAMS_HUB_PATH, examGuidePath } from "@/lib/examGuideRoutes.mjs";
import { absoluteUrl } from "@/lib/siteUrl.mjs";

/**
 * /exams: the entrance exam guides in one place (NEET UG, JEE Main, JEE
 * Advanced, MHT-CET, CLAT, MH-CET Law, CUET UG, CUET PG, and CAT on its existing MBA page), plus the announced exam
 * dates, each linked to its official site. The hub is how crawlers and the
 * footer reach every guide.
 */

const TITLE = `Entrance Exams ${ADMISSION_YEAR}: NEET, JEE, CLAT, CUET and CAT Guides`;
const DESCRIPTION = `Guides to NEET UG, JEE Main, JEE Advanced, MHT-CET, CLAT, MH-CET Law, CUET UG, CUET PG and CAT ${ADMISSION_YEAR}: eligibility, exam pattern, dates as announced, colleges that accept each exam, cut-offs and free predictors.`;

const GUIDE_CARDS = [
  ...EXAM_GUIDES.map((g) => ({ to: examGuidePath(g.slug), label: g.name, detail: g.fullName })),
  ...OTHER_EXAM_GUIDES,
];

const PREDICTOR_LINKS = [
  { to: "/neet-rank-predictor", label: "NEET rank predictor" },
  { to: "/neet-college-predictor", label: "NEET college predictor" },
  { to: "/neet-cutoffs", label: "NEET cut-offs" },
  { to: "/jee-rank-predictor", label: "JEE rank predictor" },
  { to: "/jee-college-predictor", label: "JEE college predictor" },
  { to: "/mhtcet-college-predictor", label: "MHT-CET college predictor" },
  { to: "/cat-college-predictor", label: "CAT college predictor" },
  { to: "/predictors", label: "All free predictors" },
];

export default function ExamsHub() {
  // Build date on the first render (so the prerender hydrates), visitor's date after mount.
  const today = useToday();
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "Entrance exams", item: absoluteUrl(EXAMS_HUB_PATH) },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Entrance exam guides",
      itemListElement: GUIDE_CARDS.map((g, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: g.label,
        url: absoluteUrl(g.to),
      })),
    },
  ];

  return (
    <>
      <PageSEO title={TITLE} description={DESCRIPTION} canonical={EXAMS_HUB_PATH} jsonLd={jsonLd} />
      <PageShell>
        <section className="border-b border-slate-200 bg-white">
          <Container className="pb-9 pt-7 md:pb-12 md:pt-9">
            <Crumbs items={[{ name: "Home", to: "/" }, { name: "Entrance exams" }]} />
            <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-10">
              <div className="min-w-0">
                <h1 className="mt-6 max-w-3xl font-[Poppins] text-[28px] font-semibold leading-tight sm:text-[36px]">{TITLE}</h1>
                <p className="mt-4 max-w-3xl text-[15px] leading-7 text-slate-700">
                  Eligibility, exam pattern, dates, colleges and cut-offs for each exam, with a free predictor to check
                  your options.
                </p>
              </div>
              <aside aria-label="Get admission help" className="mt-6">
                <QuickLeadForm
                  intent={TITLE}
                  formId="exam-guides-hub"
                  askCourse
                  heading="Free admission counselling call"
                  subheading="Tell us your exam and a counsellor calls you back. Free, no login."
                />
              </aside>
            </div>
          </Container>
        </section>

        <Container className="space-y-12 pt-10">
          <Section id="guides" title="Exam guides">
            <LinkCards label="Entrance exam guides" items={GUIDE_CARDS} />
          </Section>

          <Section
            id="dates"
            title="Exam dates"
            lead="Held, upcoming or awaited as of today. Check the official website for the latest dates."
          >
            <TableWrap caption="Entrance exam dates">
              <thead>
                <tr>
                  <Th>Exam</Th>
                  <Th>Date</Th>
                  <Th>Status</Th>
                  <Th>Conducted by</Th>
                  <Th>Official site</Th>
                </tr>
              </thead>
              <tbody>
                {EXAM_DATES.map((e) => (
                  <tr key={e.name}>
                    <Td className="font-medium">{e.name}</Td>
                    <Td>{e.long}</Td>
                    <Td>{examStatus(e, today)}</Td>
                    <Td>{e.body}</Td>
                    <Td>
                      <a
                        href={e.site}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-1 text-[#2F43F2] underline decoration-dotted underline-offset-2"
                      >
                        {new URL(e.site).host.replace(/^www\./, "")}
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                      </a>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          </Section>

          <Section id="predictors" title="Free predictors and cut-offs">
            <LinkChips label="Predictors and cut-offs" items={PREDICTOR_LINKS} />
          </Section>

          <Section id="mock-tests" title="Free mock tests">
            <LinkChips
              label="Free mock tests"
              items={[
                { to: "/free-jee-main-mock-test", label: "JEE Main mock test" },
                { to: "/free-neet-mock-test", label: "NEET mock test" },
                { to: "/free-cat-mock-test", label: "CAT mock tests" },
                { to: "/free-mock-tests", label: "All free mock tests" },
              ]}
            />
          </Section>
        </Container>
      </PageShell>
    </>
  );
}
