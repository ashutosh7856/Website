import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Calculator } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import PredictorApplyCard from "@/components/predictors/PredictorApplyCard";
import QuickLeadForm from "@/components/leads/QuickLeadForm";
import LoginGate from "@/components/leads/LoginGate";
import WhatsAppShare from "@/components/predictors/WhatsAppShare";
import { useSignedIn } from "@/lib/loginGate";
import { bucket, trackEvent } from "@/lib/analytics";
import {
  Card,
  Container,
  FaqList,
  Hero,
  HowToSteps,
  MbaConversion,
  MbaToolsNav,
  PageShell,
  RelatedMbaPages,
  Section,
  SourcesList,
  TableWrap,
  Td,
  Th,
} from "@/components/mba-public/MbaPublicUi";
import {
  CAT_2026_KEY_DATES,
  IIM_CUTOFFS_PATH,
  LAST_VERIFIED_ISO,
  MBA_INSTITUTES,
  NIRF,
  breadcrumbJsonLd,
  faqJsonLd,
  howToJsonLd,
  isPublished,
  joinNames,
  mbaCrumbs,
  type Faq,
  type HowToStep,
} from "@/lib/mbaPublic";
import { MBA_PATHS, collegePath, shortlistingPath } from "@/lib/mbaRoutes.mjs";
import { absoluteUrl } from "@/lib/siteUrl.mjs";
import { readNumberParam } from "@/lib/predictorPrefill";
import { loadLastEligibilityInput } from "@/lib/mbaEligibilityInput";
import type { MbaCategory, MbaGender } from "@/api/mba";
import {
  COMPOSITE_POLICIES,
  DISCIPLINES,
  EMPTY_PROFILE_DRAFT,
  STATUS_LABEL,
  cleanNumber,
  compositeFor,
  countByStatus,
  leadSummary,
  predictCalls,
  shareSummary,
  validateProfile,
  weightLabel,
  type ComponentScore,
  type IimPrediction,
  type ProfileDraft,
  type ProfileErrors,
} from "@/lib/iimCallPredictor";

const PATH = MBA_PATHS.callPredictor;
const CRUMBS = mbaCrumbs({ name: "IIM call predictor" });
const COUNT = MBA_INSTITUTES.length;
const byStatus = (s: string) => COMPOSITE_POLICIES.filter((c) => c.status === s);
const PUBLISHED_2027 = byStatus("published").map((c) => c.shortName);
const PREVIOUS = byStatus("previous_policy").map((c) => c.shortName);
const NO_WEIGHTS = byStatus("not_published").map((c) => c.shortName);
const RESULT_DATE = CAT_2026_KEY_DATES.find((d) => d.label === "Result");

const CATEGORIES: MbaCategory[] = ["General", "EWS", "NC-OBC", "SC", "ST"];
const GENDERS: MbaGender[] = ["Male", "Female", "Transgender"];

const STEPS: HowToStep[] = [
  {
    name: "Enter your CAT percentiles",
    text: "Your overall percentile, and VARC, DILR and QA if you have them. No result yet? Estimate it first with the CAT percentile predictor.",
  },
  {
    name: "Add category, gender and academics",
    text: "Category, PwD, gender, Class 10 %, Class 12 %, graduation % and discipline, and months of full-time work experience.",
  },
  {
    name: "See every IIM side by side",
    text: `For each of the ${COUNT} IIMs, in NIRF rank order: whether you clear its official minimum percentiles (or which section falls short), and your composite score under its own formula where it can be computed.`,
  },
  {
    name: "Read the formula behind it",
    text: "Each IIM links to its shortlisting criteria page: the weights, point tables, category-wise minimums and the official policy.",
  },
];

