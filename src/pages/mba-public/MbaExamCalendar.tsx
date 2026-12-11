import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarPlus, Check } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import {
  Cite,
  Container,
  FaqList,
  Hero,
  LinkCards,
  MbaConversion,
  MbaToolsNav,
  PageShell,
  Section,
  SourcesList,
  type LinkItem,
} from "@/components/mba-public/MbaPublicUi";
import type { Source } from "@/api/mba";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, formatDay, isPublished, joinNames, mbaCrumbs, type Faq } from "@/lib/mbaPublic";
import { MBA_PATHS } from "@/lib/mbaRoutes.mjs";
import { BUILD_DATE, IS_PRERENDER, useToday } from "@/lib/clientReady";
import {
  PLANNER_EXAMS,
  PLANNER_EXAM_IDS,
  buildIcs,
  calendarEntries,
  eventStatus,
  icsStamp,
  isPlannerExamId,
  plannerEvents,
  plannerView,
  shortDay,
  statusLabel,
  type PlannerEvent,
  type PlannerExamId,
  type PlannerStatus,
} from "@/lib/mbaExamPlanner";

const PATH = MBA_PATHS.examCalendar;
/** When this page's copy last changed (each date carries its own source). */
const UPDATED = "2026-12-11";
const TITLE = "MBA Exam Calendar 2027: XAT, NMAT, CMAT Dates";
const H1 = "MBA Entrance Exam Calendar 2027: Every Date After CAT";
const DESCRIPTION =
  "MBA entrance exam dates after CAT 2026: XAT, SNAP, NMAT, MAT, CMAT and MAH-CET registration, exam and result dates, with what to do next for each.";
const CRUMBS = mbaCrumbs({ name: "Resources", to: MBA_PATHS.resources }, { name: "MBA exam calendar 2027" });
const STORAGE_KEY = "procounsel:mba-exam-planner";

const EVENTS = plannerEvents();
const EXAM_LABEL = Object.fromEntries(PLANNER_EXAMS.map((e) => [e.id, e.label])) as Record<PlannerExamId, string>;
const byId = (id: string) => EVENTS.find((e) => e.id === id);

const STATUS_TONE: Record<PlannerStatus["kind"], string> = {
  done: "bg-slate-100 text-slate-600 ring-slate-200",
  open: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  today: "bg-emerald-600 text-white ring-emerald-600",
  upcoming: "bg-[#2F43F2]/[0.06] text-[#2335d0] ring-[#2F43F2]/20",
  expected: "bg-amber-50 text-amber-800 ring-amber-200",
  "not-announced": "bg-white text-slate-600 ring-slate-300",
};
const DOT_TONE: Record<PlannerStatus["kind"], string> = {
  done: "bg-slate-300",
  open: "bg-emerald-500",
  today: "bg-emerald-600",
  upcoming: "bg-[#2F43F2]",
  expected: "bg-amber-400",
  "not-announced": "bg-slate-300",
};

const link = "font-semibold text-[#2F43F2] underline decoration-[#2F43F2]/30 underline-offset-2 hover:decoration-[#2F43F2]";

function readSaved(): PlannerExamId[] | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const ids = (JSON.parse(raw) as unknown[]).filter(isPlannerExamId);
    return ids.length ? ids : null;
  } catch {
    return null;
  }
}

