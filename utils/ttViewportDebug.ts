/**
 * TEMP DEBUG — iOS Safari viewport lifecycle (marketing → terminal SPA).
 * Safe in production: browsers never execute guarded branches; Vite drops dead code.
 * DELETE: this file, `components/dev/TtViewportDebugPanel.tsx`, App.tsx mount, DEV hooks in Terminal/Nav.
 */
export type TtViewportDebugSnapshot = {
  reason: string;
  seq: number;
  /** High-resolution time (ms) from performance.now() at emit. */
  perfNow: number;
  /** Wall-clock ms for log correlation across devices. */
  timestamp: number;
  innerHeight: number;
  outerHeight: number;
  clientHeight: number;
  vvh: number | null;
  vvOffsetTop: number | null;
  vvPageTop: number | null;
  scrollY: number;
  innerWidth: number;
  devicePixelRatio: number;
  uaShort: string;
  terminalMode: boolean;
  bodyOverflowHidden: boolean;
  bodyOverflow: string;
  bodyOverflowY: string;
  route: string;
  safeAreaBottom: string;
  navRectTop: number | null;
  navRectBottom: number | null;
  navHeight: number | null;
  /** `window.innerHeight - navRect.bottom` when nav mounted. */
  navBottomGap: number | null;
};

const NAV_SELECTOR = '[data-tt-debug-mobile-bottom-nav]';

let getRouteFn: () => string = () => '';

/** Update how `route` is resolved (call from React when pathname / currentPage changes). */
export function ttViewportDebugSetGetRoute(fn: () => string): void {
  if (!import.meta.env.DEV) return;
  getRouteFn = fn;
}

/** TEMP DEBUG PASS 4 — Safari meta[theme-color] / chrome audit (delete with this block). */
export function logThemeColorState(reason: string): void {
  if (!import.meta.env.DEV || typeof document === 'undefined' || typeof window === 'undefined') return;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const themeColor = meta?.getAttribute('content') ?? '(none)';
  const routed = typeof getRouteFn === 'function' ? getRouteFn().trim() : '';
  const route =
    routed ||
    `${window.location.pathname}${window.location.hash || ''}` ||
    '(?)';
  const prefers =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : 'n/a';

  console.info(
    [
      '[TT-THEME]',
      `reason: ${reason}`,
      `themeColor: ${themeColor}`,
      `title: ${document.title}`,
      `prefers-color-scheme: ${prefers}`,
      `route: ${route}`,
      `htmlClass: ${document.documentElement.className}`,
      `bodyClass: ${document.body?.className ?? ''}`,
      `perfNow: ${performance.now()}`,
    ].join('\n'),
  );
}

let themeMetaAttrObserver: MutationObserver | null = null;
let themeHeadObserver: MutationObserver | null = null;

function ttViewportDebugAttachThemeColorMetaObserver(): void {
  if (!import.meta.env.DEV || typeof document === 'undefined') return;

  const bindAttrObserver = (meta: Element) => {
    themeMetaAttrObserver?.disconnect();
    themeMetaAttrObserver = new MutationObserver(() => {
      logThemeColorState('theme-meta-content-change');
    });
    themeMetaAttrObserver.observe(meta, { attributes: true, attributeFilter: ['content'] });
  };

  const scanMeta = () => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) bindAttrObserver(meta);
  };

  const isThemeColorMeta = (n: Node): boolean =>
    n.nodeName === 'META' &&
    (n as HTMLMetaElement).getAttribute?.('name') === 'theme-color';

  themeHeadObserver?.disconnect();
  themeHeadObserver = new MutationObserver((records) => {
    let replaced = false;
    for (const r of records) {
      if (r.type !== 'childList') continue;
      for (const n of r.addedNodes) {
        if (isThemeColorMeta(n)) replaced = true;
      }
      for (const n of r.removedNodes) {
        if (isThemeColorMeta(n)) replaced = true;
      }
    }
    if (replaced) {
      logThemeColorState('theme-meta-node-replaced');
      scanMeta();
    }
  });
  themeHeadObserver.observe(document.head, { childList: true, subtree: true });
  scanMeta();
}

