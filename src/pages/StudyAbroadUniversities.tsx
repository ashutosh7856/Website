import { useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowRight, Check, ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import CrawlableIndex from "@/components/SEO/CrawlableIndex";
import { AbroadApplyDialog } from "@/components/study-abroad/AbroadApplyDialog";
import { AbroadCrumbs } from "@/components/study-abroad/AbroadCrumbs";
import { UniversityCard } from "@/components/study-abroad/UniversityCard";
import { PhotoCredit, UniversityPhoto } from "@/components/study-abroad/UniversityPhoto";
import { useAbroadUniversities } from "@/hooks/useAbroadUniversities";
import { ABROAD_UNIVERSITY_TOTAL } from "@/data/abroadUniversityCounts";
import {
  ABROAD_COUNTRIES,
  LEVEL_FILTERS,
  UNIVERSITIES_PATH,
  WAY_FILTERS,
  abroadCountry,
  matchesFilter,
  matchesSearch,
  pathwayCentresIn,
  universitiesIn,
  type AbroadCountry,
  type RouteFilter,
} from "@/lib/abroadUniversities";
import {
  breadcrumbLd,
  sortUniversities,
  universityPath,
  type AbroadUniversityView,
  type UniversitySort,
} from "@/lib/abroadUniversityView";
import { trackEvent } from "@/lib/analytics";
import { absoluteUrl } from "@/lib/siteUrl.mjs";

/**
 * /study-abroad/universities and /study-abroad/universities/<country>:
 * "Universities we can help you apply to". The bundled list (names, campuses,
 * study levels and routes) renders first; the abroad-universities API adds
 * campus photos and rankings when it answers (hooks/useAbroadUniversities).
 * No fees or entry requirements on the list: a counsellor confirms those per
 * course and intake. "Apply with ProCounsel" files a study-abroad enquiry for that
 * university (AbroadApplyDialog).
 */

const PAGE = 24;

function trailFor(country?: AbroadCountry) {
  return [
    { name: "Home", path: "/" },
    { name: "Study abroad", path: "/study-abroad" },
    { name: "Universities", path: UNIVERSITIES_PATH },
    ...(country ? [{ name: country.short, path: country.path }] : []),
  ];
}

/** The visible trail: the current page is the last crumb, not a link. */
function visibleTrail(country?: AbroadCountry) {
  const trail = trailFor(country);
  return trail.map((t, i) => (i === trail.length - 1 ? { name: t.name } : t));
}

const PROMISES = [
  "A free shortlist that fits your marks and budget",
  "Applications, SOPs and documents checked",
  "One counsellor from offer to visa and departure",
];

function Hero({ country, universities }: { country?: AbroadCountry; universities: AbroadUniversityView[] }) {
  const photos = universities.filter((u) => u.coverImage).slice(0, 3);
  return (
    <section className="bg-[#0E1629] text-white">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 pb-20 pt-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_440px] lg:px-10 lg:pb-24 xl:px-12">
        <div>
          <AbroadCrumbs trail={visibleTrail(country)} tone="dark" />
          <h1 className="mt-8 max-w-2xl font-[Poppins] text-[30px] font-semibold leading-[1.12] tracking-[-0.015em] md:text-[44px]">
            {country ? `Universities in ${country.inSentence} for Indian students` : "Explore universities abroad"}
          </h1>
          <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-white/75">
            {country
              ? `Find the right university in ${country.inSentence} by study level and way in. We help you apply, free.`
              : "Universities in the UK, USA, Australia and Ireland. Find the ones that fit you, and we help you apply, free."}
          </p>
          <ul className="mt-6 space-y-2">
            {PROMISES.map((p) => (
              <li key={p} className="flex items-center gap-3 text-[14px] text-white/85">
                <Check className="h-4 w-4 shrink-0 text-white/60" aria-hidden />
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/study-abroad#lead-form"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-5 text-[14px] font-semibold text-[#0E1629] transition-colors hover:bg-white/90"
            >
              Get a free shortlist <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              to="/study-abroad/university-predictor"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/25 px-5 text-[14px] font-semibold text-white transition-colors hover:bg-white/10"
            >
              Check my university fit
            </Link>
          </div>
        </div>
        {photos.length === 3 && (
          <div className="hidden lg:grid lg:grid-cols-2 lg:gap-3 lg:self-center">
            {photos.map((u, i) => (
              <figure
                key={`${u.country}/${u.slug}`}
                className={`relative aspect-[16/10] overflow-hidden rounded-2xl bg-white/5 ring-1 ring-white/10 ${i === 0 ? "col-span-2" : ""}`}
              >
                <UniversityPhoto image={u.coverImage} name={u.name} useThumb={i > 0} eager={i === 0} />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 pb-2 pt-10">
                  <figcaption className="line-clamp-1 text-[12px] font-semibold">
                    <Link to={universityPath(u)} className="hover:underline">
                      {u.name}
                    </Link>
                  </figcaption>
                  {u.coverImage && <PhotoCredit image={u.coverImage} className="line-clamp-1 block text-[10px] text-white/70" />}
                </div>
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { id: string; label: string }[];
}) {
  return (
    <span className="relative block min-w-0 flex-1 md:flex-none">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full cursor-pointer appearance-none rounded-xl border border-gray-200 bg-white pl-3.5 pr-9 text-[13.5px] font-medium text-gray-700 outline-none focus:border-[#2F43F2] focus:ring-2 focus:ring-[#2F43F2]/15 md:w-auto"
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden />
    </span>
  );
}

function CountryTabs({ country }: { country?: AbroadCountry }) {
  const tabs = [
    { id: "all", label: "All countries", path: UNIVERSITIES_PATH, count: ABROAD_UNIVERSITY_TOTAL },
    ...ABROAD_COUNTRIES.map((c) => ({ id: c.id as string, label: c.short, path: c.path, count: c.count })),
  ];
  const active = country?.id ?? "all";
  return (
    <nav aria-label="Countries" className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
      {tabs.map((t) => (
        <Link
          key={t.id}
          to={t.path}
          aria-current={t.id === active ? "page" : undefined}
          className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-4 text-[14px] font-semibold transition-colors ${
            t.id === active ? "bg-[#0E1629] text-white" : "text-gray-600 hover:bg-gray-100 hover:text-[#0E1629]"
          }`}
        >
          {t.label}
          <span className={`text-[12px] font-normal tabular-nums ${t.id === active ? "text-white/60" : "text-gray-400"}`}>{t.count}</span>
        </Link>
      ))}
    </nav>
  );
}

const SORTS: { id: UniversitySort; label: string }[] = [
  { id: "featured", label: "Featured first" },
  { id: "name", label: "A to Z" },
];

function UniversitiesPage({ country }: { country?: AbroadCountry }) {
  const { universities: all } = useAbroadUniversities(country?.id);
  const centres = country ? pathwayCentresIn(country.id) : [];
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<RouteFilter>("all");
  const [way, setWay] = useState<RouteFilter>("all");
  const [sort, setSort] = useState<UniversitySort>("featured");
  const [limit, setLimit] = useState(PAGE);
  const [applying, setApplying] = useState<AbroadUniversityView | null>(null);

  const shown = useMemo(
    () =>
      sortUniversities(
        all.filter((u) => matchesFilter(u, level) && matchesFilter(u, way) && matchesSearch(u, query)),
        sort,
      ),
    [all, level, way, query, sort],
  );
  const levels = LEVEL_FILTERS.filter((f) => f.id === "all" || all.some((u) => matchesFilter(u, f.id)));
  const ways = WAY_FILTERS.filter((f) => f.id === "all" || all.some((u) => matchesFilter(u, f.id)));
  const filtered = query !== "" || level !== "all" || way !== "all";

  const clearFilters = () => {
    setQuery("");
    setLevel("all");
    setWay("all");
    setLimit(PAGE);
  };

  const openApply = (u: AbroadUniversityView) => {
    trackEvent("abroad_university_apply_open", { university: u.slug, country: u.country, location: "card" });
    setApplying(u);
  };

  const seo = country
    ? {
        title: `${country.short} Universities for Indian Students`,
        description: `Explore ${all.length} universities in ${country.inSentence}: study levels, campuses, and pathway, online and India-start routes. Free shortlist from a ProCounsel counsellor.`,
        canonical: country.path,
        jsonLd: [
          breadcrumbLd(trailFor(country)),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: `Universities in ${country.inSentence}`,
            numberOfItems: all.length,
            itemListElement: all.map((u, i) => ({
              "@type": "ListItem",
              position: i + 1,
              item: {
                "@type": "CollegeOrUniversity",
                name: u.name,
                url: absoluteUrl(universityPath(u)),
                ...(u.logoUrl ? { logo: u.logoUrl } : {}),
                address: {
                  "@type": "PostalAddress",
                  addressCountry: country.name,
                  ...(u.city ? { addressLocality: u.city } : {}),
                },
              },
            })),
          },
        ],
      }
    : {
        title: "Universities Abroad for Indian Students",
        description:
          "Explore universities in the UK, USA, Australia and Ireland for Indian students: campus photos, study levels and pathway, online and India-start routes. Free shortlist from a counsellor.",
        canonical: UNIVERSITIES_PATH,
        jsonLd: breadcrumbLd(trailFor()),
      };

  return (
    <>
      <PageSEO {...seo} />
      <div className="min-h-screen bg-[#F6F8FE] pb-16">
        <Hero country={country} universities={all} />

        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10 xl:px-12">
          {/* The filter panel overlaps the hero's bottom edge. */}
          <div className="relative -mt-10 rounded-2xl border border-[#E3E7F0] bg-white p-3 shadow-[0_20px_50px_-28px_rgba(14,22,41,0.45)] sm:p-4">
            <CountryTabs country={country} />
            <div className="mt-3 flex flex-col gap-2.5 border-t border-gray-100 pt-3 md:flex-row md:items-center">
              <label className="relative block w-full md:max-w-[380px] md:flex-1">
                <span className="sr-only">Search universities</span>
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setLimit(PAGE);
                  }}
                  placeholder="Search by university or city"
                  className="h-11 w-full rounded-xl border border-gray-200 bg-[#F8F9FD] pl-10 pr-3 text-[14px] outline-none focus:border-[#2F43F2] focus:bg-white focus:ring-2 focus:ring-[#2F43F2]/15"
                />
              </label>
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="hidden h-4 w-4 shrink-0 text-gray-400 md:block" aria-hidden />
                <Select
                  label="Study level"
                  value={level}
                  onChange={(v) => {
                    setLevel(v as RouteFilter);
                    setLimit(PAGE);
                  }}
                  options={levels}
                />
                <Select
                  label="Route"
                  value={way}
                  onChange={(v) => {
                    setWay(v as RouteFilter);
                    setLimit(PAGE);
                  }}
                  options={ways}
                />
              </div>
              <div className="md:ml-auto">
                <Select label="Sort" value={sort} onChange={(v) => setSort(v as UniversitySort)} options={SORTS} />
              </div>
            </div>
          </div>

          <div className="mt-6 flex min-h-11 items-center justify-between gap-3">
            <p className="text-[13px] tabular-nums text-gray-500" aria-live="polite">
              Showing {Math.min(limit, shown.length)} of {shown.length}
              {filtered ? ` matching (${all.length} in all)` : ""}
            </p>
            {filtered && shown.length > 0 && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex min-h-11 cursor-pointer items-center text-[13px] font-medium text-[#182452] underline decoration-[#182452]/25 underline-offset-4 hover:decoration-[#182452]"
              >
                Clear filters
              </button>
            )}
          </div>

          <ul className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {shown.slice(0, limit).map((u) => (
              <UniversityCard key={`${u.country}/${u.slug}`} u={u} onApply={() => openApply(u)} />
            ))}
          </ul>

          {shown.length > limit && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setLimit((n) => n + PAGE)}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#D7DCEA] bg-white px-6 text-[14px] font-semibold text-[#0E1629] transition-colors hover:border-[#182452]"
              >
                Show more universities <span className="font-normal text-gray-500">({shown.length - limit} more)</span>
              </button>
            </div>
          )}

          {shown.length === 0 && (
            <div className="mt-2 flex flex-col items-center rounded-2xl border border-[#E3E7F0] bg-white px-6 py-12 text-center">
              <Search className="h-5 w-5 text-gray-400" strokeWidth={1.75} aria-hidden />
              <p className="mt-3 font-[Poppins] text-[17px] font-semibold text-[#0E1629]">No university matches</p>
              <p className="mt-1 max-w-md text-[14px] leading-relaxed text-gray-600">
                Try another name or city, or clear the filters. A counsellor can also suggest universities that fit your marks
                and budget.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-[#D7DCEA] bg-white px-5 text-[14px] font-semibold text-[#0E1629] transition-colors hover:border-[#182452]"
                >
                  Clear filters
                </button>
                <Link
                  to="/study-abroad#lead-form"
                  className="inline-flex min-h-11 items-center rounded-xl px-4 text-[14px] font-semibold text-[#182452] underline decoration-[#182452]/25 underline-offset-4 hover:decoration-[#182452]"
                >
                  Ask a counsellor
                </Link>
              </div>
            </div>
          )}

          {country && centres.length > 0 && (
            <section aria-labelledby="centres-heading" className="mt-16">
              <h2 id="centres-heading" className="font-[Poppins] text-[20px] font-semibold text-[#0E1629]">
                Pathway centres for several universities
              </h2>
              <p className="mt-2 max-w-3xl text-[14px] text-gray-600">
                Foundation and pathway programmes that prepare students for more than one university in {country.inSentence}.
              </p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {centres.map((c) => (
                  <li key={c.name} className="rounded-xl border border-[#E3E7F0] bg-white px-3.5 py-2 text-[13.5px] text-gray-700">
                    {c.name}
                    {c.levels.length ? <span className="text-gray-500"> · {c.levels.join(", ")}</span> : null}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-16 rounded-3xl bg-[#182452] p-6 text-white sm:p-10">
            <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
              <div>
                <h2 className="font-[Poppins] text-[22px] font-semibold md:text-[26px]">Not sure which university fits?</h2>
                <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-white/80">
                  Talk to a study-abroad counsellor about your marks, budget and course. Free, and you leave with a shortlist.
                </p>
              </div>
              <Link
                to="/study-abroad#lead-form"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 text-[14px] font-semibold text-[#182452] transition-colors hover:bg-white/90"
              >
                Talk to a counsellor <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </section>
        </div>
        {/* Every university in the country as a plain link. The grid shows 24 at
            a time behind "Show more", which a crawler never clicks, so without
            this most university pages had no inbound link. */}
        {country && (
          <div className="mt-10">
            <CrawlableIndex
              title={`All universities in ${country.inSentence}, A to Z`}
              ariaLabel={`All universities in ${country.inSentence}`}
              links={universitiesIn(country.id)
                .map((u) => ({ to: universityPath(u), label: u.name }))
                .sort((a, b) => a.label.localeCompare(b.label))}
            />
          </div>
        )}
      </div>
      {applying && <AbroadApplyDialog university={applying} onClose={() => setApplying(null)} />}
    </>
  );
}

export default function StudyAbroadUniversities() {
  const { country } = useParams<{ country?: string }>();
  if (!country) return <UniversitiesPage key="all" />;
  const c = abroadCountry(country);
  if (!c) return <Navigate to={UNIVERSITIES_PATH} replace />;
  return <UniversitiesPage key={c.id} country={c} />;
}
