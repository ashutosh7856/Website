import { useQuery } from "@tanstack/react-query";
import { procounselApi } from "@/api/procounselApi";

/**
 * Answers and worked solutions for the public answer-key pages. The questions
 * ship with the page (src/content/…AnswerKey.ts), the answers never do: they
 * come from procounsel-neet-api only for a logged-in account (contract:
 * procounsel-neet-api/docs/mba-api.md → "Answer keys").
 */
export interface AnswerKey {
  id: string;
  exam: string;
  updated: string | null;
  /** By the page's question id, e.g. "s1-qa-07". */
  answers: Record<string, { answer: string; solution: string }>;
}

export const fetchAnswerKey = (keyId: string) =>
  procounselApi.get<AnswerKey>(`/mba/answer-keys/${encodeURIComponent(keyId)}`).then((r) => r.data);

/** Fetched only once `signedIn` is true, so the prerendered page never holds an answer. */
export function useAnswerKey(keyId: string, signedIn: boolean) {
  return useQuery({
    queryKey: ["answer-key", keyId],
    queryFn: () => fetchAnswerKey(keyId),
    enabled: signedIn,
    staleTime: 5 * 60_000,
    retry: 1,
  });
}
