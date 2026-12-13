import { Link, Navigate, useParams } from "react-router-dom";
import { CalendarClock, ExternalLink } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import QuickLeadForm from "@/components/leads/QuickLeadForm";
import PredictorPartnerStrip from "@/components/predictors/PredictorPartnerStrip";
import {
  Card,
  Container,
  Crumbs,
  FaqList,
  LinkCards,
  LinkChips,
  PageShell,
  Section,
  TableWrap,
  Td,
  Th,
} from "@/components/mba-public/MbaPublicUi";
import { EXAM_GUIDES, OTHER_EXAM_GUIDES, examGuide, type ExamGuide } from "@/content/examGuides";
import { STATE_INSTITUTE_SUMMARY } from "@/data/neetDirectory";
import { DIRECTORY_EXAM_IDS, engineeringCollegesAccepting } from "@/lib/examGuideColleges";
import { EXAMS_HUB_PATH, examGuidePath } from "@/lib/examGuideRoutes.mjs";
import { absoluteUrl } from "@/lib/siteUrl.mjs";
import { ORGANIZATION_ID, ORGANIZATION_REF } from "@/lib/organizationSchema";
import { ADMISSION_YEAR } from "@/lib/admissionYear";
import { LAW_COLLEGES } from "@/data/lawColleges";
import { lawCollegePath } from "@/lib/lawCollegeRoutes.mjs";
import { FREE_MOCK_PAGES } from "@/lib/freeMockRoutes.mjs";

/**
 * /exams/<slug>: one entrance exam (NEET UG, JEE Main, JEE Advanced, MHT-CET,
 * CLAT, CUET UG, CUET PG). Overview, eligibility, pattern, dates (announced
 * ones from EXAM_DATES or an official notice linked on the row, otherwise the
 * usual timeline in words, plus one line to the official site),
 * colleges that accept it, cut-offs and the matching predictors, FAQs
 * (published as FAQPage), and the partner colleges strip. Copy lives in
 * src/content/examGuides.ts.
 */

const TABS = [
  { label: "Overview", anchor: "overview" },
  { label: "Eligibility", anchor: "eligibility" },
  { label: "Exam pattern", anchor: "pattern" },
  { label: "Dates", anchor: "dates" },
  { label: "Colleges", anchor: "colleges" },
  { label: "Cut-offs & predictors", anchor: "cutoffs" },
  { label: "FAQs", anchor: "faq" },
];

/**
 * When the exam-guide copy (src/content/examGuides.ts) was last edited; the
 * announced dates it shows come from EXAM_DATES, checked earlier than this.
 * Bump it whenever the guide copy or its dates change: it is the Article's
 * dateModified and the visible "Updated" date.
 */
const EXAM_GUIDES_UPDATED = { iso: "2026-12-09", label: "9 Dec 2026" };

function examGuideJsonLd(guide: ExamGuide) {
  const path = examGuidePath(guide.slug);
  return [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "Entrance exams", item: absoluteUrl(EXAMS_HUB_PATH) },
        { "@type": "ListItem", position: 3, name: guide.name, item: absoluteUrl(path) },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: guide.h1,
      description: guide.description,
      mainEntityOfPage: absoluteUrl(path),
      about: { "@type": "Thing", name: `${guide.name} (${guide.fullName})`, sameAs: guide.officialSite.url },
      author: { "@type": "Organization", "@id": ORGANIZATION_ID, name: "ProCounsel", url: absoluteUrl("/") },
      publisher: ORGANIZATION_REF,
      dateModified: (guide.updated ?? EXAM_GUIDES_UPDATED).iso,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: guide.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];
}

