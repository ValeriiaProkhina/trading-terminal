/**
 * Diagnose iOS mobile header / theme sync. Off by default in production builds.
 *
 * Enable on device: localStorage.setItem('debug_mobile_theme', '1'); location.reload();
 * Disable: localStorage.removeItem('debug_mobile_theme'); location.reload();
 *
 * Dev server (`npm run dev`): logs also when import.meta.env.DEV is true.
 */
import { getThemeEpoch } from './themeEpoch';

const LS_KEY = 'debug_mobile_theme';

export function isDebugMobileTheme(): boolean {
  if (import.meta.env.DEV) return true;
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(LS_KEY) === '1';
  } catch {
    return false;
  }
}

/** Call from Safari Web Inspector console if the app is already open. */
export function enableDebugMobileTheme(): void {
  try {
    localStorage.setItem(LS_KEY, '1');
    console.info('[debug_mobile_theme] enabled — reload the page');
  } catch (e) {
    console.warn('[debug_mobile_theme] enable failed', e);
  }
}

export function logMobileThemeSnapshot(tag: string, extra?: Record<string, unknown>): void {
  if (!isDebugMobileTheme() || typeof document === 'undefined' || typeof window === 'undefined') return;

  const html = document.documentElement;
  const rootBgVar = getComputedStyle(html).getPropertyValue('--bg-base').trim();
  const bars = document.querySelectorAll('.tt-terminal-mobile-topbar');
  const meta = document.querySelector<HTMLMetaElement>('#meta-theme-color');

  const topbarDetails: Array<Record<string, unknown>> = [];
  bars.forEach((outer, i) => {
    const inner = outer.querySelector(':scope > div');
    const cso = getComputedStyle(outer);
    const csi = inner ? getComputedStyle(inner) : null;
    const ro = outer.getBoundingClientRect();
    const path: string[] = [];
    let p: Element | null = outer;
    for (let d = 0; d < 8 && p; d += 1) {
      const id = p.id ? `#${p.id}` : '';
      const cls =
        typeof p.className === 'string'
          ? p.className
              .split(/\s+/)
              .filter(Boolean)
              .slice(0, 4)
              .join('.')
          : '';
      path.push(`${p.tagName.toLowerCase()}${id}${cls ? '.' + cls : ''}`);
      p = p.parentElement;
    }
    topbarDetails.push({
      index: i,
      outerBg: cso.backgroundColor,
      outerPaddingTop: cso.paddingTop,
      outerHeight: cso.height,
      outerBgImage: cso.backgroundImage === 'none' ? 'none' : '(non-none)',
      outerTransform: cso.transform,
      outerWillChange: cso.willChange,
      outerContain: cso.contain,
      innerBg: csi?.backgroundColor,
      innerTransform: csi?.transform,
      rect: { top: ro.top, h: ro.height, w: ro.width },
      ancestorPath: path,
    });
  });

  let elementFromPointNearTop: string | null = null;
  let elementFromPointStatusStrip: string | null = null;
  try {
    const x = Math.min(120, Math.max(8, window.innerWidth / 2));
    const y = Math.min(40, Math.max(8, window.innerHeight * 0.05));
    const hit = document.elementFromPoint(x, y);
    if (hit) {
      const ce = hit as HTMLElement;
      const cls =
        typeof ce.className === 'string'
          ? ce.className
              .split(/\s+/)
              .filter(Boolean)
              .slice(0, 6)
              .join('.')
          : '';
      elementFromPointNearTop = `${ce.tagName}${cls ? '.' + cls : ''}`;
      if (ce.id) elementFromPointNearTop += `#${ce.id}`;
    }
    const hitTop = document.elementFromPoint(Math.floor(window.innerWidth / 2), 6);
    if (hitTop) {
      const ce = hitTop as HTMLElement;
      const cls =
        typeof ce.className === 'string'
          ? ce.className
              .split(/\s+/)
              .filter(Boolean)
              .slice(0, 6)
              .join('.')
          : '';
      elementFromPointStatusStrip = `${ce.tagName}${cls ? '.' + cls : ''}`;
    }
  } catch {
    elementFromPointNearTop = '(error)';
  }

  const drawerRoot = document.querySelector('.trading-terminal-root.drawer-open');
  const profileScrim = document.querySelector<HTMLElement>('.tt-profile-portal-scrim');
  const root = document.getElementById('root');
  const body = document.body;

  console.info('[debug_mobile_theme]', tag, {
    epoch: getThemeEpoch(),
    innerWidth: window.innerWidth,
    innerHeight: window.innerHeight,
    htmlClass: html.className,
    htmlDark: html.classList.contains('dark'),
    rootVarBg: rootBgVar,
    htmlInlineBg: html.style.backgroundColor || '(unset)',
    htmlComputedBg: getComputedStyle(html).backgroundColor,
    bodyComputedBg: body ? getComputedStyle(body).backgroundColor : '(no body)',
    rootComputedBg: root ? getComputedStyle(root).backgroundColor : '(no root)',
    profileScrim: profileScrim
      ? {
          computedBg: getComputedStyle(profileScrim).backgroundColor,
          inlineBg: profileScrim.style.backgroundColor || '(unset)',
          rect: profileScrim.getBoundingClientRect(),
        }
      : null,
    metaThemeColor: meta?.getAttribute('content'),
    topbarCount: bars.length,
    topbars: topbarDetails,
    elementFromPointNearTop,
    elementFromPointStatusStrip,
    hasDrawerOpenRoot: !!drawerRoot,
    visualViewport:
      window.visualViewport != null
        ? {
            offsetTop: window.visualViewport.offsetTop,
            height: window.visualViewport.height,
          }
        : null,
    ua: typeof navigator !== 'undefined' ? navigator.userAgent : '',
    ...extra,
  });
}

/** Log again after the browser has had a chance to paint (good for spotting delayed updates). */
export function scheduleMobileThemePaintLogs(tag: string): void {
  if (!isDebugMobileTheme()) return;
  requestAnimationFrame(() => {
    logMobileThemeSnapshot(`${tag} (+1 rAF)`);
    requestAnimationFrame(() => {
      logMobileThemeSnapshot(`${tag} (+2 rAF)`);
      window.setTimeout(() => {
        logMobileThemeSnapshot(`${tag} (+120ms)`);
      }, 120);
    });
  });
}

if (typeof window !== 'undefined') {
  (
    window as Window & {
      __liluluDebugMobileTheme?: {
        enable: () => void;
        snapshot: (label?: string) => void;
      };
    }
  ).__liluluDebugMobileTheme = {
    enable: enableDebugMobileTheme,
    snapshot: (label = 'manual') => logMobileThemeSnapshot(label),
  };
}
