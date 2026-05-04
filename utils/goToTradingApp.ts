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
 */
export function goToTradingApp(): void {
  if (typeof window === 'undefined') return;
  window.location.hash = '#terminal';
}
