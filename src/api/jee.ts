import { NEET_API_URL } from "@/api/neetApiBase";

/**
 * JEE Main rank and college predictor.
 *
 * Served by procounsel-neet-api under /api/v1/jee-main (base URL from
 * VITE_NEET_COUNSELLING_API_URL). The chatbot backend on Cloud Run, which served
 * these first with the same request and response bodies, stays as the backup:
 * it cold-starts and has returned 503 for hours at a time, so it is only asked
 * when the first service doesn't answer.
 *
 * Each request waits at most JEE_REQUEST_TIMEOUT_MS, and a request that gets no
 * answer (timeout, network, 5xx, 404 before the new route is deployed) is retried
 * once on the next service. A rejected input (400/422) is not retried.
 *
 * The college predictor's newer request fields (home state, category rank,
 * institute types, result count) and response fields (full name, type, state,
 * quota, JoSAA year and round) exist only on procounsel-neet-api. The old service
 * is sent the original fields and its answers lack the new ones, so every new
 * field is optional.
 */

const LEGACY_BASE_URL = "https://chatbot-backend-364445951625.asia-south1.run.app";

export const JEE_REQUEST_TIMEOUT_MS = 12_000;

interface Endpoint {
  url: string;
  /** The old Cloud Run service: it knows only the original request fields. */
  legacy: boolean;
}

/** Where each endpoint is asked, in order. Always two attempts: one retry after a cold start. */
function endpoints(path: string): Endpoint[] {
  const legacy = { url: `${LEGACY_BASE_URL}/jee-main/${path}`, legacy: true };
  return NEET_API_URL ? [{ url: `${NEET_API_URL}/api/v1/jee-main/${path}`, legacy: false }, legacy] : [legacy, legacy];
}

/** One request's outcome when it failed: the HTTP status (none for timeout/network) and the body's `detail`. */
class AttemptError extends Error {
  readonly status: number | null;
  readonly detail: unknown;

  constructor(status: number | null, detail: unknown) {
    super(status === null ? "No answer" : `HTTP ${status}`);
    this.status = status;
    this.detail = detail;
  }
}

function isRetryable(error: unknown): boolean {
  if (!(error instanceof AttemptError)) return true;
  const { status } = error;
  return status === null || status >= 500 || status === 404 || status === 429;
}

function toError(error: unknown, fallback: string): Error {
  const detail = error instanceof AttemptError ? error.detail : undefined;
  if (Array.isArray(detail) && detail.length > 0) {
    return new Error(detail.map((err: { msg?: string }) => err.msg || "Validation error").join(", "));
  }
  if (typeof detail === "string" && detail) return new Error(detail);
  return new Error(fallback);
}

/**
 * Plain `fetch` with an AbortController timeout (rather than axios): the same
 * code path in the browser and in tests, where `fetch` is stubbed.
 */
async function postOnce<T>(url: string, body: unknown): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), JEE_REQUEST_TIMEOUT_MS);
  let response: Response;
  let data: unknown;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    data = await response.json().catch(() => undefined);
  } catch {
    throw new AttemptError(null, undefined);
  } finally {
    clearTimeout(timer);
  }
  if (!response.ok) {
    throw new AttemptError(response.status, (data as { detail?: unknown } | undefined)?.detail);
  }
  if (data === undefined) throw new AttemptError(null, undefined);
  return data as T;
}

/**
 * `legacyBody`, when given, is what the old service is sent instead of `body`
 * (it predates the newer request fields).
 */
async function postWithRetry<T>(path: string, body: unknown, fallbackMessage: string, legacyBody: unknown = body): Promise<T> {
  let lastError: unknown;
  for (const { url, legacy } of endpoints(path)) {
    try {
      return await postOnce<T>(url, legacy ? legacyBody : body);
    } catch (error) {
      lastError = error;
      if (!isRetryable(error)) break;
    }
  }
  throw toError(lastError, fallbackMessage);
}

export interface JEERankPredictionRequest {
  marks: number;
  shift_level: string;
}

export interface JEERankPredictionResponse {
  marks: number;
  shift_level: string;
  percentile_range: [number | null, number | null];
  estimated_rank: number;
  rank_range: [number | null, number | null];
  confidence: string;
}

export function predictJEERank(data: JEERankPredictionRequest): Promise<JEERankPredictionResponse> {
  return postWithRetry<JEERankPredictionResponse>("predict-rank", data, "Failed to predict rank");
}

