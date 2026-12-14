import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from "react-router-dom";
import PageLoader from "@/components/ui/PageLoader";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import RoleBasedRoute from "@/components/auth/RoleBasedRoute";
import { Toaster } from 'react-hot-toast';
import RevampLayout from '@/layouts/RevampLayout';
const NotFound = lazy(() => import("@/pages/NotFound"));
const ContactPage = lazy(() => import("@/pages/Contact"));
const PrivacyPolicyPage = lazy(() => import("@/pages/PrivacyPolicy"));
const TermsPage = lazy(() => import("@/pages/Terms"));
const SitemapPage = lazy(() => import("@/pages/Sitemap"));
const CancellationRefundPage = lazy(() => import("@/pages/CancellationRefund"));
const ShippingExchangePage = lazy(() => import("@/pages/ShippingExchange"));
const AddCollegePage = lazy(() => import("@/pages/AddCollege"));
const ExternalPrivacyPage = lazy(() => import("@/pages/external/Privacy"));
const ExternalTermsPage = lazy(() => import("@/pages/external/Terms"));

const SubscriptionPage = lazy(() =>
    import("@/pages/SubscriptionPage").then((module) => ({ default: module.SubscriptionPage }))
);
const RechargeWallet = lazy(() => import('@/pages/RechargeWallet'));
const CounselorDashboard = lazy(() => import('@/pages/CounselorDashboard'));
const LandingPage = lazy(() => import('@/pages/AdityaLandingPage'));
const PromoPage = lazy(() => import('@/pages/PromoPage'));
const TestSeriesPromo = lazy(() => import('@/pages/TestSeriesPromo'));
const ClientProfilePage = lazy(() => import('@/pages/ClientProfilePage'));

const CreateTest = lazy(() =>
    import('@/pages/test/counsellor/CreateTest').then((module) => ({ default: module.CreateTest }))
);
const AddQuestion = lazy(() =>
    import('@/pages/test/counsellor/AddQuestion').then((module) => ({ default: module.AddQuestion }))
);
const TestInfo = lazy(() =>
    import('@/pages/test/user/TestInfo').then((module) => ({ default: module.TestInfo }))
);
const TakeTest = lazy(() =>
    import('@/pages/test/user/TakeTest').then((module) => ({ default: module.TakeTest }))
);
const TestResult = lazy(() =>
    import('@/pages/test/user/TestResult').then((module) => ({ default: module.TestResult }))
);
const TestAnalysisPage = lazy(() =>
    import('@/pages/test/user/TestAnalysisPage').then((module) => ({ default: module.TestAnalysisPage }))
);
const CreateEditTestGroup = lazy(() =>
    import('@/pages/test/counsellor/CreateEditTestGroup').then((module) => ({ default: module.CreateEditTestGroup }))
);
const TestGroupDetails = lazy(() =>
    import('@/pages/test/counsellor/TestGroupDetails').then((module) => ({ default: module.TestGroupDetails }))
);

