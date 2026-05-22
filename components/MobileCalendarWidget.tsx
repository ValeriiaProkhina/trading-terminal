import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import type { Language } from '../App';

const TV_EVENTS_EMBED_BASE =
  'https://s3.tradingview.com/external-embedding/embed-widget-events.js';
 
const FALLBACK_SURFACE_LIGHT = '#f1f5f9';
const FALLBACK_SURFACE_DARK = '#121a22';

function resolveCssSurfaceColor(): string {
  if (typeof document === 'undefined') return '';
  try {
    return getComputedStyle(document.documentElement)
      .getPropertyValue('--bg-surface')
      .trim();
  } catch {
    return '';
  }
}


export function MobileCalendarWidget({
  isDarkMode,
  language = 'en',
}: {
  isDarkMode: boolean;
  language?: Language;
}) {
  const tvRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  /** Resolved rgb/hex from `--bg-surface` after `html.dark` / layout (not the raw `var(...)` string). */
  const [resolvedSurface, setResolvedSurface] = useState(resolveCssSurfaceColor);

  const colorTheme = isDarkMode ? 'dark' : 'light';

  useLayoutEffect(() => {
    setResolvedSurface(resolveCssSurfaceColor());
  }, [isDarkMode]);

  useEffect(() => {
    let cancelled = false;
    let failSafe = 0;
    let raf1 = 0;
    let raf2 = 0;
    let mountTimer = 0;
    let nudgeTimers: number[] = [];

    const finishLoading = () => {
      if (!cancelled) {
        setLoading(false);
      }
    };

    const nudgeTvIframes = (root: HTMLElement | null) => {
      if (!root) return;
      const iframes = root.querySelectorAll('iframe');
      iframes.forEach((iframe) => {
        try {
          iframe.style.transform = 'translateZ(0)';
          void iframe.offsetWidth;
          iframe.style.transform = '';
        } catch {
          /* ignore */
        }
      });
    };

    const mountWidget = () => {
      if (cancelled) return;

      const el = tvRef.current;

      if (!el) return;

      setLoading(true);

      el.innerHTML = '';

      const widget = document.createElement('div');
      widget.className = 'tradingview-widget-container__widget h-full w-full';
      el.appendChild(widget);

      let bg = resolveCssSurfaceColor() || resolvedSurface;
      if (!bg) {
        bg = colorTheme === 'dark' ? FALLBACK_SURFACE_DARK : FALLBACK_SURFACE_LIGHT;
      }

      const script = document.createElement('script');
      const cacheBust = `?v=${Date.now()}`;
      script.src = `${TV_EVENTS_EMBED_BASE}${cacheBust}`;
      script.type = 'text/javascript';
      script.async = true;

      const config: Record<string, string | boolean> = {
        colorTheme,
        isTransparent: colorTheme !== 'dark',
        width: '100%',
        height: '100%',
        /** TV expects short codes (`en`, `ru`, `es`, `pl`) — same as NewsPage economic calendar. */
        locale: language,
        importanceFilter: '0,1',
        currencyFilter: 'USD,EUR',
        backgroundColor: bg,
      };

      script.innerHTML = JSON.stringify(config);

      const onScriptDone = () => {
        if (cancelled) return;
        finishLoading();
        nudgeTvIframes(el);
        for (const ms of [200, 450, 800]) {
          nudgeTimers.push(
            window.setTimeout(() => {
              if (!cancelled) nudgeTvIframes(el);
            }, ms)
          );
        }
      };

      script.addEventListener('load', onScriptDone);
      script.addEventListener('error', onScriptDone);

      el.appendChild(script);

      failSafe = window.setTimeout(() => {
        finishLoading();
      }, 10000);
    };

    const isIOS =
      typeof navigator !== 'undefined' &&
      /iPad|iPhone|iPod/.test(navigator.userAgent);
    const iosDeferMs = isIOS ? 100 : 0;

    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        mountTimer = window.setTimeout(mountWidget, iosDeferMs);
      });
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.clearTimeout(mountTimer);
      window.clearTimeout(failSafe);
      for (const id of nudgeTimers) window.clearTimeout(id);
      if (tvRef.current) {
        tvRef.current.innerHTML = '';
      }
    };
  }, [colorTheme, resolvedSurface, language]);

  const hostBg =
    resolvedSurface ||
    (colorTheme === 'dark' ? FALLBACK_SURFACE_DARK : FALLBACK_SURFACE_LIGHT);

  return (
    <div
      key={`tv-calendar-${colorTheme}-${language}`}
      className={`
        relative
        py-4
        h-[420px]
        min-h-[420px]
        overflow-hidden
        bg-[var(--bg-surface)]
        ${isDarkMode ? 'rounded-none' : 'rounded-2xl'}
      `}
      style={{ backgroundColor: hostBg }}
    >
      {loading && (
        <div
          className="
            pointer-events-none
            absolute
            inset-0
            z-10
            flex
            items-center
            justify-center
            bg-[var(--bg-surface)]
          "
          aria-hidden
          style={{ backgroundColor: hostBg }}
        >
          <Loader2
            className={`
              h-8
              w-8
              animate-spin
              ${
                colorTheme === 'dark'
                  ? 'text-white/45'
                  : 'text-gray-400'
              }
            `}
          />
        </div>
      )}

      <div
        ref={tvRef}
        className="tradingview-widget-container h-full w-full min-h-0"
      />
    </div>
  );
}
