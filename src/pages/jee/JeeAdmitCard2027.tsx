import { Link } from "react-router-dom";
import { CheckCircle2, Clock3, ExternalLink } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import { Container, FaqList, PageShell, Section, TableWrap, Td, Th } from "@/components/mba-public/MbaPublicUi";
import { JeeHero, JeeNextSteps, Prose } from "@/components/jee/JeeResultUi";
import {
  ALLOWED,
  BARRED,
  BULLETIN_2027_URL,
  DESCRIPTION,
  FIRST_EXAM_DAY,
  H1,
  LATER_EXAM_DAY,
  HELPLINE,
  MUST_CARRY,
  OFFICIAL_SITE,
  ON_ADMIT_CARD,
  PAST_TIMELINE,
  SESSION_LABEL,
  SHIFTS,
  STATUS,
  TITLE,
  UPDATED,
  type DocStatus,
} from "@/content/jeeMain2027AdmitCard";
import { JEE_ADMIT_CARD_PATH, JEE_ANSWER_KEY_PATH, JEE_MARKS_PERCENTILE_PATH } from "@/lib/jeeResultRoutes.mjs";
import { FREE_MOCK_PAGES } from "@/lib/freeMockRoutes.mjs";
import { faqJsonLd, type Crumb, type Faq } from "@/lib/mbaPublic";
import { webPageJsonLd } from "@/lib/webPageSchema";

/**
 * /jee-main-2027-admit-card: when the Session 1 city intimation slip and admit
 * card come out, how to download them and the exam-day rules. Facts, sources
 * and the out / not-out status in src/content/jeeMain2027AdmitCard.ts.
 */

const PATH = JEE_ADMIT_CARD_PATH;
const MOCK_PATH = FREE_MOCK_PAGES.find((p) => p.slug === "jee-main")?.path ?? "/free-jee-main-mock-test";
const SYLLABUS_PATH = "/jee-main-syllabus";
const CRUMBS: Crumb[] = [{ name: "Home", to: "/" }, { name: "JEE Main", to: "/exams/jee-main" }, { name: "2027 admit card" }];
const CITY = STATUS.citySlip.scheduled.label;
const CARD = STATUS.admitCard.scheduled.label;
const HELP = `${HELPLINE.phones.join(" or ")} (${HELPLINE.hours})`;

const FAQS: Faq[] = [
  {
    q: "When will the JEE Main 2027 city intimation slip be released?",
    a: `NTA's JEE (Main) 2027 information bulletin schedules the Session 1 city intimation slip for ${CITY}, three weeks before the first exam day (${FIRST_EXAM_DAY.label}). That is earlier than before: in 2025 the slip came on 10 January and in 2026 on 8 January.`,
  },
  {
    q: "When can I download the JEE Main 2027 admit card?",
    a: `From ${CARD}, according to NTA's 2027 bulletin, on ${OFFICIAL_SITE.label} once NTA posts its notice. In 2025 and 2026 NTA issued admit cards in two batches, 3 to 4 days before each group of exam days, so cards for the later days (${LATER_EXAM_DAY.label}) may come a little later.`,
  },
  {
    q: "Is the city intimation slip the same as the admit card?",
    a: "No. The city slip only tells you the city where your exam centre will be, so you can plan travel. It does not let you into the exam centre; for that you need the printed admit card, which also gives the centre address, shift and reporting time.",
  },
  {
    q: "What if my name or photo is wrong on the JEE Main admit card?",
    a: `Call the NTA helpline at ${HELP} or write to ${HELPLINE.email} straight away. NTA's rule is that you still take the exam with the admit card you have downloaded, and NTA corrects its records later. Your exam city and centre cannot be changed.`,
  },
  {
    q: "What time should I reach the JEE Main exam centre?",
    a: "NTA asks candidates to report 2 hours before the exam. The gates close 30 minutes before the start: at 8:30 AM for the 9 AM shift and 2:30 PM for the 3 PM shift. Anyone who arrives after the gates close is not allowed in.",
  },
];