function ttViewportDebugDetachThemeColorMetaObserver(): void {
  themeMetaAttrObserver?.disconnect();
  themeMetaAttrObserver = null;
  themeHeadObserver?.disconnect();
  themeHeadObserver = null;
}

function ttViewportDebugScheduleTerminalThemeCheckpoints(): void {
  if (!import.meta.env.DEV || typeof window === 'undefined') return;
  if (window.location.hash !== '#terminal') return;
  if (!localStorage.getItem('auth_token')) return;

  requestAnimationFrame(() => {
    logThemeColorState('checkpoint-requestAnimationFrame');
    requestAnimationFrame(() => {
      logThemeColorState('checkpoint-double-requestAnimationFrame');
    });
  });
  window.setTimeout(() => logThemeColorState('checkpoint-timeout-50ms'), 50);
  window.setTimeout(() => logThemeColorState('checkpoint-timeout-150ms'), 150);
  window.setTimeout(() => logThemeColorState('checkpoint-timeout-300ms'), 300);
}

let panelSink: ((s: TtViewportDebugSnapshot) => void) | null = null;
let safeAreaProbe: HTMLDivElement | null = null;

let seqCounter = 0;
let prevBodyOverflowHidden: boolean | null = null;

/** After `#` navigation: first visualViewport resize/scroll fires these once each. */
let pendingFirstVvResizeAfterHash = false;
let pendingFirstVvScrollAfterHash = false;

function readSafeAreaBottom(): string {
  if (typeof document === 'undefined') return '';
  if (!safeAreaProbe) {
    safeAreaProbe = document.createElement('div');
    safeAreaProbe.setAttribute('data-tt-viewport-debug-probe', '');
    safeAreaProbe.style.cssText =
      'position:absolute;left:-9999px;top:0;visibility:hidden;padding-bottom:env(safe-area-inset-bottom,0px);pointer-events:none;';
    document.documentElement.appendChild(safeAreaProbe);
  }
  return getComputedStyle(safeAreaProbe).paddingBottom || '';
}

function shortUa(ua: string): string {
  if (ua.length <= 72) return ua;
  return `${ua.slice(0, 69)}…`;
}

/** TEMP DEBUG: query MobileBottomNav root (see `data-tt-debug-mobile-bottom-nav`). */
export function measureMobileNavbar(): {
  top: number;
  bottom: number;
  height: number;
  gap: number;
} | null {
  if (typeof document === 'undefined' || typeof window === 'undefined') return null;
  const el = document.querySelector(NAV_SELECTOR);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return {
    top: r.top,
    bottom: r.bottom,
    height: r.height,
    gap: window.innerHeight - r.bottom,
  };
}

function ttViewportDebugBuildSnapshot(reason: string): Omit<
  TtViewportDebugSnapshot,
  'seq' | 'perfNow' | 'navRectTop' | 'navRectBottom' | 'navHeight' | 'navBottomGap'
> {
  const vv = typeof window !== 'undefined' ? window.visualViewport : null;
  const body = typeof document !== 'undefined' ? document.body : null;
  const bo = body ? getComputedStyle(body) : null;
  const ox = bo?.overflow ?? '';
  const oy = bo?.overflowY ?? '';
  const hidden = ox === 'hidden' || oy === 'hidden';

  return {
    reason,
    timestamp: Date.now(),
    innerHeight: typeof window !== 'undefined' ? window.innerHeight : 0,
    outerHeight: typeof window !== 'undefined' ? window.outerHeight : 0,
    clientHeight: typeof document !== 'undefined' ? document.documentElement.clientHeight : 0,
    vvh: vv?.height ?? null,
    vvOffsetTop: vv?.offsetTop ?? null,
    vvPageTop: vv?.pageTop ?? null,
    scrollY: typeof window !== 'undefined' ? window.scrollY : 0,
    innerWidth: typeof window !== 'undefined' ? window.innerWidth : 0,
    devicePixelRatio: typeof window !== 'undefined' ? window.devicePixelRatio : 1,
    uaShort: typeof navigator !== 'undefined' ? shortUa(navigator.userAgent) : '',
    terminalMode:
      typeof document !== 'undefined' &&
      document.documentElement.classList.contains('tt-terminal-mode'),
    bodyOverflowHidden: hidden,
    bodyOverflow: ox,
    bodyOverflowY: oy,
    route: typeof getRouteFn === 'function' ? getRouteFn() : '',
    safeAreaBottom: readSafeAreaBottom(),
  };
}

