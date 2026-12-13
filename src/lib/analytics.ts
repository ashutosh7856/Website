/**
 * One typed entry point for product analytics: `trackEvent(name, params)`.
 *
 * - Always pushes `{ event: name, ...params }` to `window.dataLayer`, the shape the
 *   existing custom events use (quick_lead_submitted, predictor_share_whatsapp), so
 *   GTM / the Google Ads tag in index.html can pick it up with no code change.
 * - When `VITE_GA4_MEASUREMENT_ID` is set (optional) the GA4 property is configured
 *   once on the existing gtag.js loader and every event is also sent to it with
 *   `gtag("event", …, { send_to })` — GA4 recommended names where they fit.
 * - A no-op during SSR and the build-time prerender (headless Chrome), and it never
 *   throws: analytics must never break a page.
 *
 * Params are counts, ids and buckets only — never names, phone numbers, emails or
 * free text a student typed.
 */

type Param = string | number | boolean | undefined;
export type EventParams = Record<string, Param>;

/** Every event the app sends, with its params. Add new ones here so names stay consistent. */
export interface AnalyticsEvents {
  generate_lead: { form_id: string; page_path: string; course?: string; exam?: string; lead_source?: string };
  share: { method: "whatsapp" | "copy_link" | "whatsapp_parents" | "story_image"; content_type: string; item_id: string };
  partner_apply_click: { college: string; programme: string };
  /** A partner college's Apply button opened the short application form. */
  partner_apply_open: { college: string; programme: string; location: string };
  /** A WhatsApp, phone or email link was clicked (B11). */
  contact_click: { method: "whatsapp" | "phone" | "email"; page_path: string; location: string };
  partner_widget_click: { college: string; page: string; target: "apply_link" | "college_page" };
  /** /colleges search: a popular-search chip, a submitted search, or a suggestion opened (college = "mba:<slug>" / "dir:<id>"). */
  college_search: { action: "quick_search" | "submit" | "suggestion"; query: string; college?: string };
  /** Header / home search: a result opened (category = college, exam, course, admission, counsellor, or "see_all"), or a popular search used. */
  site_search: { action: "open" | "popular" | "see_all"; query: string; category?: string; url?: string; position?: number };
  /** The "We help you get admission" strip at the top of a predictor page was shown. */
  predictor_partner_strip_view: { exam: string; page: string; colleges: number; placement?: "strip" | "hero" };
  /** A click in that strip: a college's Apply, its page, "See all", or the free counselling call. */
  predictor_partner_strip_click: {
    exam: string;
    page: string;
    college: string;
    target: "apply" | "college_page" | "see_all" | "counselling";
    /** Which block: the strip on an exam guide, or the card in a predictor's hero. */
    placement?: "strip" | "hero";
  };
  /** "Apply with us" on a study-abroad university card or page opened the enquiry form. */
  abroad_university_apply_open: { university: string; country: string; location: "card" | "detail" | "detail_bar" };
  home_exam_selected: { exam: string; location: string };
  home_tool_click: { exam: string; tool: string; location: string };
  home_quick_check: { exam: string; has_score: boolean };
  home_daily_question: { exam: string; correct: boolean };
  home_readiness_check: { band: string };
  cat_score_calculated: { score_bucket: string; mode?: "manual" | "response_sheet" };
  cat_score_sheet_submitted: Record<string, never>;
  cat_score_sheet_failed: Record<string, never>;
  cat_answer_key_click: { cta: string };
  /** The JEE Main marks vs percentile calculator gave an estimate (marks in 20-mark buckets). */
  jee_percentile_calculated: { marks_bucket: string };
  /** The JEE Main score calculator gave a total out of 300 (in 20-mark buckets, or "below 0"). */
  jee_score_calculated: { total_bucket: string };
  /** The shift-wise JEE Main percentile predictor gave an estimate (shift key or "overall", marks in 20-mark buckets or "below 0"). */
  jee_shift_percentile_calculated: { shift: string; marks_bucket: string };
  /** JEE rank / college predictor: a prediction was asked for. */
  jee_predictor_submitted: { tool: "rank" | "college"; input: "marks" | "percentile" };
  /** A result was shown: the server's answer, or the in-browser rank estimate when the server didn't answer. */
  jee_predictor_result: { tool: "rank" | "college"; path: "server" | "estimate"; results?: number };
  /** No answer: the server failed (path=server; the estimate may still follow), or no estimate was possible either (path=estimate). */
  jee_predictor_error: { tool: "rank" | "college"; path: "server" | "estimate" };
  login_gate: { tool: string; action: "shown" | "login_click" };
  mba_college_predictor_used: { tool: string; percentile_bucket?: string; results?: number };
  /** A filter on an "MBA colleges at N percentile" page was changed or cleared (value = the band id or state). */
  mba_percentile_filter: { percentile: number; filter: "type" | "fee" | "salary" | "state" | "clear"; value: string; results: number };
  free_mock_cta_click: { location: string; cta: string; logged_in: boolean; test?: string };
  /** A logged-in non-MBA account hit an MBA-only tool: shown / switched / asked for a call. */
  mba_switch_prompt: { location: string; tool: string; role: string; action: "shown" | "switched" | "counsellor" | "failed" };
  sign_up: { method: string; role: string };
  login: { method: string; role: string };
  mba_onboarding_complete: { current_level: string; weekly_hours: number };
  mba_first_practice_answer: { section?: string };
  mba_mock_started: { test_kind: string; sections: string };
  mba_mock_submitted: { test_kind: string; sections: string; score_bucket: string };
  mba_daily_challenge_done: { questions: number };
  mba_planner_task_completed: { task_type: string };
  mba_shortlist_add: { location: string };
  mba_counsellor_request: { topic: string };
  mba_gdpi_session_done: { kind: string };
  mba_ai_hint_used: { level: string };
  mba_ai_coach_message: { coach: string };
  mba_ai_plan_explained: { week: string };
  mba_syllabus_completed: { section: string };
  /** Post-exam dashboard: the student entered their CAT percentiles (no values sent, only how many sections). */
  mba_cat_result_entered: { sections: number };
  mba_counsellor_card_open: { phase: string; topic: string };
  mba_tmay_drafted: { kind: string };
}

