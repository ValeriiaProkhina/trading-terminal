/**
 * MobileHomeFavoriteRow
 *
 * Data flow:
 *  1. GET /api/favorites             → ordered list of { instrument_symbol } objects
 *  2. Promise.all per-symbol calls   → GET /api/instruments/{symbol} for each favorite
 *     Favorites lists are small (3-10 items), so N parallel requests is fast (~400ms each).
 *     This avoids /api/prices which fetches 12k+ symbols and takes ~30s.
 *
 * Renders nothing when:
 *  - user is not authenticated
 *  - favorites list is empty
 */
import React, { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { authFetch } from '../utils/authFetch';
import { formatPrice } from '../utils/formatPrice';
import { deriveIs247 } from '../utils/priceMapUtils';
import { InstrumentLogo } from './trading/InstrumentLogo';

interface FavoriteItem {
  symbol: string;
  /** Display name from /api/instruments when available. */
  name: string;
  price: number | null;
  pct: number | null;
  category: string;
  session: string;
}

function extractSymbol(entry: unknown): string | null {
  if (typeof entry === 'string') return entry.trim() || null;
  if (entry && typeof entry === 'object') {
    const o = entry as Record<string, unknown>;
    const raw = o.instrument_symbol ?? o.symbol ?? o.name;
    if (typeof raw === 'string') return raw.trim() || null;
  }
  return null;
}

interface MobileHomeFavoriteRowProps {
  onInstrumentClick: (symbol: string) => void;
}

export function MobileHomeFavoriteRow({ onInstrumentClick }: MobileHomeFavoriteRowProps) {
  const [items, setItems] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem('auth_token')) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;

    (async () => {
      try {
        const favRes = await authFetch('/api/favorites', { signal });
        if (signal.aborted) return;

        const favData = favRes?.ok
          ? ((await favRes.json().catch(() => null)) as Record<string, unknown> | null)
          : null;

        const rawList = favData?.favorites ?? (favData?.data as Record<string, unknown>)?.favorites;
        const favoriteSymbols: string[] = [];
        if (Array.isArray(rawList)) {
          for (const entry of rawList) {
            const sym = extractSymbol(entry);
            if (sym) favoriteSymbols.push(sym);
          }
        }

        if (favoriteSymbols.length === 0 || signal.aborted) {
          if (!signal.aborted) setLoading(false);
          return;
        }

        const instResponses = await Promise.all(
          favoriteSymbols.map((sym) =>
            authFetch(`/api/instruments/${encodeURIComponent(sym)}`, { signal })
              .then((r) => (r?.ok ? r.json().catch(() => null) : null))
              .catch(() => null),
          ),
        );

        if (signal.aborted) return;

        const merged: FavoriteItem[] = favoriteSymbols.map((sym, i) => {
          const data = instResponses[i] as { instrument?: Record<string, unknown> } | null;
          const inst = data?.instrument;
          const basePrice = inst ? Number(inst.base_price) : NaN;
          const pctRaw = inst ? (inst.change_percent ?? inst.changePercent) : null;
          const pct = pctRaw != null ? parseFloat(String(pctRaw)) : null;
          const resolvedSym = inst ? String(inst.symbol ?? sym) : sym;
          const name = inst ? String(inst.name ?? resolvedSym) : sym;
          const session = inst ? String(inst.session ?? '') : '';
          const category = inst ? String(inst.category ?? '') : '';
          return {
            symbol: resolvedSym,
            name,
            price: Number.isFinite(basePrice) && basePrice > 0 ? basePrice : null,
            pct: pct != null && Number.isFinite(pct) ? pct : null,
            category:
              category ||
              (() => {
                const symNorm = resolvedSym.replace(/\//g, '').toUpperCase();
                if (/^(BTC|ETH|SOL|BNB|XRP|ADA|DOT|LINK|LTC|DOGE|MATIC|AVAX)/i.test(symNorm))
                  return 'crypto';
                if (/^(EUR|GBP|USD|JPY|AUD|CAD|CHF|NZD|SGD)/i.test(symNorm)) return 'forex';
                return 'commodity';
              })(),
            session,
          };
        });

        if (!signal.aborted) setItems(merged);
      } catch (err) {
        if ((err as Error)?.name !== 'AbortError' && !signal.aborted) {
          setLoading(false);
        }
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    })();

    return () => controller.abort();
  }, []);

  if (!loading && items.length === 0) return null;

  return (
    <div className="space-y-2">
      <p className="text-[11px] font-medium uppercase tracking-widest text-gray-400 dark:text-gray-500 px-0.5">
        Watchlist
      </p>
      <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-1 -mx-4 px-4">
        {loading
          ? Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="w-[160px] shrink-0 h-[120px] rounded-xl bg-gray-100 dark:bg-white/[0.06] animate-pulse"
              />
            ))
          : items.map((item) => (
              <FavoriteCard
                key={item.symbol}
                item={item}
                onClick={() => onInstrumentClick(item.symbol)}
              />
            ))}
      </div>
    </div>
  );
}

