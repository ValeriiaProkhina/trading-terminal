import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { authFetch } from '../utils/authFetch';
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

      // /api/instruments already contains base_price, change, change_percent —
      // no need for a separate /api/prices call (which fetches 12k+ symbols and takes ~30s).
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
        return { symbol, displayName, category, price, changePercent, is247 };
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
      // AbortError = StrictMode cleanup or tab change — don't show error state.
      if ((err as Error)?.name === 'AbortError') return;
      setError(true);
      setRows([]);
    } finally {
      // Only reset loading if the signal wasn't aborted (avoids stomping second mount).
      if (!signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void load(active, controller.signal);
    return () => controller.abort();
  }, [active, load]);

  const visibleRows = filter247 ? rows.filter((r) => r.is247) : rows;

  return (
    <div className="space-y-3">
      <p className="text-[11px] font-medium uppercase tracking-widest text-gray-400 dark:text-gray-500 px-0.5">
        Markets
      </p>
      <div className="flex gap-1 overflow-x-auto pb-1 -mx-1 px-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActive(tab.id)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
              active === tab.id
                ? 'bg-primary text-white dark:bg-primary-outline dark:text-gray-900'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="space-y-2 min-h-[120px]">
        {loading &&
          Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-[72px] rounded-xl bg-gray-100 dark:bg-gray-800 animate-pulse"
            />
          ))}
        {!loading && error && (
          <p className="text-sm text-center text-gray-500 dark:text-gray-400 py-6">
            Could not load markets.
          </p>
        )}
        {!loading && !error && visibleRows.length === 0 && (
          <p className="text-sm text-center text-gray-500 dark:text-gray-400 py-6">
            {filter247 ? 'No 24/7 instruments in this category.' : 'No instruments in this list.'}
          </p>
        )}
        {!loading &&
          !error &&
          visibleRows.map((row) => (
            <MobileHomeInstrumentCard
              key={row.symbol}
              symbol={row.symbol}
              displayName={row.displayName}
              priceLabel={row.price != null ? formatPrice(row.price, row.category) : '—'}
              changePercent={row.changePercent}
              is247={row.is247}
              onClick={() => onInstrumentClick(row.symbol)}
            />
          ))}
      </div>
    </div>
  );
}
