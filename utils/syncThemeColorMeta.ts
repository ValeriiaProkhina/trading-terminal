/**
 * Updates <meta name="theme-color"> and root color-scheme.
 * On iOS (viewport-fit=cover + translucent status bar), the strip above the mobile top bar
 * often reads from the root painted color. Refreshing html/body inline background from the
 * resolved --bg-base (after .dark toggles) forces that region to match the in-app shell.
 */
import { bumpThemeEpoch } from './themeEpoch';
import { forceRepaint, forceRepaintHard, forceDocumentElementRepaint } from './forceRepaint';
import { logMobileThemeSnapshot, scheduleMobileThemePaintLogs } from './debugMobileTheme';

const FALLBACK_LIGHT = '#f4f7fb';
const FALLBACK_DARK = '#1c2532';

export function syncThemeColorMeta(): void {
  if (typeof document === 'undefined') return;

  let meta = document.querySelector<HTMLMetaElement>('#meta-theme-color');
  if (!meta) {
    meta = document.createElement('meta');
    meta.id = 'meta-theme-color';
    meta.setAttribute('name', 'theme-color');
    document.head.appendChild(meta);
  }

  const fromCss = getComputedStyle(document.documentElement).getPropertyValue('--bg-base').trim();
  const isDark = document.documentElement.classList.contains('dark');
  const computedBg = fromCss || (isDark ? FALLBACK_DARK : FALLBACK_LIGHT);

  meta.setAttribute('content', computedBg);

  /**
   * iOS Safari often ignores in-place updates to theme-color; swapping the node forces
   * the chrome / minimal-ui strip to pick up the new shell color.
   */
  if (
    typeof navigator !== 'undefined' &&
    /iP(hone|ad|od)/.test(navigator.userAgent) &&
    typeof window !== 'undefined' &&
    window.matchMedia('(max-width: 767px)').matches &&
    meta.parentNode
  ) {
    const parent = meta.parentNode;
    const fresh = document.createElement('meta');
    fresh.id = 'meta-theme-color';
    fresh.setAttribute('name', 'theme-color');
    fresh.setAttribute('content', computedBg);
    parent.replaceChild(fresh, meta);
  }

  document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';

  /* Root paint for Safari status-bar / safe-area band (must change when theme toggles). */
  document.documentElement.style.backgroundColor = computedBg;
  if (document.body) {
    document.body.style.backgroundColor = computedBg;
  }

  const rootHost = document.getElementById('root');
  if (rootHost) {
    rootHost.style.backgroundColor = computedBg;
  }

  bumpThemeEpoch();

  /* Mobile: epoch + TradingTerminal repaint hooks run first; then body nudges (hard reflow only on iOS). */
  if (typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches) {
    logMobileThemeSnapshot('syncThemeColorMeta: before mobile repaints');
    forceRepaint();
    forceRepaintHard();
    forceDocumentElementRepaint();
  }

  logMobileThemeSnapshot('syncThemeColorMeta: end (sync)');
  scheduleMobileThemePaintLogs('syncThemeColorMeta');
}

export { forceRepaintHard } from './forceRepaint';
