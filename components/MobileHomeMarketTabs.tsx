import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { authFetch } from '../utils/authFetch';
import { fetchBarsCloses } from '../utils/fetchBarsCloses';
import { formatPrice } from '../utils/formatPrice';
import { apiChangePercent, deriveIs247 } from '../utils/priceMapUtils';
import type { Language } from '../App';
import { translations } from '../translations';
import { MobileHomeInstrumentCard } from './MobileHomeInstrumentCard';

export type MobileHomeMarketTab = 'crypto' | 'forex' | 'commodity' | 'stocks' | 'etf';

/** Visible rows cap (each row gets a sparkline fetch within concurrency batches). */
const LIST_CAP = 6;
const FETCH_LIMIT = 32;

/** Max parallel GET /api/bars calls (remaining requests run in subsequent batches). */
const BARS_CONCURRENCY = 4;

async function fetchSparklinesInChunks(
  symbols: string[],
  signal: AbortSignal,
): Promise<Record<string, number[]>> {
  const out: Record<string, number[]> = {};
  for (let i = 0; i < symbols.length; i += BARS_CONCURRENCY) {
    if (signal.aborted) return out;
    const batch = symbols.slice(i, i + BARS_CONCURRENCY);
    let pairs: readonly { sym: string; closes: number[] | null }[];
    try {
      pairs = await Promise.all(
        batch.map(async (sym) => {
          try {
            const closes = await fetchBarsCloses(sym, 12, signal);
            return { sym, closes } as const;
          } catch (err) {
            if ((err as Error)?.name === 'AbortError') throw err;
            return { sym, closes: null } as const;
          }
        }),
      );
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return out;
      throw err;
    }
    if (signal.aborted) return out;
    for (const { sym, closes } of pairs) {
      if (closes != null && closes.length > 0) out[sym] = closes;
    }
  }
  return out;
}

export type MobileHomeInstrumentRow = {
  symbol: string;
  displayName: string;
  category: string;
  price: number | null;
  changePercent: number | null;
  /** True when session === "24x7" (from API) or category === "crypto" (fallback). */
  is247: boolean;
};

interface MobileHomeMarketTabsProps {
  language: Language;
  onInstrumentClick: (symbol: string) => void;
  /** When true, show only 24/7 instruments. */
  filter247?: boolean;
  /** Opens Trade / watchlist (existing home → terminal flow). */
  onViewMoreMarkets?: () => void;
  /** Called whenever the user switches market tabs — used to pre-select the watchlist category. */
  onCategoryChange?: (category: MobileHomeMarketTab) => void;
}

