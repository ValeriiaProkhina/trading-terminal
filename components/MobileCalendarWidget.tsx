import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';

export function MobileCalendarWidget({ isDarkMode }: { isDarkMode: boolean }) {
  const tvRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    let scriptEl: HTMLScriptElement | null = null;
    let failSafe = 0;

    const finishLoading = () => { if (!cancelled) setLoading(false); };

    const mountWidget = () => {
      if (cancelled) return;
      const el = tvRef.current;
      if (!el) return;

      setLoading(true);

      el.querySelector<HTMLScriptElement>('script[src*="embed-widget-events"]')?.remove();
      el.querySelector<HTMLScriptElement>('script:not([src])')?.remove();
      el.querySelector('.tradingview-widget-container__widget')?.replaceChildren();

      // Inline config script FIRST
      const configScript = document.createElement('script');
      configScript.type = 'text/javascript';
      configScript.innerHTML = JSON.stringify({
        colorTheme: isDarkMode ? 'dark' : 'light',
        isTransparent: false,
        width: '100%',
        height: '100%',
        locale: 'en',
        importanceFilter: '0,1',
        currencyFilter: 'USD,EUR',
      });
      el.appendChild(configScript);

      // External loader script AFTER
      const script = document.createElement('script');
      script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-events.js';
      script.async = true;
      script.type = 'text/javascript';

      script.addEventListener('load', finishLoading);
      script.addEventListener('error', finishLoading);

      el.appendChild(script);
      scriptEl = script;
      failSafe = window.setTimeout(finishLoading, 10000);
    };

    const deferId = window.setTimeout(mountWidget, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(deferId);
      window.clearTimeout(failSafe);
      if (scriptEl) {
        scriptEl.removeEventListener('load', finishLoading);
        scriptEl.removeEventListener('error', finishLoading);
        scriptEl.remove();
        scriptEl = null;
      }
      tvRef.current
        ?.querySelector('.tradingview-widget-container__widget')
        ?.replaceChildren();
    };
  }, [isDarkMode]);

  return (
    <div
      className="relative min-h-[420px] h-[420px] overflow-hidden rounded-2xl"
      style={{ background: isDarkMode ? '#0b0f14' : '#ffffff' }}
    >
      {loading && (
        <div
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
          style={{ background: isDarkMode ? '#0b0f14' : '#ffffff' }}
          aria-hidden
        >
          <Loader2
            className={`h-8 w-8 animate-spin ${isDarkMode ? 'text-white/45' : 'text-gray-400'}`}
          />
        </div>
      )}
      <div ref={tvRef} className="tradingview-widget-container h-full w-full">
        <div className="tradingview-widget-container__widget" />
      </div>
    </div>
  );
}