function ttViewportDebugLogConsole(s: TtViewportDebugSnapshot): void {
  const navBlock =
    s.navRectBottom === null && s.navBottomGap === null
      ? ['--- nav ---', 'nav: (not mounted)']
      : [
          '--- nav ---',
          `navTop: ${s.navRectTop}`,
          `navBottom: ${s.navRectBottom}`,
          `navHeight: ${s.navHeight}`,
          `navBottomGap (innerH - navBottom): ${s.navBottomGap}`,
        ];

  console.info(
    [
      '[TT-VIEWPORT]',
      `seq: ${s.seq}`,
      `perfNow: ${s.perfNow}`,
      `reason: ${s.reason}`,
      `timestamp: ${s.timestamp}`,
      `innerHeight: ${s.innerHeight}`,
      `outerHeight: ${s.outerHeight}`,
      `clientHeight: ${s.clientHeight}`,
      `vvh: ${s.vvh}`,
      `vvTop: ${s.vvOffsetTop}`,
      `vvPageTop: ${s.vvPageTop}`,
      `scrollY: ${s.scrollY}`,
      `innerWidth: ${s.innerWidth}`,
      `dpr: ${s.devicePixelRatio}`,
      `terminalMode: ${s.terminalMode}`,
      `bodyOverflow: ${s.bodyOverflow} / ${s.bodyOverflowY} (hidden=${s.bodyOverflowHidden})`,
      `route: ${s.route}`,
      `safeAreaBottom: ${s.safeAreaBottom}`,
      ...navBlock,
    ].join('\n'),
  );
}

function emitViewportLog(reason: string, depth: 0 | 1): void {
  if (!import.meta.env.DEV || typeof window === 'undefined') return;

  seqCounter += 1;
  const perfNow = performance.now();
  const nav = measureMobileNavbar();
  const base = ttViewportDebugBuildSnapshot(reason);
  const snap: TtViewportDebugSnapshot = {
    ...base,
    seq: seqCounter,
    perfNow,
    navRectTop: nav?.top ?? null,
    navRectBottom: nav?.bottom ?? null,
    navHeight: nav?.height ?? null,
    navBottomGap: nav?.gap ?? null,
  };

  panelSink?.(snap);
  ttViewportDebugLogConsole(snap);

  if (depth === 0) {
    const prevHidden = prevBodyOverflowHidden;
    prevBodyOverflowHidden = snap.bodyOverflowHidden;
    if (prevHidden !== null && prevHidden !== snap.bodyOverflowHidden) {
      emitViewportLog(
        snap.bodyOverflowHidden ? 'body-overflow-hidden-apply' : 'body-overflow-hidden-clear',
        1,
      );
    }
  }
}

/** TEMP DEBUG: log + push snapshot to dev panel (includes seq, perfNow, navbar geometry). */
export function logViewportState(reason: string): void {
  emitViewportLog(reason, 0);
}

let vvRaf = 0;
function scheduleVvLog(kind: 'resize' | 'scroll'): void {
  if (!import.meta.env.DEV) return;
  if (vvRaf) return;
  vvRaf = requestAnimationFrame(() => {
    vvRaf = 0;
    logViewportState(`visualViewport.${kind}`);
  });
}

let resizeRaf = 0;
function scheduleWindowResizeLog(): void {
  if (!import.meta.env.DEV) return;
  if (resizeRaf) return;
  resizeRaf = requestAnimationFrame(() => {
    resizeRaf = 0;
    logViewportState('resize');
  });
}

let initCleanup: (() => void) | null = null;

/**
 * TEMP DEBUG: register global listeners once (dev only).
 */
