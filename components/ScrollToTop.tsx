import { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/** Hashes owned by the Header sidebar — they must not change scroll position. */
const SIDEBAR_HASHES = new Set(['#register', '#login']);

function scrollTop() {
  window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

export function ScrollToTop() {
  const { pathname, hash } = useLocation();

  
  const prevPathnameRef = useRef<string | null>(null);
  
  const sidebarWasOpenRef = useRef(false);

  useLayoutEffect(() => {
    const prevPathname = prevPathnameRef.current;
    const isFirstMount = prevPathname === null;
    prevPathnameRef.current = pathname;

    
    if (isFirstMount) {
      scrollTop();
      return;
    }

    
    if (prevPathname !== pathname) {
      sidebarWasOpenRef.current = false;
      scrollTop();
      return;
    }

    

    
    if (SIDEBAR_HASHES.has(hash)) {
      sidebarWasOpenRef.current = true;
      return;
    }

    
    if (!hash && sidebarWasOpenRef.current) {
      sidebarWasOpenRef.current = false;
      return;
    }

    
    if (hash) {
      requestAnimationFrame(() => {
        const el = document.getElementById(hash.slice(1));
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      return;
    }

    scrollTop();
  }, [pathname, hash]);

  return null;
}
