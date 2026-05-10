/**
 * TEMP DEBUG — floating viewport readout (dev + mobile breakpoint only).
 * DELETE with `utils/ttViewportDebug.ts` and App.tsx import.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  logViewportState,
  ttViewportDebugInit,
  ttViewportDebugSetGetRoute,
  type TtViewportDebugSnapshot,
} from '../../utils/ttViewportDebug';

type Props = {
  currentPage: string;
  isTerminal: boolean;
};

export function TtViewportDebugPanel({ currentPage, isTerminal }: Props) {
  const location = useLocation();
  const [snap, setSnap] = useState<TtViewportDebugSnapshot | null>(null);
  const [show, setShow] = useState(false);
  const prevTerminal = useRef<boolean | null>(null);

  const routeGetter = useCallback(() => {
    return `${location.pathname}|page=${currentPage}|${window.location.hash || ''}`;
  }, [location.pathname, currentPage]);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    ttViewportDebugSetGetRoute(routeGetter);
  }, [routeGetter]);

  useEffect(() => {
    if (!import.meta.env.DEV) return undefined;
    const mq = window.matchMedia('(max-width: 767px)');
    const apply = () => setShow(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    if (!import.meta.env.DEV) return undefined;
    return ttViewportDebugInit(setSnap);
  }, []);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    logViewportState('route-change');
  }, [location.pathname, currentPage]);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const prev = prevTerminal.current;
    if (prev === isTerminal && prev !== null) return;
    prevTerminal.current = isTerminal;
    if (isTerminal) {
      logViewportState('terminal-branch-active');
      requestAnimationFrame(() =>
        logViewportState('requestAnimationFrame-after-terminal-branch'),
      );
    }
  }, [isTerminal]);

  if (!import.meta.env.DEV || !show || !snap) return null;

  return (
    <div
      aria-hidden
      className="tt-viewport-debug-panel"
      style={{
        position: 'fixed',
        right: 'max(8px, env(safe-area-inset-right, 0px))',
        bottom: 'max(8px, env(safe-area-inset-bottom, 0px))',
        zIndex: 999999,
        pointerEvents: 'none',
        maxWidth: 220,
        fontSize: 10,
        lineHeight: 1.25,
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
        background: 'rgba(0,0,0,0.78)',
        color: '#bef264',
        padding: '6px 8px',
        borderRadius: 6,
        wordBreak: 'break-all',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ color: '#86efac', marginBottom: 4 }}>[TT-VIEWPORT] panel</div>
      <div>
        seq={snap.seq} perfNow={snap.perfNow.toFixed(2)}
      </div>
      <div>
        navBottomGap={snap.navBottomGap ?? '—'} navRectBottom={snap.navRectBottom ?? '—'}
      </div>
      <div>route: {snap.route}</div>
      <div>innerH: {snap.innerHeight} outerH: {snap.outerHeight}</div>
      <div>clientH: {snap.clientHeight}</div>
      <div>vvh: {snap.vvh ?? '—'} vvTop: {snap.vvOffsetTop ?? '—'}</div>
      <div>vvPageTop: {snap.vvPageTop ?? '—'}</div>
      <div>scrollY: {snap.scrollY} innerW: {snap.innerWidth}</div>
      <div>dpr: {snap.devicePixelRatio}</div>
      <div style={{ opacity: 0.9 }} title={snap.uaShort}>
        ua: {snap.uaShort}
      </div>
      <div>tt-mode: {snap.terminalMode ? 'yes' : 'no'}</div>
      <div>
        body ov: {snap.bodyOverflowY}
        {snap.bodyOverflowHidden ? ' (hidden)' : ''}
      </div>
      <div>safe↓: {snap.safeAreaBottom || '0'}</div>
      <div style={{ marginTop: 4, opacity: 0.85 }}>
        last: r={snap.reason}
        <br />
        wall={snap.timestamp}
      </div>
    </div>
  );
}
