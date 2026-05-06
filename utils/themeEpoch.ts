/**
 * Increments when document theme (html .dark) is applied — lets overlays that are not
 * descendants of the component that toggles theme (e.g. MobileHomePage) subscribe and
 * re-render so mobile WebKit reliably recomputes backgrounds that use var(--bg-base).
 */
let epoch = 0;
const listeners = new Set<() => void>();

export function getThemeEpoch(): number {
  return epoch;
}

export function subscribeThemeEpoch(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function bumpThemeEpoch(): void {
  epoch += 1;
  listeners.forEach((fn) => {
    fn();
  });
}