const CollegeDetailsPageNew = lazy(() => import('@/pages/CollegeDetailsPage'));
const TestGroupCardDetails = lazy(() => import('@/components/Revamp/courses/TestGroupDetails'));
const RevampAbout = lazy(() => import('@/components/Revamp/about/RevampAbout'));
// Lazy like every other page: eager, it put the home page and its data
// (counsellor snapshot, college cards, exam lists) into the entry chunk that
// every page downloads. The prerendered home page lists this chunk as a
// modulepreload, so it costs the home page no extra round trip.
const Admissions = lazy(() => import('@/pages/Revamp/Admissions'));
const ProBuddies = lazy(() => import('@/pages/Revamp/ProBuddies'));
const BlogsPage = lazy(() => import('@/pages/Revamp/BlogsPage'));
const BlogDetailPage = lazy(() => import('@/pages/Revamp/BlogDetailPage'));
const BlogAuthorsPage = lazy(() => import('@/pages/Revamp/BlogAuthorsPage'));
const BlogAuthorProfilePage = lazy(() => import('@/pages/Revamp/BlogAuthorProfilePage'));
const CounsellorsPage = lazy(() => import('@/pages/Revamp/CounsellorsPage'));
const UserProfile = lazy(() => import('@/pages/Revamp/UserProfile'));
const ProBuddyListing = lazy(() => import('@/pages/Revamp/ProBuddyListing'));
const ProBuddyProfilePage = lazy(() => import('@/pages/Revamp/ProBuddyProfilePage'));
const CollegeListing = lazy(() => import('@/pages/Revamp/CollegeListing'));
const CollegesPage = lazy(() => import('@/pages/Revamp/CollegesPage'));
const SchoolStudentLayout = lazy(() => import('@/layouts/SchoolStudentLayout'));
const SchoolStudentDashboard = lazy(() => import('@/pages/SchoolStudentDashboard'));
const SchoolProBuddies = lazy(() => import('@/pages/school/SchoolProBuddies'));
const SchoolGames = lazy(() => import('@/pages/school/SchoolGames'));
const SchoolLeaderboard = lazy(() => import('@/pages/school/SchoolLeaderboard'));
const SchoolProfile = lazy(() => import('@/pages/school/SchoolProfile'));
const SchoolPlay = lazy(() => import('@/pages/school/SchoolPlay'));
const SchoolProBuddyProfile = lazy(() => import('@/pages/school/SchoolProBuddyProfile'));
const MbaStudentLayout = lazy(() => import('@/layouts/MbaStudentLayout'));
const MbaOnboarding = lazy(() => import('@/pages/mba/MbaOnboarding'));
const MbaDashboard = lazy(() => import('@/pages/mba/MbaDashboard'));
const MbaPractice = lazy(() => import('@/pages/mba/MbaPractice'));
const MbaMocks = lazy(() => import('@/pages/mba/MbaMocks'));
const MbaPyq = lazy(() => import('@/pages/mba/MbaPyq'));
const MbaExam = lazy(() => import('@/pages/mba/MbaExam'));
const MbaAttemptRedirect = lazy(() => import('@/pages/mba/MbaAttemptRedirect'));
const MbaResult = lazy(() => import('@/pages/mba/MbaResult'));
const MbaMistakes = lazy(() => import('@/pages/mba/MbaMistakes'));
const MbaDaily = lazy(() => import('@/pages/mba/MbaDaily'));
const MbaProfilePage = lazy(() => import('@/pages/mba/MbaProfile'));
const MbaColleges = lazy(() => import('@/pages/mba/MbaColleges'));
const MbaShortlist = lazy(() => import('@/pages/mba/MbaShortlist'));
const MbaGdpi = lazy(() => import('@/pages/mba/MbaGdpi'));
const MbaGdpiInterview = lazy(() => import('@/pages/mba/MbaGdpiInterview'));
const MbaLiveInterview = lazy(() => import('@/pages/mba/MbaLiveInterview'));
const MbaGdpiWat = lazy(() => import('@/pages/mba/MbaGdpiWat'));
const MbaGdpiTmay = lazy(() => import('@/pages/mba/MbaGdpiTmay'));
const MbaPlanner = lazy(() => import('@/pages/mba/MbaPlanner'));
const MbaLearn = lazy(() => import('@/pages/mba/MbaLearn'));
const MbaCoach = lazy(() => import('@/pages/mba/MbaCoach'));
const MbaInsights = lazy(() => import('@/pages/mba/MbaInsights'));
const MbaBuildTest = lazy(() => import('@/pages/mba/MbaBuildTest'));
const MbaCommunity = lazy(() => import('@/pages/mba/MbaCommunity'));
const MbaQuestionDoubts = lazy(() => import('@/pages/mba/MbaQuestionDoubts'));
const MbaDoubt = lazy(() => import('@/pages/mba/MbaDoubt'));
const MbaHelp = lazy(() => import('@/pages/mba/MbaHelp'));
const MbaCoursePage = lazy(() => import('@/pages/CoursePage')); // existing course detail/purchase page, inside the MBA shell
// Public MBA / CAT pages — prerendered from the build-time snapshot (src/data/mbaSnapshot.ts).
// URL architecture: src/lib/mbaRoutes.mjs and docs/MBA-SEO-BLUEPRINT.md.
const MbaAdmissionGuidePage = lazy(() => import('@/pages/mba-public/MbaAdmissionGuide'));
const CatExamPatternPage = lazy(() => import('@/pages/mba-public/CatExamPattern'));
const CatEligibilityToolPage = lazy(() => import('@/pages/mba-public/CatEligibilityTool'));
const CatScoreCalculatorPage = lazy(() => import('@/pages/mba-public/CatScoreCalculator'));
const FreeCatMockTestPage = lazy(() => import('@/pages/mba-public/FreeCatMockTest'));
const FreeExamMockTestPage = lazy(() => import('@/pages/mba-public/FreeExamMockTest'));
const Cat2026AnswerKeyPage = lazy(() => import('@/pages/mba-public/Cat2026AnswerKey'));
const Snap2026AnswerKeyPage = lazy(() => import('@/pages/mba-public/Snap2026AnswerKey'));
const Cat2026ResultPage = lazy(() => import('@/pages/mba-public/Cat2026Result'));
const Xat2027AnswerKeyPage = lazy(() => import('@/pages/mba-public/Xat2027AnswerKey'));
const IimShortlists2027Page = lazy(() => import('@/pages/mba-public/IimShortlists2027'));
const CatPercentilePredictorPage = lazy(() => import('@/pages/mba-public/CatPercentilePredictor'));
const MbaMockInterviewPage = lazy(() => import('@/pages/mba-public/MbaMockInterview'));
const CatPreviousYearPapersPage = lazy(() => import('@/pages/mba-public/CatPreviousYearPapers'));
const IimCallPredictorPage = lazy(() => import('@/pages/mba-public/IimCallPredictor'));
const IimShortlistingCriteriaPage = lazy(() => import('@/pages/mba-public/IimShortlistingCriteria'));
const CatPercentileOptionsPage = lazy(() => import('@/pages/mba-public/CatPercentileOptions'));
const MbaExamCalendarPage = lazy(() => import('@/pages/mba-public/MbaExamCalendar'));
const IimShortlistingCollegePage = lazy(() => import('@/pages/mba-public/IimShortlistingCollege'));
const IimCutoffsPage = lazy(() => import('@/pages/mba-public/IimCutoffs'));
const MbaCollegeSlugPage = lazy(() => import('@/pages/mba-public/MbaCollegeSlug'));
const CollegeTabPage = lazy(() => import('@/pages/mba-public/CollegeTabPage'));
const MbaCollegesHubPage = lazy(() => import('@/pages/mba-public/MbaCollegesHub'));
const MbaCollegesInCityPage = lazy(() => import('@/pages/mba-public/MbaCollegesInCity'));
const EntranceExamsHubPage = lazy(() => import('@/pages/mba-public/EntranceExamsHub'));
const MbaExamPage = lazy(() => import('@/pages/mba-public/ExamPage'));
const SpecialisationsHubPage = lazy(() => import('@/pages/mba-public/SpecialisationsHub'));
const SpecialisationPage = lazy(() => import('@/pages/mba-public/SpecialisationPage'));
const MbaFeesPlacementsPage = lazy(() => import('@/pages/mba-public/MbaFeesPlacements'));
const MbaGuidePage = lazy(() => import('@/pages/mba-public/MbaGuidePage'));
const MbaResourcesHubPage = lazy(() => import('@/pages/mba-public/MbaResourcesHub'));
const MbaComparePage = lazy(() => import('@/pages/mba-public/MbaCompare'));
const MbaRoiCalculatorPage = lazy(() => import('@/pages/mba-public/MbaRoiCalculator'));
const MbaDeadlinesPage = lazy(() => import('@/pages/mba-public/MbaDeadlines'));
const MbaEligibilityPage = lazy(() => import('@/pages/mba-public/MbaEligibility'));
const MbaCoursesPage = lazy(() => import('@/pages/mba-public/MbaCourses'));
const ProBuddiesRegistration = lazy(() => import('@/pages/Revamp/ProBuddiesRegistration'));
const ProBuddiesDashboard = lazy(() => import('@/pages/Revamp/ProBuddiesDashboard'));
const DeadlinesPage = lazy(() => import('@/pages/Revamp/DeadlinesPage'));
const DeadlineDetailPage = lazy(() => import('@/pages/Revamp/DeadlineDetailPage'));


