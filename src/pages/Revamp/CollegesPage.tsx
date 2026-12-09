import { useEffect, useId, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Building2, ChevronDown, GraduationCap, Handshake, MapPin, Search, SlidersHorizontal, X } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import SeoArticle from "@/components/SEO/SeoArticle";
import QuickLeadForm from "@/components/leads/QuickLeadForm";
import { PartnerApplyButton, PartnerCollegeCard } from "@/components/colleges/PartnerCollegeCard";
import { initialsOf, rupees, sortPartners } from "@/lib/partnerFacts";
import { academicApi } from "@/api/academic";
import { COLLEGES_SNAPSHOT } from "@/data/contentSnapshot";
import { usePartnerList, type LivePartner } from "@/lib/partnerLinks";
import { webPageJsonLd } from "@/lib/webPageSchema";
import { absoluteUrl } from "@/lib/siteUrl.mjs";
import { IS_PRERENDER } from "@/lib/clientReady";
import { trackEvent } from "@/lib/analytics";
import {
  DEFAULT_FILTERS,
  FEE_BANDS,
  buildDirectory,
  filterColleges,
  optionsOf,
  type DirectoryCollege,
  type DirectoryFilters,
  type DirectorySource,
  type FeeBand,
  type SortKey,
  type StreamFilter,
} from "@/lib/collegeDirectory";

/**
 * /colleges: one searchable directory of every college on ProCounsel (the
 * verified MBA college pages and the directory colleges), with the partner
 * colleges (admissions open, Apply now) first. Search and filters live in the
 * URL (?q=pune&stream=mba) so a search can be shared; they are read after the
 * first render, so the prerendered page and the browser's first render match.
 */

// The API is blocked during prerender: the build snapshot keeps every college link in the HTML.
const SNAPSHOT = COLLEGES_SNAPSHOT as unknown as DirectorySource[];
// 12 cards in the first view (the "Colleges by state" list links every college for crawlers).
const PAGE_SIZE = 12;
const PARTNERS_SHOWN = 4;

const STREAMS: { value: StreamFilter; label: string }[] = [
  { value: "all", label: "All colleges" },
  { value: "partners", label: "Partner colleges" },
  { value: "mba", label: "MBA / PGDM" },
  { value: "engineering", label: "Engineering" },
  { value: "law", label: "Law" },
];
const SORTS: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Partners first" },
  { value: "name", label: "Name: A to Z" },
  { value: "fee-asc", label: "Fee: low to high" },
  { value: "fee-desc", label: "Fee: high to low" },
];
const QUICK_SEARCHES: { label: string; set: Partial<DirectoryFilters> }[] = [
  { label: "MBA colleges in Pune", set: { q: "pune", stream: "mba" } },
  { label: "MBA colleges in Mumbai", set: { q: "mumbai", stream: "mba" } },
  { label: "Accepts CAT", set: { exam: "CAT" } },
  { label: "Fee under ₹5 lakh", set: { fee: "lt5" } },
  { label: "Engineering colleges", set: { stream: "engineering" } },
  { label: "Law colleges", set: { stream: "law" } },
];

const TITLE = "Search Colleges in India: MBA, Engineering & Law, Fees, Exams";

