import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';

const TV_EVENTS_WIDGET_SRC = 'https://s3.tradingview.com/external-embedding/embed-widget-events.js';

export function MobileCalendarWidget({ isDarkMode }: { isDarkMode: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (el.querySelector(`script[src="${TV_EVENTS_WIDGET_SRC}"]`)) {
      setLoading(false);
      return;
    }

    setLoading(true);

    el.innerHTML =
      '<div class="tradingview-widget-container__widget h-full w-full"></div>';

    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = TV_EVENTS_WIDGET_SRC;
    script.async = true;
    script.innerHTML = JSON.stringify({
      colorTheme: isDarkMode ? 'dark' : 'light',
      isTransparent: true,
      width: '100%',
      height: '100%',
      locale: 'en',
      importanceFilter: '0,1',
      currencyFilter: 'USD,EUR',
    });

    const finishLoading = () => setLoading(false);
    script.addEventListener('load', finishLoading);
    script.addEventListener('error', finishLoading);
    const failSafe = window.setTimeout(finishLoading, 10000);

    el.appendChild(script);

    return () => {
      window.clearTimeout(failSafe);
      script.removeEventListener('load', finishLoading);
      script.removeEventListener('error', finishLoading);
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, [isDarkMode]);

  return (
    <div className="relative min-h-[500px] h-[500px] w-full">
      <div
        ref={containerRef}
        className="tradingview-widget-container h-full w-full"
        aria-busy={loading}
      />
      {loading ? (
        <div
          className="pointer-events-none absolute inset-0 z-10 flex h-full w-full items-center justify-center bg-gray-100/85 dark:bg-gray-950/60"
          aria-hidden
        >
          <Loader2 className="h-8 w-8 animate-spin text-gray-400 dark:text-white/45" />
        </div>
      ) : null}
    </div>
  );
}
