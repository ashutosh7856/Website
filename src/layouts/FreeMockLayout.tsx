import { Suspense, useEffect } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import '@/styles/schoolTheme.css';
import { useAuthStore } from '@/store/AuthStore';
import { Skeleton } from '@/components/mba/ui';
import { FREE_MOCK_TESTS_PATH, MOCK_PLAYER_PREFIX } from '@/lib/freeMockRoutes.mjs';

/**
 * The free JEE Main / NEET mock player and result (/mock-test/...): any signed-in student.
 * Same full-screen player and result page as the MBA app, without the MBA shell. Signed out:
 * back to the free mock tests page with the login open; it then returns here.
 */
function LoginThenReturn({ to }: { to: string }) {
  const navigate = useNavigate();
  useEffect(() => {
    const { toggleLogin, isLoginToggle } = useAuthStore.getState();
    if (!isLoginToggle) toggleLogin(() => navigate(to));
    // Once, for the path they arrived on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <Navigate to={FREE_MOCK_TESTS_PATH} replace />;
}

export default function FreeMockLayout() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const location = useLocation();
  if (!isAuthenticated) return <LoginThenReturn to={location.pathname + location.search} />;
  // The player is full-screen; the result page gets a slim bar back to the free mocks.
  const result = location.pathname.startsWith(`${MOCK_PLAYER_PREFIX}/result/`);
  return (
    <div className="school-shell min-h-screen bg-[var(--surfaces-page)]">
      {result && (
        <header className="border-b border-[var(--borders-default)] bg-white">
          <div className="mx-auto flex h-14 max-w-[1040px] items-center justify-between px-4">
            <Link to="/" aria-label="ProCounsel home" className="flex items-center gap-2">
              <img src="/logo.svg" alt="" className="h-8 w-8 object-contain" />
              <span className="font-[Poppins] text-[17px] font-semibold text-[#232323]">ProCounsel</span>
            </Link>
            <Link to={FREE_MOCK_TESTS_PATH} className="inline-flex min-h-11 items-center font-[Poppins] text-[13px] font-semibold text-[var(--brand-purple-500)] hover:underline">
              Free mock tests
            </Link>
          </div>
        </header>
      )}
      <main className={`min-w-0 ${result ? 'px-4 py-6 sm:px-6' : ''}`}>
        <Suspense fallback={<div className="mx-auto max-w-3xl p-6"><Skeleton rows={4} /></div>}>
          <div key={location.pathname} className="ss-page">
            <Outlet />
          </div>
        </Suspense>
      </main>
    </div>
  );
}
