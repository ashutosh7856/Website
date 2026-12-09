/** Types for examGuideRoutes.mjs (plain JS so the Node build scripts can import it too). */
export type ExamGuideSlug = "neet-ug" | "jee-main" | "jee-advanced" | "mht-cet" | "clat" | "mh-cet-law" | "cuet-ug" | "cuet-pg";
export declare const EXAMS_HUB_PATH: "/exams";
export declare const EXAM_GUIDE_SLUGS: readonly ExamGuideSlug[];
export declare function examGuidePath(slug: ExamGuideSlug): string;
export declare const EXAM_GUIDE_ROUTES: readonly string[];
