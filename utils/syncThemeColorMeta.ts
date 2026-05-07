/**
 * Updates <meta name="theme-color"> and root color-scheme.
 * On iOS (viewport-fit=cover + translucent status bar), the strip above the mobile top bar
 * often reads from the root painted color. Refreshing html/body inline background from the
 * resolved --bg-base (after .dark toggles) forces that region to match the in-app shell.
 */
import { bumpThemeEpoch } from './themeEpoch';
import { forceRepaint, forceRepaintHard, forceDocumentElementRepaint } from './forceRepaint';
import { isDebugMobileTheme, logMobileThemeSnapshot, scheduleMobileThemePaintLogs } from './debugMobileTheme';

const FALLBACK_LIGHT = '#f4f7fb';
const FALLBACK_DARK = '#1c2532';

/** Timestamp of the last repaint suite — prevents 3× body-toggle on a single theme flip. */
let _lastRepaintSuiteMs = 0;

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
   * NOTE: we previously used replaceChild to swap the node here, thinking iOS
   * Safari would re-read the new element. In practice iOS tracks the ORIGINAL
   * meta element present at page load — once removed, the address bar stops
   * updating entirely until a full navigation. Plain setAttribute above is correct.
   *
   * iOS Safari only re-reads meta[theme-color] on navigation events, not on
   * DOM attribute mutations alone. A silent history.replaceState (same URL)
   * counts as a navigation and triggers the re-read without any visible effect.
   */
  if (
    typeof window !== 'undefined' &&
    typeof history !== 'undefined' &&
    window.matchMedia('(max-width: 767px)').matches
  ) {
    try {
      history.replaceState(null, '', location.href);
    } catch (_) {}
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

  /* Mobile: only run the heavy repaint suite once per theme-flip (dedupe across
     multiple syncThemeColorMeta callers: onToggleTheme, App useLayoutEffect,
     TradingTerminal useLayoutEffect, useTradingViewWidget — all fire within ~100ms). */
  const _now = Date.now();
  const _skipRepaints = _now - _lastRepaintSuiteMs < 300;
  if (_skipRepaints && isDebugMobileTheme()) {
    console.info('[debug_mobile_theme] syncThemeColorMeta: skipping duplicate repaints (already ran within 300ms)');
  }

  if (typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches) {
    logMobileThemeSnapshot('syncThemeColorMeta: before mobile repaints');
    if (!_skipRepaints) {
      _lastRepaintSuiteMs = _now;
      forceRepaint();
      forceRepaintHard();
      forceDocumentElementRepaint();
    }
  }

  logMobileThemeSnapshot('syncThemeColorMeta: end (sync)');
  scheduleMobileThemePaintLogs('syncThemeColorMeta');
}

export { forceRepaintHard } from './forceRepaint';