function StatusCard({ label, s, outText }: { label: string; s: DocStatus; outText: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <p className="text-[13px] font-semibold text-[#2F43F2]">{label}</p>
      {s.out ? (
        <>
          <p className="mt-1.5 inline-flex items-center gap-1.5 text-[16px] font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden />
            Out now
          </p>
          <p className="mt-1 text-[15px] leading-6 text-slate-700">{outText}</p>
          <a
            href={s.url ?? OFFICIAL_SITE.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-[#2F43F2] underline decoration-[#2F43F2]/30 underline-offset-2 hover:decoration-[#2F43F2]"
          >
            Download on {OFFICIAL_SITE.label}
            <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </>
      ) : (
        <>
          <p className="mt-1.5 inline-flex items-center gap-1.5 text-[16px] font-semibold text-slate-800">
            <Clock3 className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
            Not out yet
          </p>
          <p className="mt-1 text-[15px] leading-6 text-slate-700">
            Due on <time dateTime={s.scheduled.iso}>{s.scheduled.label}</time>, as scheduled by NTA
          </p>
        </>
      )}
    </div>
  );
}

const linkCls = "font-semibold text-[#2F43F2] underline";

const SHIFT_ROWS: { label: string; key: "entry" | "gatesClose" | "exam" }[] = [
  { label: "Entry and checks", key: "entry" },
  { label: "Gates close", key: "gatesClose" },
  { label: "Exam", key: "exam" },
];

export default function JeeAdmitCard2027() {
  const jsonLd = [
    ...webPageJsonLd({
      name: TITLE,
      description: DESCRIPTION,
      path: PATH,
      crumbs: [{ name: "JEE Main", path: "/exams/jee-main" }, { name: "2027 admit card" }],
      dateModified: UPDATED.iso,
    }),
    faqJsonLd(FAQS),
  ];
  const { citySlip, admitCard } = STATUS;

  return (
    <>
      <PageSEO title={TITLE} description={DESCRIPTION} canonical={PATH} jsonLd={jsonLd} />
      <PageShell>
        <JeeHero
          crumbs={CRUMBS}
          eyebrow={`JEE Main 2027 Session 1 · ${SESSION_LABEL}`}
          h1={H1}
          updated={UPDATED}
          intent="JEE Main 2027 admit card"
          formId="jee_2027_admit_card"
          leadHeading="Exam coming up? Plan your college list now"
          leadSubheading="An engineering counsellor will call you about your target percentile, the colleges it can get you and what to do after the exam. Free, no login needed."
          answer={
            <p>
              {citySlip.out
                ? "The JEE Main 2027 Session 1 city intimation slip is out"
                : `NTA has scheduled the JEE Main 2027 Session 1 city intimation slip for ${CITY}`}
              , and{" "}
              {admitCard.out
                ? "the admit card is out"
                : `the admit card ${citySlip.out ? "is due on" : "for"} ${CARD}, a week before the first exam day (${FIRST_EXAM_DAY.label})`}
              . Both download from {OFFICIAL_SITE.label} with your application number and password. The city slip only
              tells you your exam city; you need the printed admit card to get into the centre.
            </p>
          }
        >
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href="#status"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#2F43F2] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#2335d0]"
            >
              Check the status
            </a>
            <Link
              to={MOCK_PATH}
              className="inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-[15px] font-semibold text-[#2F43F2] hover:bg-[#2F43F2]/5"
            >
              Take a free mock test
            </Link>
          </div>
        </JeeHero>

        <Container className="space-y-12 pt-8">
          <Section id="status" title="JEE Main 2027 city slip and admit card: status">
            <div className="grid max-w-3xl gap-3 sm:grid-cols-2">
              <StatusCard
                label="City intimation slip"
                s={citySlip}
                outText="Log in to see the city of your exam centre."
              />
              <StatusCard
                label="Admit card"
                s={admitCard}
                outText="Log in, check every detail and print it on A4 paper."
              />
            </div>
            <Prose className="mt-4">
              <p>
                Dates from NTA&rsquo;s{" "}
                <a href={BULLETIN_2027_URL} target="_blank" rel="noopener noreferrer" className={linkCls}>
                  JEE (Main) 2027 information bulletin
                </a>
                . NTA puts up a public notice on {OFFICIAL_SITE.label} when each download opens.
              </p>
            </Prose>
          </Section>

          <Section id="past-dates" title="When did the city slip and admit card come out before?">
            <Prose className="mb-4">
              <p>
                In 2025 and 2026 the city slip came about two weeks before the exam and the admit card 3 to 4 days
                before, in two batches. For 2027 NTA has fixed earlier dates: the city slip three weeks ahead and the
                admit card a week ahead.
              </p>
            </Prose>
            <TableWrap caption="JEE Main Session 1 city slip and admit card dates in 2025 and 2026" fit>
              <thead>
                <tr>
                  <Th>Step</Th>
                  <Th>2025</Th>
                  <Th>2026</Th>
                </tr>
              </thead>
              <tbody className="text-[14.5px]">
                {PAST_TIMELINE.map((r) => (
                  <tr key={r.step}>
                    <Td className="font-medium">{r.step}</Td>
                    <Td>{r.y2025}</Td>
                    <Td>{r.y2026}</Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          </Section>

          <Section id="download" title="How to download the city slip and admit card">
            <ol className="max-w-3xl list-decimal space-y-2 pl-5 text-[16px] leading-7 text-slate-700">
              <li>
                Go to{" "}
                <a href={OFFICIAL_SITE.url} target="_blank" rel="noopener noreferrer" className={linkCls}>
                  {OFFICIAL_SITE.label}
                </a>{" "}
                and open the Session 1 city intimation slip or admit card link from NTA&rsquo;s latest notice.
              </li>
              <li>Sign in with your application number and password, and type the security pin shown on screen.</li>
              <li>Check your name, photo, signature, paper, exam date, shift and centre.</li>
              <li>
                Download the PDF. Print the admit card clearly on A4 paper; NTA asks for at least four copies. It is not
                sent by post.
              </li>
            </ol>
            <Prose className="mt-4">
              <p>
                Forgot your password? Reset it on the same page with a code sent to your registered mobile number or a
                link sent to your registered email. Your application number is on your confirmation page.
              </p>
            </Prose>
          </Section>

          <Section id="details" title="What is printed on the JEE Main admit card">
            <ul className="max-w-3xl list-disc space-y-2 pl-5 text-[16px] leading-7 text-slate-700">
              {ON_ADMIT_CARD.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <Prose className="mt-4">
              <p>
                Read the instructions on the admit card itself; they are the rules for your shift. Visit the centre a
                day early if you can, so you know the way.
              </p>
            </Prose>
          </Section>

          <Section id="exam-day" title="Exam day: reporting time and what to carry">
            <Prose className="mb-4">
              <p>
                Reach the centre 2 hours before your exam. Gates close 30 minutes before the start, and no one is let in
                after that.
              </p>
            </Prose>
            <TableWrap caption="JEE Main 2027 Paper 1 shift timings" fit>
              <thead>
                <tr>
                  <Th>Timing</Th>
                  {SHIFTS.map((s) => (
                    <Th key={s.shift}>{s.shift}</Th>
                  ))}
                </tr>
              </thead>
              <tbody className="text-[14.5px]">
                {SHIFT_ROWS.map((r) => (
                  <tr key={r.label}>
                    <Td className="font-medium">{r.label}</Td>
                    {SHIFTS.map((s) => (
                      <Td key={s.shift} className={r.key === "gatesClose" ? "font-semibold" : ""}>
                        {s[r.key]}
                      </Td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </TableWrap>

            <div className="mt-8 grid max-w-5xl gap-8 lg:grid-cols-2">
              <div>
                <h3 className="font-[Poppins] text-[17px] font-semibold">You must carry</h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-[16px] leading-7 text-slate-700">
                  {MUST_CARRY.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <h3 className="mt-6 font-[Poppins] text-[17px] font-semibold">Allowed in</h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-[16px] leading-7 text-slate-700">
                  {ALLOWED.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-[Poppins] text-[17px] font-semibold">Not allowed: what not to wear or carry</h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-[16px] leading-7 text-slate-700">
                  {BARRED.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <p className="mt-4 text-[16px] leading-7 text-slate-700">
                  Everyone is frisked with metal detectors and there is nowhere to leave your things. If you wear
                  customary or cultural dress or an object of faith, report at least 2 hours early for checks. Sikh
                  candidates may wear the kara and kirpan.
                </p>
              </div>
            </div>
            <p className="mt-5 max-w-3xl text-[14px] leading-6 text-slate-500">
              Rules as set out in NTA&rsquo;s{" "}
              <a href={BULLETIN_2027_URL} target="_blank" rel="noopener noreferrer" className="underline">
                JEE (Main) 2027 information bulletin
              </a>
              , chapters 6 to 10.
            </p>
          </Section>

          <Section id="wrong-details" title="Wrong details on your admit card, or can't download it?">
            <ul className="max-w-3xl list-disc space-y-2 pl-5 text-[16px] leading-7 text-slate-700">
              <li>
                <strong className="font-semibold text-slate-900">Name, photo or signature wrong:</strong> call the NTA
                helpline at {HELP} or email {HELPLINE.email} at once. Take the exam with the admit card you downloaded;
                NTA corrects its records later.
              </li>
              <li>
                <strong className="font-semibold text-slate-900">Can&rsquo;t download it:</strong> contact the same
                helpline or email before your exam day. No duplicate admit card is given at the centre.
              </li>
              <li>
                <strong className="font-semibold text-slate-900">Want a different city or centre:</strong> not possible.
                NTA does not change the allotted city, centre or shift.
              </li>
            </ul>
          </Section>

          <Section id="prepare" title="Use the time before your exam">
            <Prose>
              <p>
                With the admit card a week before the exam, the last days are for revision. Go through the{" "}
                <Link to={SYLLABUS_PATH} className={linkCls}>
                  JEE Main syllabus
                </Link>{" "}
                unit by unit and take a{" "}
                <Link to={MOCK_PATH} className={linkCls}>
                  free full-length JEE Main mock test
                </Link>{" "}
                in your shift&rsquo;s time slot. After the exam, check your answers with the{" "}
                <Link to={JEE_ANSWER_KEY_PATH} className={linkCls}>
                  JEE Main 2027 answer key
                </Link>{" "}
                and see what your score means in the{" "}
                <Link to={JEE_MARKS_PERCENTILE_PATH} className={linkCls}>
                  marks vs percentile guide
                </Link>
                .
              </p>
            </Prose>
          </Section>

          <JeeNextSteps current={PATH} />

          <Section id="faq" title="Frequently asked questions">
            <FaqList faqs={FAQS} />
          </Section>
        </Container>
      </PageShell>
    </>
  );
}
