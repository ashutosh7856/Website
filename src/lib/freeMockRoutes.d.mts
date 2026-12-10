/** Types for freeMockRoutes.mjs (plain JS so the Node build scripts can import it too). */
export type FreeMockSlug = "jee-main" | "neet-ug";
export interface FreeMockPage {
  slug: FreeMockSlug;
  path: string;
  examId: string;
  paperId: string;
}
export declare const FREE_MOCK_TESTS_PATH: "/free-mock-tests";
export declare const FREE_MOCK_PAGES: readonly FreeMockPage[];
export declare const FREE_MOCK_ROUTES: readonly string[];
export declare const MOCK_PLAYER_PREFIX: "/mock-test";
export declare function mockTestPath(testId: string): string;
export declare function mockResultPath(attemptId: string): string;
export declare function freeMockPagePath(examId: string | null | undefined): string;