const collegesGuide = {
  title: "How to Find the Right College in India",
  intro:
    "A college shortlist should balance academic fit, admission eligibility, location, fees and the experience you want from campus life. Use this directory to find colleges, then open each profile for the details that matter to your decision.",
  sections: [
    {
      heading: "Compare More Than a College Name",
      paragraphs: [
        "Start with the course you want, then compare college type, location, fees, the entrance exams accepted and admission requirements. A famous name is useful only when the programme and learning environment match your goals.",
      ],
      bullets: [
        "Check the exact programme and specialisation offered",
        "Compare the total fee, city and college type",
        "Confirm which entrance exams and cut-offs the college uses",
      ],
    },
    {
      heading: "Build a Balanced Admission Shortlist",
      paragraphs: [
        "Keep a mix of ambitious, realistic and safer options. Entrance-exam scores, category, domicile rules and counselling rounds can all affect your chances, so avoid depending on a single college or one year's cut-off.",
      ],
      bullets: [
        "Group colleges by how likely an admission is",
        "Check official eligibility and counselling requirements",
        "Keep backup choices that still meet your goals",
      ],
    },
    {
      heading: "Partner Colleges and Free Counselling",
      paragraphs: [
        "Partner colleges are institutes ProCounsel works with directly: their applications are open, and a ProCounsel counsellor can help you apply at no cost. The facts on every profile, partner or not, come from the institute's own documents. A partner label is not a ranking.",
      ],
    },
    {
      heading: "Plan the Next Admission Step",
      paragraphs: [
        "Once your shortlist is ready, track deadlines, prepare documents and arrange choices in the right order. A counsellor can help you read cut-offs and avoid mistakes during registration, counselling and choice filling.",
      ],
    },
  ],
  faqs: [
    {
      question: "How do I search for colleges on ProCounsel?",
      answer:
        "Type a college name, short name (for example SPJIMR or VJTI), city, state or exam in the search box. You can combine words, such as \"mba pune cat\", and filter by course, state, exam accepted and total fee.",
    },
    {
      question: "What are ProCounsel partner colleges?",
      answer:
        "Institutes ProCounsel works with directly for admissions. Their applications are open, you can apply from the college card, and a ProCounsel counsellor can help you with the application for free. Being a partner does not change the facts shown or make a college better than others.",
    },
    {
      question: "Where do the fees and exams on this page come from?",
      answer:
        "The total fee and the exams accepted come from each institute's own documents (prospectus, admission page or fee notice), as shown on its ProCounsel profile. Always confirm the current fee with the institute before you pay.",
    },
    {
      question: "Is the college directory free to use?",
      answer: "Yes. Searching, filtering and opening college profiles is free, and so is a call with a ProCounsel counsellor.",
    },
  ],
};