export function MobileHomeMarketTabs({
  language,
  onInstrumentClick,
  filter247 = false,
  onViewMoreMarkets,
  onCategoryChange,
}: MobileHomeMarketTabsProps) {
  const t = translations[language]?.trading || translations['en'].trading;
  const tHome = t.mobileHome ?? translations.en.trading.mobileHome;
  const [active, setActive] = useState<MobileHomeMarketTab>('crypto');
  const [rows, setRows] = useState<MobileHomeInstrumentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [sparklineBySymbol, setSparklineBySymbol] = useState<Record<string, number[]>>({});
  /** True while chunked /api/bars fetches run for the current visible list (sparkline area only). */
  const [sparklinesLoading, setSparklinesLoading] = useState(false);
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });

  const tabBarInnerRef = useRef<HTMLDivElement>(null);
  const tabScrollContainerRef = useRef<HTMLDivElement>(null);
  const tabButtonRefs = useRef<Partial<Record<MobileHomeMarketTab, HTMLButtonElement | null>>>({});

  const tabs = useMemo(
    () =>
      [
        { id: 'crypto' as const, label: t.categories?.crypto ?? 'Crypto' },
        { id: 'forex' as const, label: t.categories?.currencies ?? 'Forex' },
        { id: 'stocks' as const, label: t.stocksCategory ?? 'Stocks' },
        { id: 'etf' as const, label: t.categoryEtf ?? 'ETF' },
        { id: 'commodity' as const, label: t.categories?.commodity ?? 'Commodities' },
      ] as const,
    [t.categories?.crypto, t.categories?.currencies, t.categories?.commodity, t.stocksCategory, t.categoryEtf],
  );

  const syncIndicator = useCallback(() => {
    const row = tabBarInnerRef.current;
    const btn = tabButtonRefs.current[active];
    if (!row || !btn) {
      setIndicator((prev) => (prev.left === 0 && prev.width === 0 ? prev : { left: 0, width: 0 }));
      return;
    }
    const next = { left: btn.offsetLeft, width: btn.offsetWidth };
    setIndicator((prev) => (prev.left === next.left && prev.width === next.width ? prev : next));
    const activeBtn = tabButtonRefs.current[active];
    const scrollContainer = tabScrollContainerRef.current;
    if (activeBtn && scrollContainer) {
      const btnLeft = activeBtn.offsetLeft;
      const btnWidth = activeBtn.offsetWidth;
      const containerWidth = scrollContainer.offsetWidth;
      scrollContainer.scrollLeft = btnLeft - containerWidth / 2 + btnWidth / 2;
    }
  }, [active]);

  useLayoutEffect(() => {
    syncIndicator();
  }, [syncIndicator, tabs, language]);

  useEffect(() => {
    const row = tabBarInnerRef.current;
    if (!row || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => syncIndicator());
    ro.observe(row);
    return () => ro.disconnect();
  }, [syncIndicator, tabs]);

  useEffect(() => {
    const onResize = () => syncIndicator();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [syncIndicator]);

  const load = useCallback(async (tab: MobileHomeMarketTab, signal: AbortSignal) => {
    setLoading(true);
    setError(false);
    try {
      const params = new URLSearchParams();
      params.set('limit', String(FETCH_LIMIT));
      params.set('offset', '0');
      if (tab === 'crypto') params.set('category', 'crypto');
      else if (tab === 'forex') params.set('category', 'forex');
      else if (tab === 'commodity') params.set('category', 'commodity');
      else if (tab === 'stocks') params.set('category', 'stock');
      else if (tab === 'etf') params.set('category', 'etf');

      const instRes = await authFetch(`/api/instruments?${params.toString()}`, { signal });

      if (!instRes?.ok) throw new Error('instruments');

      const instData = await instRes.json();
      const list = (instData.instruments || []) as Record<string, unknown>[];

      const built: MobileHomeInstrumentRow[] = list.map((inst) => {
        const symbol = String(inst.symbol ?? '');
        const displayName = String(inst.name ?? symbol);
        const category = String(inst.category ?? 'commodity');
        const basePrice = Number(inst.base_price) || 0;
        const price = basePrice > 0 ? basePrice : null;
        const changePercent = apiChangePercent(inst);
        const is247 = deriveIs247(inst.session, category);
        return {
          symbol,
          displayName,
          category,
          price,
          changePercent,
          is247,
        };
      });

      setRows(built.slice(0, LIST_CAP));
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      setError(true);
      setRows([]);
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void load(active, controller.signal);
    return () => controller.abort();
  }, [active, load]);

  useEffect(() => {
    onCategoryChange?.(active);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Stable key for all visible symbols (each gets a bars fetch, chunked). */
  const visibleSparklineKey = useMemo(() => {
    const visible = filter247 ? rows.filter((r) => r.is247) : rows;
    return visible.map((r) => r.symbol).join('|');
  }, [rows, filter247]);

  useEffect(() => {
    if (loading || error) {
      setSparklinesLoading(false);
      return;
    }
    const symbols = visibleSparklineKey ? visibleSparklineKey.split('|').filter(Boolean) : [];
    if (symbols.length === 0) {
      setSparklineBySymbol({});
      setSparklinesLoading(false);
      return;
    }

    setSparklinesLoading(true);
    const controller = new AbortController();

    void (async () => {
      try {
        const next = await fetchSparklinesInChunks(symbols, controller.signal);
        if (controller.signal.aborted) return;
        setSparklineBySymbol(next);
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
        if (import.meta.env.DEV) console.debug('MobileHomeMarketTabs sparklines:', err);
      } finally {
        if (!controller.signal.aborted) {
          setSparklinesLoading(false);
        }
      }
    })();

    return () => controller.abort();
  }, [loading, error, visibleSparklineKey]);

  const visibleRows = filter247 ? rows.filter((r) => r.is247) : rows;

  return (
    <div className="relative space-y-3 border-t border-gray-200/55 pt-4 dark:border-white/[0.07]">
      <p className="px-0.5 text-[11px] font-medium uppercase tracking-widest text-gray-400 dark:text-gray-500">
        {tHome.markets ?? 'Markets'}
      </p>
      <div ref={tabScrollContainerRef} data-tabs-scroll className="overflow-x-auto scrollbar-hide -mx-1 border-b border-gray-200/45 px-1 pb-1 dark:border-white/[0.06]">
        <div ref={tabBarInnerRef} className="relative flex min-w-max gap-5">
          <div
            className="tt-mobile-tab-indicator"
            style={{
              width: Math.max(0, indicator.width),
              transform: `translateX(${indicator.left}px)`,
            }}
            aria-hidden
          />
          {tabs.map((tab) => {
            const isActive = active === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabButtonRefs.current[tab.id] = el;
                  if (el && tab.id === active) syncIndicator();
                }}
                type="button"
                onClick={() => {
                  setActive(tab.id);
                  onCategoryChange?.(tab.id);
                }}
                className={`shrink-0 rounded-lg px-2.5 py-2 text-[13px] font-medium outline-none transition-colors
                  active:scale-[var(--tt-press-scale,0.985)] active:opacity-90
                  focus-visible:ring-2 focus-visible:ring-[var(--interactive-focus-ring)]
                  focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-base
                  ${
                    isActive
                      ? 'text-gray-900 dark:text-white'
                      : 'text-gray-600 dark:text-white/55'
                  }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex min-h-[120px] flex-col gap-2.5">
        {/* Skeleton only on initial load when no rows exist yet */}
        {loading &&
          rows.length === 0 &&
          Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-14 w-full animate-pulse rounded-xl border border-gray-200/50 bg-gray-100/90 dark:border-white/[0.06] dark:bg-white/[0.05]"
            />
          ))}

        {/* Error state — only when not loading */}
        {!loading && error && (
          <p className="py-6 text-center text-sm text-gray-500 dark:text-white/45">Could not load markets.</p>
        )}

        {/* Empty state — only after load completes with no results */}
        {!loading && !error && visibleRows.length === 0 && (
          <p className="py-6 text-center text-sm text-gray-500 dark:text-white/45">
            {filter247 ? 'No 24/7 instruments in this category.' : 'No instruments in this list.'}
          </p>
        )}

        {/* Stale data visible while loading next tab — prevents layout shift */}
        {!error &&
          visibleRows.map((row) => (
            <div
              key={row.symbol}
              className={`transition-opacity duration-200 ${loading ? 'pointer-events-none opacity-40' : 'opacity-100'}`}
            >
              <MobileHomeInstrumentCard
                symbol={row.symbol}
                displayName={row.displayName}
                category={row.category}
                priceLabel={row.price != null ? formatPrice(row.price, row.category) : '—'}
                changePercent={row.changePercent}
                is247={row.is247}
                sparkline={sparklineBySymbol[row.symbol]}
                sparklineLoading={
                  sparklinesLoading &&
                  !(
                    sparklineBySymbol[row.symbol] != null && sparklineBySymbol[row.symbol]!.length > 1
                  )
                }
                onClick={() => onInstrumentClick(row.symbol)}
              />
            </div>
          ))}

        {!loading && !error && visibleRows.length > 0 && onViewMoreMarkets ? (
          <button
            type="button"
            onClick={onViewMoreMarkets}
            className="mx-auto mt-1 flex items-center justify-center gap-1 rounded-xl border border-gray-200/75 bg-white/70 px-4 py-2.5 text-center text-[13px] font-medium text-gray-700 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all hover:border-gray-300/85 hover:bg-gray-50/95 hover:text-gray-900 active:scale-[var(--tt-press-scale,0.985)] dark:border-white/[0.09] dark:bg-white/[0.03] dark:text-white/70 dark:shadow-none dark:hover:border-white/[0.12] dark:hover:bg-[var(--tt-hover-bg)] dark:hover:text-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--interactive-focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-base"
          >
            {t.viewMoreMarkets ?? 'View more'} →
          </button>
        ) : null}
      </div>
    </div>
  );
}
