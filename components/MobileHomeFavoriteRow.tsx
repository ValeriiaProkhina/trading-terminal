/**
 * MobileHomeFavoriteRow
 *
 * Data flow:
 *  1. GET /api/favorites             → ordered list of { instrument_symbol } objects
 *  2. Promise.all per-symbol calls   → GET /api/instruments/{symbol} for each favorite
 *     Favorites lists are small (3-10 items), so N parallel requests is fast (~400ms each).
 *     This avoids /api/prices which fetches 12k+ symbols and takes ~30s.
 *
 * Guests see an empty watchlist CTA; authenticated users see favorites or the same CTA when none.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Star } from 'lucide-react';
import type { Language } from '../App';
import { translations } from '../translations';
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
  /**
   * Combined callback: opens instrument chart AND pre-selects Favorites in watchlist
   * in one atomic trigger (avoids the useLayoutEffect / useEffect ordering race).
   * When provided, replaces the onFavoriteClick + onInstrumentClick pair for card taps.
   */
  onFavoriteItemOpen?: (symbol: string) => void;
  /** Called before instrument click so watchlist can pre-select Favorites tab. */
  onFavoriteClick?: () => void;
  /** From TradingTerminal — when set, row filters cards after remove (undefined = show all from fetch). */
  favoriteInstruments?: Set<string>;
  onToggleFavorite?: (symbol: string, isFavorite: boolean) => void;
  /** Opens mobile watchlist with no category filter. */
  onViewAllInstruments?: () => void;
  language?: Language;
}

export function MobileHomeFavoriteRow({
  onInstrumentClick,
  onFavoriteItemOpen,
  onFavoriteClick,
  favoriteInstruments,
  onToggleFavorite,
  onViewAllInstruments,
  language = 'en',
}: MobileHomeFavoriteRowProps) {
  const [items, setItems] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);

  /** -1 = terminal has not synced favorites yet; 0+ = Set size from TradingTerminal. */
  const favoritesSyncKey = favoriteInstruments === undefined ? -1 : favoriteInstruments.size;
  const prevFavoritesSyncKeyRef = useRef<number | null>(null);

  const fetchFavorites = useCallback(async (signal: AbortSignal) => {
    if (!localStorage.getItem('auth_token')) {
      setLoading(false);
      setItems([]);
      return;
    }

    setLoading(true);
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
        if (!signal.aborted) {
          setItems([]);
          setLoading(false);
        }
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
  }, []);

  useEffect(() => {
    if (
      prevFavoritesSyncKeyRef.current === favoritesSyncKey &&
      prevFavoritesSyncKeyRef.current !== null
    ) {
      return;
    }
    prevFavoritesSyncKeyRef.current = favoritesSyncKey;

    const controller = new AbortController();
    void fetchFavorites(controller.signal);
    return () => {
      controller.abort();
      prevFavoritesSyncKeyRef.current = null;
    };
  }, [fetchFavorites, favoritesSyncKey]);

  const visibleItems = useMemo(() => {
    if (favoriteInstruments === undefined) return items;
    return items.filter(
      (i) =>
        favoriteInstruments.has(i.symbol) ||
        favoriteInstruments.has(i.symbol.replace('/', '')),
    );
  }, [items, favoriteInstruments]);

  const tHome =
    (translations[language ?? 'en']?.trading ?? translations.en.trading).mobileHome ??
    translations.en.trading.mobileHome;
  const emptyWatchlistLabel = tHome.addToWatchlist ?? 'Add to watchlist';

  return (
    <div className="space-y-2">
      <p className="tt-mobile-home-section-label px-0.5">
        {tHome.watchlist ?? 'Watchlist'}
      </p>
      <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-1 -mx-4 px-4">
        {loading
          ? Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="tt-mobile-home-skeleton-card animate-pulse" aria-hidden />
            ))
          : items.length === 0
            ? <EmptyFavoriteCard onClick={onViewAllInstruments} label={emptyWatchlistLabel} />
            : visibleItems.map((item) => (
                <FavoriteCard
                  key={item.symbol}
                  item={item}
                  onClick={() => {
                    if (onFavoriteItemOpen) {
                      onFavoriteItemOpen(item.symbol);
                    } else {
                      onFavoriteClick?.();
                      onInstrumentClick(item.symbol);
                    }
                  }}
                  isFavorite={
                    favoriteInstruments === undefined
                      ? true
                      : favoriteInstruments.has(item.symbol) ||
                        favoriteInstruments.has(item.symbol.replace('/', ''))
                  }
                  onToggleFavorite={onToggleFavorite}
                />
              ))}
      </div>
    </div>
  );
}

function FavoriteCard({
  item,
  onClick,
  isFavorite = true,
  onToggleFavorite,
}: {
  item: FavoriteItem;
  onClick: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: (symbol: string, isFavorite: boolean) => void;
}) {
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
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      className="tt-mobile-home-market-card cursor-pointer"
    >
      <div className="tt-mobile-home-card-top">
        <div className="tt-mobile-home-card-icon-wrap" aria-hidden>
          <InstrumentLogo
            symbol={item.symbol}
            category={category}
            letterBadgeVariant="featuredCard"
            className="flex h-full w-full items-center justify-center text-[11px] leading-none"
            imgClassName="h-full w-full rounded-full object-cover"
          />
        </div>

        <div className="tt-mobile-home-card-text-col">
          <div className="flex min-w-0 items-start justify-between gap-1.5">
            <p className="tt-mobile-home-card-title tt-mobile-home-card-title--ellipsis min-w-0 flex-1 pr-1" title={item.name}>
              {item.name}
            </p>
            <button
              type="button"
              aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite?.(item.symbol, isFavorite);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              className="mt-0.5 shrink-0 rounded-md p-1 -m-1 transition-colors hover:bg-amber-50 dark:hover:bg-amber-400/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/50"
            >
              <Star
                className={`h-4 w-4 transition-colors ${
                  isFavorite
                    ? 'fill-amber-400/90 text-amber-400/90 dark:fill-amber-300 dark:text-amber-300'
                    : 'fill-none text-gray-300 dark:text-white/20'
                }`}
                aria-hidden
              />
            </button>
          </div>
          {is247 ? (
            <span className="tt-market-badge tt-market-badge--247" aria-label="24/7 market">
              24/7
            </span>
          ) : null}
        </div>
      </div>

      <div className="tt-mobile-home-card-price-row">
        <span className="tt-mobile-home-card-value">
          {item.price != null ? formatPrice(item.price, category) : '—'}
        </span>
        {pctLabel != null ? (
          <span className={`tt-mobile-home-card-pct ${up ? 'tt-mobile-home-card-pct--up' : 'tt-mobile-home-card-pct--down'}`}>
            {pctLabel}
          </span>
        ) : (
          <span className="tt-mobile-home-card-pct tt-mobile-home-card-pct--muted">—</span>
        )}
      </div>
    </div>
  );
}

function EmptyFavoriteCard({ onClick, label }: { onClick?: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="tt-mobile-home-market-card min-w-1/2 w-1/2 flex flex-col items-center justify-center gap-3 py-5"
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 dark:bg-primary-outline/10">
        <Plus className="h-5 w-5 text-primary dark:text-primary-outline" />
      </div>
      <span className="text-center text-[12px] font-medium leading-tight text-gray-500 dark:text-white/40 px-1">
        {label}
      </span>
    </button>
  );
}
