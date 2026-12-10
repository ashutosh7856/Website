/** Types for abroad-universities.mjs (plain JS for the Node build scripts; tests import it). */
export declare const ABROAD_DATA_DIR: string;
export declare const ABROAD_INDEXABLE_PATH: string;
export declare function abroadUniversityPath(country: string, slug: string): string;
export declare function isIndexableDetail(
  detail: { description?: string | null; ranking?: unknown; tuitionUsdApprox?: number | null } | null | undefined,
): boolean;
export declare function readStaticAbroadUniversities(root?: string): { slug: string; country: string; name: string }[];
export declare function abroadUniversityRoutes(root?: string): string[];
export declare function indexableAbroadUniversityRoutes(root?: string): string[];
