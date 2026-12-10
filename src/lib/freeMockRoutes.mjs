/**
 * Free mock tests for JEE Main and NEET UG (procounsel-neet-api: exams "jee-main" / "neet-ug",
 * papers pc-jee-main-mock-01 / pc-neet-ug-mock-01). Plain JS so scripts/site-routes.mjs (Node)
 * can prerender and list the same public pages the app routes.
 *
 * Public, prerendered: FREE_MOCK_TESTS_PATH and each exam's page.
 * Signed-in only, never indexed: the player /mock-test/<testId> and /mock-test/result/<attemptId>.
 */
export const FREE_MOCK_TESTS_PATH = "/free-mock-tests";

export const FREE_MOCK_PAGES = Object.freeze([
  { slug: "jee-main", path: "/free-jee-main-mock-test", examId: "jee-main", paperId: "pc-jee-main-mock-01" },
  { slug: "neet-ug", path: "/free-neet-mock-test", examId: "neet-ug", paperId: "pc-neet-ug-mock-01" },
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
