import { useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { CheckCircle2, ChevronDown, Link2, Loader2, MessageCircle, MinusCircle, ShieldCheck, XCircle } from "lucide-react";
import LoginGate from "@/components/leads/LoginGate";
import QuickLeadForm from "@/components/leads/QuickLeadForm";
import { Section, TableWrap, Td, Th } from "@/components/mba-public/MbaPublicUi";
import { useSignedIn } from "@/lib/loginGate";
import { bucket, trackEvent } from "@/lib/analytics";
import { describeRange, percentileRange, type PredictorSection } from "@/lib/catPercentile";
import { whatsappShareUrl } from "@/lib/catScore";
import { MBA_PATHS } from "@/lib/mbaRoutes.mjs";
import { absoluteUrl } from "@/lib/siteUrl.mjs";
import { scoreSheetLink, sheetLinkProblem, type QStatus, type SheetScore } from "@/lib/catResponseSheet";

/**
 * "Paste your response sheet link" scorer (the main mode of /cat-score-calculator).
 *
 * The MBA API fetches the candidate's official response sheet (cdn.digialm.com,
 * linked from iimcat.ac.in), reads the provisional answer key and the response
 * for every question, and applies the official marking. Nothing is stored; the
 * candidate's name and application number are never read. The score unlocks
 * after the free login (every tool result does), and the estimated percentile
 * uses the same anchors as the percentile predictor, labelled as an estimate.
 */

function errorText(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const detail = (err.response?.data as { detail?: unknown } | undefined)?.detail;
    if (typeof detail === "string") return detail;
    if (!err.response) return "We could not reach the score service. Check your internet connection and try again.";
  }
  return "Something went wrong while reading your response sheet. Try again in a minute.";
}

const STATUS_UI: Record<QStatus, { label: string; cls: string; Icon: typeof CheckCircle2 }> = {
  correct: { label: "Correct", cls: "text-emerald-700", Icon: CheckCircle2 },
  wrong: { label: "Wrong", cls: "text-rose-700", Icon: XCircle },
  unattempted: { label: "Not answered", cls: "text-slate-500", Icon: MinusCircle },
  no_key: { label: "No key (not scored)", cls: "text-amber-700", Icon: MinusCircle },
};

const signedMarks = (n: number) => (n > 0 ? `+${n}` : String(n));

function shareText(r: SheetScore, year: number): string {
  return `My CAT ${year} raw score from the response sheet: ${r.total.score}/${r.total.maxScore} (${r.sections
    .map((s) => `${s.id} ${s.score}`)
    .join(", ")}). Calculated on ProCounsel:`;
}