export type JEEInstituteType = "NIT" | "IIIT" | "GFTI";

export interface JEECollegePredictionRequest {
  marks?: number;
  percentile?: number;
  shift_level: string;
  category: string;
  /** OS / HS / AI. The new service ignores it when `home_state` is set. */
  quota: string;
  pool: string;
  /** One of JEE_HOME_STATES. New service only. */
  home_state?: string;
  /** Category (or PwD) rank, compared with category seats' closing ranks. New service only. */
  category_rank?: number;
  /** Default: all three. New service only. */
  institute_types?: JEEInstituteType[];
  /** 1-50, default 30. New service only (the old one returns 10). */
  top_n?: number;
}

/** Request fields only procounsel-neet-api understands; the old service is sent the rest. */
const NEW_ONLY_FIELDS = ["home_state", "category_rank", "institute_types", "top_n"] as const;

export interface College {
  /** Full name, e.g. "National Institute of Technology Calicut". Not sent by the old service. */
  institute?: string;
  institute_short: string;
  institute_type?: JEEInstituteType;
  state?: string;
  program_name: string[];
  closing_rank: number;
  /** OPEN, OBC-NCL, ... (the seat the closing rank belongs to). */
  seat_type?: string;
  /** HS, OS, AI, or GO / JK / LA (home-state quotas at NIT Goa and NIT Srinagar). */
  quota?: string;
  /** "Gender-Neutral" or "Female-only (including Supernumerary)". */
  gender?: string;
  chance: string;
}

export interface JEECollegePredictionResponse {
  estimated_rank: number;
  /** JoSAA year and round the closing ranks come from. Not sent by the old service. */
  year?: number;
  round?: number;
  home_state?: string | null;
  colleges: College[];
}

/** How many colleges the page asks for (the service allows up to 50). */
export const JEE_COLLEGE_TOP_N = 30;

/**
 * The values `home_state` accepts: the 36 states and union territories as JoSAA
 * names them (GET /api/v1/jee-main/states). Bundled so the form never waits on a request.
 */
export const JEE_HOME_STATES = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;

/**
 * The form's labels -> the JoSAA codes the predict-colleges data is keyed on (category GEN,
 * OBC-NCL, GEN-EWS, SC, ST; quota OS for other-state / all-India seats, HS for home-state seats;
 * pool GENDER-NEUTRAL / FEMALE-ONLY, matched case-insensitively). Both services filter by exact
 * code: an unknown category falls back to GEN rows and an unknown quota is not applied at all.
 * Codes already in this form pass through unchanged.
 */
const CATEGORY_CODES: Record<string, string> = {
  GENERAL: "GEN",
  GEN: "GEN",
  OPEN: "GEN",
  OBC: "OBC-NCL",
  "OBC-NCL": "OBC-NCL",
  EWS: "GEN-EWS",
  "GEN-EWS": "GEN-EWS",
  SC: "SC",
  ST: "ST",
};

const QUOTA_CODES: Record<string, string> = {
  "ALL INDIA": "OS",
  "OTHER STATE": "OS",
  OS: "OS",
  "HOME STATE": "HS",
  HS: "HS",
};

const POOL_CODES: Record<string, string> = {
  "GENDER-NEUTRAL": "GENDER-NEUTRAL",
  "FEMALE-ONLY": "FEMALE-ONLY",
};

function toCode(table: Record<string, string>, value: string): string {
  const key = value.trim().toUpperCase();
  return table[key] ?? key;
}

/** The request as the services expect it: category, quota and pool as JoSAA codes. */
export function toCollegeRequestBody(data: JEECollegePredictionRequest): JEECollegePredictionRequest {
  return {
    ...data,
    category: toCode(CATEGORY_CODES, data.category),
    quota: toCode(QUOTA_CODES, data.quota),
    pool: toCode(POOL_CODES, data.pool),
  };
}

/** The body for the old service: the original fields only. */
export function toLegacyCollegeRequestBody(data: JEECollegePredictionRequest): JEECollegePredictionRequest {
  const body = toCollegeRequestBody(data);
  for (const field of NEW_ONLY_FIELDS) delete body[field];
  return body;
}

export function predictJEEColleges(data: JEECollegePredictionRequest): Promise<JEECollegePredictionResponse> {
  return postWithRetry<JEECollegePredictionResponse>(
    "predict-colleges",
    toCollegeRequestBody(data),
    "Failed to predict colleges",
    toLegacyCollegeRequestBody(data),
  );
}
