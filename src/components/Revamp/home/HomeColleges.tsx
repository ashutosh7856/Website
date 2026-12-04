import { useMemo, useState } from "react";
import { IS_PRERENDER } from "@/lib/clientReady";
import { Link } from "react-router-dom";
import { ArrowRight, Handshake, MapPin } from "lucide-react";
import { COLLEGES_SNAPSHOT } from "@/data/contentSnapshot";
import { MBA_COLLEGE_CARDS } from "@/data/mbaCollegeCards";
import { trackEvent } from "@/lib/analytics";
import { usePartnerList, type LivePartner } from "@/lib/partnerLinks";
import { mbaProfilePathFor } from "@/lib/collegeProfileAlias.mjs";
import { PartnerApplyTrigger } from "@/components/mba-public/PartnerApplyDialog";
import SectionLabel from "./SectionLabel";

type Stream = "partners" | "all" | "mba" | "engineering";

// IIMN_MUMBAI is stored with the wrong city and founding year (IIM Nagpur opened
// in 2015, in Nagpur). Kept off the home page until the record is fixed; its
// own page is unchanged.
const HIDDEN = new Set(["IIMN_MUMBAI"]);

const TYPE_LABEL: Record<string, string> = { Govt: "Government", Pvt: "Private", Deemed: "Deemed university" };

const COLLEGES = COLLEGES_SNAPSHOT.filter((c) => c.logoUrl && !HIDDEN.has(c.collegeId))
  .map((c) => {
    const courses = (c.coursesOffered ?? []).map((x) => x.courseName).join(" ");
    const exams = [...new Set((c.coursesOffered ?? []).flatMap((x) => (x.examsAccepted ?? []).map((e) => e.examName.trim())).filter(Boolean))];
    const stream: Exclude<Stream, "all" | "partners"> = /engineering|b\.?tech|m\.?tech/i.test(courses) ? "engineering" : "mba";
    return {
      id: c.collegeId,
      name: c.collegeName,
      city: c.collegesLocationCity,
      state: c.collegesLocationState,
      logo: c.logoUrl,
      type: TYPE_LABEL[c.collegeType] ?? c.collegeType,
      exams: exams.slice(0, 3),
      moreExams: Math.max(0, exams.length - 3),
      stream,
      popularity: c.popularityCount ?? 0,
    };
  })
  .sort((a, b) => b.popularity - a.popularity);

const TABS: { key: Stream; label: string }[] = [
  { key: "partners", label: "Partner colleges" },
  { key: "all", label: "All" },
  { key: "mba", label: "MBA" },
  { key: "engineering", label: "Engineering" },
];

const PARTNERS_SHOWN = 8;

const lakh = (inr: number) => `₹${Number((inr / 100000).toFixed(2))} lakh`;

const cardClass =
  "group flex h-full flex-col rounded-[18px] border border-[#E3E7F0] bg-white p-4 md:p-5 transition-all hover:-translate-y-1 hover:shadow-[0_18px_40px_-16px_rgba(14,22,41,0.25)] motion-reduce:hover:translate-y-0";
const chipClass = "rounded-full bg-[#F5F7FB] px-2.5 py-1 font-[Poppins] text-[11.5px] font-medium text-[#0E1629]";

/**
 * Home page college block: a "Partner colleges" tab first (ProCounsel's tie-up
 * institutes, each with Apply now), then All / MBA / Engineering from the
 * content snapshot. Partner facts come from src/data/mbaCollegeCards.ts (a
 * small summary of the MBA snapshot, which is too large for the home page); the
 * partner list itself is the admin panel's (bundled list until it has partners).
 * Everything here is in the prerendered HTML and links every college page.
 */
