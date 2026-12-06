import { ExternalLink } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import QuickLeadForm from "@/components/leads/QuickLeadForm";
import { Container, Crumbs, LinkCards, LinkChips, PageShell, Section, TableWrap, Td, Th } from "@/components/mba-public/MbaPublicUi";
import { EXAM_GUIDES, OTHER_EXAM_GUIDES } from "@/content/examGuides";
import { EXAM_DATES, EXAM_DATES_CHECKED } from "@/data/homeExams";
import { ADMISSION_YEAR } from "@/lib/admissionYear";
import { EXAMS_HUB_PATH, examGuidePath } from "@/lib/examGuideRoutes.mjs";
import { absoluteUrl } from "@/lib/siteUrl.mjs";

/**
 * /exams: the entrance exam guides in one place (NEET UG, JEE Main, JEE
 * Advanced, MHT-CET, and CAT on its existing MBA page), plus the exam dates we
 * hold, each linked to its official site. The hub is how crawlers and the
 * footer reach every guide.
 */

const TITLE = `Entrance Exams ${ADMISSION_YEAR}: NEET, JEE, MHT-CET and CAT Guides`;
const DESCRIPTION = `Guides to NEET UG, JEE Main, JEE Advanced, MHT-CET and CAT ${ADMISSION_YEAR}: eligibility, exam pattern, dates as announced, colleges that accept each exam, cut-offs and free predictors.`;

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
                <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.14em] text-[#2F43F2]">Entrance exam guides</p>
                <h1 className="mt-2 max-w-3xl font-[Poppins] text-[28px] font-semibold leading-tight sm:text-[36px]">{TITLE}</h1>
                <p className="mt-4 max-w-3xl text-[15px] leading-7 text-slate-700">
                  One page per exam: who can take it, the exam pattern, the dates as announced (with a link to the
                  official site), the colleges that accept it, cut-offs, and the free predictor to check your options.
                </p>
              </div>
              <aside aria-label="Get admission help" className="mt-6">
                <QuickLeadForm
                  intent={TITLE}
                  formId="exam-guides-hub"
                  askCourse
                  heading="Free admission counselling call"
                  subheading="Tell us your exam and where you stand, and a counsellor will call you back. Free, no login needed."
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
            title="Exam dates as announced"
            lead={
              <>
                Only dates the conducting body has announced, last checked on {EXAM_DATES_CHECKED.label}. Always confirm on
                the official site.
              </>
            }
          >
            <TableWrap caption="Entrance exam dates as announced">
              <thead>
                <tr>
                  <Th>Exam</Th>
                  <Th>Date (as announced)</Th>
                  <Th>Conducted by</Th>
                  <Th>Official site</Th>
                </tr>
              </thead>
              <tbody>
                {EXAM_DATES.map((e) => (
                  <tr key={e.name}>
                    <Td className="font-medium">{e.name}</Td>
                    <Td>{e.long}</Td>
                    <Td>{e.body}</Td>
                    <Td>
                      <a
                        href={e.site}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#2F43F2] underline decoration-dotted underline-offset-2"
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
        </Container>
      </PageShell>
    </>
  );
}
