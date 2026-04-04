import { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/** Hashes owned by the Header sidebar — they must not change scroll position. */
const SIDEBAR_HASHES = new Set(['#register', '#login']);

function scrollTop() {
  window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

/**
 * Scrolls to the top on real page navigation.
 *
 * Sidebar lifecycle (#register / #login):
 *   open  ('' → '#register') — keep scroll, set sidebarWasOpenRef
 *   close ('#register' → '') — keep scroll, clear sidebarWasOpenRef
 *
 * All other same-pathname hash changes are treated as anchor links.
 * Pathname changes always scroll to the top.
 */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();

  // null = component hasn't processed its first mount yet
  const prevPathnameRef = useRef<string | null>(null);
  // true while a sidebar hash (#register / #login) is the current location hash
  const sidebarWasOpenRef = useRef(false);

  useLayoutEffect(() => {
    const prevPathname = prevPathnameRef.current;
    const isFirstMount = prevPathname === null;
    prevPathnameRef.current = pathname;

    // ── 1. First mount (hard load / refresh) ─────────────────────────────
    if (isFirstMount) {
      scrollTop();
      return;
    }

    // ── 2. Route changed → new page ──────────────────────────────────────
    if (prevPathname !== pathname) {
      sidebarWasOpenRef.current = false;
      scrollTop();
      return;
    }

    // ── 3. Same pathname, hash-only change ───────────────────────────────

    // Sidebar opening: '' → '#register' | '#login'
    if (SIDEBAR_HASHES.has(hash)) {
      sidebarWasOpenRef.current = true;
      return;
    }

    // Sidebar closing: '#register'|'#login' → ''
    if (!hash && sidebarWasOpenRef.current) {
      sidebarWasOpenRef.current = false;
      return;
    }

    // Regular anchor link (e.g. #section-id)
    if (hash) {
      requestAnimationFrame(() => {
        const el = document.getElementById(hash.slice(1));
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      return;
    }

    // Hash cleared by means other than sidebar (e.g. browser back from #anchor)
    scrollTop();
  }, [pathname, hash]);

  return null;
}
