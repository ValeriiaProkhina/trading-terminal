/**
 * iOS Safari viewport stabilization after SPA transition (e.g. marketing → `#terminal`).
 *
 * WebKit can briefly keep a stale layout/visual viewport vs. `position: fixed; bottom: 0`,
 * so the mobile bottom bar paints under the browser chrome until the next full navigation.
 * Forcing a layout read on the next paint pass, then `scrollTo(0, 0)` with `overflow:hidden`
 * document scroll, nudges reconciliation without changing layout, padding, or styles.
 *
 * Double `requestAnimationFrame`: first waits for the current frame; the second runs after the
 * browser has applied DOM/CSS updates from the terminal mount, so reads reflect post-commit geometry.
 */

export function stabilizeIOSViewportAfterTerminalEnter(): (() => void) | undefined {
  if (typeof window === 'undefined' || typeof document === 'undefined' || typeof navigator === 'undefined') {
    return undefined;
  }
  if (!window.matchMedia('(max-width: 767px)').matches) return undefined;
  if (!/iP(hone|ad|od)/.test(navigator.userAgent)) return undefined;

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      void window.innerHeight;
      void document.body.offsetHeight;
      void window.visualViewport?.height;
      window.scrollTo(0, 0);
    });
  });

  const timeoutId = window.setTimeout(() => {
    void window.visualViewport?.height;
    void document.documentElement.offsetHeight;
  }, 80);

  return () => {
    window.clearTimeout(timeoutId);
  };
}
