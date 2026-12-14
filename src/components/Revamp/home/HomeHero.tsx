import { useEffect, useRef, useState } from "react";
import { BUILD_DATE, IS_PRERENDER } from "@/lib/clientReady";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bell,
  PhoneCall,
  Briefcase,
  CalendarClock,
  Cog,
  Globe2,
  GraduationCap,
  HeartPulse,
  Search,
  Users,
  UserRoundCheck,
  type LucideIcon,
} from "lucide-react";
import { useSearchStore } from "@/store/SearchStore";
import { SearchResults } from "@/components/layout/SearchResults";
import { useSearchKeyboard } from "@/components/layout/searchKeyboard";
import { EXAM_DATES_CHECKED, UPCOMING_MBA_EXAMS, daysUntil } from "@/data/homeExams";
import { trackEvent } from "@/lib/analytics";
import LeadDialog from "./LeadDialog";
import { COUNSELLORS_SNAPSHOT } from "@/data/counsellorsSnapshot";
import { PARTNER_COLLEGES } from "@/data/partnerColleges";
import { thumbImgProps } from "@/lib/imageThumbs";

/** Real ProCounsel counsellors (best rated, with a photo) for the hero panel. */
const FACES = [...COUNSELLORS_SNAPSHOT]
  .filter((c) => c.photoUrl)
  .sort((a, b) => b.rating * Math.log1p(b.numberOfRatings) - a.rating * Math.log1p(a.numberOfRatings))
  .slice(0, 5);
const COUNSELLOR_COUNT = COUNSELLORS_SNAPSHOT.length;
const PARTNER_COUNT = Object.keys(PARTNER_COLLEGES).length;
const HELPLINE = "+91 70047 89484";

/** "Explore by stream" — also carries the links the old tile hero had (MBA, colleges, study abroad, ProBuddies, deadlines). */
const STREAMS: { label: string; hint: string; to: string; icon: LucideIcon; tint: string }[] = [
  { label: "MBA", hint: "CAT · XAT · SNAP", to: "/mba-admission-2027", icon: Briefcase, tint: "bg-[#EEF0FE] text-[#2F43F2]" },
  { label: "Engineering", hint: "JEE · MHT-CET", to: "/?exam=jee#exam-tools", icon: Cog, tint: "bg-[#E6F4FB] text-[#0B6A94]" },
  { label: "Medical", hint: "NEET · MBBS", to: "/neet-counselling", icon: HeartPulse, tint: "bg-[#FDECF3] text-[#B4235F]" },
  { label: "Colleges", hint: "Verified profiles", to: "/colleges", icon: GraduationCap, tint: "bg-[#E8F7EE] text-[#146C43]" },
  { label: "Study abroad", hint: "Universities, visas", to: "/study-abroad", icon: Globe2, tint: "bg-[#F3EEFF] text-[#6D28D9]" },
  { label: "Counsellors", hint: "Book a session", to: "/counsellor-listing", icon: UserRoundCheck, tint: "bg-[#FFF1E6] text-[#C2410C]" },
  { label: "ProBuddies", hint: "Talk to seniors", to: "/pro-buddies", icon: Users, tint: "bg-[#EEF0FE] text-[#2F43F2]" },
  { label: "Deadlines", hint: "Exam & form dates", to: "/admissions/deadlines", icon: CalendarClock, tint: "bg-[#FFF4E5] text-[#9A4A00]" },
];

const POPULAR = [
  { label: "CAT 2026 answer key", to: "/cat-2026-answer-key" },
  { label: "CAT college predictor", to: "/cat-college-predictor" },
  { label: "Free CAT mocks", to: "/free-cat-mock-test" },
  { label: "CAT past papers", to: "/cat-previous-year-papers" },
  { label: "NEET cut-offs", to: "/neet-cutoffs" },
  { label: "MHT-CET predictor", to: "/mhtcet-college-predictor" },
  { label: "MBA without CAT", to: "/mba-without-cat" },
  { label: "Universities abroad", to: "/study-abroad/universities" },
];

/** NEET UG 2027 is not announced yet (shown as such rather than guessed); JEE
 *  Main 2027 Session 1 is from NTA's public notice of 24.10.2026. */
