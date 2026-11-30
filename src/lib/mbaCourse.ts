/** Role the Java backend returns for users whose interestedCourse is "mba". */
export const MBA_STUDENT_ROLE = "mbaStudent" as const;

/** Mirrors the backend check (`"mba".equalsIgnoreCase(interestedCourse)`). */
export const isMbaCourse = (courseName: string | null | undefined): boolean =>
  (courseName ?? "").trim().toLowerCase() === "mba";

const INTENDED_COURSE_KEY = "pc:intendedCourse";

/**
 * "Start free CAT prep" on the public MBA pages opens the normal login. A new
 * user then lands on the onboarding course grid; this remembers that they came
 * for MBA so the grid can start with that tile selected. Session-scoped and
 * best-effort: storage failures just mean nothing is preselected.
 */
export function rememberIntendedCourse(courseName: string): void {
  try {
    sessionStorage.setItem(INTENDED_COURSE_KEY, courseName);
  } catch {
    /* storage unavailable */
  }
}

/** The remembered course, if any. Pure read, so it is safe in a state initialiser. */
export function readIntendedCourse(): string | null {
  try {
    return sessionStorage.getItem(INTENDED_COURSE_KEY);
  } catch {
    return null;
  }
}

export function forgetIntendedCourse(): void {
  try {
    sessionStorage.removeItem(INTENDED_COURSE_KEY);
  } catch {
    /* storage unavailable */
  }
}

/**
 * Where to go after MBA onboarding: the MBA page the student was heading for
 * (MbaStudentLayout passes it as location state "from"), else the dashboard.
 */
export function onboardingNext(state: unknown): string {
  const from = (state as { from?: unknown } | null)?.from;
  return typeof from === "string" && from.startsWith("/mba/") && !from.startsWith("/mba/onboarding")
    ? from
    : "/mba/dashboard";
}

/** The free predictors outside the MBA section; their results also need a login. */
const OPEN_TOOL_PATHS = [
  "/jee-rank-predictor",
  "/jee-college-predictor",
  "/mhtcet-college-predictor",
  "/neet-rank-predictor",
  "/neet-college-predictor",
  "/study-abroad/university-predictor",
];

/**
 * Site pages an MBA student may stay on instead of being sent into the MBA app
 * (/mba/…): the public MBA/CAT pages (/cat-…, /free-cat-…, /mba-…) and the free
 * predictors. Every free tool locks its result behind login, so a student who
 * signs in from a tool's lock must land back on that page with the result open.
 */
export function isMbaStudentOpenPath(pathname: string): boolean {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return (
    path.startsWith("/mba-") ||
    path.startsWith("/cat-") ||
    path.startsWith("/free-cat-") ||
    OPEN_TOOL_PATHS.includes(path)
  );
}

/** Logged-in roles that are students on the main site and can switch their course to MBA themselves. */
export const canSwitchToMba = (role: string | null | undefined): boolean => role === "student" || role === "user";