export default function CollegesPage() {
  const [filters, setFilters] = useState<DirectoryFilters>(DEFAULT_FILTERS);
  const [shown, setShown] = useState(PAGE_SIZE);
  const [showAllPartners, setShowAllPartners] = useState(false);
  const [params, setParams] = useSearchParams();
  // False until the URL has been read, so the empty first-render filters never overwrite a shared search.
  const [urlReady, setUrlReady] = useState(false);

  const { data: directory = SNAPSHOT } = useQuery({
    queryKey: ["colleges-listing"],
    queryFn: () => academicApi.getColleges() as Promise<DirectorySource[]>,
    staleTime: 5 * 60 * 1000,
    initialData: SNAPSHOT.length ? SNAPSHOT : undefined,
    initialDataUpdatedAt: 0,
    placeholderData: (previous) => previous,
  });
  const colleges = useMemo(() => buildDirectory(Array.isArray(directory) && directory.length ? directory : SNAPSHOT), [directory]);

  const partnerList = usePartnerList();
  const partners = useMemo(() => sortPartners(partnerList), [partnerList]);
  const partnerBySlug = useMemo(() => new Map(partners.map((p) => [p.slug, p])), [partners]);
  const partnerSlugs = useMemo(() => new Set(partners.map((p) => p.slug)), [partners]);

  // Read the search from the URL once, after the first render (see the comment at the top).
  useEffect(() => {
    if (urlReady) return;
    const stream = params.get("stream");
    const fee = params.get("fee");
    const sort = params.get("sort");
    setFilters({
      q: params.get("q") ?? "",
      stream: STREAMS.some((s) => s.value === stream) ? (stream as StreamFilter) : "all",
      state: params.get("state") ?? "",
      exam: params.get("exam") ?? "",
      fee: FEE_BANDS.some((b) => b.value === fee) ? (fee as FeeBand) : "",
      sort: SORTS.some((s) => s.value === sort) ? (sort as SortKey) : "featured",
    });
    setUrlReady(true);
  }, [params, urlReady]);

  // …and write it back, so a search can be shared or bookmarked.
  useEffect(() => {
    if (!urlReady) return;
    const next = new URLSearchParams();
    if (filters.q.trim()) next.set("q", filters.q.trim());
    if (filters.stream !== "all") next.set("stream", filters.stream);
    if (filters.state) next.set("state", filters.state);
    if (filters.exam) next.set("exam", filters.exam);
    if (filters.fee) next.set("fee", filters.fee);
    if (filters.sort !== "featured") next.set("sort", filters.sort);
    if (next.toString() !== params.toString()) setParams(next, { replace: true, preventScrollReset: true });
  }, [filters, params, setParams, urlReady]);

  const update = (patch: Partial<DirectoryFilters>) => {
    setFilters((f) => ({ ...f, ...patch }));
    setShown(PAGE_SIZE);
  };

  const results = useMemo(() => filterColleges(colleges, filters, partnerSlugs), [colleges, filters, partnerSlugs]);
  const states = useMemo(() => optionsOf(colleges, (c) => (c.state ? [c.state] : [])), [colleges]);
  const exams = useMemo(() => optionsOf(colleges, (c) => c.exams), [colleges]);
  const stats = useMemo(
    () => ({
      total: colleges.length,
      mba: colleges.filter((c) => c.stream === "mba").length,
      engineering: colleges.filter((c) => c.stream === "engineering").length,
      states: states.length,
    }),
    [colleges, states],
  );

  const searching = filters.q.trim() !== "" || filters.state !== "" || filters.exam !== "" || filters.fee !== "" || filters.stream !== "all";
  const active: { label: string; clear: Partial<DirectoryFilters> }[] = [
    ...(filters.q.trim() ? [{ label: `“${filters.q.trim()}”`, clear: { q: "" } }] : []),
    ...(filters.stream !== "all" ? [{ label: STREAMS.find((s) => s.value === filters.stream)!.label, clear: { stream: "all" as const } }] : []),
    ...(filters.state ? [{ label: filters.state, clear: { state: "" } }] : []),
    ...(filters.exam ? [{ label: `Accepts ${filters.exam}`, clear: { exam: "" } }] : []),
    ...(filters.fee ? [{ label: FEE_BANDS.find((b) => b.value === filters.fee)!.label, clear: { fee: "" as const } }] : []),
  ];

  const description = `Search ${stats.total} MBA, engineering and law colleges by name, city, exam and fee. See verified fees and exams accepted, and apply to partner colleges with free counselling.`;
  const jsonLd = [
    ...webPageJsonLd({ type: "CollectionPage", name: TITLE, description, path: "/colleges", crumbs: [{ name: "Colleges" }] }),
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Colleges on ProCounsel",
      numberOfItems: colleges.length,
      itemListElement: [...colleges]
        .sort((a, b) => a.shortName.localeCompare(b.shortName))
        .map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, url: absoluteUrl(c.href) })),
    },
  ];

  const partnersShown = showAllPartners ? partners : partners.slice(0, PARTNERS_SHOWN);

  return (
    <>
      <PageSEO title={TITLE} description={description} canonical="/colleges" jsonLd={jsonLd} />

      {/* Hero with the search */}
      <section className="relative bg-[#0E1629] text-white">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#2F43F2]/30 blur-3xl" />
          <div className="absolute -bottom-32 left-1/4 h-72 w-72 rounded-full bg-[#FA660F]/15 blur-3xl" />
          <div className="absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:22px_22px]" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-10 md:px-8 md:pb-16 md:pt-14">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 font-[Poppins] text-[11px] font-semibold uppercase tracking-[0.14em] text-white/85">
            <Building2 className="h-3.5 w-3.5" aria-hidden /> College directory
          </span>
          <h1 className="mt-4 max-w-4xl font-[Poppins] text-[30px] font-bold leading-[1.15] md:text-[46px]">
            Find the right college, <span className="text-[#8B96FF]">faster</span>
          </h1>
          <p className="mt-3 max-w-2xl font-[Poppins] text-[14.5px] leading-7 text-white/75 md:text-[17px]">
            Search {stats.total} MBA, engineering and law colleges by name, city, exam or fee. Fees and exams come from each
            institute&rsquo;s own documents.
          </p>

          <div className="mt-6 max-w-3xl">
            <CollegeSearch
              colleges={colleges}
              partners={partnerSlugs}
              value={filters.q}
              onChange={(q) => update({ q })}
              onSubmit={() => document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" })}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="font-[Poppins] text-[12.5px] text-white/60">Popular:</span>
            {QUICK_SEARCHES.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => {
                  update({ ...DEFAULT_FILTERS, ...s.set });
                  trackEvent("college_search", { action: "quick_search", query: s.label });
                  document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className="min-h-[34px] cursor-pointer rounded-full border border-white/20 bg-white/5 px-3 font-[Poppins] text-[12.5px] text-white/90 transition-colors hover:border-white/50 hover:bg-white/10"
              >
                {s.label}
              </button>
            ))}
          </div>

          <dl className="mt-8 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { k: "Colleges", v: stats.total },
              { k: "Partner colleges", v: partners.length },
              { k: "MBA / PGDM", v: stats.mba },
              { k: "States", v: stats.states },
            ].map((s) => (
              <div key={s.k} className="rounded-2xl bg-white/[0.07] px-4 py-3 ring-1 ring-white/10">
                <dt className="font-[Poppins] text-[11.5px] uppercase tracking-wide text-white/60">{s.k}</dt>
                <dd className="mt-0.5 font-[Poppins] text-[24px] font-bold leading-tight">{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="bg-[#F5F7FB]">
        {/* Partner colleges, until the student starts searching (they stay in the results, marked Partner). */}
        {!searching && partners.length > 0 && (
          <section aria-labelledby="partner-colleges-heading" className="mx-auto max-w-7xl px-4 pt-10 md:px-8 md:pt-14">
            <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="inline-flex items-center gap-1.5 font-[Poppins] text-[12px] font-semibold uppercase tracking-[0.12em] text-emerald-700">
                  <Handshake className="h-4 w-4" aria-hidden /> Admissions 2027 open
                </p>
                <h2 id="partner-colleges-heading" className="mt-1 font-[Poppins] text-[22px] font-bold text-[#0E1629] md:text-[28px]">
                  Partner colleges
                </h2>
                <p className="mt-1 max-w-2xl font-[Poppins] text-[14px] text-[#4B5563]">
                  Apply directly, and a ProCounsel counsellor helps you with the application, free. A partner label is not a ranking.
                </p>
              </div>
              {partners.length > PARTNERS_SHOWN && (
                <button
                  type="button"
                  onClick={() => setShowAllPartners((v) => !v)}
                  className="inline-flex min-h-[40px] w-fit cursor-pointer items-center gap-1.5 rounded-full border border-[#E3E7F0] bg-white px-4 font-[Poppins] text-[13.5px] font-semibold text-[#0E1629] hover:border-[#2F43F2] hover:text-[#2F43F2]"
                >
                  {showAllPartners ? "Show fewer" : `See all ${partners.length} partner colleges`}
                  <ChevronDown className={`h-4 w-4 transition-transform ${showAllPartners ? "rotate-180" : ""}`} aria-hidden />
                </button>
              )}
            </div>
            <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {partnersShown.map((p, i) => (
                <li key={p.slug}>
                  <PartnerCollegeCard partner={p} index={i} page="colleges" formId="colleges_partner_card" />
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* The directory */}
        <section id="results" aria-labelledby="all-colleges-heading" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-10 md:px-8 md:py-14">
          <h2 id="all-colleges-heading" className="font-[Poppins] text-[22px] font-bold text-[#0E1629] md:text-[28px]">
            {searching ? "Search results" : "All colleges"}
          </h2>

          <div className="mt-4 rounded-2xl border border-[#E3E7F0] bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] md:p-4">
            <div role="tablist" aria-label="Course" className="flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {STREAMS.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  role="tab"
                  aria-selected={filters.stream === s.value}
                  onClick={() => update({ stream: s.value })}
                  className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 font-[Poppins] text-[13.5px] font-medium transition-colors ${
                    filters.stream === s.value ? "bg-[#0E1629] text-white" : "text-[#0E1629] hover:bg-[#F5F7FB]"
                  }`}
                >
                  {s.value === "partners" && <Handshake className="h-4 w-4" aria-hidden />}
                  {s.label}
                </button>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))]">
              <label className="relative col-span-2 md:col-span-1">
                <span className="sr-only">Search colleges</span>
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" aria-hidden />
                <input
                  type="search"
                  value={filters.q}
                  onChange={(e) => update({ q: e.target.value })}
                  placeholder="Name, city or exam"
                  className="h-11 w-full rounded-xl border border-[#E3E7F0] bg-[#F9FAFB] pl-9 pr-3 font-[Poppins] text-[14px] text-[#0E1629] outline-none focus:border-[#2F43F2] focus:bg-white"
                />
              </label>
              <FilterSelect label="State" value={filters.state} onChange={(state) => update({ state })} placeholder="All states" options={states.map((s) => ({ value: s.value, label: `${s.value} (${s.count})` }))} />
              <FilterSelect label="Exam accepted" value={filters.exam} onChange={(exam) => update({ exam })} placeholder="Any exam" options={exams.map((e) => ({ value: e.value, label: `${e.value} (${e.count})` }))} />
              <FilterSelect label="Total fee" value={filters.fee} onChange={(fee) => update({ fee: fee as FeeBand })} placeholder="Any fee" options={FEE_BANDS.map((b) => ({ value: b.value, label: b.label }))} />
              <FilterSelect label="Sort" value={filters.sort} onChange={(sort) => update({ sort: sort as SortKey })} options={SORTS} />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2" aria-live="polite">
            <p className="mr-1 font-[Poppins] text-[13.5px] text-[#4B5563]">
              <span className="font-semibold text-[#0E1629]">{results.length}</span> {results.length === 1 ? "college" : "colleges"}
              {searching ? " match" : ""}
            </p>
            {active.map((a) => (
              <button
                key={a.label}
                type="button"
                onClick={() => update(a.clear)}
                className="inline-flex min-h-[30px] cursor-pointer items-center gap-1 rounded-full bg-[#EEF0FF] px-3 font-[Poppins] text-[12.5px] font-medium text-[#2F43F2] hover:bg-[#E0E4FF]"
                aria-label={`Remove filter ${a.label}`}
              >
                {a.label} <X className="h-3.5 w-3.5" aria-hidden />
              </button>
            ))}
            {active.length > 1 && (
              <button type="button" onClick={() => update({ ...DEFAULT_FILTERS, sort: filters.sort })} className="cursor-pointer font-[Poppins] text-[12.5px] font-semibold text-[#0E1629] underline hover:no-underline">
                Clear all
              </button>
            )}
          </div>

          {results.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-[#CBD2E0] bg-white px-6 py-10 text-center">
              <SlidersHorizontal className="mx-auto h-8 w-8 text-[#9CA3AF]" aria-hidden />
              <p className="mt-3 font-[Poppins] text-[16px] font-semibold text-[#0E1629]">No colleges match this search</p>
              <p className="mt-1 font-[Poppins] text-[14px] text-[#4B5563]">Try fewer words, another city, or remove a filter. Or ask a counsellor below.</p>
              <button
                type="button"
                onClick={() => update(DEFAULT_FILTERS)}
                className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center rounded-full bg-[#0E1629] px-5 font-[Poppins] text-[14px] font-semibold text-white hover:bg-[#1c2540]"
              >
                Show all colleges
              </button>
            </div>
          ) : (
            <>
              <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {results.slice(0, shown).map((c) => (
                  <li key={c.key}>
                    <CollegeCard college={c} partner={c.mbaSlug ? partnerBySlug.get(c.mbaSlug) ?? null : null} />
                  </li>
                ))}
              </ul>
              {results.length > shown && (
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setShown((n) => n + PAGE_SIZE)}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#E3E7F0] bg-white px-6 font-[Poppins] text-[14px] font-semibold text-[#0E1629] hover:border-[#2F43F2] hover:text-[#2F43F2]"
                  >
                    Show more colleges ({results.length - shown} more)
                    <ChevronDown className="h-4 w-4" aria-hidden />
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        {/* Counsellor */}
        <section className="mx-auto max-w-7xl px-4 pb-12 md:px-8 md:pb-16">
          <div className="grid gap-6 overflow-hidden rounded-3xl bg-gradient-to-br from-[#2F43F2] to-[#13097D] p-6 text-white md:grid-cols-[minmax(0,1fr)_400px] md:p-10">
            <div>
              <GraduationCap className="h-9 w-9 text-white/80" aria-hidden />
              <h2 className="mt-3 font-[Poppins] text-[22px] font-bold leading-snug md:text-[28px]">Not sure which colleges to shortlist?</h2>
              <p className="mt-2 max-w-xl font-[Poppins] text-[14.5px] leading-7 text-white/80">
                Tell us your exam, score and budget. A ProCounsel counsellor will call you with a realistic shortlist and the deadlines to
                watch. Free, no login needed.
              </p>
              <ul className="mt-4 space-y-1.5 font-[Poppins] text-[14px] text-white/85">
                <li>• Colleges that match your score and budget</li>
                <li>• Help applying to partner colleges</li>
                <li>• Cut-offs, fees and deadlines explained</li>
              </ul>
            </div>
            <QuickLeadForm
              intent="College directory: shortlist help"
              formId="colleges_directory"
              askCourse
              heading="Get a free college shortlist"
              subheading="A counsellor will call you back."
              className="text-[#0E1629]"
            />
          </div>
        </section>

        {/* Every college by state: short, crawlable links to every profile. */}
        <section aria-labelledby="by-state-heading" className="mx-auto max-w-7xl px-4 pb-12 md:px-8 md:pb-16">
          <h2 id="by-state-heading" className="font-[Poppins] text-[20px] font-bold text-[#0E1629] md:text-[24px]">
            Colleges by state
          </h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {states.map((s) => (
              <details key={s.value} className="group rounded-2xl border border-[#E3E7F0] bg-white px-4 py-3 open:pb-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-[Poppins] text-[15px] font-semibold text-[#0E1629] [&::-webkit-details-marker]:hidden">
                  <span>
                    Colleges in {s.value} <span className="ml-1 rounded-full bg-[#F5F7FB] px-2 py-0.5 text-[12px] font-medium text-[#4B5563]">{s.count}</span>
                  </span>
                  <span aria-hidden className="text-[#6B7280] transition-transform group-open:rotate-180">▾</span>
                </summary>
                <ul className="mt-3 grid gap-x-4 gap-y-1.5 font-[Poppins] text-[13.5px] text-[#374151] sm:grid-cols-2 [&_a:hover]:text-[#2F43F2] [&_a:hover]:underline [&_small]:text-[13.5px] [&_small]:text-[#9CA3AF]">
                  {colleges
                    .filter((c) => c.state === s.value)
                    .sort((a, b) => a.shortName.localeCompare(b.shortName))
                    .map((c) => (
                      <li key={c.key}>
                        <Link to={c.href}>
                          {c.shortName}
                          {c.city ? <small>, {c.city}</small> : null}
                        </Link>
                      </li>
                    ))}
                </ul>
              </details>
            ))}
          </div>
        </section>
      </div>

      <SeoArticle {...collegesGuide} eyebrow="College selection guide" accent="#2F43F2" />
    </>
  );
}

// ---------------------------------------------------------------- search box with suggestions

function CollegeSearch({
  colleges,
  partners,
  value,
  onChange,
  onSubmit,
}: {
  colleges: DirectoryCollege[];
  partners: ReadonlySet<string>;
  value: string;
  onChange: (q: string) => void;
  onSubmit: () => void;
}) {
  const navigate = useNavigate();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const suggestions = useMemo(
    () => (value.trim() ? filterColleges(colleges, { ...DEFAULT_FILTERS, q: value }, partners).slice(0, 6) : []),
    [colleges, partners, value],
  );
  const showList = open && suggestions.length > 0;

  const go = (c: DirectoryCollege) => {
    trackEvent("college_search", { action: "suggestion", query: value.trim(), college: c.key });
    setOpen(false);
    navigate(c.href);
  };

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (showList && activeIndex >= 0) return go(suggestions[activeIndex]);
        setOpen(false);
        if (value.trim()) trackEvent("college_search", { action: "submit", query: value.trim() });
        onSubmit();
      }}
      className="relative"
    >
      <div className="flex items-center gap-2 rounded-2xl bg-white p-1.5 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.45)] md:p-2">
        <Search className="ml-2.5 h-5 w-5 shrink-0 text-[#6B7280]" aria-hidden />
        <input
          type="text"
          role="combobox"
          aria-label="Search colleges by name, city, state or exam"
          aria-expanded={showList}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={showList && activeIndex >= 0 ? `${id}-opt-${activeIndex}` : undefined}
          autoComplete="off"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" && suggestions.length) {
              e.preventDefault();
              setOpen(true);
              setActiveIndex((i) => (i + 1) % suggestions.length);
            } else if (e.key === "ArrowUp" && suggestions.length) {
              e.preventDefault();
              setActiveIndex((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
            } else if (e.key === "Escape") {
              setOpen(false);
            }
          }}
          placeholder="Try “SPJIMR”, “MBA in Pune” or “CAT”"
          className="h-11 min-w-0 flex-1 bg-transparent font-[Poppins] text-[15px] text-[#0E1629] outline-none placeholder:text-[#9CA3AF] md:h-12 md:text-[16px]"
        />
        {value && (
          <button type="button" onClick={() => onChange("")} className="cursor-pointer rounded-full p-1.5 text-[#6B7280] hover:bg-[#F3F4F6]" aria-label="Clear search">
            <X className="h-4 w-4" aria-hidden />
          </button>
        )}
        <button type="submit" className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#2F43F2] px-4 font-[Poppins] text-[14px] font-semibold text-white hover:bg-[#2335d0] md:h-12 md:px-6">
          Search
        </button>
      </div>

      {showList && (
        <ul id={`${id}-list`} role="listbox" aria-label="Matching colleges" className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-[#E3E7F0] bg-white py-1.5 text-[#0E1629] shadow-[0_24px_48px_-16px_rgba(14,22,41,0.35)]">
          {suggestions.map((c, i) => (
            <li
              key={c.key}
              id={`${id}-opt-${i}`}
              role="option"
              aria-selected={i === activeIndex}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => go(c)}
              onMouseEnter={() => setActiveIndex(i)}
              className={`flex cursor-pointer items-center gap-3 px-3 py-2.5 ${i === activeIndex ? "bg-[#F5F7FF]" : ""}`}
            >
              <Logo src={c.logo} name={c.shortName} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-[Poppins] text-[14px] font-semibold">{c.shortName}</span>
                <span className="block truncate font-[Poppins] text-[12px] text-[#6B7280]">
                  {[c.city, c.state].filter(Boolean).join(", ")} · {c.degree}
                </span>
              </span>
              {c.mbaSlug && partners.has(c.mbaSlug) && (
                <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 font-[Poppins] text-[10.5px] font-semibold text-emerald-700 ring-1 ring-emerald-200">Partner</span>
              )}
            </li>
          ))}
          <li role="presentation" className="border-t border-[#F0F2F7] px-3 pt-2 pb-1 font-[Poppins] text-[12px] text-[#6B7280]">
            Press Enter to see all results
          </li>
        </ul>
      )}
    </form>
  );
}

// ---------------------------------------------------------------- cards and controls

function FilterSelect({
  label,
  value,
  onChange,
  options,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
}) {
  return (
    <label className="relative block">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`h-11 w-full cursor-pointer appearance-none rounded-xl border bg-white pl-3 pr-8 font-[Poppins] text-[13.5px] outline-none focus:border-[#2F43F2] ${
          value && placeholder ? "border-[#2F43F2] text-[#2F43F2]" : "border-[#E3E7F0] text-[#0E1629]"
        }`}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" aria-hidden />
    </label>
  );
}

function CollegeCard({ college: c, partner }: { college: DirectoryCollege; partner: LivePartner | null }) {
  const place = [c.city, c.state].filter(Boolean).join(", ");
  const exams = c.exams.slice(0, 3);
  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-[#E3E7F0] bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C7CEFF] hover:shadow-[0_18px_40px_-18px_rgba(14,22,41,0.3)] motion-reduce:hover:translate-y-0 md:p-5">
      <div className="flex items-start gap-3">
        <Logo src={partner?.logoUrl ?? c.logo} name={c.shortName} size="md" />
        <div className="min-w-0 flex-1">
          <h3 className="font-[Poppins] text-[15.5px] font-semibold leading-snug text-[#0E1629]">
            {/* The whole card is the link (the after: overlay); Apply sits above it. */}
            <Link to={c.href} className="line-clamp-2 after:absolute after:inset-0 after:rounded-2xl after:content-[''] group-hover:text-[#2F43F2]">
              {c.shortName}
            </Link>
          </h3>
          {place && (
            <p className="mt-1 flex items-center gap-1 font-[Poppins] text-[12.5px] text-[#6B7280]">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
              <span className="truncate">{place}</span>
            </p>
          )}
        </div>
        {partner && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-[Poppins] text-[10.5px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <Handshake className="h-3 w-3" aria-hidden /> Partner
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className="rounded-full bg-[#EEF0FF] px-2.5 py-1 font-[Poppins] text-[11.5px] font-medium text-[#2F43F2]">{c.degree}</span>
        {c.type && <span className="rounded-full bg-[#F5F7FB] px-2.5 py-1 font-[Poppins] text-[11.5px] font-medium text-[#0E1629]">{c.type}</span>}
        {c.established && <span className="rounded-full bg-[#F5F7FB] px-2.5 py-1 font-[Poppins] text-[11.5px] font-medium text-[#4B5563]">Est. {c.established}</span>}
      </div>

      <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 font-[Poppins] text-[12.5px]">
        {c.fee !== null && (
          <>
            <dt className="text-[#6B7280]">Total fee</dt>
            <dd className="font-semibold text-[#0E1629]">{rupees(c.fee)}</dd>
          </>
        )}
        {exams.length > 0 && (
          <>
            <dt className="text-[#6B7280]">Exams</dt>
            <dd className="text-[#0E1629]">
              {exams.join(", ")}
              {c.exams.length > exams.length && <span className="text-[#6B7280]"> +{c.exams.length - exams.length}</span>}
            </dd>
          </>
        )}
      </dl>

      <div className="mt-auto flex items-center justify-between gap-2 pt-4">
        <span className="inline-flex items-center gap-1 font-[Poppins] text-[13px] font-semibold text-[#2F43F2]">
          View college <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
        </span>
        {partner && (
          <PartnerApplyButton
            partner={partner}
            page="colleges"
            formId="colleges_directory_card"
            className="relative z-10 inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-[#2F43F2] px-3.5 font-[Poppins] text-[13px] font-semibold text-white hover:bg-[#2335d0]"
            closedClassName="relative z-10 inline-flex min-h-[38px] items-center rounded-xl bg-slate-100 px-3.5 font-[Poppins] text-[13px] font-semibold text-slate-500"
          >
            Apply now
          </PartnerApplyButton>
        )}
      </div>
    </article>
  );
}

const LOGO_TINTS = ["bg-[#EEF0FF] text-[#2F43F2]", "bg-[#E8F7EE] text-[#146C43]", "bg-[#FFF1E8] text-[#C2410C]", "bg-[#F3E8FF] text-[#6D28D9]", "bg-[#E0F2FE] text-[#0369A1]"];

/** College logo, or its initials on a tint if there is none or it fails to load (e.g. a 403 from storage). */
function Logo({ src, name, size }: { src: string | null; name: string; size: "sm" | "md" }) {
  const [failed, setFailed] = useState(false);
  const box = size === "sm" ? "h-9 w-9 rounded-lg text-[11px]" : "h-14 w-14 rounded-xl text-[13px]";
  if (!src || failed) {
    const tint = LOGO_TINTS[[...name].reduce((n, ch) => n + ch.charCodeAt(0), 0) % LOGO_TINTS.length];
    const mark = initialsOf(name);
    // Long initials ("ALARD", "IIEBM") get a smaller size so they stay inside the box.
    const fit = mark.length > 3 ? (size === "sm" ? "!text-[8.5px]" : "!text-[11px]") : "";
    return (
      <span aria-hidden className={`flex shrink-0 items-center justify-center font-[Poppins] font-bold ${box} ${fit} ${tint}`}>
        {mark}
      </span>
    );
  }
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden border border-[#EEF0F5] bg-white p-1 ${box}`}>
      <img src={src} alt="" loading="lazy" decoding="async" onError={() => { if (!IS_PRERENDER) setFailed(true); }} className="max-h-full max-w-full object-contain" />
    </span>
  );
}
