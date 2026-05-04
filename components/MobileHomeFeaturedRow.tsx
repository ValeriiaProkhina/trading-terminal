import React, { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { authFetch } from '../utils/authFetch';
import { formatPrice } from '../utils/formatPrice';
import { deriveIs247 } from '../utils/priceMapUtils';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface FeaturedItem {
  symbol: string;
  /** Real name from /api/instruments (e.g. "Bitcoin", "Gold Spot"). */
  name: string;
  /** Category from /api/instruments (e.g. "crypto", "commodity", "forex"). */
  category: string;
  /** Session string from /api/instruments (e.g. "24x7", "1-5:0000-2400"). */
  session: string;
  price: number | null;
  pct: number | null;
  is247: boolean;
}

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

/**
 * Priority symbols — shown first when available.
 * No hardcoded names: every label is sourced from /api/instruments.
 */
const PREFERRED_SYMBOLS: string[] = [
  'BTCUSD',
  'ETHUSD',
  'GOLD',
  'EURUSD',
  'USOIL',
  'SP500',
  'NASDAQ',
  'XAGUSD',
];

const INST_FETCH_LIMIT = 48;
const MAX_FEATURED = 5;

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

interface MobileHomeFeaturedRowProps {
  onInstrumentClick: (symbol: string) => void;
  /** When true, show only instruments that trade 24/7. */
  filter247?: boolean;
}

export function MobileHomeFeaturedRow({ onInstrumentClick, filter247 = false }: MobileHomeFeaturedRowProps) {
  const [allItems, setAllItems] = useState<FeaturedItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    (async () => {
      try {
        // /api/instruments already contains base_price, change_percent, name, category, session.
        // No separate /api/prices call needed — that endpoint fetches 12k+ symbols and takes ~30s.
        const instRes = await authFetch(`/api/instruments?limit=${INST_FETCH_LIMIT}`, { signal });

        if (signal.aborted) return;

        const instData = instRes?.ok
          ? (await instRes.json().catch(() => null) as { instruments?: Record<string, unknown>[] } | null)
          : null;

        if (signal.aborted) return;

        const normalise = (s: string) => s.replace(/\//g, '').toUpperCase();

        // Build a lookup map: normalised symbol → instrument record.
        const instMap = new Map<string, Record<string, unknown>>();
        for (const inst of instData?.instruments ?? []) {
          const raw = String(inst.symbol ?? '');
          instMap.set(normalise(raw), inst);
        }

        // Build a FeaturedItem from an instrument record, or null if no valid price.
        const buildItem = (inst: Record<string, unknown>): FeaturedItem | null => {
          const symbol = String(inst.symbol ?? '');
          const name = String(inst.name ?? symbol);
          const category = String(inst.category ?? 'commodity');
          const session = String(inst.session ?? '');
          const basePrice = Number(inst.base_price);
          if (!Number.isFinite(basePrice) || basePrice <= 0) return null;
          const pctRaw = inst.change_percent ?? inst.changePercent;
          const pct = pctRaw != null ? parseFloat(String(pctRaw)) : null;
          return {
            symbol,
            name,
            category,
            session,
            price: basePrice,
            pct: pct != null && Number.isFinite(pct) ? pct : null,
            is247: deriveIs247(session, category),
          };
        };

        // Phase 1: preferred symbols in priority order.
        const found: FeaturedItem[] = [];
        const seen = new Set<string>();

        for (const sym of PREFERRED_SYMBOLS) {
          const key = normalise(sym);
          if (seen.has(key)) continue;
          const inst = instMap.get(key);
          if (inst) {
            const item = buildItem(inst);
            if (item) {
              found.push(item);
              seen.add(key);
            }
          }
          if (found.length >= MAX_FEATURED) break;
        }

        // Phase 2: fill remaining slots from API-returned order (server-side popularity).
        if (found.length < MAX_FEATURED) {
          for (const inst of instData?.instruments ?? []) {
            const key = normalise(String(inst.symbol ?? ''));
            if (seen.has(key)) continue;
            const item = buildItem(inst);
            if (item) {
              found.push(item);
              seen.add(key);
            }
            if (found.length >= MAX_FEATURED) break;
          }
        }

        if (!signal.aborted) setAllItems(found);
      } catch (err) {
        // AbortError = StrictMode cleanup — not a real failure, stay silent.
        if ((err as Error)?.name !== 'AbortError' && !signal.aborted) {
          setLoading(false); // ensure skeleton clears on real errors
        }
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    })();

    return () => controller.abort();
  }, []);

  const items = filter247 ? allItems.filter((i) => i.is247) : allItems;

  if (!loading && items.length === 0) return null;

  return (
    <div className="space-y-2">
      <p className="text-[11px] font-medium uppercase tracking-widest text-gray-400 dark:text-gray-500 px-0.5">
        Featured
      </p>
      <div className="flex gap-3 overflow-x-auto pb-1 -mx-4 px-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="shrink-0 w-[145px] h-[116px] rounded-2xl bg-gray-100 dark:bg-gray-800 animate-pulse"
              />
            ))
          : items.map((item) => (
              <FeaturedCard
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

function FeaturedCard({ item, onClick }: { item: FeaturedItem; onClick: () => void }) {
  const up = item.pct != null && item.pct >= 0;
  const pctLabel = item.pct != null
    ? `${item.pct >= 0 ? '+' : ''}${item.pct.toFixed(2)}%`
    : null;

  return (
    <button
      type="button"
      onClick={onClick}
      className="shrink-0 w-[145px] flex flex-col justify-between rounded-2xl p-4
        bg-white dark:bg-gray-900
        border border-gray-200/80 dark:border-gray-800
        shadow-sm active:scale-[0.97] transition-transform duration-150"
    >
      {/* Top row: symbol + 24/7 badge */}
      <div className="flex items-start justify-between gap-1">
        <span className="text-[13px] font-bold text-gray-900 dark:text-white truncate leading-tight">
          {item.symbol}
        </span>
        {item.is247 && (
          <span className="shrink-0 flex items-center gap-0.5 rounded-full
            bg-emerald-50 dark:bg-emerald-900/30
            px-1.5 py-0.5 text-[9px] font-semibold
            text-emerald-600 dark:text-emerald-400 leading-none">
            <Clock className="h-2.5 w-2.5" />
            24/7
          </span>
        )}
      </div>

      {/* Bottom: real instrument name, price, % change */}
      <div className="mt-2">
        <p className="text-[11px] text-gray-500 dark:text-gray-400 mb-1 truncate" title={item.name}>
          {item.name}
        </p>
        <p className="text-[15px] font-bold tabular-nums text-gray-900 dark:text-white leading-none">
          {item.price != null ? formatPrice(item.price, item.category) : '—'}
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
    </button>
  );
}
