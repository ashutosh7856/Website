import { ORGANIZATION_REF } from "@/lib/organizationSchema";
import { Link } from "react-router-dom";
import PageSEO from "@/components/SEO/PageSEO";
import {
  Card,
  Container,
  FaqList,
  Hero,
  HowToSteps,
  LinkCards,
  MbaConversion,
  MbaToolsNav,
  PageShell,
  Section,
  StartCatPrepButton,
} from "@/components/mba-public/MbaPublicUi";
import { INTERVIEW_CARDS, INTERVIEW_HUB_PATH } from "@/content/mbaInterviewGuides";
import { breadcrumbJsonLd, faqJsonLd, howToJsonLd, isPublished, mbaCrumbs, type Faq, type HowToStep } from "@/lib/mbaPublic";
import { MBA_PATHS } from "@/lib/mbaRoutes.mjs";
import { absoluteUrl } from "@/lib/siteUrl.mjs";

/**
 * Public page for the app's live AI mock interview (/mba/gdpi/live,
 * src/pages/mba/MbaLiveInterview.tsx; API procounsel-neet-api
 * api/mba/live_interview.py). Every claim here describes what that code does:
 * keep the two in step when either changes.
 */

const PATH = MBA_PATHS.mockInterview;
const APP_PATH = "/mba/gdpi/live";
const UPDATED_ISO = "2026-12-01";
const UPDATED = "1 Dec 2026";
const TITLE = "Free AI MBA Mock Interview";
const DESCRIPTION =
  "Free AI mock interview for MBA: a three-member panel that follows up on your answers, voice or text, on-device camera feedback and a scored report.";
const CRUMBS = mbaCrumbs({ name: "Resources", to: MBA_PATHS.resources }, { name: "Interview preparation", to: INTERVIEW_HUB_PATH }, { name: "AI mock interview" });

const PANEL: { seat: string; covers: string }[] = [
  { seat: "Panel chair", covers: "Opens the interview, asks about you and your interests, and asks any pressure question." },
  { seat: "Faculty member", covers: "Asks about your degree subjects and your view on business and economic themes." },
  { seat: "Industry member", covers: "Asks about your work, internships or projects, and what you would do in a workplace situation." },
];

const FEATURES: { title: string; body: string }[] = [
  {
    title: "Follow-ups on what you actually said",
    body: "After the opening question, every question is written from your profile and your last answer. The panel picks up your own words, asks for a specific example or number, asks why, and presses once if an answer is vague.",
  },
  {
    title: "Covers what real panels cover",
    body: "Across the interview it moves between your background and why an MBA, your academics, your work or projects, your goals, one business or current-affairs opinion, one situation or ethics question, and at most one mild pressure question.",
  },
  {
    title: "Set up around your profile",
    body: "Choose your undergraduate stream (engineering, commerce, arts and humanities, or science) and work experience (fresher to 5+ years), add what you are aiming for and a short note about yourself, and pick 5, 7 or 10 questions.",
  },
  {
    title: "Voice, like the real room",
    body: "Questions can be read aloud by your browser. Answer by speaking (up to 3 minutes an answer) or by typing. Spoken answers are turned into text and the recording is deleted; only the transcript is kept.",
  },
  {
    title: "Optional camera, analysed on your device",
    body: "Turn on your camera and face tracking runs in your browser to measure eye contact, time in frame, glances away and steadiness. No video or photo is recorded or sent; only those numbers go into your report.",
  },
  {
    title: "No feedback until the end",
    body: "As in a real interview, you get no hints between questions. Finish all questions, or end early once you have answered at least two, and the report is written.",
  },
];

const REPORT: string[] = [
  "An overall score out of 100 and a readiness band: interview-ready, almost there, or needs work.",
  "A short summary, and scores for structure, clarity, relevance and completeness.",
  "What you did well, and the mistakes a panel would notice, pointing to the answer where each happened.",
  "Communication and confidence, with your speaking pace and filler-word count for spoken answers.",
  "Knowledge and accuracy, including claims that sounded vague or unsupported.",
  "Body language and eye contact, only if your camera was on.",
  "What to work on and what to practise before your next interview.",
  "Every question with your answer, its scores and a one-line coaching note.",
];