export default function HomeColleges() {
  const [tab, setTab] = useState<Stream>("partners");
  const [showAllPartners, setShowAllPartners] = useState(false);
  const partnerList = usePartnerList();
  const partners = useMemo(
    () =>
      partnerList
        .filter((p) => MBA_COLLEGE_CARDS[p.slug])
        .sort(
          (a, b) =>
            Number(a.applyLinks.length === 0) - Number(b.applyLinks.length === 0) ||
            MBA_COLLEGE_CARDS[a.slug].shortName.localeCompare(MBA_COLLEGE_CARDS[b.slug].shortName),
        ),
    [partnerList],
  );
  const shown = useMemo(() => (tab === "all" ? COLLEGES : COLLEGES.filter((c) => c.stream === tab)).slice(0, 8), [tab]);
  const tabs = partners.length ? TABS : TABS.filter((t) => t.key !== "partners");
  const active: Stream = tab === "partners" && !partners.length ? "all" : tab;
  if (COLLEGES.length === 0 && partners.length === 0) return null;
  const partnersShown = showAllPartners ? partners : partners.slice(0, PARTNERS_SHOWN);

  return (
    <section id="partner-colleges" aria-labelledby="home-colleges-heading" className="w-full bg-[#C6DDF040] py-8 md:py-14 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <SectionLabel>Colleges</SectionLabel>
        <div className="mt-4 flex flex-col md:flex-row md:items-end md:justify-between gap-3">
          <div>
            <h2 id="home-colleges-heading" className="font-[Poppins] font-bold text-[22px] md:text-[30px] text-[#0E1629] leading-tight">
              Explore colleges on ProCounsel
            </h2>
            <p className="mt-1 font-[Poppins] text-[14px] md:text-[16px] text-[#4B5563]">
              {active === "partners"
                ? "Our partner colleges: applications are open, and a ProCounsel counsellor can help you apply, free."
                : "Programs, location and the exams each one accepts. A listing is not a ranking."}
            </p>
          </div>
          <div
            role="tablist"
            aria-label="College list"
            className="flex max-w-full gap-1 overflow-x-auto rounded-full border border-[#E3E7F0] bg-white p-1 w-fit [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={active === t.key}
                onClick={() => setTab(t.key)}
                className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full px-4 font-[Poppins] text-[13px] md:text-[14px] font-medium cursor-pointer transition-colors ${
                  active === t.key ? "bg-[#0E1629] text-white" : "text-[#0E1629] hover:bg-[#F5F7FB]"
                }`}
              >
                {t.key === "partners" && <Handshake className="h-4 w-4" aria-hidden="true" />}
                {t.key === "partners" ? (
                  <>
                    <span className="sm:hidden">Partners</span>
                    <span className="hidden sm:inline">{t.label}</span>
                  </>
                ) : (
                  t.label
                )}
              </button>
            ))}
          </div>
        </div>

        {active === "partners" ? (
          <>
            <ul className="mt-6 flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-2 md:overflow-visible lg:grid-cols-4 md:gap-4">
              {partnersShown.map((p, i) => (
                <li key={p.slug} className="w-[82%] shrink-0 md:w-auto">
                  <PartnerCard partner={p} index={i} />
                </li>
              ))}
            </ul>
            {partners.length > PARTNERS_SHOWN && (
              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAllPartners((v) => !v)}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#E3E7F0] bg-white px-5 font-[Poppins] text-[14px] font-semibold text-[#0E1629] hover:border-[#2F43F2] hover:text-[#2F43F2]"
                >
                  {showAllPartners ? "Show fewer" : `Show all ${partners.length} partner colleges`}
                </button>
              </div>
            )}
          </>
        ) : (
          <ul className="mt-6 flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-2 md:overflow-visible lg:grid-cols-4 md:gap-4">
            {shown.map((c) => (
              <li key={c.id} className="w-[78%] shrink-0 md:w-auto">
                <Link
                  to={mbaProfilePathFor(c.id) ?? `/college-details/${c.id}`}
                  onClick={() => trackEvent("home_tool_click", { exam: c.stream, tool: c.id, location: "home_colleges" })}
                  className={cardClass}
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-[12px] border border-[#EEF0F5] bg-white p-1.5">
                      <CollegeLogo src={c.logo} name={c.name} />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-[Poppins] text-[15px] font-semibold leading-snug text-[#0E1629] line-clamp-2 group-hover:text-[#2F43F2]">{c.name}</h3>
                      <p className="mt-1 inline-flex items-center gap-1 font-[Poppins] text-[12.5px] text-[#4B5563]">
                        <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {c.city}, {c.state}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <span className={chipClass}>{c.stream === "mba" ? "MBA / PGDM" : "Engineering"}</span>
                    {c.type && <span className={chipClass}>{c.type}</span>}
                  </div>
                  {c.exams.length > 0 && (
                    <p className="mt-3 font-[Poppins] text-[12.5px] text-[#4B5563]">
                      <span className="font-semibold text-[#0E1629]">Exams:</span> {c.exams.join(", ")}
                      {c.moreExams > 0 && ` +${c.moreExams}`}
                    </p>
                  )}
                  <span className="mt-auto pt-3 inline-flex items-center gap-1 font-[Poppins] text-[13px] font-semibold text-[#2F43F2]">
                    View college <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-5 flex justify-center md:justify-end">
          <Link to="/colleges" className="inline-flex min-h-[40px] items-center gap-2 font-[Poppins] text-[14px] font-semibold text-[#0E1629] hover:underline">
            View all colleges <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Card cover gradients, used in turn so neighbouring cards differ. */
const COVERS = [
  "from-[#2F43F2] via-[#4C5CF5] to-[#8B96FF]",
  "from-[#0F766E] via-[#14968A] to-[#5EEAD4]",
  "from-[#6D28D9] via-[#8B5CF6] to-[#C4B5FD]",
  "from-[#C2410C] via-[#EA580C] to-[#FDBA74]",
  "from-[#BE185D] via-[#DB2777] to-[#F9A8D4]",
  "from-[#0369A1] via-[#0EA5E9] to-[#7DD3FC]",
];

/**
 * One partner college: colour cover (or the institute's own photo), logo,
 * verified facts as stat boxes and exam pills, Apply now and View details.
 * Apply now opens the short application form (name and mobile), then the
 * institute's own link when exactly one is set in the admin panel, or the
 * official website; with several links, the college page's programme list.
 * After the deadline: "Applications closed" (the same rules as the college page).
 */
function PartnerCard({ partner, index }: { partner: LivePartner; index: number }) {
  const card = MBA_COLLEGE_CARDS[partner.slug];
  const page = `/mba-colleges/${partner.slug}`;
  const place = [card.city, card.state].filter(Boolean).join(", ");
  const direct = partner.applyLinks.length === 1 ? partner.applyLinks[0] : null;
  const exams = card.exams.slice(0, 3);
  const mark = initialsOf(card.shortName);
  const track = (target: "apply_link" | "college_page") => trackEvent("partner_widget_click", { college: partner.slug, page: "home", target });

  const applyClass =
    "inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2F43F2] to-[#5B6BFF] px-4 font-[Poppins] text-[14px] font-semibold text-white shadow-[0_8px_20px_-8px_rgba(47,67,242,0.7)] transition-all hover:shadow-[0_12px_24px_-8px_rgba(47,67,242,0.85)] hover:brightness-110";
  const apply =
    partner.applyLinks.length > 1 || (!direct && !card.website) ? (
      <Link to={`${page}#apply`} onClick={() => track("college_page")} className={applyClass} aria-label={`Apply now to ${card.shortName}`}>
        Apply now <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    ) : (
      <PartnerApplyTrigger
        slug={partner.slug}
        collegeName={card.name}
        programme={direct ? direct.label : "All programmes"}
        target={direct ? { url: direct.url, sponsored: true } : { url: card.website!, sponsored: false }}
        deadline={card.deadline}
        formId="home_partner_card"
        className={applyClass}
        closedClassName="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-slate-100 px-4 font-[Poppins] text-[14px] font-semibold text-slate-500"
        ariaLabel={`Apply now to ${card.shortName}`}
        onOpen={() => track("apply_link")}
      >
        Apply now <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </PartnerApplyTrigger>
    );

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-[#E3E7F0] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_48px_-20px_rgba(14,22,41,0.35)] motion-reduce:hover:translate-y-0">
      {/* Cover: the institute's photo when uploaded, else its colour with large initials. */}
      <div className={`relative h-[96px] shrink-0 overflow-hidden bg-gradient-to-br ${COVERS[index % COVERS.length]}`}>
        {partner.coverUrl ? (
          <img src={partner.coverUrl} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <>
            <div aria-hidden="true" className="absolute inset-0 opacity-25 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:16px_16px]" />
            <span aria-hidden="true" className="absolute -bottom-3 right-3 select-none font-[Poppins] text-[56px] font-extrabold leading-none text-white/20">
              {mark}
            </span>
          </>
        )}
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 font-[Poppins] text-[11px] font-semibold text-[#0E1629] shadow-sm">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:animate-none" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          Admissions 2027
        </span>
      </div>

      <div className="relative flex flex-1 flex-col px-4 pb-4 md:px-5 md:pb-5">
        <span className="-mt-8 flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-white shadow-[0_6px_16px_-6px_rgba(14,22,41,0.35)]">
          {partner.logoUrl ? (
            <img src={partner.logoUrl} alt="" loading="lazy" decoding="async" className="max-h-full max-w-full object-contain p-1" />
          ) : (
            <span aria-hidden="true" className="font-[Poppins] text-[14px] font-extrabold tracking-wide text-[#2F43F2]">
              {mark}
            </span>
          )}
        </span>

        <div className="mt-2 flex items-start justify-between gap-2">
          <h3 className="font-[Poppins] text-[16px] font-semibold leading-snug text-[#0E1629] line-clamp-2">
            <Link to={page} onClick={() => track("college_page")} className="hover:text-[#2F43F2]">
              {card.shortName}
            </Link>
          </h3>
          <span title="ProCounsel partner" className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-[Poppins] text-[10.5px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <Handshake className="h-3 w-3" aria-hidden="true" />
            Partner
          </span>
        </div>
        {place && (
          <p className="mt-1 inline-flex items-center gap-1 font-[Poppins] text-[12.5px] text-[#6B7280]">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {place}
          </p>
        )}

        <dl className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-[#F5F7FF] px-3 py-2">
            <dt className="font-[Poppins] text-[10.5px] font-medium uppercase tracking-wide text-[#6B7280]">Total fee</dt>
            <dd className="mt-0.5 font-[Poppins] text-[15px] font-bold text-[#0E1629]">{card.fee !== null ? lakh(card.fee) : "See details"}</dd>
          </div>
          <div className="rounded-xl bg-[#F5F7FF] px-3 py-2">
            <dt className="font-[Poppins] text-[10.5px] font-medium uppercase tracking-wide text-[#6B7280]">Course</dt>
            <dd className="mt-0.5 font-[Poppins] text-[15px] font-bold text-[#0E1629]">{card.degree}</dd>
          </div>
        </dl>

        {exams.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5" aria-label="Exams accepted">
            {exams.map((e) => (
              <span key={e} className="rounded-md border border-[#E3E7F0] bg-white px-2 py-0.5 font-[Poppins] text-[11.5px] font-medium text-[#374151]">
                {e}
              </span>
            ))}
            {card.exams.length > exams.length && (
              <span className="rounded-md bg-[#F5F7FB] px-2 py-0.5 font-[Poppins] text-[11.5px] font-medium text-[#6B7280]">
                +{card.exams.length - exams.length}
              </span>
            )}
          </div>
        )}

        <div className="mt-auto space-y-2 pt-4">
          {apply}
          <Link
            to={page}
            onClick={() => track("college_page")}
            className="flex min-h-[36px] items-center justify-center gap-1 font-[Poppins] text-[13px] font-semibold text-[#2F43F2] hover:underline"
            aria-label={`View ${card.shortName}`}
          >
            View details <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function initialsOf(name: string): string {
  const caps = name.split(/\s+/).find((w) => /^[A-Z]{2,5}$/.test(w));
  if (caps) return caps;
  return name
    .split(/[\s.]+/)
    .filter((w) => w && !/^(of|and|the|for|&)$/i.test(w))
    .map((w) => w[0])
    .join("")
    .slice(0, 4)
    .toUpperCase();
}

/** College logo, or the college's initials if the image can't be loaded (e.g. a 403 from storage). */
function CollegeLogo({ src, name }: { src: string; name: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span aria-hidden="true" className="font-[Poppins] text-[13px] font-bold tracking-wide text-[#13097D]">
        {initialsOf(name)}
      </span>
    );
  }
  return (
    <img src={src} alt="" loading="lazy" decoding="async" onError={() => { if (!IS_PRERENDER) setFailed(true); }} className="max-h-full max-w-full object-contain" />
  );
}
