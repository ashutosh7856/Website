import { Suspense, useEffect, useState } from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, UserRound } from 'lucide-react';
import { Icon } from '@/components/school-student/assets';
import ShellClock from '@/components/school-student/ShellClock';
import DashboardSidebar, { type SidebarNavItem } from '@/components/school-student/DashboardSidebar';
import '@/styles/schoolTheme.css';
import { useAuthStore, isMbaStudentRole } from '@/store/AuthStore';
import { useMbaDashboard, useMbaProfile, mbaErrorMessage } from '@/api/mba';
import type { MbaShellContext } from '@/lib/mbaShellContext';
import { StateBlock } from '@/components/mba/ui';
import NotificationsBell from '@/components/mba/NotificationsBell';
import { isPostExam, resolvePhase } from '@/lib/mbaPhase';
import { navItemsFor } from '@/lib/mbaNav';

/**
 * The MBA student's app shell — the school-student shell, re-used.
 *
 * Same reasoning as SchoolStudentLayout: this replaces the site layout rather
 * than hiding bits of it, so the routes sit outside RevampLayout in AppRoutes.
 *
 * The one piece of state the shell owns is the onboarding answers
 * (GET /mba/me/profile). A 404 there means "not onboarded", and every page
 * except onboarding itself is held behind it.
 */

const PINNED: SidebarNavItem[] = [
  { key: 'help', label: 'Help', icon: 'quizBubble', to: '/mba/help' },
  { key: 'profile', label: 'Profile', icon: 'navProfile', to: '/mba/profile' },
];

/** Routes that take the whole screen: no rail, no header. */
const isFocusRoute = (pathname: string) =>
  pathname.startsWith('/mba/exam/') || pathname === '/mba/onboarding';

function DeferredSkeleton() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setShow(true), 150);
    return () => clearTimeout(timer);
  }, []);
  if (!show) return null;
  return (
    <div className="mx-auto max-w-[1240px] space-y-4" aria-busy>
      <div className="h-[180px] animate-pulse rounded-[24px] bg-[#EDEFF6]" />
      <div className="h-[120px] animate-pulse rounded-[16px] bg-[#F1F3F8]" />
    </div>
  );
}

const firstNameOf = (name: string | null | undefined) => {
  const trimmed = name?.trim();
  return trimmed ? trimmed : null;
};

/**
 * A signed-out visitor following an MBA link (an email, a bookmark, "Free CAT
 * prep") used to land on the home page with no explanation. Remember where they
 * were going and open the login dialog; once an MBA student signs in,
 * RevampLayout takes them on to returnToPath.
 */
