/** Types for freeMockRoutes.mjs (plain JS so the Node build scripts can import it too). */
export type FreeMockSlug = "jee-main" | "neet-ug";
/** One published paper of an exam's free mocks: its API paper id and its label on the page. */
export interface FreeMockPaper {
  paperId: string;
  /** "Mock 01" */
  label: string;
}
export interface FreeMockPage {
  slug: FreeMockSlug;
  path: string;
  examId: string;
  /** Shown in this order, oldest first. */
  papers: readonly FreeMockPaper[];
}
export declare const FREE_MOCK_TESTS_PATH: "/free-mock-tests";
export declare const FREE_MOCK_PAGES: readonly FreeMockPage[];
export declare const FREE_MOCK_ROUTES: readonly string[];
export declare const MOCK_PLAYER_PREFIX: "/mock-test";
export declare function mockTestPath(testId: string): string;
export declare function mockResultPath(attemptId: string): string;
export declare function freeMockPagePath(examId: string | null | undefined): string;
