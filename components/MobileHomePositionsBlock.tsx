import React, { useMemo } from 'react';
import { TrendingUp, TrendingDown, ChevronRight } from 'lucide-react';
import { useTradingContext } from '../contexts/TradingContext';

interface MobileHomePositionsBlockProps {
  onInstrumentClick: (symbol: string) => void;
  /** Called when user taps "See all" — should open Portfolio tab. */
  onSeeAll?: () => void;
}

const MAX_SHOWN = 3;

interface PositionRow {
  symbol: string;
  /** Aggregated P/L across all open trades for this symbol (from byInstrument). */
  netPL: number;
  /** Number of open order tickets for this symbol. */
  tradeCount: number;
}

export function MobileHomePositionsBlock({ onInstrumentClick, onSeeAll }: MobileHomePositionsBlockProps) {
  const { orders, loadingOrders, byInstrument } = useTradingContext();

  const { positions, totalOpen } = useMemo(() => {
    const open = (orders as any[]).filter((o) => o.status === 'open');
    const totalOpen = open.length;

    // Unique symbols, preserving insertion order (server returns them sorted by time)
    const symbolMap = new Map<string, number>();
    for (const o of open) {
      const sym: string = o.instrument_symbol ?? '';
      if (sym) symbolMap.set(sym, (symbolMap.get(sym) ?? 0) + 1);
    }

    const rows: PositionRow[] = [];
    for (const [symbol, tradeCount] of symbolMap.entries()) {
      const netPL = byInstrument[symbol]?.net_pl ?? 0;
      rows.push({ symbol, netPL, tradeCount });
    }

    // Sort by absolute P/L descending so the most impactful position is on top
    rows.sort((a, b) => Math.abs(b.netPL) - Math.abs(a.netPL));

    return { positions: rows.slice(0, MAX_SHOWN), totalOpen };
  }, [orders, byInstrument]);

  // Don't render while loading or when there are no open positions
  if (loadingOrders || positions.length === 0) return null;

  return (
    <div className="space-y-2">
      {/* Section header */}
      <div className="flex items-center justify-between px-0.5">
        <p className="text-[11px] font-medium uppercase tracking-widest text-gray-400 dark:text-gray-500">
          Open Positions
        </p>
        {onSeeAll && totalOpen > 0 && (
          <button
            type="button"
            onClick={onSeeAll}
            className="text-[12px] font-medium text-primary dark:text-primary-outline"
          >
            See all ({totalOpen})
          </button>
        )}
      </div>

      {/* Position rows */}
      <div className="space-y-2">
        {positions.map((pos) => {
          const up = pos.netPL >= 0;
          const plLabel = `${up ? '+' : ''}$${Math.abs(pos.netPL).toFixed(2)}`;
          const Icon = up ? TrendingUp : TrendingDown;

          return (
            <button
              key={pos.symbol}
              type="button"
              onClick={() => onInstrumentClick(pos.symbol)}
              className="w-full flex items-center gap-3 rounded-xl bg-white dark:bg-surface/80
border border-gray-200/80 dark:border-white/10
shadow-sm dark:shadow-[0_6px_24px_rgba(0,0,0,0.45)]
backdrop-blur
active:scale-[0.99]
transition-all duration-200
hover:bg-gray-50 dark:hover:bg-elevated/80
hover:shadow-md dark:hover:shadow-[0_8px_28px_rgba(0,0,0,0.55)]"
            >
              {/* Icon bubble */}
              <span
                className={`shrink-0 flex items-center justify-center h-9 w-9 rounded-full
                  ${up
                    ? 'bg-emerald-50 dark:bg-emerald-400/10 text-emerald-600 dark:text-emerald-300 dark:drop-shadow-[0_0_4px_rgba(16,185,129,0.5)]'
                    : 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 dark:drop-shadow-[0_0_4px_rgba(239,68,68,0.4)]'
                  }`}
              >
                <Icon className="h-4 w-4" />
              </span>

              {/* Symbol + trade count */}
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-semibold text-gray-900 dark:text-white truncate">
                  {pos.symbol}
                </p>
                <p className="text-[12px] text-gray-500 dark:text-gray-400">
                  {pos.tradeCount} open {pos.tradeCount === 1 ? 'trade' : 'trades'}
                </p>
              </div>

              {/* P/L + chevron */}
              <div className="shrink-0 flex items-center gap-1">
                <p
                  className={`text-[15px] font-semibold tabular-nums tracking-tight ${
                    up ? 'text-emerald-600 dark:text-emerald-400 font-semibold dark:drop-shadow-[0_0_4px_rgba(16,185,129,0.5)]' : 'text-red-600 dark:text-red-400 font-semibold dark:drop-shadow-[0_0_4px_rgba(239,68,68,0.4)]'
                  }`}
                >
                  {plLabel}
                </p>
                <ChevronRight className="h-4 w-4 text-gray-400" aria-hidden />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