function LoginThenReturn({ to }: { to: string }) {
  const setReturnToPath = useAuthStore((s) => s.setReturnToPath);
  const toggleLogin = useAuthStore((s) => s.toggleLogin);
  useEffect(() => {
    setReturnToPath(to);
    if (!useAuthStore.getState().isLoginToggle) toggleLogin();
    // Once, for the path they arrived on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <Navigate to="/" replace />;
}

export default function MbaStudentLayout() {
  const { role, isAuthenticated, user, userId, logout, returnToPath, setReturnToPath } = useAuthStore();
  const location = useLocation();
  const allowed = isAuthenticated && isMbaStudentRole(role);
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [isMenuOpen, setMenuOpen] = useState(false);

  const profileQuery = useMbaProfile(allowed);
  const profile = profileQuery.data ?? null;
  const focus = isFocusRoute(location.pathname);
  // The streak chip in the header. Only once onboarded — the dashboard needs a
  // profile to mean anything — and never on the exam screen.
  const dashboard = useMbaDashboard(allowed && !!profile && !focus);

  useEffect(() => {
    setDrawerOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  // RevampLayout sent us to returnToPath (an MBA tool the student was heading
  // for); it has done its job once the shell is up.
  useEffect(() => {
    if (allowed && returnToPath?.startsWith('/mba/')) setReturnToPath(null);
  }, [allowed, returnToPath, setReturnToPath]);

  // After every hook, so hook order never changes between renders.
  if (!isAuthenticated) return <LoginThenReturn to={location.pathname + location.search} />;
  if (!allowed) return <Navigate to="/" replace />;

  const onOnboarding = location.pathname === '/mba/onboarding';
  if (profileQuery.isSuccess && !profile && !onOnboarding) {
    // Keep where they were going, so onboarding can take them there after.
    return <Navigate to="/mba/onboarding" replace state={{ from: location.pathname + location.search }} />;
  }

  const firstName = firstNameOf(user?.firstName);
  const context: MbaShellContext = { profile, firstName, phone: userId };

  const body = profileQuery.isPending ? (
    <DeferredSkeleton />
  ) : profileQuery.isError ? (
    <StateBlock
      tone="error"
      title="We couldn't load your MBA profile"
      detail={mbaErrorMessage(profileQuery.error)}
      action={{ label: 'Try again', onClick: () => void profileQuery.refetch() }}
    />
  ) : (
    <Suspense fallback={<DeferredSkeleton />}>
      <div key={location.pathname} className="ss-page">
        <Outlet context={context} />
      </div>
    </Suspense>
  );

  if (focus) {
    return (
      <div className="school-shell min-h-screen bg-[var(--surfaces-page)]">
        <main className="min-w-0">{body}</main>
      </div>
    );
  }

  // The dashboard query the header already uses; an older API without `phase` is read from the exam date.
  const postExam =
    !!dashboard.data && isPostExam(resolvePhase({ ...dashboard.data, profile: dashboard.data.profile ?? profile }).phase);
  const rail = (
    <DashboardSidebar
      items={navItemsFor(postExam)}
      pinnedItems={PINNED}
      subtitle={postExam ? 'MBA admissions' : 'CAT preparation'}
      tagline={postExam ? 'Calls, interviews, decisions: one step at a time.' : 'One focused hour beats three distracted ones.'}
      onNavigate={() => setDrawerOpen(false)}
      onClose={isDrawerOpen ? () => setDrawerOpen(false) : undefined}
    />
  );

  const streak = dashboard.data?.streak.current;

  return (
    <div className="school-shell flex min-h-screen bg-[var(--surfaces-page)]">
      <div className="sticky top-0 hidden h-screen lg:block">{rail}</div>

      {isDrawerOpen && (
        <div className="fixed inset-0 z-60 lg:hidden">
          <button
            aria-label="Close menu"
            className="absolute inset-0 bg-black/50"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 h-full">{rail}</div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex min-w-0 items-center gap-2 px-3 py-3 sm:gap-3 sm:px-4 md:px-8">
          <button
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            className="ss-surface shrink-0 cursor-pointer p-2 text-[var(--neutral-900)] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <ShellClock />

          <div className="ml-auto flex min-w-0 items-center gap-1.5 sm:gap-2 md:gap-3">
            {typeof streak === 'number' && (
              <div className="ss-surface flex shrink-0 items-center gap-1.5 px-2.5 py-2 sm:gap-2 sm:px-3" aria-label={`${streak} day streak`}>
                <Icon name="flameStreak" className="h-5 w-5" />
                <span className="font-[Poppins] text-[11px] leading-tight text-[var(--neutral-500)]">
                  <strong className="block text-[14px] font-bold text-[var(--neutral-900)]">
                    {streak}
                  </strong>
                  <span className="hidden sm:inline">Day Streak</span>
                </span>
              </div>
            )}

            <NotificationsBell enabled={allowed && !!profile} />

            <div className="relative">
              <button
                onClick={() => setMenuOpen((open) => !open)}
                aria-label="Account menu"
                aria-expanded={isMenuOpen}
                className="ss-surface flex shrink-0 cursor-pointer items-center gap-1.5 px-1.5 py-1.5 sm:gap-2.5 sm:px-2 md:px-3 md:py-2"
              >
                <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-[var(--brand-purple-50)]">
                  <Icon name="studentAvatar" className="h-8 w-8" />
                </span>
                <span className="hidden text-left font-[Poppins] text-[11px] leading-tight text-[var(--neutral-500)] sm:block">
                  <strong className="block text-[13px] font-bold text-[var(--neutral-900)]">
                    Hi{firstName ? `, ${firstName}` : ''}!
                  </strong>
                  {postExam ? 'MBA aspirant' : 'CAT aspirant'}
                </span>
                <ChevronDown className="hidden h-4 w-4 text-[var(--neutral-500)] sm:block" />
              </button>

              {isMenuOpen && (
                <div className="ss-surface absolute right-0 z-50 mt-2 w-44 overflow-hidden py-1">
                  <Link
                    to="/mba/profile"
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 font-[Poppins] text-[13px] text-[var(--neutral-800)] hover:bg-[var(--brand-purple-50)]"
                  >
                    <UserRound className="h-4 w-4" />
                    Profile
                  </Link>
                  <button
                    onClick={logout}
                    className="flex w-full cursor-pointer items-center gap-2.5 px-4 py-2.5 font-[Poppins] text-[13px] text-[var(--red-500)] hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="min-w-0 flex-1 px-4 pt-1 pb-16 md:px-8">{body}</main>
      </div>
    </div>
  );
}
