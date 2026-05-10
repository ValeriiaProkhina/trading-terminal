/**
 * Forces a compositor/navigation repaint on WebKit (e.g. after removing fixed overlays).
 * Double requestAnimationFrame — no setTimeout.
 */
import { isDebugMobileTheme } from './debugMobileTheme';

/**
 * iOS WebKit: after theme-color / root background sync, the <html> paint behind the
 * status bar / overscroll band can stay stale. Brief transform invalidates that layer.
 */
export function forceDocumentElementRepaint(): void {
  if (typeof document === 'undefined' || typeof window === 'undefined' || typeof navigator === 'undefined') return;
  if (!window.matchMedia('(max-width: 767px)').matches) return;
  if (!/iP(hone|ad|od)/.test(navigator.userAgent)) return;

  if (isDebugMobileTheme()) console.info('[debug_mobile_theme] forceDocumentElementRepaint: scheduled');
  requestAnimationFrame(() => {
    const el = document.documentElement;
    el.style.transform = 'translateZ(0)';
    el.style.webkitTransform = 'translateZ(0)';
    el.style.willChange = 'transform';
    requestAnimationFrame(() => {
      el.style.transform = '';
      el.style.webkitTransform = '';
      el.style.removeProperty('will-change');
      if (isDebugMobileTheme()) console.info('[debug_mobile_theme] forceDocumentElementRepaint: cleared');
    });
  });
}

export function forceRepaint(): void {
  if (isDebugMobileTheme()) console.info('[debug_mobile_theme] forceRepaint: scheduled');
  requestAnimationFrame(() => {
    const body = document.body;
    body.style.transform = 'translateZ(0)';
    body.style.willChange = 'transform';
    requestAnimationFrame(() => {
      body.style.transform = '';
      body.style.removeProperty('will-change');
      if (isDebugMobileTheme()) console.info('[debug_mobile_theme] forceRepaint: cleared body transform');
    });
  });
}

/**
 * After mobile profile portal (incl. .tt-profile-portal-scrim) unmounts, iOS Safari can leave a stale
 * band at the top. Run after the close animation, outside the theme-toggle path only.
 */
export function forceRepaintAfterProfilePortalRemoved(): void {
  if (typeof document === 'undefined') return;

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const body = document.body;
      body.style.transform = 'translateZ(0)';
      body.style.willChange = 'transform';

      const topbars = document.querySelectorAll<HTMLElement>('.tt-terminal-mobile-topbar');
      topbars.forEach((el) => {
        el.style.transform = 'translateZ(0)';
        el.style.willChange = 'transform';
      });

      requestAnimationFrame(() => {
        body.style.transform = '';
        body.style.removeProperty('will-change');
        topbars.forEach((el) => {
          el.style.transform = '';
          el.style.removeProperty('will-change');
        });
        if (isDebugMobileTheme()) {
          console.info('[debug_mobile_theme] forceRepaintAfterProfilePortalRemoved: done');
        }
      });
    });
  });
}

/**
 * Last-resort reflow for iOS WebKit when lighter nudges do not invalidate fixed layers.
 * Only safe to call on mobile layouts; gates iOS UA to avoid flashing non‑WebKit browsers.
 */
export function forceRepaintHard(): void {
  if (typeof document === 'undefined' || typeof window === 'undefined' || typeof navigator === 'undefined') return;
  if (!window.matchMedia('(max-width: 767px)').matches) return;
  if (!/iP(hone|ad|od)/.test(navigator.userAgent)) return;

  if (isDebugMobileTheme()) console.info('[debug_mobile_theme] forceRepaintHard: body display toggle');
  const el = document.body;
  const prev = el.style.display;
  el.style.display = 'none';
  void el.offsetHeight;
  el.style.display = prev;
}