const STEPS: HowToStep[] = [
  { name: "Log in for free", text: "Sign in or sign up with your mobile number and a one-time password. With an MBA account, the interview opens straight after you log in." },
  { name: "Tell the panel about you", text: "Pick your stream and work experience, add your target and a short note about yourself, and choose 5, 7 or 10 questions." },
  { name: "Choose voice and camera", text: "Keep 'read questions aloud' on to hear the panel, and turn on the camera if you want eye-contact feedback measured on your device." },
  { name: "Answer, then read your report", text: "Answer each question by speaking or typing. At the end, read the report and the question-by-question notes, fix one thing, and take another." },
];

const FAQS: Faq[] = [
  {
    q: "Is the AI mock interview really free?",
    a: "Yes. It is free with a ProCounsel login. Each answer uses one credit from a daily AI allowance that is shared with the app's other AI features (practice hints and essay feedback) and resets at midnight IST.",
  },
  {
    q: "Do I need to log in?",
    a: "Yes, so your interview and report can be saved and you can come back to them. Reading this page and our interview guides needs no login.",
  },
  {
    q: "Is my video recorded or sent anywhere?",
    a: "No. The camera is off unless you turn it on. When it is on, your face is analysed in your own browser; no video or photo is recorded or sent. Only per-answer numbers such as eye-contact percentage and glances away go into your report.",
  },
  {
    q: "What happens to my voice recordings?",
    a: "Each spoken answer is converted to text and the recording is deleted. Only the transcript is kept, with your scores, so you can review the interview.",
  },
  {
    q: "Does it ask the questions a particular IIM asks?",
    a: "No. The panel writes its questions from your profile and answers, covering the areas MBA panels usually cover. We do not claim to know any institute's questions, and the AI is told never to state facts, figures or news in its questions.",
  },
  {
    q: "Can the AI tell me if I will get an admission call?",
    a: "No. The report is practice feedback based only on what you said and, if you turned it on, the camera numbers. It does not predict shortlisting or admission.",
  },
  {
    q: "How long does one mock interview take?",
    a: "You choose 5, 7 or 10 questions, and a spoken answer can run up to 3 minutes. Allow about 20–30 minutes for a 7-question interview, including thinking time and reading the report.",
  },
  {
    q: "Can I use it on my phone?",
    a: "Yes, it runs in the browser. Allow microphone access to answer by voice and camera access for body-language feedback; you can always type instead. Read-aloud uses your browser's built-in voices, which vary by device.",
  },
];

function learningResourceJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: TITLE,
    description: DESCRIPTION,
    url: absoluteUrl(PATH),
    learningResourceType: "Interactive practice",
    educationalLevel: "Postgraduate admission (MBA)",
    inLanguage: "en-IN",
    isAccessibleForFree: true,
    teaches: ["MBA personal interview", "Answer structure", "Communication and body language"],
    audience: { "@type": "EducationalAudience", educationalRole: "student" },
    provider: ORGANIZATION_REF,
    dateModified: UPDATED_ISO,
  };
}

