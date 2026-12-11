import { useLocation } from 'react-router-dom';
import { MOCK_PLAYER_PREFIX } from '@/lib/freeMockRoutes.mjs';

/**
 * True on the free JEE Main / NEET player and result (/mock-test/...), which reuse the MBA pages.
 * There the links lead back to the public free-mock pages, and MBA-only extras (AI hints, doubts,
 * mock analysis, mistake notebook) are left out: their endpoints are for MBA accounts.
 */
export function useFreeMockMode(): boolean {
  return useLocation().pathname.startsWith(`${MOCK_PLAYER_PREFIX}/`);
}
