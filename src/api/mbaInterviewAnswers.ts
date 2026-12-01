import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { procounselApi } from "@/api/procounselApi";
import { mbaStatus } from "@/api/mba";

/**
 * "Tell me about yourself" / "Why MBA" builder — client for procounsel-neet-api
 * `/api/v1/mba/me/interview-answers*`. Contract: docs/mba-api.md
 * "Interview answers". All endpoints are 🔒 mbaStudent.
 */

const MBA = "/mba";

export type AnswerKind = "tmay" | "why_mba";
export type LengthStatus = "short" | "ok" | "long";

export interface AnswerVersion {
  id: string;
  text: string;
  source: "ai" | "edited";
  basedOn: string | null;
  length: { words: number; estimatedSeconds: number; status: LengthStatus };
  /** [bracketed] gaps the student still has to fill in. */
  placeholders: string[];
  createdAt: string;
}

export interface Rehearsal {
  at: string;
  versionId: string | null;
  durationSeconds: number;
  wordsPerMinute: number;
  fillerCount: number;
  lengthStatus: LengthStatus;
  /** % of the script's words that were said; null without a script. */
  coverage: number | null;
}

export interface AnswerSet {
  kind: AnswerKind;
  label: string;
  notes: string | null;
  /** Newest first. */
  versions: AnswerVersion[];
  /** Newest first. */
  rehearsals: Rehearsal[];
  updatedAt: string | null;
}

export interface LengthGuide {
  wordsPerMinute: number;
  minSeconds: number;
  maxSeconds: number;
}

export interface AnswersResponse {
  items: AnswerSet[];
  lengthGuide: LengthGuide;
  /** Profile 2.0 fields a draft uses; empty = add them in Profile first. */
  profileFieldsUsed: string[];
  /** Daily AI credits left (shared with hints, feedback and the live interview). */
  remainingToday: number;
}

export interface RehearsalResult extends Rehearsal {
  pace: "slow" | "steady" | "fast";
  fillers: { word: string; count: number }[];
  notes: string[];
  /** Returned once, not stored. */
  transcript: string;
}

export const ANSWER_NOTES_MAX = 1500;
export const ANSWER_MIN_CHARS = 20;
export const ANSWER_MAX_CHARS = 3000;

export const interviewAnswersApi = {
  list: () => procounselApi.get<AnswersResponse>(`${MBA}/me/interview-answers`).then((r) => r.data),
  draft: (kind: AnswerKind, notes: string | null) =>
    procounselApi
      // One AI call (30 s timeout + a retry on the server): wait longer than the default.
      .post<{ set: AnswerSet; version: AnswerVersion; remainingToday: number }>(
        `${MBA}/me/interview-answers/${kind}/draft`,
        { notes },
        { timeout: 90_000 },
      )
      .then((r) => r.data),
  saveVersion: (kind: AnswerKind, text: string, basedOn: string | null) =>
    procounselApi
      .post<AnswerSet>(`${MBA}/me/interview-answers/${kind}/versions`, { text, basedOn })
      .then((r) => r.data),
  /** Raw recording as the body; the server transcribes it once and discards the audio. */
  rehearse: (kind: AnswerKind, audio: Blob, durationSeconds: number, versionId: string | null) =>
    procounselApi
      .post<{ rehearsal: RehearsalResult; set: AnswerSet; remainingToday: number }>(
        `${MBA}/me/interview-answers/${kind}/rehearsals`,
        audio,
        {
          params: { durationSeconds: Math.round(durationSeconds * 10) / 10, ...(versionId ? { versionId } : {}) },
          headers: { "Content-Type": audio.type || "audio/webm" },
          timeout: 120_000,
        },
      )
      .then((r) => r.data),
};

export const interviewAnswersKey = ["mba", "interview-answers"] as const;

const retry = (count: number, err: unknown) => {
  const status = mbaStatus(err);
  if (status !== null && status >= 400 && status < 500) return false;
  return count < 1;
};

export const useInterviewAnswers = (enabled = true) =>
  useQuery({ queryKey: interviewAnswersKey, queryFn: interviewAnswersApi.list, retry, enabled, staleTime: 60_000 });

/** Keeps the cached list in step with whatever the server sent back. */
function usePutSet() {
  const qc = useQueryClient();
  return (set: AnswerSet, remainingToday?: number) =>
    qc.setQueryData<AnswersResponse>(interviewAnswersKey, (prev) =>
      prev
        ? {
            ...prev,
            items: prev.items.map((s) => (s.kind === set.kind ? set : s)),
            remainingToday: remainingToday ?? prev.remainingToday,
          }
        : prev,
    );
}

export const useDraftAnswer = () => {
  const put = usePutSet();
  return useMutation({
    mutationFn: ({ kind, notes }: { kind: AnswerKind; notes: string | null }) => interviewAnswersApi.draft(kind, notes),
    onSuccess: (res) => put(res.set, res.remainingToday),
  });
};

export const useSaveAnswerVersion = () => {
  const put = usePutSet();
  return useMutation({
    mutationFn: ({ kind, text, basedOn }: { kind: AnswerKind; text: string; basedOn: string | null }) =>
      interviewAnswersApi.saveVersion(kind, text, basedOn),
    onSuccess: (set) => put(set),
  });
};

export const useRehearseAnswer = () => {
  const put = usePutSet();
  return useMutation({
    mutationFn: ({
      kind,
      audio,
      seconds,
      versionId,
    }: {
      kind: AnswerKind;
      audio: Blob;
      seconds: number;
      versionId: string | null;
    }) => interviewAnswersApi.rehearse(kind, audio, seconds, versionId),
    onSuccess: (res) => put(res.set, res.remainingToday),
  });
};

/** Spoken-length estimate on the client, the same rule as the server's (words ÷ pace). */
export function estimateLength(text: string, guide: LengthGuide): { words: number; seconds: number; status: LengthStatus } {
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const seconds = Math.round((words / guide.wordsPerMinute) * 60);
  return { words, seconds, status: seconds < guide.minSeconds ? "short" : seconds > guide.maxSeconds ? "long" : "ok" };
}

/** [bracketed] gaps, as the server finds them. */
export const findPlaceholders = (text: string) => Array.from(new Set(text.match(/\[[^[\]\n]{2,60}\]/g) ?? []));