export function ttViewportDebugInit(onSnapshot: (s: TtViewportDebugSnapshot) => void): () => void {
  if (!import.meta.env.DEV || typeof window === 'undefined') {
    return () => {};
  }

  if (initCleanup) {
    initCleanup();
    initCleanup = null;
  }

  panelSink = onSnapshot;

  const onOrientation = () => logViewportState('orientationchange');

  const onHashChange = () => {
    pendingFirstVvResizeAfterHash = true;
    pendingFirstVvScrollAfterHash = true;
    logViewportState('hashchange');
    ttViewportDebugScheduleTerminalThemeCheckpoints();
    requestAnimationFrame(() => logViewportState('requestAnimationFrame-after-hashchange'));
    window.setTimeout(() => logViewportState('timeout-50ms-after-navigation'), 50);
    window.setTimeout(() => logViewportState('timeout-150ms-after-navigation'), 150);
  };

  let prevTerminalMode = document.documentElement.classList.contains('tt-terminal-mode');
  let moRaf = 0;
  const mo = new MutationObserver(() => {
    const next = document.documentElement.classList.contains('tt-terminal-mode');
    if (next === prevTerminalMode) return;
    prevTerminalMode = next;
    if (moRaf) return;
    moRaf = requestAnimationFrame(() => {
      moRaf = 0;
      logViewportState(next ? 'tt-terminal-mode-add' : 'tt-terminal-mode-remove');
      requestAnimationFrame(() => logViewportState('requestAnimationFrame-after-tt-terminal-mode'));
    });
  });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  window.addEventListener('resize', scheduleWindowResizeLog);
  window.addEventListener('orientationchange', onOrientation);
  window.addEventListener('hashchange', onHashChange);

  const vv = window.visualViewport;
  const onVvResize = () => {
    if (pendingFirstVvResizeAfterHash) {
      pendingFirstVvResizeAfterHash = false;
      requestAnimationFrame(() =>
        logViewportState('visualViewport.first-resize-after-navigation'),
      );
    }
    scheduleVvLog('resize');
  };
  const onVvScroll = () => {
    if (pendingFirstVvScrollAfterHash) {
      pendingFirstVvScrollAfterHash = false;
      requestAnimationFrame(() => logViewportState('visualViewport.first-scroll-after-navigation'));
    }
    scheduleVvLog('scroll');
  };
  vv?.addEventListener('resize', onVvResize);
  vv?.addEventListener('scroll', onVvScroll);

  ttViewportDebugAttachThemeColorMetaObserver();

  logViewportState('init-listeners');

  if (window.location.hash === '#terminal' && localStorage.getItem('auth_token')) {
    ttViewportDebugScheduleTerminalThemeCheckpoints();
  }

  const cleanup = () => {
    panelSink = null;
    window.removeEventListener('resize', scheduleWindowResizeLog);
    window.removeEventListener('orientationchange', onOrientation);
    window.removeEventListener('hashchange', onHashChange);
    vv?.removeEventListener('resize', onVvResize);
    vv?.removeEventListener('scroll', onVvScroll);
    mo.disconnect();
    ttViewportDebugDetachThemeColorMetaObserver();
    initCleanup = null;
  };

  initCleanup = cleanup;
  return cleanup;
}

/** TEMP DEBUG: TradingTerminal mounted — timing series. */
export function ttViewportDebugOnTradingTerminalMount(): void {
  if (!import.meta.env.DEV) return;
  logViewportState('TradingTerminal-mount');
  requestAnimationFrame(() => logViewportState('TradingTerminal-mount-rAF'));
  window.setTimeout(() => logViewportState('TradingTerminal-timeout-50ms'), 50);
  window.setTimeout(() => logViewportState('TradingTerminal-timeout-150ms'), 150);
}

/** TEMP DEBUG: MobileBottomNav mounted — timing series. */
export function ttViewportDebugOnMobileBottomNavMount(): void {
  if (!import.meta.env.DEV) return;
  logViewportState('MobileBottomNav-mount');
  requestAnimationFrame(() => logViewportState('MobileBottomNav-mount-rAF'));
  window.setTimeout(() => logViewportState('MobileBottomNav-timeout-50ms'), 50);
  window.setTimeout(() => logViewportState('MobileBottomNav-timeout-150ms'), 150);
}