// Dated exams first. The card shows 5 rows: 3 MBA exams, then these two.
const OTHER_UPDATES = [
  { name: "JEE Main 2027", when: "20–24 & 28 Jan", to: "/exams/jee-main" },
  { name: "NEET UG 2027", when: "Dates awaited", to: "/neet-counselling" },
];

export default function HomeHero() {
  const { query, setQuery, setSearchOpen, clearResults } = useSearchStore();
  const [searchOpen, setOpen] = useState(false);
  const [reminders, setReminders] = useState(false);
  const [counselling, setCounselling] = useState(false);
  const openCounselling = (location: string) => {
    setCounselling(true);
    trackEvent("home_tool_click", { exam: "all", tool: "counselling_call", location });
  };
  const boxRef = useRef<HTMLDivElement>(null);
  const onSearchKeyDown = useSearchKeyboard(() => {
    setOpen(false);
    setSearchOpen(false);
  });

  // Exams already held by the build date never reach the prerendered HTML (the
  // first client render uses the same BUILD_DATE, so it hydrates); exams that
  // pass after the build drop off after mount.
  const [upcoming, setUpcoming] = useState(() => UPCOMING_MBA_EXAMS.filter((e) => !e.date || e.date >= BUILD_DATE).slice(0, 3));
  useEffect(() => {
    // Prerender keeps the build-date first render (see lib/clientReady).
    if (IS_PRERENDER) return;
    setUpcoming(UPCOMING_MBA_EXAMS.filter((e) => !e.date || daysUntil(e.date) >= 0).slice(0, 3));
  }, []);

  // The header's search effect already runs the search when the shared query changes;
  // this box only types into it and shows the same results.
  useEffect(() => {
    if (!searchOpen) return;
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [searchOpen]);

  return (
    <section aria-labelledby="home-hero-heading" className="relative overflow-hidden bg-[#0E1629] text-white">
      {/* Decoration: soft glows + dot grid */}
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(47,67,242,0.45),transparent_65%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 -left-40 h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(250,102,15,0.22),transparent_65%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:24px_24px]" />

      <div className="relative max-w-7xl mx-auto px-4 md:px-8 pt-8 pb-10 md:pt-14 md:pb-16 grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12 items-center">
        {/* Left: headline, search, popular */}
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 font-[Poppins] text-[12px] md:text-[13px] font-medium text-[#C3CBDD]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FA660F]" aria-hidden="true" />
            Admissions 2026–27 · MBA · Engineering · Medical
          </p>
          <h1 id="home-hero-heading" className="mt-4 font-[Poppins] font-bold text-[32px] leading-[1.1] md:text-[50px] tracking-[-0.02em]">
            Find the{" "}
            <span className="relative whitespace-nowrap text-[#FDBA74]">
              right college
              <svg aria-hidden="true" viewBox="0 0 200 12" preserveAspectRatio="none" className="absolute -bottom-1.5 left-0 h-2.5 w-full">
                <path d="M2 9C50 3 120 2 198 6" fill="none" stroke="#FA660F" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </span>
            {/* Non-breaking space on purpose: the prerender's html-minifier drops an
                ordinary space after a span that ends in an <svg> ("collegefor"). */}
            {"\u00A0for your MBA, NEET or JEE score"}
          </h1>
          <p className="mt-4 max-w-[560px] font-[Poppins] text-[15px] md:text-[17px] leading-relaxed text-[#C3CBDD]">
            Free predictors, verified college profiles, cut-offs and exam dates — and a counsellor when you need one.
          </p>

          {/* Big search */}
          <div ref={boxRef} className="relative mt-6 max-w-[620px]">
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                setOpen(true);
                setSearchOpen(true);
                trackEvent("home_tool_click", { exam: "all", tool: "hero_search", location: "hero" });
              }}
              className="flex items-center gap-2 rounded-[16px] bg-white p-1.5 pl-4 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.6)]"
            >
              <Search className="h-5 w-5 shrink-0 text-[#6B7280]" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setOpen(true);
                  if (!e.target.value) clearResults();
                }}
                onClick={() => setOpen(true)}
                onFocus={() => {
                  setOpen(true);
                  setSearchOpen(true);
                }}
                onKeyDown={(e) => {
                  setOpen(true);
                  onSearchKeyDown(e);
                }}
                enterKeyHint="search"
                aria-label="Search colleges, exams, courses and counsellors"
                aria-autocomplete="list"
                aria-expanded={searchOpen && !!query.trim()}
                role="combobox"
                placeholder="Search colleges, exams or courses, e.g. CAT, NEET, COEP"
                className="min-w-0 flex-1 bg-transparent py-3 font-[Poppins] text-[15px] md:text-[16px] text-[#0E1629] outline-none placeholder:text-[#9CA3AF]"
              />
              <button type="submit" className="shrink-0 rounded-[12px] bg-[#2F43F2] hover:bg-[#2437d1] px-4 md:px-6 py-3 font-[Poppins] font-semibold text-[14px] md:text-[15px] text-white cursor-pointer transition-colors">
                Search
              </button>
            </form>
            {searchOpen && query.trim() && (
              <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-[14px] border border-gray-200 bg-white text-[#0E1629] shadow-2xl">
                <SearchResults
                  onResultClick={() => {
                    setOpen(false);
                    setSearchOpen(false);
                  }}
                />
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
            <button
              type="button"
              onClick={() => openCounselling("hero_cta")}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-[14px] bg-[#FA660F] px-5 font-[Poppins] text-[15px] font-semibold text-white shadow-[0_14px_30px_-12px_rgba(250,102,15,0.8)] transition-all hover:bg-[#e85a07] hover:shadow-[0_18px_34px_-12px_rgba(250,102,15,0.9)] cursor-pointer"
            >
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              Get a free counselling call
            </button>
            <a
              href="tel:+917004789484"
              onClick={() => trackEvent("home_tool_click", { exam: "all", tool: "helpline", location: "hero_cta" })}
              className="font-[Poppins] text-[14px] text-[#C3CBDD] hover:text-white"
            >
              or call <span className="font-semibold text-white underline decoration-white/30 underline-offset-4">{HELPLINE}</span>
            </a>
          </div>

          <div className="mt-4 -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
            <span className="shrink-0 font-[Poppins] text-[13px] text-[#A9B3C9]">Popular:</span>
            {POPULAR.map((p) => (
              <Link
                key={p.to}
                to={p.to}
                onClick={() => trackEvent("home_tool_click", { exam: "all", tool: p.label, location: "hero_popular" })}
                className="inline-flex min-h-[36px] shrink-0 items-center rounded-full border border-white/15 bg-white/5 px-3 font-[Poppins] text-[13px] text-white hover:bg-white/15 transition-colors"
              >
                {p.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Right: photo + live updates card */}
        <div className="relative min-w-0">
          <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#24348F] via-[#1A2560] to-[#0E1629] p-5 pb-14 md:p-7 md:pb-16 ring-1 ring-white/15">
            <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(250,102,15,0.35),transparent_65%)]" />
            <p className="relative font-[Poppins] text-[12px] font-semibold uppercase tracking-wider text-[#FDBA74]">Talk to an expert</p>
            <p className="relative mt-2 font-[Poppins] text-[20px] md:text-[24px] font-semibold leading-snug text-white">
              Verified counsellors and college seniors, one call away
            </p>
            <div className="relative mt-4 flex items-center gap-3">
              <div className="flex shrink-0 -space-x-3">
                {FACES.map((c) => (
                  <img
                    key={c.counsellorId}
                    {...thumbImgProps(c.photoUrl, 48)}
                    alt={`${c.firstName} ${c.lastName}, ProCounsel counsellor`}
                    width={48}
                    height={48}
                    className="h-11 w-11 md:h-12 md:w-12 rounded-full border-2 border-[#1A2560] object-cover bg-[#2F43F2]"
                  />
                ))}
              </div>
              <p className="font-[Poppins] text-[13px] leading-snug text-[#C3CBDD]">
                <span className="font-semibold text-white">{COUNSELLOR_COUNT} counsellors</span>
                <br />
                across MBA, engineering, medical and study abroad
              </p>
            </div>
            <div className="relative mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => openCounselling("hero_panel")}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-4 font-[Poppins] text-[14px] font-semibold text-[#0E1629] hover:bg-[#EEF0FE] cursor-pointer"
              >
                Book a free call <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <Link
                to="/counsellor-listing"
                onClick={() => trackEvent("home_tool_click", { exam: "all", tool: "counsellor_listing", location: "hero_panel" })}
                className="inline-flex min-h-[44px] items-center gap-1 rounded-xl px-3 font-[Poppins] text-[14px] font-semibold text-white ring-1 ring-white/25 hover:bg-white/10"
              >
                See all counsellors
              </Link>
            </div>
            <p className="relative mt-3 font-[Poppins] text-[12px] text-[#A9B3C9]">{PARTNER_COUNT} partner colleges · official data only</p>
          </div>

          <div className="relative -mt-10 mx-3 md:mx-5 rounded-[18px] bg-white p-4 md:p-5 text-[#0E1629] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.6)]">
            <div className="flex items-center justify-between gap-2">
              <p className="font-[Poppins] text-[12px] font-semibold uppercase tracking-wider text-[#2F43F2]">Upcoming exams</p>
              <button
                type="button"
                onClick={() => setReminders(true)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#0E1629] hover:bg-[#1B2440] px-3 font-[Poppins] text-[12px] font-semibold text-white cursor-pointer"
              >
                <Bell className="h-3.5 w-3.5" aria-hidden="true" /> Remind me
              </button>
            </div>
            <ul className="mt-2 divide-y divide-[#EEF0F5]">
              {[...upcoming.map((e) => ({ name: e.name, when: e.when, to: e.to })), ...OTHER_UPDATES].slice(0, 5).map((e) => (
                <li key={e.name}>
                  <Link
                    to={e.to}
                    onClick={() => trackEvent("home_tool_click", { exam: "all", tool: e.name, location: "hero_updates" })}
                    className="group flex items-center justify-between gap-3 py-2.5 font-[Poppins] text-[14px]"
                  >
                    <span className="font-semibold group-hover:text-[#2F43F2]">{e.name}</span>
                    <span className="inline-flex items-center gap-1 text-[13px] text-[#4B5563]">
                      {e.when}
                      <ArrowRight className="h-3.5 w-3.5 text-[#2F43F2] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-1 font-[Poppins] text-[11px] text-[#6B7280]">Dates from official sources, checked {EXAM_DATES_CHECKED.label}.</p>
          </div>
        </div>
      </div>

      {/* Explore by stream */}
      <div className="relative border-t border-white/10 bg-[#0B1222]/60">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-5 md:py-6">
          <p className="mb-3 font-[Poppins] text-[13px] font-semibold uppercase tracking-wider text-[#A9B3C9]">Explore by stream</p>
          <ul className="grid grid-cols-4 gap-2 md:gap-3 lg:grid-cols-8">
            {STREAMS.map((s) => (
              <li key={s.label}>
                <Link
                  to={s.to}
                  onClick={() => trackEvent("home_tool_click", { exam: "all", tool: s.label, location: "hero_streams" })}
                  className="group flex h-full flex-col items-center gap-2 rounded-[16px] bg-white/[0.06] p-3 md:p-4 text-center ring-1 ring-white/10 transition-all hover:-translate-y-0.5 hover:bg-white/[0.12] motion-reduce:hover:translate-y-0"
                >
                  <span className={`flex h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-[14px] ${s.tint}`}>
                    <s.icon className="h-5 w-5 md:h-6 md:w-6" aria-hidden="true" />
                  </span>
                  <span className="font-[Poppins] text-[12px] md:text-[14px] font-semibold leading-tight text-white">{s.label}</span>
                  <span className="hidden md:block font-[Poppins] text-[11px] leading-tight text-[#A9B3C9]">{s.hint}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {counselling && (
        <LeadDialog
          title="Get a free counselling call"
          subheading="Tell us your exam and what you need help with. A ProCounsel counsellor will call you back. Free."
          intent="Home page: free counselling call"
          formId="home_hero_counselling"
          askCourse
          onClose={() => setCounselling(false)}
        />
      )}

      {reminders && (
        <LeadDialog
          title="Get exam date reminders"
          subheading="Leave your number and a ProCounsel counsellor will remind you before your exam dates — and help you plan applications. Free, no login needed."
          intent={`Exam date reminders (hero): ${upcoming.map((e) => `${e.name} (${e.when})`).join(", ")}`}
          formId="home_hero_reminders"
          askCourse
          onClose={() => setReminders(false)}
        />
      )}
    </section>
  );
}
