import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchAbroadUniversities, fetchAbroadUniversity } from "@/api/abroadUniversities";
import { ABROAD_UNIVERSITIES, type AbroadCountryId } from "@/data/abroadUniversities";
import {
  mergeDetail,
  mergeSummaries,
  type AbroadUniversityDetailView,
  type AbroadUniversityView,
} from "@/lib/abroadUniversityView";

/**
 * The university pages read the abroad-universities API (photos, rankings,
 * facts) and fall back to the bundled list whenever it fails or comes back
 * empty. The bundled list renders first, so the page is never empty, the
 * prerendered HTML has every university, and the API only adds to it.
 */

const STALE = 5 * 60_000;

export function useAbroadUniversities(country?: AbroadCountryId): {
  universities: AbroadUniversityView[];
  source: "api" | "static";
} {
  const statics = useMemo(
    () => (country ? ABROAD_UNIVERSITIES.filter((u) => u.country === country) : ABROAD_UNIVERSITIES),
    [country],
  );
  const { data } = useQuery({
    queryKey: ["abroad-universities", country ?? "all"],
    queryFn: ({ signal }) => fetchAbroadUniversities(country, signal),
    staleTime: STALE,
  });
  return useMemo(() => {
    const merged = data && data.length ? mergeSummaries(data, statics) : [];
    return merged.length ? { universities: merged, source: "api" } : { universities: statics, source: "static" };
  }, [data, statics]);
}

export function useAbroadUniversity(
  country: AbroadCountryId,
  slug: string,
): { university: AbroadUniversityDetailView | null; loading: boolean; notFound: boolean } {
  const staticU = useMemo(
    () => ABROAD_UNIVERSITIES.find((u) => u.country === country && u.slug === slug),
    [country, slug],
  );
  const { data, isPending, isError } = useQuery({
    queryKey: ["abroad-university", country, slug],
    queryFn: ({ signal }) => fetchAbroadUniversity(slug, country, signal),
    staleTime: STALE,
  });
  const university = useMemo(() => mergeDetail(isError ? null : data, staticU), [data, isError, staticU]);
  return {
    university,
    loading: !university && isPending,
    notFound: !university && !isPending,
  };
}
