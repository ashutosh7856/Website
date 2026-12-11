/**
 * Exams (other than CAT) with PUBLISHED ProCounsel mocks in the student app, and how many
 * full-length mocks each has. The list lives in src/lib/mbaRoutes.mjs (PUBLISHED_MOCKS) so the
 * prerender and sitemap see it too; update it there when a paper is published in the Admin
 * panel ("MBA Content"). Only then does /mba-entrance-exams/<exam> show its "Practise <exam>"
 * link and /free-<exam>-mock-test get published.
 */
export { PUBLISHED_MOCKS as PRACTICE_READY_EXAMS } from "@/lib/mbaRoutes.mjs";