/**
 * Google Ads conversion for an MBA lead ("AW-…/label"). The only label in the codebase is the
 * study-abroad one (StudyAbroadLeadForm); MBA needs its own conversion action.
 * TODO(co-founder): create an "MBA lead" conversion action in Google Ads and paste its send_to here.
 */
export const MBA_LEAD_ADS_CONVERSION_SEND_TO: string | null = null;

type GtagWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  __pcGa4Configured?: boolean;
};

// VITE_GA4_MEASUREMENT_ID wins. Otherwise use the Firebase project's measurement
// id: Firebase Analytics is a GA4 property, and the site already ships that id
// (but never initialised Firebase Analytics), so events had nowhere to land.
const firebaseGa4 = ((import.meta.env.VITE_FIREBASE_MEASUREMENT_ID as string | undefined) ?? "").trim();
const GA4_ID =
  ((import.meta.env.VITE_GA4_MEASUREMENT_ID as string | undefined) ?? "").trim() ||
  (/^G-[A-Z0-9]+$/.test(firebaseGa4) ? firebaseGa4 : "");

function analyticsWindow(): GtagWindow | null {
  if (typeof window === "undefined" || typeof navigator === "undefined") return null;
  // react-snap / Puppeteer prerender: never record build-time "visits".
  if (navigator.webdriver || /HeadlessChrome|ReactSnap|Prerender/i.test(navigator.userAgent)) return null;
  return window as GtagWindow;
}

/** Configure the GA4 property on the gtag.js loader (once). Safe to call repeatedly. */
export function initAnalytics(): void {
  try {
    const w = analyticsWindow();
    if (!w || !GA4_ID || w.__pcGa4Configured || typeof w.gtag !== "function") return;
    w.gtag("config", GA4_ID);
    w.__pcGa4Configured = true;
  } catch {
    // analytics must never break the page
  }
}

function clean(params: EventParams): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) if (value !== undefined) out[key] = value;
  return out;
}

export function trackEvent<K extends keyof AnalyticsEvents>(name: K, params: AnalyticsEvents[K]): void {
  try {
    const w = analyticsWindow();
    if (!w) return;
    const payload = clean(params as EventParams);
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ event: name, ...payload });
    if (GA4_ID && typeof w.gtag === "function") {
      initAnalytics();
      w.gtag("event", name, { ...payload, send_to: GA4_ID });
    }
  } catch {
    // analytics must never break the page
  }
}

/** Google Ads conversion (only after the backend accepted the lead). No-op until the label is set. */
export function trackAdsConversion(sendTo: string | null): void {
  try {
    const w = analyticsWindow();
    if (!w || !sendTo || typeof w.gtag !== "function") return;
    w.gtag("event", "conversion", { send_to: sendTo, value: 1.0, currency: "INR" });
  } catch {
    // analytics must never break the page
  }
}

/** Fire `name` at most once per key on this device (e.g. a student's first practice answer). */
export function trackOnce<K extends keyof AnalyticsEvents>(key: string, name: K, params: AnalyticsEvents[K]): void {
  try {
    const storageKey = `pc_once_${name}_${key}`;
    if (typeof localStorage === "undefined" || localStorage.getItem(storageKey)) return;
    localStorage.setItem(storageKey, "1");
  } catch {
    return;
  }
  trackEvent(name, params);
}

/** Coarse bucket for a score/percentage so no exact result is sent: "<0", "0-9", "10-19", … */
export function bucket(value: number | null | undefined, size = 10): string {
  if (value == null || !Number.isFinite(value)) return "unknown";
  if (value < 0) return "<0";
  const low = Math.floor(value / size) * size;
  return `${low}-${low + size - 1}`;
}