function OfficialSiteLink({ guide, className = "" }: { guide: ExamGuide; className?: string }) {
  return (
    <a
      href={guide.officialSite.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1.5 font-semibold text-[#2F43F2] underline decoration-[#2F43F2]/30 underline-offset-2 hover:decoration-[#2F43F2] ${className}`}
    >
      {guide.officialSite.label}
      <ExternalLink className="h-3.5 w-3.5" aria-hidden />
    </a>
  );
}

function DatesSection({ guide }: { guide: ExamGuide }) {
  const { announced, usual } = guide.dates;
  return (
    <Section id="dates" title={`${guide.name} ${ADMISSION_YEAR} important dates`}>
      <p className="text-[14px] leading-6 text-slate-600">
        {announced.length === 0 && `${guide.name} ${ADMISSION_YEAR} dates are not announced yet. `}
        Check the official website for the latest dates: <OfficialSiteLink guide={guide} />
      </p>

      {announced.length > 0 && (
        <div className="mt-4">
          <TableWrap caption={`${guide.name} ${ADMISSION_YEAR} dates`} fit>
            <thead>
              <tr>
                <Th>Event</Th>
                <Th>Date</Th>
              </tr>
            </thead>
            <tbody>
              {announced.map((d) => (
                <tr key={d.event}>
                  <Td className="font-medium">{d.event}</Td>
                  <Td>
                    {d.when}
                    {d.source && (
                      <a
                        href={d.source}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-2 inline-flex items-center gap-1 text-[12.5px] font-medium text-[#2F43F2] hover:underline"
                      >
                        Official notice <ExternalLink className="h-3 w-3" aria-hidden />
                      </a>
                    )}
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </div>
      )}

      <Card className="mt-4">
        <h3 className="flex items-center gap-2 font-[Poppins] text-[16px] font-semibold">
          <CalendarClock className="h-4 w-4 text-slate-500" aria-hidden />
          {announced.length > 0 ? "Usual timeline for the rest of the cycle" : "Usual timeline, based on recent years"}
        </h3>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-[14px] leading-7 text-slate-700">
          {usual.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </Card>
    </Section>
  );
}

function CollegesSection({ guide }: { guide: ExamGuide }) {
  const examId = DIRECTORY_EXAM_IDS[guide.slug];
  const colleges = examId ? engineeringCollegesAccepting(examId) : [];
  const topStates = guide.slug === "neet-ug" ? [...STATE_INSTITUTE_SUMMARY].sort((a, b) => b.count - a.count).slice(0, 10) : [];
  const lawColleges = guide.lawExam ? LAW_COLLEGES.filter((c) => c.exams.includes(guide.lawExam!)) : [];
  return (
    <Section id="colleges" title={`Colleges that accept ${guide.name}`}>
      <div className="max-w-3xl space-y-3 text-[14.5px] leading-7 text-slate-700">
        {guide.acceptedBy.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>

      {colleges.length > 0 && (
        <div className="mt-5">
          <h3 className="mb-3 font-[Poppins] text-[16px] font-semibold">
            Explore {guide.name} colleges
          </h3>
          <LinkCards
            label={`Colleges that accept ${guide.name}`}
            items={colleges.map((c) => ({ to: c.href, label: c.name, detail: c.place || undefined }))}
          />
        </div>
      )}

      {lawColleges.length > 0 && (
        <div className="mt-5">
          <LinkCards
            label={`Law colleges that accept ${guide.name}`}
            items={lawColleges.map((c) => ({ to: lawCollegePath(c.slug), label: c.shortName, detail: `${c.city} · ${c.typeLabel}` }))}
          />
        </div>
      )}

      {topStates.length > 0 && (
        <div className="mt-5">
          <TableWrap caption="States with the most medical colleges" fit>
            <thead>
              <tr>
                <Th>State</Th>
                <Th className="text-right">Colleges</Th>
                <Th className="text-right">Seats</Th>
              </tr>
            </thead>
            <tbody>
              {topStates.map((s) => (
                <tr key={s.state}>
                  <Td className="font-medium">{s.state}</Td>
                  <Td className="text-right tabular-nums">{s.count}</Td>
                  <Td className="text-right tabular-nums">{s.totalSeats.toLocaleString("en-IN")}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
          <div className="mt-4">
            <LinkChips
              label="Medical college pages"
              items={[
                { to: "/mbbs-colleges", label: "MBBS colleges in India" },
                { to: "/neet-counselling", label: "Counselling authority for each state" },
              ]}
            />
          </div>
        </div>
      )}
    </Section>
  );
}

/** For exams with a free full-length mock (JEE Main, NEET UG): practise the pattern just described. */
function FreeMockCta({ guide }: { guide: ExamGuide }) {
  const mock = FREE_MOCK_PAGES.find((p) => p.slug === guide.slug);
  if (!mock) return null;
  return (
    <Card className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h3 className="font-[Poppins] text-[16px] font-semibold">Try this pattern in a free {guide.name} mock test</h3>
        <p className="mt-1 text-[14px] leading-6 text-slate-600">
          A full-length timed mock with the same marking, subject tests, your score on submit and a solution for every question.
        </p>
      </div>
      <Link
        to={mock.path}
        className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-[#2F43F2] px-5 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#2335d0]"
      >
        Free {guide.name} mock test
      </Link>
    </Card>
  );
}

function GuideBody({ guide }: { guide: ExamGuide }) {
  const path = examGuidePath(guide.slug);
  const crumbs = [{ name: "Home", to: "/" }, { name: "Entrance exams", to: EXAMS_HUB_PATH }, { name: guide.name }];
  const otherGuides = [
    ...EXAM_GUIDES.filter((g) => g.slug !== guide.slug).map((g) => ({ to: examGuidePath(g.slug), label: `${g.name} guide` })),
    ...OTHER_EXAM_GUIDES.map((g) => ({ to: g.to, label: g.label })),
  ];

  return (
    <>
      <PageSEO title={guide.title} description={guide.description} canonical={path} jsonLd={examGuideJsonLd(guide)} />
      <PageShell>
        <section className="border-b border-slate-200 bg-white">
          <Container className="pb-9 pt-7 md:pb-12 md:pt-9">
            <Crumbs items={crumbs} />
            <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-10">
              <div className="min-w-0">
                <p className="mt-6 text-[14px] text-slate-500">{guide.fullName}</p>
                <h1 className="mt-2 max-w-3xl font-[Poppins] text-[28px] font-semibold leading-tight sm:text-[36px]">
                  {guide.h1}
                </h1>
                <p className="mt-4 max-w-3xl text-[15px] leading-7 text-slate-700">{guide.answer}</p>
                <p className="mt-4 text-[13px] text-slate-600">
                  Conducted by {guide.conductedBy}. Official site: <OfficialSiteLink guide={guide} />
                </p>
                <p className="mt-1 text-[13px] text-slate-500">
                  By the ProCounsel counselling team · Updated <time dateTime={(guide.updated ?? EXAM_GUIDES_UPDATED).iso}>{(guide.updated ?? EXAM_GUIDES_UPDATED).label}</time>
                </p>
              </div>
              <aside aria-label={`Get ${guide.name} counselling help`} className="mt-6">
                <QuickLeadForm
                  intent={guide.h1}
                  course={guide.leadCourse}
                  exam={guide.leadExam}
                  formId={`exam-guide-${guide.slug}`}
                  heading={`Free ${guide.name} counselling call`}
                  subheading="A counsellor calls you back about colleges, counselling and choice filling. Free, no login."
                />
              </aside>
            </div>
          </Container>
        </section>

        <nav aria-label={`${guide.name} guide sections`} className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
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

        <Container className="pt-6">
          {guide.strip && <PredictorPartnerStrip exam={guide.strip} page={`exam_guide_${guide.slug.replace(/-/g, "_")}`} />}
        </Container>

        <Container className="space-y-12 pt-8">
          <Section id="overview" title={`What is ${guide.name}?`}>
            <div className="max-w-3xl space-y-3 text-[14.5px] leading-7 text-slate-700">
              {guide.overview.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <div className="mt-5">
              <TableWrap caption={`${guide.name} key facts`} fit>
                <tbody>
                  {guide.facts.map((f) => (
                    <tr key={f.label}>
                      <Th className="w-[38%] normal-case tracking-normal">{f.label}</Th>
                      <Td>{f.value}</Td>
                    </tr>
                  ))}
                </tbody>
              </TableWrap>
            </div>
          </Section>

          <Section id="eligibility" title={`${guide.name} ${ADMISSION_YEAR} eligibility`} lead={guide.eligibility.intro}>
            <Card>
              <ul className="list-disc space-y-2 pl-5 text-[14px] leading-7 text-slate-700">
                {guide.eligibility.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </Card>
          </Section>

          <Section id="pattern" title={`${guide.name} exam pattern`} lead={guide.pattern.intro}>
            <TableWrap caption={`${guide.name} exam pattern`} fit>
              <thead>
                <tr>
                  <Th>Paper / subject</Th>
                  <Th className="text-right">Questions</Th>
                  <Th className="text-right">Marks</Th>
                </tr>
              </thead>
              <tbody>
                {guide.pattern.rows.map((r) => (
                  <tr key={r.part}>
                    <Td className={r.part === "Total" ? "font-semibold" : "font-medium"}>{r.part}</Td>
                    <Td className="text-right tabular-nums">{r.questions}</Td>
                    <Td className="text-right tabular-nums">{r.marks}</Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
            <ul className="mt-4 max-w-3xl list-disc space-y-1.5 pl-5 text-[14px] leading-7 text-slate-700">
              {guide.pattern.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
            {guide.syllabusPath && (
              <p className="mt-3 text-[14px] text-slate-700">
                Every unit and topic, subject by subject:{" "}
                <Link to={guide.syllabusPath} className="font-semibold text-[#2F43F2] hover:underline">
                  {guide.name} syllabus
                </Link>
              </p>
            )}
            {guide.pyqPath && (
              <p className="mt-2 text-[14px] text-slate-700">
                Past papers by year and shift:{" "}
                <Link to={guide.pyqPath} className="font-semibold text-[#2F43F2] hover:underline">
                  {guide.name} previous year papers
                </Link>
              </p>
            )}
            <FreeMockCta guide={guide} />
          </Section>

          <DatesSection guide={guide} />

          <CollegesSection guide={guide} />

          <Section id="cutoffs" title={`${guide.name} cut-offs and predictors`}>
            <div className="max-w-3xl space-y-3 text-[14.5px] leading-7 text-slate-700">
              {guide.cutoffs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <div className="mt-5">
              <LinkCards label={`${guide.name} tools`} items={guide.tools} />
            </div>
          </Section>

          <Section id="faq" title={`${guide.name}: frequently asked questions`}>
            <FaqList faqs={guide.faqs} />
          </Section>

          <Section id="related" title="Next steps and other exams">
            <div className="space-y-4">
              <LinkChips label={`After ${guide.name}`} items={guide.related} />
              <LinkChips label="Other exam guides" items={otherGuides} />
            </div>
          </Section>
        </Container>
      </PageShell>
    </>
  );
}

export default function ExamGuidePage() {
  const { exam } = useParams<{ exam: string }>();
  const guide = exam ? examGuide(exam) : undefined;
  if (!guide) return <Navigate to={EXAMS_HUB_PATH} replace />;
  return <GuideBody key={guide.slug} guide={guide} />;
}
