import React, { useEffect, useState } from 'react';
import { authFetch } from '../utils/authFetch';
import { formatPrice } from '../utils/formatPrice';
import { deriveIs247 } from '../utils/priceMapUtils';
import { InstrumentLogo } from './trading/InstrumentLogo';

interface FeaturedItem {
  symbol: string;
  name: string;
  category: string;
  session: string;
  price: number | null;
  pct: number | null;
  is247: boolean;
}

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

interface MobileHomeFeaturedRowProps {
  onInstrumentClick: (symbol: string) => void;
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
        const instRes = await authFetch(`/api/instruments?limit=${INST_FETCH_LIMIT}`, { signal });

        if (signal.aborted) return;

        const instData = instRes?.ok
          ? ((await instRes.json().catch(() => null)) as { instruments?: Record<string, unknown>[] } | null)
          : null;

        if (signal.aborted) return;

        const normalise = (s: string) => s.replace(/\//g, '').toUpperCase();

        const instMap = new Map<string, Record<string, unknown>>();
        for (const inst of instData?.instruments ?? []) {
          const raw = String(inst.symbol ?? '');
          instMap.set(normalise(raw), inst);
        }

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
        if ((err as Error)?.name !== 'AbortError' && !signal.aborted) {
          setLoading(false);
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
      <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-1 -mx-4 px-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="w-[160px] shrink-0 h-[120px] rounded-xl bg-gray-100 dark:bg-white/[0.06] animate-pulse"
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

function FeaturedCard({ item, onClick }: { item: FeaturedItem; onClick: () => void }) {
  const up = item.pct != null && item.pct >= 0;
  const pctLabel = item.pct != null ? `${item.pct >= 0 ? '+' : ''}${item.pct.toFixed(2)}%` : null;

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-[160px] shrink-0 rounded-xl p-3 text-left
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
      <div className="flex items-start gap-2 w-full min-w-0">
        <div
          className="shrink-0 w-[18px] h-[18px] rounded-full flex items-center justify-center bg-white/[0.12] dark:bg-white/[0.08]"
          aria-hidden
        >
          <InstrumentLogo
            symbol={item.symbol}
            category={item.category}
            letterBadgeVariant="featuredCard"
            className="flex h-full w-full items-center justify-center text-[11px] leading-none"
            imgClassName="h-full w-full rounded-full object-cover"
          />
        </div>

        <div className="flex-1 min-w-0 overflow-hidden">
          <p
            className="text-[13px] font-medium text-gray-900 dark:text-white leading-tight truncate break-all"
            title={item.name}
          >
            {item.name}
          </p>
        </div>
      </div>

      <div className="mt-2 flex items-center gap-2 flex-wrap">
        <span className="text-[15px] font-semibold text-gray-900 dark:text-white tabular-nums">
          {item.price != null ? formatPrice(item.price, item.category) : '—'}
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

      {item.is247 ? (
        <div className="mt-2 flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-violet-500 dark:bg-violet-400 shrink-0" aria-hidden />
          <span className="text-[11px] text-gray-500 dark:text-white/50">24/7 Trading</span>
        </div>
      ) : null}
    </button>
  );
}
