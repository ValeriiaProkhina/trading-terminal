/**
 * Updates <meta name="theme-color"> and root color-scheme.
 * Do not set inline backgroundColor on html/body: that snapshots a hex and can stay
 * stale across theme toggles until the next sync. Backgrounds come from globals.css
 * (var(--bg-base)) so they track .dark immediately.
 */
import { bumpThemeEpoch } from './themeEpoch';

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

  document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';

  document.documentElement.style.removeProperty('background-color');
  if (document.body) {
    document.body.style.removeProperty('background-color');
  }

  bumpThemeEpoch();
}
