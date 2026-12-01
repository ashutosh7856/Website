import type { SidebarNavItem } from '@/components/school-student/DashboardSidebar';

/** The MBA student shell's rail (layouts/MbaStudentLayout.tsx). */
export const NAV_ITEMS: SidebarNavItem[] = [
  { key: 'dashboard', label: 'Dashboard', icon: 'navHome', to: '/mba/dashboard' },
  { key: 'practice', label: 'Practice', icon: 'quizClipboard', to: '/mba/practice' },
  {
    key: 'mocks',
    label: 'Mock Tests',
    icon: 'bookingCalendar',
    to: '/mba/mocks',
    owns: ['/mba/results/', '/mba/mocks/'],
  },
  { key: 'pyq', label: 'Past papers', icon: 'navQuests', to: '/mba/pyq' },
  { key: 'mistakes', label: 'Mistakes', icon: 'levelShield', to: '/mba/mistakes' },
  { key: 'insights', label: 'Insights', icon: 'starPoints', to: '/mba/insights' },
  { key: 'coach', label: 'AI coach', icon: 'badgeQuizMaster', to: '/mba/coach' },
  { key: 'daily', label: 'Daily Challenge', icon: 'flameStreak', to: '/mba/daily' },
  { key: 'planner', label: 'Study plan', icon: 'progressRing', to: '/mba/planner' },
  { key: 'colleges', label: 'Colleges', icon: 'badgeExplorer', to: '/mba/colleges' },
  { key: 'shortlist', label: 'My Shortlist', icon: 'completedCheck', to: '/mba/shortlist' },
  { key: 'gdpi', label: 'Interview prep', icon: 'psychometricBrain', to: '/mba/gdpi', owns: ['/mba/gdpi/'] },
  { key: 'learn', label: 'Learn', icon: 'quizBubble', to: '/mba/learn' },
  { key: 'community', label: 'Community', icon: 'navLeaderboard', to: '/mba/community', owns: ['/mba/community/'] },
];

/**
 * After the exam the season is about interviews and admissions, so Interview
 * prep and the shortlist move up under Dashboard; the practice tools follow.
 * Same items, same paths — only the order changes.
 */
const POST_EXAM_FIRST = ['dashboard', 'gdpi', 'shortlist', 'colleges', 'planner'];
export function navItemsFor(postExam: boolean): SidebarNavItem[] {
  if (!postExam) return NAV_ITEMS;
  const first = POST_EXAM_FIRST.flatMap((key) => NAV_ITEMS.filter((i) => i.key === key));
  return [...first, ...NAV_ITEMS.filter((i) => !POST_EXAM_FIRST.includes(i.key))];
}