function FavoriteCard({ item, onClick }: { item: FavoriteItem; onClick: () => void }) {
  const up = item.pct != null && item.pct >= 0;
  const pctLabel = item.pct != null ? `${item.pct >= 0 ? '+' : ''}${item.pct.toFixed(2)}%` : null;
  const symNorm = item.symbol.replace(/\//g, '').toUpperCase();
  const category =
    item.category ||
    (/^(BTC|ETH|SOL|BNB|XRP|ADA|DOT|LINK|LTC|DOGE|MATIC|AVAX)/i.test(symNorm)
      ? 'crypto'
      : /^(EUR|GBP|USD|JPY|AUD|CAD|CHF|NZD|SGD)/i.test(symNorm)
        ? 'forex'
        : 'commodity');
  const is247 = deriveIs247(item.session, category);

  return (
    <button
      type="button"
      onClick={onClick}
      className="min-w-[160px] shrink-0 rounded-xl p-3 text-left
        bg-white/[0.7] dark:bg-white/[0.03]
        border border-gray-200/60 dark:border-white/[0.06]
        shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]
        outline-none transition-all duration-200
        hover:bg-gray-100/70
        dark:hover:bg-[var(--tt-hover-accent-bg)]
        dark:hover:border-[var(--tt-hover-accent-border)]
        active:scale-[var(--tt-press-scale,0.985)]
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--interactive-focus-ring)]
        focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-base
        focus-visible:border-gray-300/60 dark:focus-visible:border-[var(--tt-hover-accent-border)]"
    >
      <div className="flex items-start gap-2">
        <div
          className="shrink-0 w-[18px] h-[18px] rounded-full flex items-center justify-center bg-white/[0.12] dark:bg-white/[0.08]"
          aria-hidden
        >
          <InstrumentLogo
            symbol={item.symbol}
            category={category}
            letterBadgeVariant="featuredCard"
            className="flex h-full w-full items-center justify-center text-[11px] leading-none"
            imgClassName="h-full w-full rounded-full object-cover"
          />
        </div>

        <div className="flex-1 min-w-0 pt-0.5 flex items-start justify-between gap-1">
          <p
            className="text-[13px] font-medium text-gray-900 dark:text-white leading-tight truncate pr-1"
            title={item.name}
          >
            {item.name}
          </p>
          <Star
            className="shrink-0 h-3.5 w-3.5 text-amber-400/80 fill-amber-400/80 opacity-80 dark:text-amber-300 dark:fill-amber-300 mt-0.5"
            aria-hidden
          />
        </div>
      </div>

      <div className="mt-2 flex items-center gap-2 flex-wrap">
        <span className="text-[15px] font-semibold text-gray-900 dark:text-white tabular-nums">
          {item.price != null ? formatPrice(item.price, category) : '—'}
        </span>
        {pctLabel != null ? (
          <span
            className={`text-[12px] font-medium tabular-nums ${
              up ? 'text-emerald-500 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'
            }`}
          >
            {pctLabel}
          </span>
        ) : (
          <span className="text-[12px] font-medium text-gray-400 dark:text-white/40">—</span>
        )}
      </div>

      {is247 ? (
        <div className="mt-2 flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-violet-500 dark:bg-violet-400 shrink-0" aria-hidden />
          <span className="text-[11px] text-gray-500 dark:text-white/50">24/7 Trading</span>
        </div>
      ) : null}
    </button>
  );
}
