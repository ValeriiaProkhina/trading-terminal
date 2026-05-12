/**
 * Single entry point for navigating to the trading app.
 *
 * Sets the URL hash to `#terminal` and lets the hashchange handler in App.tsx
 * resolve the correct landing screen based on the current viewport:
 *   • mobile  (<768 px) → 'mobile-home'
 *   • desktop (≥768 px) → 'terminal'
 *
 * No direct state mutation here — resolution lives exclusively in the
 * hashchange handler so there is one authoritative place for mobile/desktop logic.
 *
 * iOS Safari: apply dark/light styles synchronously BEFORE setting the hash so
 * that the compositor frame recorded between the hash change and React's async
 * commit (macrotask gap) already has the correct background color.
 */
export function goToTradingApp(): void {
  if (typeof window === 'undefined') return;

  /*
   * iOS Safari: marketing page can leave a non-zero document scroll while the URL bar state
   * is expanded. If we add `tt-terminal-mode` (body overflow:hidden) first, scroll/window
   * offsets are preserved or restored on the next frame, so `position:fixed` bottom UI lands
   * under the browser chrome. Reset scroll *before* locking overflow so the terminal shell
   * starts with scrollY / visualViewport origin aligned.
   */
  window.scrollTo({ top: 0, behavior: 'auto' });

  // Pre-apply theme synchronously to prevent iOS Safari white-flash in the macrotask gap.
  try {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const nextDark = savedTheme === 'dark' || (savedTheme !== 'light' && prefersDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    // Inline bg so the first iOS compositor frame is the right color.
    const fromCss = getComputedStyle(document.documentElement)
      .getPropertyValue('--bg-base')
      .trim();
    const fallback = nextDark ? '#0f1419' : '#f4f7fb';
    const bg = fromCss || fallback;
    document.documentElement.style.backgroundColor = bg;
    document.documentElement.style.colorScheme = nextDark ? 'dark' : 'light';
    if (document.body) document.body.style.backgroundColor = bg;
    const metaEl = document.getElementById('meta-theme-color') as HTMLMetaElement | null;
    if (metaEl) metaEl.setAttribute('content', bg);
    // Prevent iOS rubber-band overscroll from showing stale background above y=0.
    document.documentElement.classList.add('tt-terminal-mode');
  } catch (_) {}

  window.history.replaceState(null, '', '/#terminal');
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}