function downloadFile(text: string, filename: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function EventCard({ event, status }: { event: PlannerEvent; status: PlannerStatus }) {
  const tentative = event.certainty === "expected" && event.start !== null;
  return (
    <li className="relative">
      <span
        aria-hidden
        className={`absolute -left-[27px] top-6 h-3 w-3 rounded-full ring-4 ring-[#F4F6FC] ${DOT_TONE[status.kind]}`}
      />
      <article className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-2.5 py-1 text-[12.5px] font-semibold ring-1 ${STATUS_TONE[status.kind]}`}>
            {statusLabel(status)}
          </span>
          <span className="text-[13px] font-semibold text-slate-500">{EXAM_LABEL[event.exam]}</span>
        </div>
        <h4 className="mt-2 font-[Poppins] text-[17px] font-semibold leading-snug text-[#0E1629]">{event.title}</h4>
        <p className="mt-1 text-[16px] font-medium leading-6 text-slate-800">
          {event.when}
          {tentative && <span className="font-normal text-slate-500"> (tentative)</span>}
        </p>
        <p className="mt-2 text-[15px] leading-6 text-slate-600">{event.next}</p>
        {event.links.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-x-4">
            {event.links.map((l) => (
              <Link key={l.to} to={l.to} className="inline-flex min-h-[44px] items-center text-[14.5px] font-semibold text-[#2F43F2] hover:underline">
                {l.label}
              </Link>
            ))}
          </div>
        )}
        <p className="mt-1">
          <Cite source={event.source} />
        </p>
      </article>
    </li>
  );
}

function Timeline({ items, label }: { items: { event: PlannerEvent; status: PlannerStatus }[]; label: string }) {
  return (
    <ol aria-label={label} className="ml-1.5 space-y-3 border-l-2 border-slate-200 pl-5">
      {items.map(({ event, status }) => (
        <EventCard key={event.id} event={event} status={status} />
      ))}
    </ol>
  );
}

/** Words for a dated step, for the opening answer and the FAQ. */
const whenOf = (id: string): string | null => byId(id)?.when ?? null;
const snapTests = ["snap-01", "snap-02", "snap-03"].map(byId).filter((e): e is PlannerEvent => !!e?.start);
const snapDays =
  snapTests.length > 0
    ? `${snapTests.map((e) => Number(e.start!.slice(8, 10))).join(", ").replace(/, (\d+)$/, " and $1")} ${shortDay(snapTests[0].start!).split(" ").slice(1).join(" ")}`
    : null;

function buildFaqs(today: string): Faq[] {
  const xat = byId("xat-exam");
  const xatResult = whenOf("xat-result");
  const xatScorecard = byId("xat-scorecard");
  const snapResult = whenOf("snap-result");
  const cmat = byId("cmat-next-cycle");
  const cet = byId("mah-mba-cet-next-cycle");
  const regs = EVENTS.filter((e) => e.id.includes("registration") && e.start);
  const stillOpen = regs.filter((e) => eventStatus(e, today).kind !== "done");
  const closed = regs.filter((e) => eventStatus(e, today).kind === "done");
  const catResult = byId("cat-result");
  const iima = byId("cat-iim-ahmedabad");
  return [
    {
      q: "When is XAT 2027?",
      a: xat
        ? `XAT 2027 is on ${xat.when}, from 2:00 to 5:00 pm, according to XLRI's bulletin.${xatResult ? ` The bulletin puts the result in the ${xatResult.charAt(0).toLowerCase()}${xatResult.slice(1)}.` : ""}${xatScorecard?.end ? ` Scorecards can be downloaded until ${shortDay(xatScorecard.end)}.` : ""}`
        : "XLRI publishes the XAT date in its bulletin on xatonline.in.",
    },
    {
      q: "When are the SNAP 2026 tests and the result?",
      a: snapDays
        ? `SNAP 2026 is held as three tests, on ${snapDays}; you may take up to three and the best score counts.${snapResult ? ` Symbiosis announces the result on ${snapResult}.` : ""}`
        : "Symbiosis International University publishes the SNAP dates on snaptest.org.",
    },
    {
      q: "When will CMAT 2027 and MAH-MBA/MMS CET 2027 be held?",
      a: `Neither date has been announced yet.${cmat?.lastCycle ? ` In the last CMAT cycle, ${cmat.lastCycle}.` : ""}${
        cet?.lastCycle ? ` In the last MAH-MBA/MMS CET cycle, ${cet.lastCycle}.` : ""
      } Watch the NTA and State CET Cell websites for the notices.`,
    },
    {
      q: "When is the CAT 2026 result?",
      a: catResult?.start
        ? `The CAT 2026 result was declared on ${shortDay(catResult.start)}. Download your scorecard from iimcat.ac.in.`
        : `The CAT 2026 bulletin says the result is likely to be declared by the first week of January 2027; no exact date has been announced.${
            iima ? ` IIM Ahmedabad's admission policy says: ${iima.when.charAt(0).toLowerCase()}${iima.when.slice(1)}.` : ""
          }`,
    },
    {
      q: "Which MBA exams can I still register for after CAT 2026?",
      a: `${
        stillOpen.length
          ? `As of ${formatDay(today)}, you can still register for ${[...new Set(stillOpen.map((e) => e.exam))]
              .map((id) => `${EXAM_LABEL[id]} (last date${stillOpen.filter((e) => e.exam === id).length > 1 ? "s" : ""} ${stillOpen.filter((e) => e.exam === id).map((e) => e.when).join(" and ")})`)
              .join(" and ")}.`
          : `As of ${formatDay(today)}, no MBA exam on this page is taking registrations.`
      }${
        closed.length ? ` Registration has closed for ${joinNames([...new Set(closed.map((e) => EXAM_LABEL[e.exam]))])}.` : ""
      } CMAT 2027 and MAH-MBA/MMS CET 2027 registration opens once their notices are out.`,
    },
  ];
}

export default function MbaExamCalendar() {
  const today = useToday();
  const [selected, setSelected] = useState<PlannerExamId[]>(PLANNER_EXAM_IDS);
  const [loaded, setLoaded] = useState(false);
  const [showDone, setShowDone] = useState(false);

  // The saved choice is read after mount, so the prerendered page and the first render agree.
  useEffect(() => {
    if (IS_PRERENDER) return;
    const saved = readSaved();
    if (saved) setSelected(saved);
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(selected));
    } catch {
      /* private mode: the choice just isn't remembered */
    }
  }, [selected, loaded]);

  const view = useMemo(() => plannerView(EVENTS, selected, today), [selected, today]);
  const entries = useMemo(
    () => calendarEntries(EVENTS.filter((e) => selected.includes(e.exam)), today),
    [selected, today],
  );
  const faqs = buildFaqs(BUILD_DATE);
  const allOn = selected.length === PLANNER_EXAM_IDS.length;

  const toggle = (id: PlannerExamId) =>
    setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : PLANNER_EXAM_IDS.filter((x) => x === id || cur.includes(x))));

  const addToCalendar = () => {
    downloadFile(buildIcs(entries, icsStamp(new Date())), "mba-exam-dates-2027.ics");
  };

  const sources: Source[] = EVENTS.flatMap((e) => (e.source ? [e.source] : []));

  const xat = byId("xat-exam");
  const nmat = byId("nmat-window");
  const catResult = byId("cat-result");
  const mdi = byId("cat-mdi-gurgaon");
  const gdpiGuide = "/mba-resources/how-to-prepare-for-gdpi-after-cat";
  const answer = (
    <>
      <p>
        {xat && <>XAT 2027 is on {xat.when}. </>}
        {snapDays && <>SNAP 2026 runs on {snapDays}{whenOf("snap-result") ? `, with the result on ${whenOf("snap-result")}` : ""}. </>}
        {nmat?.end && <>NMAT&rsquo;s test window closes on {shortDay(nmat.end)}. </>}
        {catResult?.start
          ? <>The CAT 2026 result came out on {shortDay(catResult.start)}, and IIM shortlists follow. </>
          : <>The CAT 2026 result is expected by the first week of January 2027, and IIM shortlists follow. </>}
        CMAT 2027 and MAH-MBA/MMS CET 2027 dates are not announced yet.
      </p>
      <p className="mt-3">Pick your exams below to see only your dates, and what to do at each step.</p>
    </>
  );

  const related: LinkItem[] = [
    { to: MBA_PATHS.catResult, label: "CAT 2026 result", detail: "Result date, scorecard and next steps" },
    { to: MBA_PATHS.shortlists2027, label: "IIM shortlists 2027", detail: "Interview call status for every IIM" },
    { to: MBA_PATHS.deadlines, label: "MBA admission deadlines", detail: "Application last dates of MBA colleges" },
    { to: MBA_PATHS.catPercentileOptions, label: "CAT 50 to 85 percentile options", detail: "Colleges in your band and other exams" },
    { to: MBA_PATHS.exams, label: "MBA entrance exams", detail: "Pattern, eligibility and accepting colleges" },
    { to: MBA_PATHS.mockInterview, label: "Free AI mock interview", detail: "Practise for WAT, GD and PI" },
  ].filter((l) => isPublished(l.to));

  return (
    <>
      <PageSEO
        title={TITLE}
        description={DESCRIPTION}
        canonical={PATH}
        type="article"
        jsonLd={[
          articleJsonLd({ headline: H1, description: DESCRIPTION, path: PATH, dateModified: UPDATED, datePublished: UPDATED }),
          breadcrumbJsonLd(CRUMBS, PATH),
          faqJsonLd(faqs),
        ]}
      />
      <PageShell>
        <Hero crumbs={CRUMBS} eyebrow="MBA exam planner" title={H1} answer={answer} updated={formatDay(UPDATED)} leadExam="MBA" />

        <Container className="mt-8 space-y-12 text-[16px]">
          <Section id="planner" title="Your MBA exam timeline">
            <fieldset>
              <legend className="font-[Poppins] text-[16px] font-semibold text-[#0E1629]">Which exams are you taking?</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {PLANNER_EXAMS.map((e) => {
                  const on = selected.includes(e.id);
                  return (
                    <button
                      key={e.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(e.id)}
                      className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-4 text-[15px] font-semibold transition-colors ${
                        on
                          ? "border-[#2F43F2] bg-[#2F43F2] text-white"
                          : "border-slate-300 bg-white text-slate-700 hover:border-[#2F43F2]/50 hover:text-[#2F43F2]"
                      }`}
                    >
                      {on && <Check className="h-4 w-4" aria-hidden />}
                      {e.label}
                    </button>
                  );
                })}
                {!allOn && (
                  <button
                    type="button"
                    onClick={() => setSelected(PLANNER_EXAM_IDS)}
                    className="inline-flex min-h-[44px] items-center px-3 text-[15px] font-semibold text-[#2F43F2] hover:underline"
                  >
                    Show all
                  </button>
                )}
              </div>
            </fieldset>

            {entries.length > 0 && (
              <button
                type="button"
                onClick={addToCalendar}
                className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#2F43F2]/30 bg-white px-4 text-[15px] font-semibold text-[#2F43F2] hover:border-[#2F43F2] sm:w-auto"
              >
                <CalendarPlus className="h-4 w-4" aria-hidden />
                Add {entries.length} date{entries.length === 1 ? "" : "s"} to your calendar
              </button>
            )}

            <div className="mt-8 space-y-8">
              {selected.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-[15px] leading-7 text-slate-600">
                  Pick at least one exam above to see its dates.
                </p>
              ) : (
                <>
                  {view.months.map((m) => (
                    <div key={m.month}>
                      <h3 className="mb-3 font-[Poppins] text-[18px] font-semibold text-[#0E1629]">{m.label}</h3>
                      <Timeline items={m.events} label={`Dates in ${m.label}`} />
                    </div>
                  ))}
                  {view.months.length === 0 && view.notAnnounced.length === 0 && (
                    <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-[15px] leading-7 text-slate-600">
                      All the dates for these exams have passed. The next cycle&rsquo;s dates appear here once they are announced.
                    </p>
                  )}
                  {view.notAnnounced.length > 0 && (
                    <div>
                      <h3 className="mb-3 font-[Poppins] text-[18px] font-semibold text-[#0E1629]">Dates not announced yet</h3>
                      <Timeline items={view.notAnnounced} label="Exams whose dates are not announced yet" />
                    </div>
                  )}
                  {view.done.length > 0 && (
                    <div>
                      <button
                        type="button"
                        aria-expanded={showDone}
                        aria-controls="planner-done"
                        onClick={() => setShowDone((v) => !v)}
                        className="inline-flex min-h-[44px] items-center text-[15px] font-semibold text-slate-700 hover:text-[#2F43F2]"
                      >
                        {showDone ? "Hide" : "Show"} dates already passed ({view.done.length})
                      </button>
                      {showDone && (
                        <div id="planner-done" className="mt-3">
                          <Timeline items={view.done} label="Dates already passed" />
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </Section>

          <Section id="how-to-plan" title="How should you plan the weeks after CAT?">
            <div className="max-w-3xl space-y-3 text-[16px] leading-7 text-slate-700">
              <p>
                December and early January are crowded: SNAP, NMAT and MAT tests, then XAT. Keep one or two full mocks a
                week for the exams still ahead of you, and review each one properly rather than taking more of them.
              </p>
              <p>
                From January the work changes: results and shortlists arrive, and the interview rounds follow
                {mdi && /^WAT/.test(mdi.when) ? ` (MDI Gurgaon, for one, holds its ${mdi.when})` : ""}. Start
                preparing for interviews before the calls come
                {isPublished(gdpiGuide) ? (
                  <>
                    : see the{" "}
                    <Link to={gdpiGuide} className={link}>
                      GD-PI preparation plan
                    </Link>
                  </>
                ) : null}
                .
              </p>
            </div>
          </Section>

          <Section id="faq" title="Frequently asked questions">
            <FaqList faqs={faqs} />
          </Section>

          {related.length > 0 && (
            <Section id="related" title="More for this admission season">
              <LinkCards label="More for this admission season" items={related} />
            </Section>
          )}

          <SourcesList sources={sources} />

          <MbaToolsNav current={PATH} />

          <MbaConversion
            intent="MBA exam calendar 2027"
            formId="mba_exam_calendar_2027"
            exam="MBA"
            subheading="An MBA counsellor will look at the exams you are taking and your scores so far, and help you plan applications and interviews. Free call, no login needed. We guide; admission decisions are always the institute's."
          />
        </Container>
      </PageShell>
    </>
  );
}
