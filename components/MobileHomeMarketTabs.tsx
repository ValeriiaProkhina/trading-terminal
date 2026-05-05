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

export type MobileHomeMarketTab = 'popular' | 'crypto' | 'forex' | 'stocks';

const LIST_CAP = 8;
const FETCH_LIMIT = 32;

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
}

export function MobileHomeMarketTabs({ language, onInstrumentClick, filter247 = false }: MobileHomeMarketTabsProps) {
  const t = translations[language]?.trading || translations['en'].trading;
  const [active, setActive] = useState<MobileHomeMarketTab>('popular');
  const [rows, setRows] = useState<MobileHomeInstrumentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [sparklineBySymbol, setSparklineBySymbol] = useState<Record<string, number[]>>({});
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });

  const tabBarInnerRef = useRef<HTMLDivElement>(null);
  const tabButtonRefs = useRef<Partial<Record<MobileHomeMarketTab, HTMLButtonElement | null>>>({});

  const tabs = useMemo(
    () =>
      [
        { id: 'popular' as const, label: 'Popular' },
        { id: 'crypto' as const, label: t.categories?.crypto ?? 'Crypto' },
        { id: 'forex' as const, label: t.categories?.currencies ?? 'Forex' },
        { id: 'stocks' as const, label: t.stocksCategory ?? 'Stocks' },
      ] as const,
    [t.categories?.crypto, t.categories?.currencies, t.stocksCategory],
  );

  const syncIndicator = useCallback(() => {
    const row = tabBarInnerRef.current;
    const btn = tabButtonRefs.current[active];
    if (!row || !btn) {
      setIndicator({ left: 0, width: 0 });
      return;
    }
    setIndicator({
      left: btn.offsetLeft,
      width: btn.offsetWidth,
    });
  }, [active]);

  useLayoutEffect(() => {
    syncIndicator();
  }, [syncIndicator, tabs]);

  useEffect(() => {
    const row = tabBarInnerRef.current;
    if (!row || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => syncIndicator());
    ro.observe(row);
    return () => ro.disconnect();
  }, [syncIndicator]);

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
      else if (tab === 'stocks') params.set('category', 'stock');

      const instRes = await authFetch(`/api/instruments?${params.toString()}`, { signal });

      if (!instRes?.ok) throw new Error('instruments');

      const instData = await instRes.json();
      const list = (instData.instruments || []) as Record<string, unknown>[];

      let built: MobileHomeInstrumentRow[] = list.map((inst) => {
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

      if (tab === 'popular') {
        const hasAnyPct = built.some((r) => r.changePercent != null);
        if (hasAnyPct) {
          built = [...built].sort((a, b) => {
            const av = a.changePercent != null ? Math.abs(a.changePercent) : -1;
            const bv = b.changePercent != null ? Math.abs(b.changePercent) : -1;
            return bv - av;
          });
        }
      }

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

  const top3Key = useMemo(() => {
    const visible = filter247 ? rows.filter((r) => r.is247) : rows;
    return visible
      .slice(0, 3)
      .map((r) => r.symbol)
      .join('|');
  }, [rows, filter247]);

  useEffect(() => {
    if (loading || error) return;
    const symbols = top3Key ? top3Key.split('|').filter(Boolean) : [];
    if (symbols.length === 0) {
      setSparklineBySymbol({});
      return;
    }

    const controller = new AbortController();

    void (async () => {
      if (controller.signal.aborted) return;

      const results = await Promise.all(
        symbols.map(async (sym) => {
          try {
            const closes = await fetchBarsCloses(sym, 12, controller.signal);
            return { sym, closes };
          } catch (err) {
            if ((err as Error)?.name === 'AbortError') return null;
            return null;
          }
        }),
      );

      if (controller.signal.aborted) return;

      const next: Record<string, number[]> = {};
      for (const item of results) {
        if (!item) continue;
        const { sym, closes } = item;
        if (closes != null && closes.length > 0) {
          next[sym] = closes;
        }
      }
      setSparklineBySymbol(next);
    })();

    return () => controller.abort();
  }, [loading, error, top3Key]);

  const visibleRows = filter247 ? rows.filter((r) => r.is247) : rows;

  return (
    <div className="space-y-3">
      <p className="text-[11px] font-medium uppercase tracking-widest text-gray-400 dark:text-gray-500 px-0.5">
        Markets
      </p>
      <div className="overflow-x-auto scrollbar-hide pb-1 -mx-1 px-1">
        <div ref={tabBarInnerRef} className="relative flex gap-5 min-w-max">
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
                }}
                type="button"
                onClick={() => setActive(tab.id)}
                className={`shrink-0 px-2 py-1.5 text-[13px] font-medium transition-colors outline-none
                  focus-visible:ring-2 focus-visible:ring-gray-400/50 dark:focus-visible:ring-white/30 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent rounded-md
                  ${
                    isActive
                      ? 'text-gray-900 dark:text-white'
                      : 'text-gray-500 dark:text-white/40'
                  }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2 min-h-[120px]">
        {/* Skeleton only on initial load when no rows exist yet */}
        {loading && rows.length === 0 &&
          Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="w-full h-14 rounded-xl bg-gray-100 dark:bg-white/[0.06] animate-pulse"
            />
          ))}

        {/* Error state — only when not loading */}
        {!loading && error && (
          <p className="text-sm text-center text-gray-500 dark:text-gray-400 py-6">
            Could not load markets.
          </p>
        )}

        {/* Empty state — only after load completes with no results */}
        {!loading && !error && visibleRows.length === 0 && (
          <p className="text-sm text-center text-gray-500 dark:text-gray-400 py-6">
            {filter247 ? 'No 24/7 instruments in this category.' : 'No instruments in this list.'}
          </p>
        )}

        {/* Stale data visible while loading next tab — prevents layout shift */}
        {!error &&
          visibleRows.map((row) => (
            <div
              key={row.symbol}
              className={`transition-opacity duration-200 ${loading ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}
            >
              <MobileHomeInstrumentCard
                symbol={row.symbol}
                displayName={row.displayName}
                category={row.category}
                priceLabel={row.price != null ? formatPrice(row.price, row.category) : '—'}
                changePercent={row.changePercent}
                is247={row.is247}
                sparkline={sparklineBySymbol[row.symbol]}
                onClick={() => onInstrumentClick(row.symbol)}
              />
            </div>
          ))}
      </div>
    </div>
  );
}
