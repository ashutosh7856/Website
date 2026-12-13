/**
 * Free mock tests for JEE Main and NEET UG (procounsel-neet-api: exams "jee-main" / "neet-ug",
 * papers pc-jee-main-mock-01 to -03 / pc-neet-ug-mock-01 and -02). Plain JS so scripts/site-routes.mjs
 * (Node) can prerender and list the same public pages the app routes. Each exam page lists its
 * papers in order; a new paper published in the API is shown once it is added here and in
 * src/content/freeMocks.ts.
 *
 * Public, prerendered: FREE_MOCK_TESTS_PATH and each exam's page.
 * Signed-in only, never indexed: the player /mock-test/<testId> and /mock-test/result/<attemptId>.
 */
export const FREE_MOCK_TESTS_PATH = "/free-mock-tests";

export const FREE_MOCK_PAGES = Object.freeze([
  {
    slug: "jee-main",
    path: "/free-jee-main-mock-test",
    examId: "jee-main",
    papers: [
      { paperId: "pc-jee-main-mock-01", label: "Mock 01" },
      { paperId: "pc-jee-main-mock-02", label: "Mock 02" },
      { paperId: "pc-jee-main-mock-03", label: "Mock 03" },
    ],
  },
  {
    slug: "neet-ug",
    path: "/free-neet-mock-test",
    examId: "neet-ug",
    papers: [
      { paperId: "pc-neet-ug-mock-01", label: "Mock 01" },
      { paperId: "pc-neet-ug-mock-02", label: "Mock 02" },
    ],
  },
]);

export const FREE_MOCK_ROUTES = Object.freeze([FREE_MOCK_TESTS_PATH, ...FREE_MOCK_PAGES.map((p) => p.path)]);

export const MOCK_PLAYER_PREFIX = "/mock-test";

/** "/mock-test/<testId>": the full-screen player (login required). */
export function mockTestPath(testId) {
  return `${MOCK_PLAYER_PREFIX}/${testId}`;
}

/** "/mock-test/result/<attemptId>" */
export function mockResultPath(attemptId) {
  return `${MOCK_PLAYER_PREFIX}/result/${attemptId}`;
}

/** The public page of the exam a free-mock test or attempt belongs to (e.g. after a result). */
export function freeMockPagePath(examId) {
  return FREE_MOCK_PAGES.find((p) => p.examId === examId)?.path ?? FREE_MOCK_TESTS_PATH;
}