const FAQS: Faq[] = [
  {
    q: "How does the IIM call predictor work?",
    a: `It reads each IIM's own admission policy. First it checks your percentiles against the minimums that IIM publishes for your category, PwD status and gender. Then it applies the IIM's shortlisting formula (weights for CAT, Class 10, Class 12, graduation, work experience and diversity) to your profile wherever the formula can be worked out from your own figures. Everything is calculated in your browser.`,
  },
  {
    q: "Is this a prediction of my IIM interview call?",
    a: "It is an estimate, not a call. IIMs publish their minimum percentiles and their formulas, but not the composite score at which interview calls stopped, and that depends on everyone who applied. So the tool tells you where you clear the official minimums, by how many percentile points, and what your composite is under each formula. It never says you will or will not get a call.",
  },
  {
    q: "Which IIMs have published their 2027-29 shortlisting policy?",
    a: `As of the last check, ${joinNames(PUBLISHED_2027)} had published the policy for the batch admitted through CAT 2026. For ${PREVIOUS.length} others the tool uses the 2026-28 policy and labels it, because that is the latest official one. ${joinNames(NO_WEIGHTS)} name the factors they use but publish no shortlisting weights, so no composite is shown for them.`,
  },
  {
    q: "Why can't it calculate my composite for some IIMs?",
    a: "Some IIMs score CAT by your scaled score divided by the top or maximum score, or normalise Class 10 and 12 marks within your board, or standardise against the mean of all applicants. None of those figures are published, so a student cannot compute those parts. The tool shows the parts you can pin down and says which ones it cannot.",
  },
  {
    q: "What does the estimated composite assume?",
    a: "Where an IIM divides part of the score by a figure from the applicant pool (IIM Ahmedabad divides the application rating by the average of the top 50), the estimate divides by the maximum possible points instead. That keeps the number reproducible but makes it an upper bound, so treat it as a comparison between your options, not as the IIM's own figure.",
  },
  {
    q: "Do I need my sectional percentiles?",
    a: "They help. Most IIMs set sectional minimums as well as an overall one, and IIM Sambalpur uses sectional percentiles in its composite. Without them those IIMs show as 'Can't tell' rather than a guess.",
  },
  {
    q: "When will IIM interview calls come?",
    a: `After the CAT 2026 result, which the CAT bulletin says is ${RESULT_DATE?.value ?? "expected in early January 2027"}. Each IIM then publishes its own shortlist; the dates are in its admission policy.`,
  },
  {
    q: "Do I need to log in, and do you store my marks?",
    a: "The result needs a free login with your mobile number (a one-time code), so an MBA counsellor can follow up if you want help. Your marks are not sent anywhere to calculate the result; a one-line summary is attached to your enquiry so the counsellor knows your profile.",
  },
];

const fieldClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-[14px] text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-[#2F43F2] focus:ring-2 focus:ring-[#2F43F2]/15";

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[12.5px] font-medium text-slate-600">
        {label} {hint && <span className="font-normal text-slate-400">({hint})</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-err`} className="mt-1 text-[12px] text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

const STATUS_PILL = {
  meets: { text: "Clears the official minimum", cls: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  below: { text: "Below the official minimum", cls: "bg-rose-50 text-rose-800 border-rose-200" },
  unknown: { text: "Can't tell", cls: "bg-slate-50 text-slate-700 border-slate-200" },
} as const;

const fmt = (n: number) => String(Math.round(n * 100) / 100);

function pointsList(scores: ComponentScore[]) {
  return scores
    .filter((s) => s.points !== null)
    .map((s) => `${s.component.label}: ${fmt(s.points!)} of ${s.component.maxPoints}`)
    .join(" · ");
}

function ResultRow({ row }: { row: IimPrediction }) {
  const { inst, minimum, composite, nirfRank } = row;
  const pill = STATUS_PILL[minimum.status];
  const criteria = shortlistingPath(inst.slug);
  const to = isPublished(criteria) ? criteria : collegePath(inst.slug);
  const policy = composite.policy;
  return (
    <li className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <Link to={to} className="font-[Poppins] text-[16px] font-semibold text-slate-900 hover:text-[#2F43F2]">
            {inst.shortName}
          </Link>
          {nirfRank !== null && NIRF && (
            <span className="ml-2 text-[12px] text-slate-500">
              NIRF {NIRF.year} rank {nirfRank}
            </span>
          )}
        </div>
        <span className={`rounded-full border px-2.5 py-0.5 text-[12px] font-semibold ${pill.cls}`}>
          {pill.text}
          {minimum.status === "below" && minimum.failedOn.length > 0 ? `: ${minimum.failedOn.join(", ")}` : ""}
          {minimum.status === "unknown"
            ? minimum.notChecked.length > 0
              ? `: needs ${minimum.notChecked.join(", ")} percentile`
              : ": no published minimum for you"
            : ""}
        </span>
      </div>
      <p className="mt-2 text-[13.5px] leading-6 text-slate-700">
        {minimum.record ? (
          <>
            Minimum {minimum.record.overall !== null ? <strong>{minimum.record.overall}</strong> : "—"} overall
            {[minimum.record.varc, minimum.record.dilr, minimum.record.qa].some((v) => v !== null) && (
              <>
                {" "}
                and {[minimum.record.varc, minimum.record.dilr, minimum.record.qa].map((v) => v ?? "—").join(" / ")} in VARC /
                DILR / QA
              </>
            )}{" "}
            ({minimum.policyBatch} policy).
            {minimum.record.minWorkExMonths != null && (
              <> This is the minimum for candidates with {minimum.record.minWorkExMonths}+ months of relevant work experience.</>
            )}
            {minimum.status === "below" && (
              <> Your {minimum.failedOn.join(", ")} percentile is under it.</>
            )}
            {minimum.status === "unknown" && minimum.notChecked.length > 0 && (
              <> Add your {minimum.notChecked.join(", ")} percentile to check the sectional minimums.</>
            )}
          </>
        ) : (
          minimum.reason
        )}
      </p>
      <div className="mt-2 rounded-xl bg-slate-50 p-3 text-[13px] leading-6 text-slate-700">
        {composite.kind === "full" && (
          <>
            Estimated composite:{" "}
            <strong className="text-[15px] text-[#2F43F2]">
              {fmt(composite.score)} / {composite.scale}
            </strong>
            <span className="block text-[12.5px] text-slate-500">{pointsList(composite.scores)}</span>
            {composite.assumesMaximum && (
              <span className="block text-[12px] text-slate-500">
                Pool normalisation replaced by the maximum possible points, so this is an upper-bound estimate.
              </span>
            )}
          </>
        )}
        {composite.kind === "catOnly" && (
          <>The interview shortlist is ranked on the CAT percentile alone; yours is {fmt(composite.overall)}.</>
        )}
        {composite.kind === "partial" && (
          <>
            {composite.scores.some((s) => s.points !== null) ? (
              <>
                Parts you can pin down: {pointsList(composite.scores)}.{" "}
              </>
            ) : null}
            <span className="text-slate-600">
              Not computable from your figures:{" "}
              {composite.scores
                .filter((s) => s.points === null)
                .map((s) => s.component.label)
                .join(", ")}
              .
            </span>
          </>
        )}
        {composite.kind === "none" && <>This IIM names its shortlisting factors but publishes no weights.</>}
        {policy && policy.status !== "not_published" && (
          <span className="mt-1 block text-[12px] text-slate-500">
            Formula: {STATUS_LABEL[policy.status]}.{" "}
            <Link to={to} className="text-[#2F43F2] underline">
              See the formula
            </Link>
          </span>
        )}
      </div>
    </li>
  );
}

export default function IimCallPredictor() {
  const uid = useId();
  const signedIn = useSignedIn();
  const [draft, setDraft] = useState<ProfileDraft>(EMPTY_PROFILE_DRAFT);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [rows, setRows] = useState<IimPrediction[] | null>(null);
  const [summary, setSummary] = useState("");
  const resultRef = useRef<HTMLDivElement>(null);

  // Prefill after mount (the prerendered HTML is always the empty form): a
  // percentile passed in the URL, else the last CAT college predictor check.
  useEffect(() => {
    const fromUrl = readNumberParam("percentile", { min: 0, max: 100 });
    if (fromUrl !== null) {
      setDraft((d) => ({ ...d, overall: fromUrl }));
      return;
    }
    const last = loadLastEligibilityInput();
    if (!last) return;
    setDraft((d) => ({
      ...d,
      overall: String(last.overall),
      varc: last.varc != null ? String(last.varc) : "",
      dilr: last.dilr != null ? String(last.dilr) : "",
      qa: last.qa != null ? String(last.qa) : "",
      category: last.category,
      pwd: last.pwd === true,
      gender: last.gender ?? "",
    }));
  }, []);

  const set = <K extends keyof ProfileDraft>(key: K, value: ProfileDraft[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const num = (key: keyof ProfileDraft) => (e: React.ChangeEvent<HTMLInputElement>) =>
    set(key, cleanNumber(e.target.value) as never);
  const describe = (key: keyof ProfileDraft) =>
    errors[key] ? { "aria-invalid": true as const, "aria-describedby": `${uid}-${key}-err` } : {};

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const { profile, errors: found } = validateProfile(draft);
    setErrors(found);
    if (!profile) {
      setRows(null);
      return;
    }
    const result = predictCalls(profile);
    setRows(result);
    setSummary(leadSummary(profile, result));
    trackEvent("mba_college_predictor_used", {
      tool: "iim_call_predictor",
      percentile_bucket: bucket(profile.overall),
      results: countByStatus(result).meets,
    });
    requestAnimationFrame(() => resultRef.current?.scrollIntoView?.({ behavior: "smooth", block: "start" }));
  };

  const counts = rows ? countByStatus(rows) : null;
  const sources = COMPOSITE_POLICIES.flatMap((c) => [c.source, ...c.extraSources]);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "IIM Call Predictor and Composite Score Calculator",
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web",
      url: absoluteUrl(PATH),
      description: `Checks a CAT profile against the official minimums of ${COUNT} IIMs and estimates the shortlisting composite under each IIM's own published formula.`,
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
      ...(LAST_VERIFIED_ISO ? { dateModified: LAST_VERIFIED_ISO } : {}),
    },
    faqJsonLd(FAQS),
    howToJsonLd("How to use the IIM call predictor", PATH, STEPS),
    breadcrumbJsonLd(CRUMBS, PATH),
  ];

  return (
    <>
      <PageSEO
        title="IIM Call Predictor 2027: Composite Calculator"
        description={`Free IIM call predictor for CAT 2026: check ${COUNT} IIMs' official minimums and estimate your shortlisting composite from each IIM's own formula.`}
        canonical={PATH}
        jsonLd={jsonLd}
      />
      <PageShell>
        <Hero
          lead={false}
          aside={<PredictorApplyCard exam="mba" page="iim_call_predictor" />}
          asideOnPhones={false}
          crumbs={CRUMBS}
          eyebrow="Free tool · estimate"
          title="IIM Call Predictor: Your Composite Score at Every IIM"
          answer={
            <p>
              Enter your CAT percentiles, category, academics and work experience. For each of the {COUNT} IIMs you see
              whether you clear its official minimum percentiles (and if not, on which section), and your composite score under the
              shortlisting formula in its own admission policy. It is an estimate: IIMs do not publish the composite at
              which calls stop.
            </p>
          }
        >
          <p className="mt-3 max-w-3xl text-[11.5px] leading-5 text-slate-500">
            An estimate from official policies, not an IIM call. Every formula is linked to its source.
          </p>
        </Hero>

        <Container className="mt-6 space-y-12">
          <Card>
            <h2 className="font-[Poppins] text-[18px] font-semibold">Your CAT and academic profile</h2>
            <form onSubmit={submit} noValidate className="mt-4 space-y-6">
              <fieldset className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <legend className="mb-2 text-[13px] font-semibold text-slate-800">CAT 2026 percentiles</legend>
                <Field id={`${uid}-overall`} label="Overall percentile" error={errors.overall}>
                  <input id={`${uid}-overall`} inputMode="decimal" placeholder="e.g. 98.5" value={draft.overall} onChange={num("overall")} className={fieldClass} {...describe("overall")} />
                </Field>
                {(["varc", "dilr", "qa"] as const).map((k) => (
                  <Field key={k} id={`${uid}-${k}`} label={`${k.toUpperCase()} percentile`} hint="optional" error={errors[k]}>
                    <input id={`${uid}-${k}`} inputMode="decimal" placeholder="e.g. 95" value={draft[k]} onChange={num(k)} className={fieldClass} {...describe(k)} />
                  </Field>
                ))}
              </fieldset>
              <p className="-mt-3 text-[12.5px] text-slate-500">
                No result yet?{" "}
                <Link to={MBA_PATHS.percentilePredictor} className="text-[#2F43F2] underline">
                  Estimate your percentile from your score
                </Link>{" "}
                and come back.
              </p>

              <fieldset className="grid gap-4 sm:grid-cols-3">
                <legend className="mb-2 text-[13px] font-semibold text-slate-800">Category and gender</legend>
                <Field id={`${uid}-category`} label="Category">
                  <select id={`${uid}-category`} value={draft.category} onChange={(e) => set("category", e.target.value as MbaCategory)} className={fieldClass}>
                    {CATEGORIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </Field>
                <Field id={`${uid}-gender`} label="Gender" error={errors.gender}>
                  <select id={`${uid}-gender`} value={draft.gender} onChange={(e) => set("gender", e.target.value as MbaGender | "")} className={fieldClass} {...describe("gender")}>
                    <option value="">Choose</option>
                    {GENDERS.map((g) => (
                      <option key={g}>{g}</option>
                    ))}
                  </select>
                </Field>
                <label className="flex items-center gap-2 self-end pb-2.5 text-[13.5px] text-slate-700">
                  <input type="checkbox" checked={draft.pwd} onChange={(e) => set("pwd", e.target.checked)} className="h-4 w-4 accent-[#2F43F2]" />
                  Person with disability (PwD)
                </label>
              </fieldset>

              <fieldset className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <legend className="mb-2 text-[13px] font-semibold text-slate-800">Academics and work experience</legend>
                {(
                  [
                    ["class10", "Class 10 %"],
                    ["class12", "Class 12 %"],
                    ["graduation", "Graduation %"],
                  ] as const
                ).map(([k, label]) => (
                  <Field key={k} id={`${uid}-${k}`} label={label} error={errors[k]}>
                    <input id={`${uid}-${k}`} inputMode="decimal" placeholder="e.g. 85" value={draft[k]} onChange={num(k)} className={fieldClass} {...describe(k)} />
                  </Field>
                ))}
                <Field id={`${uid}-discipline`} label="Graduation discipline" error={errors.discipline}>
                  <select id={`${uid}-discipline`} value={draft.discipline} onChange={(e) => set("discipline", e.target.value)} className={fieldClass} {...describe("discipline")}>
                    <option value="">Choose</option>
                    {DISCIPLINES.map((d) => (
                      <option key={d.value} value={d.value}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field id={`${uid}-workexMonths`} label="Work experience" hint="paid, full-time months after graduation" error={errors.workexMonths}>
                  <input id={`${uid}-workexMonths`} inputMode="numeric" placeholder="0 if none" value={draft.workexMonths} onChange={(e) => set("workexMonths", e.target.value.replace(/\D/g, "").slice(0, 3))} className={fieldClass} {...describe("workexMonths")} />
                </Field>
              </fieldset>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-[#2F43F2] px-6 py-3 text-[14px] font-semibold text-white hover:bg-[#2335d0]"
              >
                <Calculator className="h-4 w-4" aria-hidden />
                Predict my IIM calls
              </button>
            </form>
          </Card>

          {rows && counts && (
            <div ref={resultRef} className="scroll-mt-24 space-y-6">
              <LoginGate
                tool="iim_call_predictor"
                search={{ exam: "CAT", tool: "IIM Call Predictor", summary }}
                title="Your IIM call estimate is ready"
                message="Log in free with your mobile number to see your composite at every IIM and which minimums you clear. It takes 20 seconds and your result opens right here."
                button="Log in to see my IIM calls"
              >
                <Section id="result" title="Your estimate, IIM by IIM">
                  <ul className="grid gap-3 sm:grid-cols-3">
                    <li className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                      <p className="font-[Poppins] text-[26px] font-semibold text-emerald-800">{counts.meets}</p>
                      <p className="text-[13px] text-emerald-900">IIMs whose official minimums you clear</p>
                    </li>
                    <li className="rounded-2xl border border-slate-200 bg-white p-4">
                      <p className="font-[Poppins] text-[26px] font-semibold text-slate-800">{counts.unknown}</p>
                      <p className="text-[13px] text-slate-600">Can&rsquo;t tell (a sectional or category minimum is missing)</p>
                    </li>
                    <li className="rounded-2xl border border-rose-200 bg-rose-50 p-4">
                      <p className="font-[Poppins] text-[26px] font-semibold text-rose-800">{counts.below}</p>
                      <p className="text-[13px] text-rose-900">IIMs where you are below a minimum</p>
                    </li>
                  </ul>
                  <p className="mt-3 max-w-3xl text-[12.5px] leading-6 text-slate-500">
                    IIMs are listed in NIRF {NIRF?.year} Management rank order, not by your chances. Clearing a minimum makes you eligible to be ranked;
                    actual calls usually go to candidates well above it. All figures are estimates.
                  </p>
                  <WhatsAppShare summary={shareSummary(rows)} path={PATH} predictor="iim_call_predictor" className="my-4" />
                  <ol className="grid gap-3 lg:grid-cols-2">
                    {rows.map((r) => (
                      <ResultRow key={r.inst.slug} row={r} />
                    ))}
                  </ol>
                </Section>
              </LoginGate>
              {signedIn && (
                <QuickLeadForm
                  intent={`IIM call predictor: ${summary}`}
                  course="MBA"
                  exam="CAT"
                  formId="iim_call_predictor_result"
                  heading="Want a counsellor to go through your IIM list?"
                  subheading="An MBA counsellor can review your composite, academics and work experience with you and plan applications and WAT-PI prep. Free call."
                />
              )}
            </div>
          )}

          <HowToSteps title="How do you use the IIM call predictor?" steps={STEPS} />

          {/* Phones: the partner card comes after the tool instead of above it. */}
          <div className="mt-8 lg:hidden">
            <PredictorApplyCard exam="mba" page="iim_call_predictor" />
          </div>

          <Section id="method" title="How is the estimate worked out?">
            <Card>
              <ol className="list-decimal space-y-3 pl-5 text-[14px] leading-7 text-slate-700">
                <li>
                  <strong>Official minimums.</strong> Your overall and sectional percentiles are compared with the minimums each
                  IIM publishes for your category, PwD status and gender (the same figures as the{" "}
                  <Link to={MBA_PATHS.predictor} className="text-[#2F43F2] underline">
                    CAT college predictor
                  </Link>
                  ). A figure equal to the minimum meets it.
                </li>
                <li>
                  <strong>Your composite, under each IIM&rsquo;s formula.</strong> The weights and point tables come from each
                  IIM&rsquo;s admission policy. Where the IIM divides a part by a figure from the applicant pool, we divide by the
                  maximum possible points instead, so the score is an upper bound. Parts that need data no student has (scaled
                  scores divided by a top score, board-wise normalisation) are shown as not computable, never guessed.
                </li>
                <li>
                  <strong>A transparent band, not a probability.</strong> IIMs do not publish the composite at which calls
                  stopped. So each IIM is labelled only as clearing its official minimums, below them (naming the section), or
                  can&rsquo;t tell (naming what is missing). IIMs are listed in NIRF Management rank order, not by how far you
                  clear a minimum: a lower minimum is not a better chance of a call.
                </li>
              </ol>
            </Card>
          </Section>

          <Section
            id="weights"
            title="What does each IIM weigh at the shortlisting stage?"
            lead={
              <p>
                The parts of each IIM&rsquo;s interview-shortlisting score, from its own policy. The{" "}
                <Link to={MBA_PATHS.shortlistingCriteria} className="font-medium text-[#2F43F2] underline">
                  IIM shortlisting criteria guide
                </Link>{" "}
                compares them in detail.
              </p>
            }
          >
            <TableWrap caption="IIM shortlisting score weights">
              <thead>
                <tr>
                  <Th>IIM</Th>
                  <Th>Shortlisting score</Th>
                  <Th>Policy used</Th>
                </tr>
              </thead>
              <tbody>
                {MBA_INSTITUTES.map((inst) => {
                  const c = compositeFor(inst.slug);
                  const page = shortlistingPath(inst.slug);
                  return (
                    <tr key={inst.slug}>
                      <Td className="font-semibold">
                        {isPublished(page) ? (
                          <Link to={page} className="hover:text-[#2F43F2]">
                            {inst.shortName}
                          </Link>
                        ) : (
                          inst.shortName
                        )}
                      </Td>
                      <Td className="text-[13px]">
                        {c && c.parts.length > 0
                          ? c.parts.map((p) => `${p.label} ${weightLabel(c, p)}`).join(" + ")
                          : "No shortlisting weights published"}
                      </Td>
                      <Td className="text-[13px] text-slate-600">{c ? STATUS_LABEL[c.status] : "Not checked"}</Td>
                    </tr>
                  );
                })}
              </tbody>
            </TableWrap>
            <p className="mt-3 max-w-3xl text-[14px] leading-7 text-slate-700">
              The category-wise minimums are in the{" "}
              <Link to={IIM_CUTOFFS_PATH} className="font-medium text-[#2F43F2] underline">
                IIM cut-offs table
              </Link>
              .
            </p>
          </Section>

          <Section id="faq" title="Frequently asked questions">
            <FaqList faqs={FAQS} />
          </Section>

          <MbaToolsNav current={PATH} />

          <RelatedMbaPages current={PATH} />

          <MbaConversion
            intent="IIM call predictor enquiry"
            formId="iim_call_predictor_page"
            heading="Not sure which IIMs to apply to?"
          />

          <SourcesList sources={sources} intro={<>Each IIM&rsquo;s admission policy used for the formulas on this page.</>} />
        </Container>
      </PageShell>
    </>
  );
}
