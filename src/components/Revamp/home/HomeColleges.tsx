import { useMemo, useState } from "react";
import { IS_PRERENDER } from "@/lib/clientReady";
import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink, Handshake, MapPin } from "lucide-react";
import { COLLEGES_SNAPSHOT } from "@/data/contentSnapshot";
import { MBA_COLLEGE_CARDS } from "@/data/mbaCollegeCards";
import { trackEvent } from "@/lib/analytics";
import { usePartnerList, type LivePartner } from "@/lib/partnerLinks";
import { mbaProfilePathFor } from "@/lib/collegeProfileAlias.mjs";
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
              {partnersShown.map((p) => (
                <li key={p.slug} className="w-[82%] shrink-0 md:w-auto">
                  <PartnerCard partner={p} />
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

/**
 * One partner college: badge, verified facts, Apply now and View college.
 * Apply now: the institute's own link when exactly one is set in the admin
 * panel; the college page's programme list when there are several; otherwise
 * the official website (the same rule as the college page itself).
 */
function PartnerCard({ partner }: { partner: LivePartner }) {
  const card = MBA_COLLEGE_CARDS[partner.slug];
  const page = `/mba-colleges/${partner.slug}`;
  const place = [card.city, card.state].filter(Boolean).join(", ");
  const direct = partner.applyLinks.length === 1 ? partner.applyLinks[0] : null;
  const exams = card.exams.slice(0, 3);
  const track = (target: "apply_link" | "college_page") => trackEvent("partner_widget_click", { college: partner.slug, page: "home", target });

  const applyClass =
    "inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#2F43F2] px-3 font-[Poppins] text-[13px] font-semibold text-white hover:bg-[#2335d0]";
  const apply = direct ? (
    <a
      href={direct.url}
      target="_blank"
      rel="sponsored noopener noreferrer"
      onClick={() => {
        track("apply_link");
        trackEvent("partner_apply_click", { college: partner.slug, programme: direct.label });
      }}
      className={applyClass}
      aria-label={`Apply now to ${card.shortName}`}
    >
      Apply now <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
    </a>
  ) : partner.applyLinks.length > 1 || !card.website ? (
    <Link to={`${page}#apply`} onClick={() => track("college_page")} className={applyClass} aria-label={`Apply now to ${card.shortName}`}>
      Apply now <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
    </Link>
  ) : (
    <a
      href={card.website}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => {
        track("apply_link");
        trackEvent("partner_apply_click", { college: partner.slug, programme: "official website" });
      }}
      className={applyClass}
      aria-label={`Apply now to ${card.shortName}`}
    >
      Apply now <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
    </a>
  );

  return (
    <div className="flex h-full flex-col rounded-[18px] border border-emerald-200/70 bg-white p-4 md:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-shadow hover:shadow-[0_18px_40px_-16px_rgba(14,22,41,0.25)]">
      <div className="flex items-start gap-3">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-[12px] border border-[#EEF0F5] bg-white p-1.5">
          {partner.logoUrl ? (
            <img src={partner.logoUrl} alt="" loading="lazy" decoding="async" className="max-h-full max-w-full object-contain" />
          ) : (
            <span aria-hidden="true" className="font-[Poppins] text-[13px] font-bold tracking-wide text-[#2F43F2]">
              {initialsOf(card.shortName)}
            </span>
          )}
        </span>
        <div className="min-w-0">
          <h3 className="font-[Poppins] text-[15px] font-semibold leading-snug text-[#0E1629] line-clamp-2">
            <Link to={page} onClick={() => track("college_page")} className="hover:text-[#2F43F2]">
              {card.shortName}
            </Link>
          </h3>
          {place && (
            <p className="mt-1 inline-flex items-center gap-1 font-[Poppins] text-[12.5px] text-[#4B5563]">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {place}
            </p>
          )}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 font-[Poppins] text-[11.5px] font-semibold text-emerald-700">
          <Handshake className="h-3.5 w-3.5" aria-hidden="true" />
          ProCounsel partner
        </span>
        <span className={chipClass}>{card.degree}</span>
      </div>
      <dl className="mt-3 space-y-1 font-[Poppins] text-[12.5px] text-[#4B5563]">
        {card.fee !== null && (
          <div>
            <dt className="inline font-semibold text-[#0E1629]">Fee: </dt>
            <dd className="inline">{lakh(card.fee)}</dd>
          </div>
        )}
        {exams.length > 0 && (
          <div>
            <dt className="inline font-semibold text-[#0E1629]">Exams: </dt>
            <dd className="inline">
              {exams.join(", ")}
              {card.exams.length > exams.length && ` +${card.exams.length - exams.length}`}
            </dd>
          </div>
        )}
      </dl>
      <div className="mt-auto flex items-center gap-2 pt-4">
        {apply}
        <Link
          to={page}
          onClick={() => track("college_page")}
          className="inline-flex min-h-[38px] items-center gap-1 px-2 font-[Poppins] text-[13px] font-semibold text-[#2F43F2] hover:underline"
          aria-label={`View ${card.shortName}`}
        >
          View <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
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