export default function MbaMockInterview() {
  const guides = INTERVIEW_CARDS.filter((c) => c.to !== PATH && isPublished(c.to));
  return (
    <>
      <PageSEO
        title="Free AI MBA Mock Interview with Feedback"
        description={DESCRIPTION}
        canonical={PATH}
        jsonLd={[learningResourceJsonLd(), howToJsonLd("How to take the free AI MBA mock interview", PATH, STEPS), faqJsonLd(FAQS), breadcrumbJsonLd(CRUMBS, PATH)]}
      />
      <PageShell>
        <Hero
          crumbs={CRUMBS}
          eyebrow="Free interview practice · MBA 2027"
          title={TITLE}
          updated={UPDATED}
          officialData={false}
          leadHeading="Want a mock interview with a counsellor too?"
          leadSubheading="Leave your number and an MBA counsellor will call you back about interview preparation and where to apply. Free, no login needed."
          answer={
            <p>
              Practise your MBA personal interview with an AI panel of three — a chair, a faculty member and an industry
              member — that asks one question at a time and follows up on what you actually said. Answer by voice or by
              typing, turn on your camera for eye-contact feedback measured on your device, and get a scored report at the
              end. It is free with a ProCounsel login.
            </p>
          }
        >
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <StartCatPrepButton label="Start a free mock interview" studentTo={APP_PATH} switchHeading="The AI mock interview is for MBA accounts" />
            <span className="text-[12.5px] text-slate-500">Free login · works in your browser</span>
          </div>
        </Hero>

        <Container className="mt-8 space-y-12">
          <Section id="panel" title="Who is on the AI interview panel?">
            <ul className="grid gap-3 sm:grid-cols-3">
              {PANEL.map((p) => (
                <li key={p.seat} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <h3 className="font-[Poppins] text-[15.5px] font-semibold">{p.seat}</h3>
                  <p className="mt-2 text-[13.5px] leading-6 text-slate-600">{p.covers}</p>
                </li>
              ))}
            </ul>
            <p className="mt-3 max-w-3xl text-[14px] leading-7 text-slate-700">
              Each question is shown with the panel member whose area it belongs to. The opening question is always a
              version of &lsquo;introduce yourself and tell us why you want an MBA now&rsquo;; the rest depend on your answers.
            </p>
          </Section>

          <Section id="what-it-does" title="What does the AI mock interview do?">
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => (
                <li key={f.title} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <h3 className="font-[Poppins] text-[15.5px] font-semibold">{f.title}</h3>
                  <p className="mt-2 text-[13.5px] leading-6 text-slate-600">{f.body}</p>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="report" title="What is in your interview report?">
            <ul className="max-w-3xl list-disc space-y-1.5 pl-5 text-[14.5px] leading-7 text-slate-700">
              {REPORT.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            <p className="mt-3 max-w-3xl text-[13.5px] leading-6 text-slate-600">
              The report is written by AI from your transcript and, if your camera was on, the measured numbers. It is
              told never to invent facts about you or predict a call, and it can still make mistakes — treat it as a
              practice coach, not a verdict.
            </p>
          </Section>

          <HowToSteps title="How do you start a free AI mock interview?" steps={STEPS} />

          <Section id="use-it-well" title="How should you use it in your preparation?">
            <ul className="max-w-3xl list-disc space-y-1.5 pl-5 text-[14.5px] leading-7 text-slate-700">
              <li>Take one now, before results, as a baseline. Do not wait until you feel ready.</li>
              <li>From January, take two a week and fix one thing between them — a long introduction, a weak subject, filler words.</li>
              <li>Read the question-by-question notes, not only the score; they show where follow-ups caught you out.</li>
              <li>Add at least one mock with a person who will push back. The AI gives frequency; a person gives pressure.</li>
            </ul>
            <p className="mt-4 text-[13.5px]">
              Plan the weeks ahead with the{" "}
              <Link to="/mba-resources/how-to-prepare-for-gdpi-after-cat" className="font-medium text-[#2F43F2] underline">
                GDPI preparation plan after CAT
              </Link>
              .
            </p>
          </Section>

          <Section id="privacy" title="What happens to your data?">
            <ul className="max-w-3xl list-disc space-y-1.5 pl-5 text-[14.5px] leading-7 text-slate-700">
              <li>Camera: off by default. When on, frames are analysed in your browser and thrown away; no video or photo leaves your device.</li>
              <li>Voice: each recording is converted to text and deleted; the transcript is kept with your interview.</li>
              <li>Your interview, transcript and report are saved to your account so you can review them later.</li>
            </ul>
          </Section>

          <Card className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-[Poppins] text-[18px] font-semibold">Ready for your first mock interview?</h2>
              <p className="mt-1 text-[14px] text-slate-600">Log in for free and the interview opens straight away.</p>
            </div>
            <StartCatPrepButton label="Start a free mock interview" studentTo={APP_PATH} switchHeading="The AI mock interview is for MBA accounts" />
          </Card>

          <Section id="faq" title="Frequently asked questions">
            <FaqList faqs={FAQS} />
          </Section>

          <Section id="guides" title="Which interview guides should you read next?">
            <LinkCards label="MBA interview guides" items={[{ to: INTERVIEW_HUB_PATH, label: "MBA interview preparation hub", detail: "WAT, GD and PI: formats, weights and dates" }, ...guides]} />
          </Section>

          <MbaToolsNav current={PATH} />

          <MbaConversion
            intent="AI mock interview page enquiry"
            formId="mba_mock_interview_page"
            heading="Get interview help from an MBA counsellor"
            subheading="Talk to a counsellor about your calls, a mock interview with a person, and where else to apply. Free call, no login needed. We guide; admission decisions are always the institute's."
          />
        </Container>
      </PageShell>
    </>
  );
}