const RevampCounselorDetailsPage = lazy(() => import('@/pages/Revamp/RevampCounselorDetailsPage'));
const MettleRoute = lazy(() => import('@/pages/MettleRoute'));
const StudentDashboardPage = lazy(() => import('@/pages/StudentDashboardPage'));
const LiveSessionsPage = lazy(() => import('@/pages/LiveSessionsPage'));
const NotificationsPage = lazy(() => import('@/pages/NotificationsPage'));
const JEERankPredictorPage = lazy(() => import('@/pages/JEERankPredictor'));
const JEECollegePredictorPage = lazy(() => import('@/pages/JEECollegePredictor'));
const MHTCETCollegePredictorPage = lazy(() => import('@/pages/MHTCETCollegePredictor'));
// The NEET predictors are served on their existing (ranking) paths by the v2
// pages built on the new API — the primary URLs keep their SEO equity while
// visitors immediately get the upgraded experience.
const NEETRankPredictorPage = lazy(() => import('@/pages/neet/NEETRankPredictorV2'));
const NEETPredictorPage = lazy(() => import('@/pages/neet/NEETPredictor'));
const NEETCutoffAnalyzerPage = lazy(() => import('@/pages/neet/NEETCutoffAnalyzer'));
// NEET directory pages (state-wise counselling authorities + MBBS college list)
const NEETStateCounsellingPage = lazy(() => import('@/pages/neet/NEETStateCounselling'));
const NEETMedicalCollegesPage = lazy(() => import('@/pages/neet/NEETMedicalColleges'));
const PredictorsHubPage = lazy(() => import('@/pages/PredictorsHub'));
const OptionFormFillingPage = lazy(() => import('@/pages/OptionFormFilling'));
const StudyAbroadPage = lazy(() => import('@/pages/StudyAbroad'));
const StudyAbroadPredictorPage = lazy(() => import('@/pages/StudyAbroadPredictor'));
const StudyAbroadUniversitiesPage = lazy(() => import('@/pages/StudyAbroadUniversities'));
const StudyAbroadUniversityPage = lazy(() => import('@/pages/StudyAbroadUniversity'));
const CounsellingHubPage = lazy(() => import('@/pages/counselling/CounsellingHub'));
const ExamsHubPage = lazy(() => import('@/pages/exams/ExamsHub'));
const ExamGuidePage = lazy(() => import('@/pages/exams/ExamGuidePage'));
const JeeMainSyllabusPage = lazy(() => import('@/pages/exams/JeeMainSyllabusPage'));
const JeeMainPyqPage = lazy(() => import('@/pages/exams/JeeMainPyqPage'));
const IndiaCampusesHubPage = lazy(() => import('@/pages/campuses/IndiaCampusesHub'));
const IndiaCampusPage = lazy(() => import('@/pages/campuses/IndiaCampusPage'));
const DubaiCampusesHubPage = lazy(() => import('@/pages/campuses/DubaiCampusesHub'));
const DubaiCampusPage = lazy(() => import('@/pages/campuses/DubaiCampusPage'));
const LawCollegesHubPage = lazy(() => import('@/pages/law/LawCollegesHub'));
const LawCollegePage = lazy(() => import('@/pages/law/LawCollegePage'));
const ClatCutoffPage = lazy(() => import('@/pages/law/ClatCutoffPage'));
const FreeMockTestPage = lazy(() => import('@/pages/free-mocks/FreeMockTestPage'));
const FreeMockTestsHub = lazy(() => import('@/pages/free-mocks/FreeMockTestsHub'));
const FreeMockLayout = lazy(() => import('@/layouts/FreeMockLayout'));
const JeeAdmitCard2027Page = lazy(() => import('@/pages/jee/JeeAdmitCard2027'));
const JeeAnswerKey2027Page = lazy(() => import('@/pages/jee/JeeAnswerKey2027'));
const JeeMarksVsPercentilePage = lazy(() => import('@/pages/jee/JeeMarksVsPercentile'));
const JeeScoreCalculatorPage = lazy(() => import('@/pages/jee/JeeScoreCalculator2027'));
const JeeShiftPercentilePage = lazy(() => import('@/pages/jee/JeeShiftPercentilePredictor'));
const CounsellingCityPage = lazy(() => import('@/pages/counselling/CounsellingCityPage'));
const CounsellingCategoryPage = lazy(() => import('@/pages/counselling/CounsellingCategoryPage'));
// Slugs only — importing them from the page-data modules dragged 166 KB of
// category and exam copy into the eager entry chunk. See lib/counsellingSlugs.
import { COUNSELLING_CATEGORY_SLUGS, COUNSELLING_EXAM_SLUGS } from '@/lib/counsellingSlugs';

