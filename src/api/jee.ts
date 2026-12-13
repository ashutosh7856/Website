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
 */

const LEGACY_BASE_URL = "https://chatbot-backend-364445951625.asia-south1.run.app";

export const JEE_REQUEST_TIMEOUT_MS = 12_000;

/** Where each endpoint is asked, in order. Always two attempts: one retry after a cold start. */
function endpoints(path: string): string[] {
  const legacy = `${LEGACY_BASE_URL}/jee-main/${path}`;
  return NEET_API_URL ? [`${NEET_API_URL}/api/v1/jee-main/${path}`, legacy] : [legacy, legacy];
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

async function postWithRetry<T>(path: string, body: unknown, fallbackMessage: string): Promise<T> {
  let lastError: unknown;
  for (const url of endpoints(path)) {
    try {
      return await postOnce<T>(url, body);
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

export interface JEECollegePredictionRequest {
  marks?: number;
  percentile?: number;
  shift_level: string;
  category: string;
  quota: string;
  pool: string;
}

export interface College {
  institute_short: string;
  program_name: string[];
  closing_rank: number;
  chance: string;
}

export interface JEECollegePredictionResponse {
  estimated_rank: number;
  colleges: College[];
}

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

export function predictJEEColleges(data: JEECollegePredictionRequest): Promise<JEECollegePredictionResponse> {
  return postWithRetry<JEECollegePredictionResponse>("predict-colleges", toCollegeRequestBody(data), "Failed to predict colleges");
}
