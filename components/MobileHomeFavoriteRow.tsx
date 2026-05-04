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
import { Star, ChevronRight } from 'lucide-react';
import { authFetch } from '../utils/authFetch';
import { formatPrice } from '../utils/formatPrice';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface FavoriteItem {
  /** Original symbol as returned by /api/favorites (may include "/"). */
  symbol: string;
  /** Display label — same as symbol but slashes kept for readability (e.g. "BTC/USD"). */
  label: string;
  price: number | null;
  pct: number | null;
  category: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Extract canonical symbol string from a favorites entry (string or object). */
function extractSymbol(entry: unknown): string | null {
  if (typeof entry === 'string') return entry.trim() || null;
  if (entry && typeof entry === 'object') {
    const o = entry as Record<string, unknown>;
    const raw = o.instrument_symbol ?? o.symbol ?? o.name;
    if (typeof raw === 'string') return raw.trim() || null;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

interface MobileHomeFavoriteRowProps {
  onInstrumentClick: (symbol: string) => void;
}

export function MobileHomeFavoriteRow({ onInstrumentClick }: MobileHomeFavoriteRowProps) {
  const [items, setItems] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // authFetch returns null when no token — skip entirely for guests.
    if (!localStorage.getItem('auth_token')) { setLoading(false); return; }

    const controller = new AbortController();
    const { signal } = controller;

    (async () => {
      try {
        // Step 1: fetch favorites list.
        const favRes = await authFetch('/api/favorites', { signal });
        if (signal.aborted) return;

        const favData = favRes?.ok
          ? (await favRes.json().catch(() => null) as Record<string, unknown> | null)
          : null;

        // Support { favorites: [...] } and { data: { favorites: [...] } } response shapes.
        const rawList = (
          favData?.favorites ??
          (favData?.data as Record<string, unknown>)?.favorites
        );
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

        // Step 2: fetch /api/instruments/{symbol} in parallel for each favorite.
        // Favorites are small lists (3-10), so N parallel ~400ms calls beats one 30s /api/prices call.
        const instResponses = await Promise.all(
          favoriteSymbols.map((sym) =>
            authFetch(`/api/instruments/${encodeURIComponent(sym)}`, { signal })
              .then((r) => (r?.ok ? r.json().catch(() => null) : null))
              .catch(() => null),
          ),
        );

        if (signal.aborted) return;

        // Step 3: merge — preserve favorites order, include even if instrument lookup failed.
        const merged: FavoriteItem[] = favoriteSymbols.map((sym, i) => {
          const data = instResponses[i] as { instrument?: Record<string, unknown> } | null;
          const inst = data?.instrument;
          const basePrice = inst ? Number(inst.base_price) : NaN;
          const pctRaw = inst ? (inst.change_percent ?? inst.changePercent) : null;
          const pct = pctRaw != null ? parseFloat(String(pctRaw)) : null;
          return {
            symbol: inst ? String(inst.symbol ?? sym) : sym,
            label: sym,
            price: Number.isFinite(basePrice) && basePrice > 0 ? basePrice : null,
            pct: pct != null && Number.isFinite(pct) ? pct : null,
            category: inst ? String(inst.category ?? '') : '',
          };
        });

        if (!signal.aborted) setItems(merged);
      } catch (err) {
        // AbortError = StrictMode cleanup — not a real failure.
        if ((err as Error)?.name !== 'AbortError' && !signal.aborted) {
          setLoading(false);
        }
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    })();

    return () => controller.abort();
  }, []);

  // Don't render skeleton for guests (no token) — loading resolves immediately.
  if (!loading && items.length === 0) return null;

  return (
    <div className="space-y-2">
      {/* Section header */}
      <p className="text-[11px] font-medium uppercase tracking-widest text-gray-400 dark:text-gray-500 px-0.5">
        Watchlist
      </p>

      {/* Horizontal scroll */}
      <div className="flex gap-3 overflow-x-auto pb-1 -mx-4 px-4">
        {loading
          ? Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="shrink-0 w-[140px] h-[108px] rounded-2xl bg-gray-100 dark:bg-gray-800 animate-pulse"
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

// ---------------------------------------------------------------------------
// Card
// ---------------------------------------------------------------------------

function FavoriteCard({ item, onClick }: { item: FavoriteItem; onClick: () => void }) {
  const up = item.pct != null && item.pct >= 0;
  const pctLabel = item.pct != null
    ? `${item.pct >= 0 ? '+' : ''}${item.pct.toFixed(2)}%`
    : null;

  // Use real category from /api/instruments when available, fall back to symbol heuristic.
  const symNorm = item.symbol.replace(/\//g, '').toUpperCase();
  const category = item.category ||
    (/^(BTC|ETH|SOL|BNB|XRP|ADA|DOT|LINK|LTC|DOGE|MATIC|AVAX)/i.test(symNorm)
      ? 'crypto'
      : /^(EUR|GBP|USD|JPY|AUD|CAD|CHF|NZD|SGD)/i.test(symNorm)
        ? 'forex'
        : 'commodity');

  return (
    <button
      type="button"
      onClick={onClick}
      className="shrink-0 w-[140px] flex flex-col justify-between rounded-2xl p-4
        bg-white dark:bg-gray-900
        border border-gray-200/80 dark:border-gray-800
        shadow-sm active:scale-[0.97] transition-transform duration-150"
    >
      {/* Top: symbol + star badge */}
      <div className="flex items-start justify-between gap-1">
        <span className="text-[13px] font-bold text-gray-900 dark:text-white truncate leading-tight">
          {item.label}
        </span>
        <Star className="shrink-0 h-3.5 w-3.5 text-amber-400 fill-amber-400 dark:text-amber-300 dark:fill-amber-300" aria-hidden />
      </div>

      {/* Bottom: price + % change + chevron hint */}
      <div className="mt-3 flex items-end justify-between gap-1">
        <div className="min-w-0">
          <p className="text-[15px] font-bold tabular-nums text-gray-900 dark:text-white leading-none truncate">
            {item.price != null ? formatPrice(item.price, category) : '—'}
          </p>
          {pctLabel != null ? (
            <p
              className={`mt-1 text-[12px] font-semibold tabular-nums ${
                up ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
              }`}
            >
              {pctLabel}
            </p>
          ) : (
            <p className="mt-1 text-[11px] text-gray-400 dark:text-gray-500">—</p>
          )}
        </div>
        <ChevronRight className="shrink-0 h-4 w-4 text-gray-300 dark:text-gray-600 mb-0.5" aria-hidden />
      </div>
    </button>
  );
}
