import React, { useMemo } from 'react';
import { ChevronRight } from 'lucide-react';
import type { Language } from '../App';
import { translations } from '../translations';
import { useTradingContext } from '../contexts/TradingContext';
import { isPortfolioStyleMockEnabled } from './TradingTerminal/portfolioPanelStyleMock';
import { InstrumentLogo } from './trading/InstrumentLogo';

const MAX_ICONS = 4;

/** Dev-only; requires `localStorage.setItem('tt_portfolio_style_mock','1')` (see `isPortfolioStyleMockEnabled`). */
const DEV_PORTFOLIO_PREVIEW_MOCK_NET_PL = 4102.2; // e.g. -920.11 to test loss colors

const DEV_PORTFOLIO_PREVIEW_MOCK_ORDERS: Array<{
  status: 'open';
  instrument_symbol: string;
  opened_at: string;
}> = [
  { status: 'open', instrument_symbol: 'EURUSD', opened_at: '2026-05-04T12:00:00.000Z' },
  { status: 'open', instrument_symbol: 'XAUUSD', opened_at: '2026-05-05T09:30:00.000Z' },
  { status: 'open', instrument_symbol: 'ETHUSD', opened_at: '2026-05-06T15:00:00.000Z' },
  { status: 'open', instrument_symbol: 'BTCUSD', opened_at: '2026-05-07T08:00:00.000Z' },
];

interface MobileHomePortfolioPreviewProps {
  language?: Language;
  onOpenPortfolio: () => void;
}

function categoryForSymbol(symbol: string, instruments: { name: string; category?: string }[]): string {
  const inst = instruments.find((i) => i.name === symbol);
  return inst?.category ?? 'commodity';
}

export function MobileHomePortfolioPreview({ language = 'en', onOpenPortfolio }: MobileHomePortfolioPreviewProps) {
  const t = translations[language]?.trading || translations['en'].trading;
  const { orders, instruments, netPL, loadingOrders } = useTradingContext();

  const { displaySymbols, hasOpen, plForDisplay } = useMemo(() => {
    const rawOrders = (orders ?? []) as {
      status?: string;
      instrument_symbol?: string;
      opened_at?: string | number | null;
    }[];
    const realOpen = rawOrders.filter((o) => o?.status === 'open');
    const useDevPreviewMock =
      isPortfolioStyleMockEnabled() &&
      import.meta.env.DEV &&
      !loadingOrders &&
      realOpen.length === 0;

    const open = useDevPreviewMock
      ? (DEV_PORTFOLIO_PREVIEW_MOCK_ORDERS as typeof rawOrders)
      : realOpen;

    const plForDisplay = useDevPreviewMock ? DEV_PORTFOLIO_PREVIEW_MOCK_NET_PL : (netPL ?? 0);

    if (open.length === 0) {
      return { displaySymbols: [] as string[], hasOpen: false, plForDisplay: netPL ?? 0 };
    }

    const sorted = [...open].sort((a, b) => {
      const ta =
        a.opened_at != null && a.opened_at !== ''
          ? new Date(String(a.opened_at)).getTime()
          : Number.NEGATIVE_INFINITY;
      const tb =
        b.opened_at != null && b.opened_at !== ''
          ? new Date(String(b.opened_at)).getTime()
          : Number.NEGATIVE_INFINITY;
      if (tb !== ta) return tb - ta;
      return 0;
    });

    const seen = new Set<string>();
    const newestFirst: string[] = [];
    for (const o of sorted) {
      const sym = String(o.instrument_symbol ?? '').trim();
      if (!sym || seen.has(sym)) continue;
      seen.add(sym);
      newestFirst.push(sym);
      if (newestFirst.length >= MAX_ICONS) break;
    }

    if (newestFirst.length === 0) {
      return { displaySymbols: [] as string[], hasOpen: false, plForDisplay: netPL ?? 0 };
    }

    const displaySymbols = [...newestFirst].reverse();
    return { displaySymbols, hasOpen: true, plForDisplay };
  }, [orders, netPL, loadingOrders]);

  if (loadingOrders) {
    return (
      <div
        className="w-full min-h-[64px] rounded-xl bg-gray-100 px-4 py-3 dark:bg-white/[0.06] animate-pulse"
        aria-hidden
      />
    );
  }

  if (!hasOpen) return null;

  const pl = plForDisplay;
  const up = pl >= 0;
  const plLabel = `${up ? '+' : '-'}$${Math.abs(pl).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <button
      type="button"
      onClick={onOpenPortfolio}
      className="tt-mobile-home-portfolio-preview-btn"
      aria-label={t.sidebar?.portfolio ?? 'Portfolio'}
    >
      <div className="min-w-0 flex-1">
        <p className="tt-mobile-home-portfolio-preview-label">
          {t.myPortfolio ?? 'My Portfolio'}
        </p>
        <div className="mt-3 flex items-center">
          {displaySymbols.map((sym, i) => (
            <div
              key={sym}
              className={`relative flex h-7 w-7 shrink-0 overflow-hidden rounded-full ring-1 ring-white dark:ring-base
                ${i > 0 ? '-ml-2' : ''}`}
              style={{ zIndex: i + 1 }}
            >
              <InstrumentLogo
                symbol={sym}
                category={categoryForSymbol(sym, instruments ?? [])}
                letterBadgeVariant="marketList"
                className="flex h-full w-full min-h-0 min-w-0 shrink-0 items-center justify-center text-[9px] leading-none"
                imgClassName="block h-full w-full min-h-0 min-w-0 origin-center object-cover scale-[1.08]"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <p
          className={`text-right text-[17px] font-semibold tabular-nums leading-none tracking-tight ${
            up ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
          }`}
        >
          {plLabel}
        </p>
        <ChevronRight className="h-5 w-5 shrink-0 text-gray-500 dark:text-white/45" aria-hidden />
      </div>
    </button>
  );
}