export default function ResponseSheetScorer({ year, resultDate }: { year: number; resultDate: string | null }) {
  const signedIn = useSignedIn();
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<SheetScore | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const problem = sheetLinkProblem(url);
    setError(problem);
    if (problem) return;
    setBusy(true);
    setResult(null);
    trackEvent("cat_score_sheet_submitted", {});
    try {
      const r = await scoreSheetLink(url);
      setResult(r);
      trackEvent("cat_score_calculated", { score_bucket: bucket(r.total.score, 20), mode: "response_sheet" });
      requestAnimationFrame(() => resultRef.current?.scrollIntoView?.({ behavior: "smooth", block: "start" }));
    } catch (err) {
      setError(errorText(err));
      trackEvent("cat_score_sheet_failed", {});
    } finally {
      setBusy(false);
    }
  };

  const overall = result ? percentileRange(result.total.score, "overall") : null;

  return (
    <>
      <div className="rounded-3xl border-2 border-[#2F43F2]/20 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-7">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF0FF] text-[#2F43F2]">
            <Link2 className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <h2 className="font-[Poppins] text-[19px] font-semibold leading-snug text-[#0E1629]">
              Get your exact CAT {year} score from your response sheet
            </h2>
            <p className="mt-1 text-[13.5px] leading-6 text-slate-600">
              Paste your response sheet link. We check every answer against the official answer key in your sheet and apply
              the CAT marking: +3 correct, −1 wrong MCQ, 0 for a wrong TITA or an unanswered question.
            </p>
          </div>
        </div>

        <ol className="mt-5 grid gap-2 text-[13.5px] leading-6 text-slate-700 sm:grid-cols-3">
          {[
            <>
              Log in at{" "}
              <a href="https://iimcat.ac.in/" target="_blank" rel="noopener noreferrer" className="font-medium text-[#2F43F2] underline">
                iimcat.ac.in
              </a>{" "}
              and open your <strong>response sheet</strong>.
            </>,
            <>
              Copy the page&rsquo;s link from the address bar. It starts with <span className="whitespace-nowrap font-mono text-[12px]">cdn.digialm.com</span>.
            </>,
            <>Paste it below and press <strong>Get my score</strong>.</>,
          ].map((step, i) => (
            <li key={i} className="flex gap-2 rounded-xl bg-slate-50 p-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2F43F2] text-[12px] font-semibold text-white">
                {i + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>

        <form onSubmit={submit} noValidate className="mt-5">
          <label htmlFor="sheet-link" className="mb-1.5 block text-[12.5px] font-medium text-slate-600">
            Your response sheet link
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="sheet-link"
              type="url"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (error) setError(null);
              }}
              placeholder="https://cdn.digialm.com/…/your-response-sheet.html"
              aria-invalid={!!error}
              aria-describedby={error ? "sheet-link-error" : "sheet-link-privacy"}
              className="h-12 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3.5 text-[14px] text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#2F43F2] focus:ring-2 focus:ring-[#2F43F2]/15"
            />
            <button
              type="submit"
              disabled={busy}
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#2F43F2] px-6 text-[14.5px] font-semibold text-white hover:bg-[#2335d0] disabled:opacity-70"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
              {busy ? "Reading your sheet…" : "Get my score"}
            </button>
          </div>
          {error && (
            <p id="sheet-link-error" role="alert" className="mt-2 text-[13px] leading-5 text-rose-700">
              {error}
            </p>
          )}
          <p id="sheet-link-privacy" className="mt-2 flex items-start gap-1.5 text-[12px] leading-5 text-slate-500">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden />
            We read only your answers and the answer key from the sheet. Your name and application number are not read, and
            the sheet is not saved.
          </p>
          <p className="mt-1 text-[12.5px] text-slate-600">
            New to the response sheet?{" "}
            <Link to="/mba-resources/cat-response-sheet" className="font-medium text-[#2F43F2] underline">
              How to download it, what it shows and how to object to the key
            </Link>
          </p>
        </form>
      </div>

      {result && (
        <div ref={resultRef} className="scroll-mt-24 space-y-8">
          <LoginGate
            tool="cat_score_calculator"
            search={{
              exam: "CAT",
              tool: "Score Calculator (response sheet)",
              summary: `raw score ${result.total.score}/${result.total.maxScore} (${result.sections.map((s) => `${s.id} ${s.score}`).join(", ")})`,
            }}
            title="Your CAT score is ready"
            message="Log in free with your mobile number to see your section-wise score, every answer checked against the key, and your estimated percentile. It takes 20 seconds."
            button="Log in to see my score"
          >
            <Section title={`Your CAT ${year} score from the response sheet`}>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="col-span-2 rounded-2xl bg-[#2F43F2] p-5 text-white lg:col-span-1">
                  <p className="text-[12px] font-medium uppercase tracking-wide text-white/80">Total raw score</p>
                  <p className="mt-1 font-[Poppins] text-[34px] font-semibold leading-none">
                    {result.total.score}
                    <span className="text-[16px] font-medium text-white/70"> / {result.total.maxScore}</span>
                  </p>
                </div>
                {[
                  { label: "Attempted", value: `${result.total.attempted} of ${result.total.questions}` },
                  { label: "Correct / wrong", value: `${result.total.correct} / ${result.total.wrong}` },
                  {
                    label: "Accuracy",
                    value: result.total.attempted ? `${Math.round((100 * result.total.correct) / result.total.attempted)}%` : "–",
                  },
                ].map((c) => (
                  <div key={c.label} className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                    <p className="text-[12px] font-medium uppercase tracking-wide text-slate-500">{c.label}</p>
                    <p className="mt-1 font-[Poppins] text-[19px] font-semibold text-[#0E1629] sm:text-[22px]">{c.value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5">
                <TableWrap caption={`Your CAT ${year} score by section`}>
                  <thead>
                    <tr>
                      <Th>Section</Th>
                      <Th className="text-right">Attempted</Th>
                      <Th className="text-right">Correct</Th>
                      <Th className="text-right">Wrong</Th>
                      <Th className="text-right">Not answered</Th>
                      <Th className="text-right">Score</Th>
                      <Th>Estimated percentile</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.sections.map((s) => {
                      const range = ["VARC", "DILR", "QA"].includes(s.id) ? percentileRange(s.score, s.id as PredictorSection) : null;
                      return (
                        <tr key={s.id}>
                          <Td className="font-semibold">{s.id}</Td>
                          <Td className="text-right tabular-nums">{s.attempted}</Td>
                          <Td className="text-right tabular-nums">
                            {s.correct}
                            <span className="block text-[11.5px] text-slate-500">
                              MCQ {s.mcq.correct} · TITA {s.tita.correct}
                            </span>
                          </Td>
                          <Td className="text-right tabular-nums">
                            {s.wrong}
                            <span className="block text-[11.5px] text-slate-500">
                              MCQ {s.mcq.wrong} · TITA {s.tita.wrong}
                            </span>
                          </Td>
                          <Td className="text-right tabular-nums">{s.unattempted}</Td>
                          <Td className="text-right font-semibold tabular-nums">
                            {s.score}
                            <span className="text-[12px] font-normal text-slate-500"> / {s.maxScore}</span>
                          </Td>
                          <Td className="text-[13px]">{range ? describeRange(range) : "–"}</Td>
                        </tr>
                      );
                    })}
                    <tr>
                      <Td className="font-semibold">Total</Td>
                      <Td className="text-right tabular-nums">{result.total.attempted}</Td>
                      <Td className="text-right tabular-nums">{result.total.correct}</Td>
                      <Td className="text-right tabular-nums">{result.total.wrong}</Td>
                      <Td className="text-right tabular-nums">{result.total.unattempted}</Td>
                      <Td className="text-right text-[16px] font-semibold tabular-nums text-[#2F43F2]">{result.total.score}</Td>
                      <Td className="text-[13px] font-semibold">{overall ? describeRange(overall) : "–"}</Td>
                    </tr>
                  </tbody>
                </TableWrap>
                <p className="mt-2 text-[12.5px] leading-5 text-slate-500">
                  Scored against the provisional answer key in your response sheet. The final key can change after
                  objections. Estimated percentiles use CAT 2024–25 scorecard data (see the{" "}
                  <Link to={MBA_PATHS.percentilePredictor} className="underline">
                    percentile predictor
                  </Link>
                  ); your official percentile comes with the result{resultDate ? `, ${resultDate}` : ""}.
                </p>
                {result.notes.map((n) => (
                  <p key={n} className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-[12.5px] text-amber-900">
                    {n}
                  </p>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  to={MBA_PATHS.callPredictor}
                  onClick={() => trackEvent("cat_answer_key_click", { cta: "score_sheet_call_predictor" })}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2F43F2] px-5 py-3 text-[14px] font-semibold text-white hover:bg-[#2335d0]"
                >
                  See which IIMs could call you
                </Link>
                <a
                  href={whatsappShareUrl(shareText(result, year), absoluteUrl("/cat-score-calculator"))}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("share", { method: "whatsapp", content_type: "tool_result", item_id: "cat_score_sheet" })}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-[14px] font-semibold text-slate-800 hover:border-[#2F43F2] hover:text-[#2F43F2]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden />
                  Share on WhatsApp
                </a>
              </div>

              <div className="mt-6 space-y-3">
                <h3 className="font-[Poppins] text-[16px] font-semibold">Every answer, checked</h3>
                {result.sections.map((s) => {
                  const qs = result.questions.filter((q) => q.section === s.id);
                  return (
                    <details key={s.id} className="group rounded-2xl border border-slate-200 bg-white">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4">
                        <span className="font-[Poppins] text-[15px] font-semibold">
                          {s.id}{" "}
                          <span className="text-[13px] font-normal text-slate-500">
                            · {s.correct} correct, {s.wrong} wrong, {s.unattempted} not answered
                          </span>
                        </span>
                        <ChevronDown className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-open:rotate-180" aria-hidden />
                      </summary>
                      <div className="overflow-x-auto border-t border-slate-100">
                        <table className="w-full min-w-[480px] text-left text-[13px]">
                          <caption className="sr-only">{s.id}: your answer and the answer key for each question</caption>
                          <thead className="bg-slate-50 text-[11.5px] uppercase tracking-wide text-slate-500">
                            <tr>
                              <th className="px-4 py-2 font-semibold">Q</th>
                              <th className="px-4 py-2 font-semibold">Type</th>
                              <th className="px-4 py-2 font-semibold">Your answer</th>
                              <th className="px-4 py-2 font-semibold">Answer key</th>
                              <th className="px-4 py-2 font-semibold">Result</th>
                            </tr>
                          </thead>
                          <tbody>
                            {qs.map((q) => {
                              const ui = STATUS_UI[q.status];
                              return (
                                <tr key={`${q.section}-${q.number}`} className="border-t border-slate-100">
                                  <td className="px-4 py-2 font-medium tabular-nums">{q.number}</td>
                                  <td className="px-4 py-2 text-slate-600">{q.type}</td>
                                  <td className="px-4 py-2 tabular-nums">{q.response ?? "–"}</td>
                                  <td className="px-4 py-2 tabular-nums">{q.key ?? "–"}</td>
                                  <td className={`px-4 py-2 font-medium ${ui.cls}`}>
                                    <span className="inline-flex items-center gap-1">
                                      <ui.Icon className="h-3.5 w-3.5" aria-hidden />
                                      {ui.label}
                                      {q.status !== "no_key" && <span className="tabular-nums"> ({signedMarks(q.marks)})</span>}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </details>
                  );
                })}
              </div>
            </Section>
          </LoginGate>
          {signedIn && (
            <QuickLeadForm
              intent={`CAT score from response sheet: ${result.total.score}/${result.total.maxScore}`}
              course="MBA"
              exam="CAT"
              formId="cat_score_sheet_result"
              heading="Get your score reviewed and a college plan from an MBA counsellor"
              subheading="A ProCounsel MBA counsellor can go through your score, academics and work experience and tell you which IIMs and other colleges to target. Free call."
            />
          )}
        </div>
      )}
    </>
  );
}
