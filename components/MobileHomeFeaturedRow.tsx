import React, { useEffect, useState } from 'react';
import type { Language } from '../App';
import { translations } from '../translations';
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
  'EURUSD',
  'GAUUSD',
  'WTIUSD',
  'XAGUSD',
  'AUDUSD',
  'ETHDOUSD',
];

const MAX_FEATURED = 5;

function normaliseSymbol(s: string): string {
  return s.replace(/\//g, '').toUpperCase();
}

function buildFeaturedItem(inst: Record<string, unknown>): FeaturedItem | null {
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
}

async function parseInstrumentList(res: Response | null): Promise<Record<string, unknown>[]> {
  if (!res?.ok) return [];
  const data = (await res.json().catch(() => null)) as { instruments?: Record<string, unknown>[] } | null;
  return data?.instruments ?? [];
}

interface MobileHomeFeaturedRowProps {
  language?: Language;
  onInstrumentClick: (symbol: string) => void;
  filter247?: boolean;
}

export function MobileHomeFeaturedRow({ language = 'en', onInstrumentClick, filter247 = false }: MobileHomeFeaturedRowProps) {
  const tHome =
    (translations[language]?.trading ?? translations.en.trading).mobileHome ??
    translations.en.trading.mobileHome;
  const [allItems, setAllItems] = useState<FeaturedItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    (async () => {
      try {
        const recRes = await authFetch('/api/instruments/recommended', { signal });
        const recommended = recRes?.ok
          ? ((await recRes.json().catch(() => null)) as { instruments?: Record<string, unknown>[] } | null)?.instruments ??
            []
          : [];

        if (signal.aborted) return;

        const fromRecommended: FeaturedItem[] = [];
        const seenRecommended = new Set<string>();
        for (const inst of recommended) {
          if (!inst || typeof inst !== 'object') continue;
          const row = inst as Record<string, unknown>;
          const key = normaliseSymbol(String(row.symbol ?? ''));
          if (!key || seenRecommended.has(key)) continue;
          const item = buildFeaturedItem(row);
          if (item) {
            fromRecommended.push(item);
            seenRecommended.add(key);
          }
          if (fromRecommended.length >= MAX_FEATURED) break;
        }

        if (fromRecommended.length >= MAX_FEATURED) {
          if (!signal.aborted) setAllItems(fromRecommended);
          return;
        }

        const [cryptoRes, forexRes, commodityRes] = await Promise.all([
          authFetch('/api/instruments?category=crypto&search=BTC&limit=5', { signal }),
          authFetch('/api/instruments?category=forex&search=EUR&limit=5', { signal }),
          authFetch('/api/instruments?category=commodity&search=GAU&limit=5', { signal }),
        ]);

        if (signal.aborted) return;

        const [crypto2Res, commodity2Res] = await Promise.all([
          authFetch('/api/instruments?category=crypto&search=ETH&limit=3', { signal }),
          authFetch('/api/instruments?category=commodity&search=WTI&limit=3', { signal }),
        ]);

        if (signal.aborted) return;

        const [cryptoInst, forexInst, commodityInst] = await Promise.all([
          parseInstrumentList(cryptoRes),
          parseInstrumentList(forexRes),
          parseInstrumentList(commodityRes),
        ]);

        const [crypto2Inst, commodity2Inst] = await Promise.all([
          parseInstrumentList(crypto2Res),
          parseInstrumentList(commodity2Res),
        ]);

        const combinedInstruments = [
          ...cryptoInst,
          ...crypto2Inst,
          ...forexInst,
          ...commodityInst,
          ...commodity2Inst,
        ];

        const instMap = new Map<string, Record<string, unknown>>();
        for (const inst of combinedInstruments) {
          const raw = String(inst.symbol ?? '');
          instMap.set(normaliseSymbol(raw), inst);
        }

        const found: FeaturedItem[] = [];
        const seen = new Set<string>();

        for (const sym of PREFERRED_SYMBOLS) {
          const key = normaliseSymbol(sym);
          if (seen.has(key)) continue;
          const inst = instMap.get(key);
          if (inst) {
            const item = buildFeaturedItem(inst);
            if (item) {
              found.push(item);
              seen.add(key);
            }
          }
          if (found.length >= MAX_FEATURED) break;
        }

        if (found.length < MAX_FEATURED) {
          for (const inst of combinedInstruments) {
            const key = normaliseSymbol(String(inst.symbol ?? ''));
            if (seen.has(key)) continue;
            const item = buildFeaturedItem(inst);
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
      <p className="tt-mobile-home-section-label px-0.5">
        {tHome.featured ?? 'Featured'}
      </p>
      <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-1 -mx-4 px-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="tt-mobile-home-skeleton-card animate-pulse" aria-hidden />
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
      className="tt-mobile-home-market-card"
    >
      <div className="tt-mobile-home-card-top">
        <div className="tt-mobile-home-card-icon-wrap" aria-hidden>
          <InstrumentLogo
            symbol={item.symbol}
            category={item.category}
            letterBadgeVariant="featuredCard"
            className="flex h-full w-full items-center justify-center text-[11px] leading-none"
            imgClassName="h-full w-full rounded-full object-cover"
          />
        </div>

        <div className="tt-mobile-home-card-text-col">
          <p className="tt-mobile-home-card-title tt-mobile-home-card-title--ellipsis" title={item.name}>
            {item.name}
          </p>
          {item.is247 ? (
            <span className="tt-market-badge tt-market-badge--247" aria-label="24/7 market">
              24/7
            </span>
          ) : null}
        </div>
      </div>

      <div className="tt-mobile-home-card-price-row">
        <span className="tt-mobile-home-card-value">
          {item.price != null ? formatPrice(item.price, item.category) : '—'}
        </span>
        {pctLabel != null ? (
          <span className={`tt-mobile-home-card-pct ${up ? 'tt-mobile-home-card-pct--up' : 'tt-mobile-home-card-pct--down'}`}>
            {pctLabel}
          </span>
        ) : (
          <span className="tt-mobile-home-card-pct tt-mobile-home-card-pct--muted">—</span>
        )}
      </div>
    </button>
  );
}