export default function AppRoutes() {
    return (
        <>
            <Toaster
                position="top-center"
                toastOptions={{
                    duration: 3000,
                    style: {
                        background: '#363636',
                        color: '#fff',
                        padding: '12px 16px',
                        borderRadius: '8px',
                    },
                    success: {
                        duration: 3000,
                        iconTheme: {
                            primary: '#10b981',
                            secondary: '#fff',
                        },
                    },
                    error: {
                        duration: 4000,
                        iconTheme: {
                            primary: '#ef4444',
                            secondary: '#fff',
                        },
                    },
                }}
            />
            <Suspense fallback={<PageLoader />}>
                <Routes>
                    {/* Standalone pages (no layout) */}
                    <Route path="/privacy1" element={<ExternalPrivacyPage />} />
                    <Route path="/term1" element={<ExternalTermsPage />} />
                    <Route path="/mettle" element={<MettleRoute />} />
                    <Route path='/take-test/:testId' element={<TakeTest />} />
                    <Route path='/t/analysis/:testId/:attemptId' element={<TestAnalysisPage />} />

                    {/* School students (the fifth role) get their own shell, not the
                        site layout with things hidden: no site header, no footer, no
                        chatbot. Deliberately OUTSIDE the RevampLayout subtree — the
                        two are separate apps that happen to share a bundle. */}
                    <Route path="/school-student" element={<SchoolStudentLayout />}>
                        <Route index element={<Navigate to="/school-student/dashboard" replace />} />
                        <Route path="dashboard" element={<SchoolStudentDashboard />} />
                        <Route path="probuddies" element={<SchoolProBuddies />} />
                        {/* Read-only: public endpoints, no booking or calling. */}
                        <Route path="probuddies/:proBuddyId" element={<SchoolProBuddyProfile />} />
                        <Route path="games" element={<SchoolGames />} />
                        <Route path="leaderboard" element={<SchoolLeaderboard />} />
                        <Route path="profile" element={<SchoolProfile />} />
                        {/* Today's game only — a daily game whose future days
                            are reachable is not a daily game. */}
                        <Route path="play" element={<SchoolPlay />} />
                        <Route path="play/:date" element={<SchoolPlay />} />
                        {/* Anything not built yet returns to the dashboard rather
                            than falling through to the site's 404 shell. */}
                        <Route path="*" element={<Navigate to="/school-student/dashboard" replace />} />
                    </Route>

                    {/* MBA students (role "mbaStudent") — same idea as the school
                        shell: their own app, outside RevampLayout. Logged-in only,
                        so never prerendered or listed in the sitemap (those read
                        the STATIC_ROUTES allowlist in scripts/site-routes.mjs). */}
                    {/* Pathless on purpose: the bare /mba is not part of the app — it
                        301s to the public /mba-admission-2027 hub (public/_redirects;
                        the SPA route below does the same). A path="/mba" layout here
                        would also match the bare /mba and win the tie. RevampLayout
                        still sends a signed-in MBA student from /mba to their
                        dashboard, as the old index redirect did. */}
                    <Route element={<MbaStudentLayout />}>
                        <Route path="/mba/onboarding" element={<MbaOnboarding />} />
                        <Route path="/mba/dashboard" element={<MbaDashboard />} />
                        <Route path="/mba/practice" element={<MbaPractice />} />
                        <Route path="/mba/mocks" element={<MbaMocks />} />
                        {/* Test builder: timed drills, weak-topic and mixed sets (run in the mock player). */}
                        <Route path="/mba/mocks/build" element={<MbaBuildTest />} />
                        <Route path="/mba/pyq" element={<MbaPyq />} />
                        {/* Dashboard priority links: forwards to the player or the result. */}
                        <Route path="/mba/mocks/attempts/:attemptId" element={<MbaAttemptRedirect />} />
                        {/* Full-screen player; POST /attempts resumes on reload. */}
                        <Route path="/mba/exam/:testId" element={<MbaExam />} />
                        <Route path="/mba/results/:attemptId" element={<MbaResult />} />
                        <Route path="/mba/mistakes" element={<MbaMistakes />} />
                        <Route path="/mba/daily" element={<MbaDaily />} />
                        <Route path="/mba/insights" element={<MbaInsights />} />
                        <Route path="/mba/community" element={<MbaCommunity />} />
                        <Route path="/mba/community/questions/:questionId" element={<MbaQuestionDoubts />} />
                        <Route path="/mba/community/doubts/:doubtId" element={<MbaDoubt />} />
                        <Route path="/mba/help" element={<MbaHelp />} />
                        <Route path="/mba/planner" element={<MbaPlanner />} />
                        <Route path="/mba/colleges" element={<MbaColleges />} />
                        <Route path="/mba/shortlist" element={<MbaShortlist />} />
                        <Route path="/mba/gdpi" element={<MbaGdpi />} />
                        <Route path="/mba/gdpi/interview" element={<MbaGdpiInterview />} />
                        {/* Live AI interview: follow-up questions from an AI panel, report at the end. */}
                        <Route path="/mba/gdpi/live" element={<MbaLiveInterview />} />
                        <Route path="/mba/gdpi/wat" element={<MbaGdpiWat />} />
                        <Route path="/mba/gdpi/tmay" element={<MbaGdpiTmay />} />
                        <Route path="/mba/learn" element={<MbaLearn />} />
                        <Route path="/mba/coach" element={<MbaCoach />} />
                        <Route path="/mba/learn/:courseId" element={<MbaCoursePage />} />
                        <Route path="/mba/profile" element={<MbaProfilePage />} />
                        <Route path="/mba/*" element={<Navigate to="/mba/dashboard" replace />} />
                    </Route>

                    {/* Free JEE Main / NEET mocks: the MBA player and result for any signed-in student (never indexed). */}
                    <Route element={<FreeMockLayout />}>
                        <Route path="/mock-test/result/:attemptId" element={<MbaResult />} />
                        <Route path="/mock-test/:testId" element={<MbaExam />} />
                    </Route>

                    {/* All pages under RevampLayout */}
                    <Route element={<RevampLayout />}>
                        {/* Core Revamp Pages */}
                        <Route path="/" element={<Admissions />} />
                        <Route path='/admissions' element={<Admissions />} />
                        <Route path='/admissions/blogs' element={<BlogsPage />} />
                        <Route path='/admissions/blogs/:id' element={<BlogDetailPage />} />
                        <Route path='/admissions/blogs/slug/:slug' element={<BlogDetailPage />} />
                        <Route path='/admissions/blog-authors' element={<BlogAuthorsPage />} />
                        <Route path='/admissions/blog-authors/:authorId' element={<BlogAuthorProfilePage />} />
                        <Route path='/revamp-about' element={<Navigate to="/about" replace />} />

                        <Route path='/counsellor-listing' element={<CounsellorsPage />} />
                        <Route path='/counsellor-listing-cards' element={<CounsellorsPage />} />
                        <Route path="/counsellor-details/:id" element={<RevampCounselorDetailsPage />} />
                        <Route path="/counsellor/:id" element={<RevampCounselorDetailsPage />} />


                        <Route path='/admissions/deadlines' element={<DeadlinesPage />} />
                        <Route path='/admissions/deadlines/:id' element={<DeadlineDetailPage />} />

                        {/* probuddies pages  */}
                        <Route path='/pro-buddies/register' element={<ProBuddiesRegistration />} />
                        <Route path='/pro-buddies' element={<ProBuddies/>} />
                        <Route path='/pro-buddies/listing' element={<ProBuddyListing />} />
                        <Route path='/pro-buddies/college-listing' element={<CollegeListing />} />
                        <Route path='/pro-buddies/dashboard' element={<ProBuddiesDashboard />} />
                        <Route path="/pro-buddies/profile/:id" element={<ProBuddyProfilePage />} />

                        {/* Colleges */}
                        {/* Public college directory. This is the crawl path to every
                            /college-details/:id — the home page only links the first four. */}
                        <Route path="/colleges" element={<CollegesPage />} />
                        <Route path="/college-details/:id" element={<CollegeDetailsPageNew />} />
                        <Route path='/jee-rank-predictor' element={<JEERankPredictorPage />} />
                        <Route path='/jee-college-predictor' element={<JEECollegePredictorPage />} />
                        <Route path='/jee-main-2027-admit-card' element={<JeeAdmitCard2027Page />} />
                        <Route path='/jee-main-2027-answer-key' element={<JeeAnswerKey2027Page />} />
                        <Route path='/jee-main-marks-vs-percentile' element={<JeeMarksVsPercentilePage />} />
                        <Route path='/jee-main-score-calculator' element={<JeeScoreCalculatorPage />} />
                        <Route path='/jee-main-shift-wise-percentile-predictor' element={<JeeShiftPercentilePage />} />
                        <Route path='/mhtcet-college-predictor' element={<MHTCETCollegePredictorPage />} />
                        <Route path='/neet-rank-predictor' element={<NEETRankPredictorPage />} />
                        {/* Rebuilt on the v1 counselling API. Same URL as before:
                            it is indexed and linked, so the page changed, not the path. */}
                        <Route path='/neet-college-predictor' element={<NEETPredictorPage />} />
                        {/* Round-wise cutoff analyzer (separate, permanent) */}
                        <Route path='/neet-cutoffs' element={<NEETCutoffAnalyzerPage />} />
                        {/* NEET directory: state-wise counselling authorities + MBBS college list */}
                        <Route path='/neet-counselling' element={<NEETStateCounsellingPage />} />
                        <Route path='/mbbs-colleges' element={<NEETMedicalCollegesPage />} />
                        {/* Legacy preview paths → redirect to the primary ranking URLs */}
                        <Route path='/neet/rank-predictor' element={<Navigate to="/neet-rank-predictor" replace />} />
                        <Route path='/neet/college-predictor' element={<Navigate to="/neet-college-predictor" replace />} />
                        <Route path='/predictors' element={<PredictorsHubPage />} />
                        <Route path='/exams' element={<ExamsHubPage />} />
                        <Route path='/exams/:exam' element={<ExamGuidePage />} />
                        <Route path='/jee-main-syllabus' element={<JeeMainSyllabusPage />} />
                        <Route path='/jee-main-previous-year-papers' element={<JeeMainPyqPage />} />
                        {/* International university campuses in India (src/data/indiaCampuses.ts) */}
                        <Route path='/international-campuses' element={<IndiaCampusesHubPage />} />
                        <Route path='/international-campuses/:slug' element={<IndiaCampusPage />} />
                        {/* ProCounsel partner campuses in Dubai (src/data/dubaiCampuses.ts) */}
                        <Route path='/dubai-colleges' element={<DubaiCampusesHubPage />} />
                        <Route path='/dubai-colleges/:slug' element={<DubaiCampusPage />} />
                        <Route path='/law-colleges' element={<LawCollegesHubPage />} />
                        <Route path='/law-colleges/:slug' element={<LawCollegePage />} />
                        <Route path='/clat-cutoff' element={<ClatCutoffPage />} />

                        {/* Study abroad — lead-generation landing page (SEO + paid traffic) */}
                        <Route path='/study-abroad' element={<StudyAbroadPage />} />
                        <Route path='/study-abroad/university-predictor' element={<StudyAbroadPredictorPage />} />
                        <Route path='/study-abroad/universities' element={<StudyAbroadUniversitiesPage />} />
                        <Route path='/study-abroad/universities/:country' element={<StudyAbroadUniversitiesPage />} />
                        <Route path='/study-abroad/universities/:country/:slug' element={<StudyAbroadUniversityPage />} />

                        {/* MBA (public, prerendered from src/data/mbaSnapshot.ts; official data only).
                            Each page checks isPublished() and sends the visitor up a level when
                            its data is not in the snapshot, so no empty template is ever served. */}
                        <Route path='/mba' element={<Navigate to="/mba-admission-2027" replace />} />
                        <Route path='/mba-admission-2027' element={<MbaAdmissionGuidePage />} />
                        <Route path='/cat-college-predictor' element={<CatEligibilityToolPage />} />
                        <Route path='/cat-score-calculator' element={<CatScoreCalculatorPage />} />
                        <Route path='/free-cat-mock-test' element={<FreeCatMockTestPage />} />
                        <Route path='/free-xat-mock-test' element={<FreeExamMockTestPage examId="xat" />} />
                        <Route path='/free-snap-mock-test' element={<FreeExamMockTestPage examId="snap" />} />
                        <Route path='/snap-2026-answer-key' element={<Snap2026AnswerKeyPage />} />
                        <Route path='/free-nmat-mock-test' element={<FreeExamMockTestPage examId="nmat" />} />
                        <Route path='/free-cmat-mock-test' element={<FreeExamMockTestPage examId="cmat" />} />
                        <Route path='/free-mock-tests' element={<FreeMockTestsHub />} />
                        <Route path='/free-jee-main-mock-test' element={<FreeMockTestPage slug="jee-main" />} />
                        <Route path='/free-neet-mock-test' element={<FreeMockTestPage slug="neet-ug" />} />
                        <Route path='/cat-2026-answer-key' element={<Cat2026AnswerKeyPage />} />
                        <Route path='/cat-2026-result' element={<Cat2026ResultPage />} />
                        <Route path='/xat-2027-answer-key' element={<Xat2027AnswerKeyPage />} />
                        <Route path='/iim-shortlists-2027' element={<IimShortlists2027Page />} />
                        <Route path='/cat-percentile-predictor' element={<CatPercentilePredictorPage />} />
                        <Route path='/mba-mock-interview' element={<MbaMockInterviewPage />} />
                        <Route path='/cat-previous-year-papers' element={<CatPreviousYearPapersPage />} />
                        <Route path='/iim-call-predictor' element={<IimCallPredictorPage />} />
                        <Route path='/mba-colleges' element={<MbaCollegesHubPage />} />
                        <Route path='/mba-colleges/iim-cutoffs' element={<IimCutoffsPage />} />
                        <Route path='/mba-colleges/compare' element={<MbaComparePage />} />
                        {/* Institute profiles and mba-colleges-at-<N>-percentile pages share this flat namespace. */}
                        <Route path='/mba-colleges/:slug' element={<MbaCollegeSlugPage />} />
                        {/* One IIM's interview-shortlisting formula, under its profile URL. */}
                        <Route path='/mba-colleges/:slug/shortlisting-criteria' element={<IimShortlistingCollegePage />} />
                        {/* Fees, cut-off, placements and admission pages per college (only those with data are published). */}
                        <Route path='/mba-colleges/:slug/:tab' element={<CollegeTabPage />} />
                        <Route path='/mba-colleges-in/:city' element={<MbaCollegesInCityPage />} />
                        <Route path='/mba-entrance-exams' element={<EntranceExamsHubPage />} />
                        <Route path='/mba-entrance-exams/cat' element={<CatExamPatternPage />} />
                        <Route path='/mba-entrance-exams/:exam' element={<MbaExamPage />} />
                        <Route path='/mba-specialisations' element={<SpecialisationsHubPage />} />
                        <Route path='/mba-specialisations/:spec' element={<SpecialisationPage />} />
                        <Route path='/mba-fees' element={<MbaFeesPlacementsPage mode="fees" />} />
                        <Route path='/mba-placements' element={<MbaFeesPlacementsPage mode="placements" />} />
                        <Route path='/mba-resources' element={<MbaResourcesHubPage />} />
                        <Route path='/mba-resources/iim-shortlisting-criteria' element={<IimShortlistingCriteriaPage />} />
                        <Route path='/mba-resources/cat-50-to-85-percentile-options' element={<CatPercentileOptionsPage />} />
                        <Route path='/mba-resources/mba-exam-calendar-2027' element={<MbaExamCalendarPage />} />
                        <Route path='/mba-resources/:guide' element={<MbaGuidePage />} />
                        <Route path='/mba-without-cat' element={<MbaGuidePage />} />
                        <Route path='/mba-fees-roi-calculator' element={<MbaRoiCalculatorPage />} />
                        <Route path='/mba-admission-deadlines' element={<MbaDeadlinesPage />} />
                        <Route path='/mba-eligibility' element={<MbaEligibilityPage />} />
                        <Route path='/mba-courses' element={<MbaCoursesPage />} />

                        {/* Paid service: MHT-CET CAP round option form filling */}
                        <Route path='/mhtcet-option-form-filling' element={<OptionFormFillingPage />} />

                        {/* Programmatic city counselling landing pages (SEO) */}
                        <Route path='/counselling' element={<CounsellingHubPage />} />
                        <Route path='/counselling/:city' element={<CounsellingCityPage />} />

                        {/* Category counselling landing pages (SEO commercial intent).
                            Registered one route per known slug rather than a catch-all
                            `/:category`, so unknown top-level paths still 404. */}
                        {COUNSELLING_CATEGORY_SLUGS.map((slug) => (
                          <Route
                            key={slug}
                            path={`/${slug}`}
                            element={<CounsellingCategoryPage slug={slug} />}
                          />
                        ))}

                        {/* Exam counselling landing pages — the later-stage
                            intent ("I have a rank, what now") that sits under
                            the category pages. Same component, same contract. */}
                        {COUNSELLING_EXAM_SLUGS.map((slug) => (
                          <Route
                            key={slug}
                            path={`/${slug}`}
                            element={<CounsellingCategoryPage slug={slug} />}
                          />
                        ))}


                        {/* Info / Static Pages */}
                        <Route path="/about" element={<RevampAbout />} />
                        <Route path="/contact" element={<ContactPage />} />
                        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                        <Route path="/terms" element={<TermsPage />} />
                        <Route path="/cancellation-refund" element={<CancellationRefundPage />} />
                        <Route path="/shipping-exchange" element={<ShippingExchangePage />} />
                        <Route path="/sitemap" element={<SitemapPage />} />
                        <Route path="/add-college" element={<AddCollegePage />} />

                        {/* Landing / Promo */}
                        <Route path='/gurucool' element={<LandingPage />} />
                        <Route path='/promo' element={<PromoPage />} />
                        <Route path='/testSeries/pcsat' element={<TestSeriesPromo />} />

                        {/* Subscription / Notifications */}
                        <Route path='/subscribe' element={<SubscriptionPage />} />
                        <Route path="/notifications" element={<NotificationsPage />} />

                        {/* Counselor Dashboard */}
                        <Route path='/counsellor-dashboard' element={<CounselorDashboard />} />
                        <Route path='/counselor-dashboard/client-profile' element={<ClientProfilePage />} />

                        {/* Test Routes */}
                        <Route element={<RoleBasedRoute allowedRoles={['counselor']} />}>
                          <Route path='/create-test' element={<CreateTest />} />
                          <Route path='/add-question/:testId' element={<AddQuestion />} />
                          <Route path='/counselor/test-groups/create' element={<CreateEditTestGroup />} />
                          <Route path='/counselor/test-groups/edit/:testGroupId' element={<CreateEditTestGroup />} />
                          <Route path='/counselor/test-groups/:testGroupId' element={<TestGroupDetails />} />
                          <Route path='/counselor/test-groups/:testGroupId/create-test' element={<CreateTest />} />
                        </Route>

                        {/* User Test Routes */}
                        <Route path='/test-info/:testId' element={<TestInfo />} />
                        <Route path='/test-result/:testId' element={<TestResult />} />
                        <Route path='/t/result/:testId' element={<TestResult />} />
                        <Route path='/test-group/:testGroupId' element={<TestGroupCardDetails />} />
                        <Route path='/test-groups/:testGroupId' element={<TestGroupCardDetails />} />

                        {/* Protected Routes */}
                        <Route element={<ProtectedRoute />}>
                            <Route path='/dashboard-student' element={<StudentDashboardPage />} />
                            <Route path='/profile' element={<UserProfile/>}/>
                            <Route path='/live-sessions' element={<LiveSessionsPage />} />
                            <Route path='/wallet' element={<RechargeWallet />} />
                        </Route>

                        {/* 404 Page */}
                        <Route path='*' element={<NotFound />} />
                    </Route>
                </Routes>
            </Suspense>
        </>
    );
}
