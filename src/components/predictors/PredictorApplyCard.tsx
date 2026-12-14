import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { CounsellingCall } from "./PredictorPartnerStrip";
import { PartnerApply, PartnerLogo } from "./predictorPartnerEntries";
import { IS_PRERENDER } from "@/lib/clientReady";
import {
  PARTNER_COPY,
  trackPartnerClick,
  usePartnerImpression,
  usePredictorPartners,
  type PartnerEntry,
  type PredictorStripExam,
} from "@/lib/predictorPartnerData";

const AUTO_ADVANCE_MS = 6000;

/** What the free call covers, for an exam with no colleges to list yet. */
const CALL_BENEFITS: Record<PredictorStripExam, string[]> = {
  neet: [
    "A realistic MBBS and BDS college list for your rank",
    "MCC and state counselling rounds, step by step",
    "Your choice list reviewed before you lock it",
  ],
  jee: ["A college list for your rank", "JoSAA and state counselling, step by step", "Your choices reviewed before you lock them"],
  mhtcet: ["A college list for your percentile", "CAP rounds, step by step", "Your option form reviewed before you lock it"],
  mba: ["A B-school list for your percentile and profile", "Applications and deadlines, college by college", "WAT-PI preparation"],
  abroad: ["A university shortlist for your profile", "Intakes, entry rules and documents", "Applications, step by step"],
  cuetug: ["Subjects that fit the courses you want", "A university and course list for your score", "Each university's admission rounds, step by step"],
  cuetpg: ["Test papers that fit your target programmes", "A university and programme list for your score", "Each university's admission process, step by step"],
};

function matches(query: string): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(query).matches;
}

function prefersReducedMotion(): boolean {
  return matches("(prefers-reduced-motion: reduce)");
}

/**
 * Auto-advance only where the card sits beside the hero text (1024px and up).
 * On phones and tablets the visitor swipes; content that moves on its own
 * under a thumb is more annoying than helpful.
 */
function canAutoAdvance(): boolean {
  return matches("(min-width: 1024px)") && !prefersReducedMotion();
}

/**
 * "Get admission help at these colleges": the card on the right half of every
 * predictor's hero (under the hero text on phones). One college per slide,
 * each with its campus photo, logo, city, exams and an "Apply now" button that
 * opens the page's existing apply / call-back form.
 *
 * The carousel is a native scroll-snap row, so it swipes and drags on touch.
 * Arrow buttons (from 640px) and dots move it, as do the arrow keys inside it.
 * On desktop it advances on its own every 6 seconds, except while a pointer or
 * focus is inside it, while the tab is hidden, or when the visitor prefers
 * reduced motion. Phones and tablets never auto-advance. NEET has no partner colleges yet: the card offers the free
 * counselling call instead.
 */
export default function PredictorApplyCard({
  exam,
  page,
  className = "",
}: {
  exam: PredictorStripExam;
  /** Analytics / lead placement id, e.g. "jee_rank_predictor". */
  page: string;
  className?: string;
}) {
  const headingId = useId();
  const copy = PARTNER_COPY[exam];
  const entries = usePredictorPartners(exam);
  const rootRef = useRef<HTMLElement>(null);
  usePartnerImpression(exam, page, "hero", entries.length, rootRef);

  const listRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = entries.length;

  const goTo = useCallback(
    (index: number) => {
      const list = listRef.current;
      if (!list || count === 0) return;
      const i = ((index % count) + count) % count;
      const slide = list.children[i] as HTMLElement | undefined;
      if (!slide) return;
      const first = list.children[0] as HTMLElement;
      list.scrollTo({ left: slide.offsetLeft - first.offsetLeft, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      setActive(i);
    },
    [count],
  );

  // Keep the dots in step with swipes and drags.
  const onScroll = () => {
    const list = listRef.current;
    if (!list || count === 0) return;
    const first = list.children[0] as HTMLElement | undefined;
    const second = list.children[1] as HTMLElement | undefined;
    const step = first && second ? second.offsetLeft - first.offsetLeft : list.clientWidth;
    if (step <= 0) return;
    const i = Math.min(count - 1, Math.max(0, Math.round(list.scrollLeft / step)));
    if (i !== active) setActive(i);
  };

  useEffect(() => {
    if (paused || count < 2 || !canAutoAdvance()) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "hidden") return;
      goTo(active + 1);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [paused, count, active, goTo]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(active + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(active - 1);
    }
  };

  return (
    <section
      ref={rootRef}
      aria-labelledby={headingId}
      data-testid="predictor-apply-card"
      data-exam={exam}
      className={`min-w-0 rounded-[24px] bg-white p-4 text-left text-[#0E1629] shadow-[0_24px_60px_-28px_rgba(14,22,41,0.45)] ring-1 ring-[#0E1629]/[0.06] sm:p-5 ${className}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 id={headingId} className="font-[Poppins] text-[16px] font-semibold leading-snug sm:text-[18px]">
            {count > 0 && exam === "neet" ? "Get admission help at these colleges" : copy.panelTitle}
          </h2>
          <p className={`mt-0.5 text-pretty text-[13px] leading-5 text-slate-600 sm:text-[14px] ${count === 0 ? "hidden sm:block" : ""}`}>{copy.panelSubtitle}</p>
        </div>
        {count > 1 && (
          <div className="hidden shrink-0 gap-1.5 sm:flex">
            <ArrowButton label="Previous college" onClick={() => goTo(active - 1)}>
              <ChevronLeft className="h-4 w-4" aria-hidden />
            </ArrowButton>
            <ArrowButton label="Next college" onClick={() => goTo(active + 1)}>
              <ChevronRight className="h-4 w-4" aria-hidden />
            </ArrowButton>
          </div>
        )}
      </div>

      {count > 0 ? (
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label={copy.panelTitle}
          onKeyDown={onKeyDown}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPaused(false);
          }}
          onTouchStart={() => setPaused(true)}
          className="mt-3 sm:mt-4"
        >
          <ul
            ref={listRef}
            onScroll={onScroll}
            className="relative -mr-4 flex snap-x snap-mandatory gap-3 overflow-x-auto pr-4 [scrollbar-width:none] sm:mr-0 sm:pr-0 [&::-webkit-scrollbar]:hidden"
          >
            {entries.map((e, i) => (
              <li
                key={e.key}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}`}
                className="flex w-[86%] shrink-0 snap-start [scroll-snap-stop:always] sm:w-full"
              >
                <Slide entry={e} exam={exam} page={page} first={i === 0} />
              </li>
            ))}
          </ul>
          {count > 1 && (
            <div className="mt-2 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1">
                {entries.map((e, i) => (
                  <button
                    key={e.key}
                    type="button"
                    aria-label={`Show ${e.name}`}
                    aria-current={i === active ? "true" : undefined}
                    onClick={() => goTo(i)}
                    className="group/dot flex h-6 w-6 cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F43F2]/40"
                  >
                    <span
                      aria-hidden
                      className={`block h-1.5 rounded-full transition-[width,background-color] duration-200 motion-reduce:transition-none ${
                        i === active ? "w-4 bg-[#182452]" : "w-1.5 bg-slate-300 group-hover/dot:bg-slate-400"
                      }`}
                    />
                  </button>
                ))}
              </div>
              {copy.seeAll && (
                <Link
                  to={copy.seeAll.to}
                  onClick={() => trackPartnerClick(exam, page, "hero", "", "see_all")}
                  className="inline-flex min-h-11 items-center gap-1 font-[Poppins] text-[13px] font-semibold text-[#2F43F2] hover:underline"
                >
                  {copy.seeAll.label}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              )}
            </div>
          )}
        </div>
      ) : (
        <>
          <ul className="mt-4 space-y-2.5">
            {CALL_BENEFITS[exam].map((b) => (
              <li key={b} className="flex items-start gap-2.5 text-[14px] leading-6 text-slate-700">
                <span aria-hidden className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                  <Check className="h-3.5 w-3.5" />
                </span>
                {b}
              </li>
            ))}
          </ul>
          <CounsellingCall exam={exam} page={page} placement="hero" />
        </>
      )}
    </section>
  );
}

function ArrowButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-colors duration-150 hover:border-slate-300 hover:text-[#0E1629] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F43F2]/40"
    >
      {children}
    </button>
  );
}

/**
 * One college. With a campus photo: photo on top on phones, on the left from
 * 640px. Without one (or if it fails to load): the same details with no photo
 * block at all. Slides stretch to the tallest one, with Apply pinned to the
 * bottom, so the carousel never changes height between slides.
 */
function Slide({ entry, exam, page, first }: { entry: PartnerEntry; exam: PredictorStripExam; page: string; first: boolean }) {
  const [coverFailed, setCoverFailed] = useState(false);
  const cover = entry.coverUrl && !coverFailed ? entry.coverUrl : null;
  const onOpenPage = () => trackPartnerClick(exam, page, "hero", entry.key, "college_page");
  return (
    <article className="flex w-full flex-col overflow-hidden rounded-[18px] border border-[#EEF0F5] bg-white sm:flex-row">
      {cover && (
        <Link
          to={entry.href}
          aria-hidden
          tabIndex={-1}
          onClick={onOpenPage}
          className="relative block h-28 shrink-0 overflow-hidden bg-[#E4E9FB] sm:h-auto sm:min-h-[168px] sm:w-[40%]"
        >
          <img
            src={cover}
            alt=""
            loading={first ? "eager" : "lazy"}
            decoding="async"
            onError={() => {
              if (!IS_PRERENDER) setCoverFailed(true);
            }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </Link>
      )}
      <div className="flex min-w-0 flex-1 flex-col p-3.5 sm:p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#EEF0F5] bg-white">
            <PartnerLogo src={entry.logoUrl} mark={entry.mark} size={44} />
          </div>
          <div className="min-w-0 flex-1">
            <Link
              to={entry.href}
              onClick={onOpenPage}
              title={entry.name}
              className="line-clamp-2 font-[Poppins] text-[15px] font-semibold leading-snug text-[#0E1629] hover:text-[#2F43F2]"
            >
              {entry.name}
            </Link>
            {entry.place && (
              <p className="mt-0.5 flex min-w-0 items-center gap-1 text-[13px] text-slate-500">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
                <span className="truncate">{entry.place}</span>
              </p>
            )}
          </div>
        </div>
        {entry.chips.length > 0 && (
          <div className="mt-2.5 flex flex-nowrap gap-1.5 overflow-hidden">
            {entry.chips.slice(0, 2).map((c) => (
              <span key={c} className="shrink-0 whitespace-nowrap rounded-md bg-[#F1F3F9] px-2 py-0.5 text-[12px] font-medium leading-5 text-slate-600">
                {c}
              </span>
            ))}
          </div>
        )}
        <div className="mt-auto pt-3">
          <PartnerApply entry={entry} exam={exam} page={page} placement="hero" size="solid" label="Apply now" />
        </div>
      </div>
    </article>
  );
}
