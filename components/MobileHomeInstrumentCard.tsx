import React from 'react';
import { MobileHomeSparkline } from './MobileHomeSparkline';
import { MobileSparklinePlaceholder } from './MobileSparklinePlaceholder';
import { InstrumentLogo } from './trading/InstrumentLogo';

export interface MobileHomeInstrumentCardProps {
  symbol: string;
  displayName: string;
  category: string;
  priceLabel: string;
  changePercent: number | null;
  is247?: boolean;
  onClick: () => void;
  sparkline?: number[] | null;
  /**
   * True while parent is fetching /api/bars for this tab and this row has no chart yet.
   * Does not replace an already-rendered sparkline (e.g. stale data during tab switch).
   */
  sparklineLoading?: boolean;
}

/** Markets tab only: full-width row with icon, name, sparkline, price (not used for Featured/Favorites cards). */
export function MobileHomeInstrumentCard({
  symbol,
  displayName,
  category,
  priceLabel,
  changePercent,
  is247,
  onClick,
  sparkline = null,
  sparklineLoading = false,
}: MobileHomeInstrumentCardProps) {
  const pct =
    changePercent != null && Number.isFinite(changePercent)
      ? `${changePercent >= 0 ? '+' : ''}${changePercent.toFixed(2)}%`
      : null;
  const up = changePercent != null && changePercent >= 0;
  const hasSparkline = sparkline != null && sparkline.length > 1;

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-xl border border-gray-200/80 bg-gray-50/90 px-3.5 py-3 text-left
        shadow-[0_1px_4px_rgba(0,0,0,0.04)] outline-none transition-colors
        dark:border-white/[0.08] dark:bg-white/[0.03] dark:shadow-none
        hover:border-gray-300/85 hover:bg-gray-100/90 dark:hover:border-white/[0.11] dark:hover:bg-[var(--tt-hover-bg)]
        active:scale-[var(--tt-press-scale,0.985)]
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--interactive-focus-ring)]
        focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-base"
    >
      {/* Icon + optional 24/7 overlay badge */}
      <div className="relative h-9 w-9 shrink-0" aria-hidden>
        <InstrumentLogo
          symbol={symbol}
          category={category}
          letterBadgeVariant="marketList"
          className="flex h-9 w-9 items-center justify-center"
          imgClassName="h-9 w-9 rounded-full object-cover"
        />
        {is247 && (
          <span
            className="absolute -bottom-1 -right-1 z-10 flex items-center justify-center
              rounded-full px-1 py-px
              text-[7px] font-extrabold leading-none tracking-tight text-white
              shadow ring-[1.5px] ring-black/10 dark:ring-black/30"
            style={{ background: 'linear-gradient(135deg, #f59e0b, #ea580c)' }}
          >
            24/7
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate text-[14px] font-semibold text-gray-900 dark:text-white">{symbol}</p>
        <p className="truncate text-[11px] text-gray-500 dark:text-white/45">{displayName}</p>
      </div>

      <div className="relative h-[28px] w-[90px] shrink-0 overflow-hidden">
        {hasSparkline ? (
          <div className="flex h-full w-full items-center justify-center motion-safe:animate-mh-spark-enter motion-reduce:opacity-100">
            <MobileHomeSparkline
              symbol={symbol}
              changePercent={changePercent}
              data={sparkline!}
              className="h-[28px] w-[90px]"
            />
          </div>
        ) : (
          <MobileSparklinePlaceholder loading={sparklineLoading} />
        )}
      </div>

      <div className="min-w-0 shrink-0 text-right">
        <p className="text-[15px] font-semibold text-gray-900 dark:text-white tabular-nums leading-tight">
          {priceLabel}
        </p>
        {pct != null ? (
          <p
            className={`text-[12px] font-medium tabular-nums leading-tight ${
              up ? 'text-emerald-500 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'
            }`}
          >
            {pct}
          </p>
        ) : (
          <p className="text-[11px] leading-tight text-gray-400 dark:text-white/30">—</p>
        )}
      </div>
    </button>
  );
}
