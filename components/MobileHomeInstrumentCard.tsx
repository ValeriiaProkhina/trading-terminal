import React from 'react';
import { MobileHomeSparkline } from './MobileHomeSparkline';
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
      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left
        bg-white/[0.02] border border-white/[0.04]
        outline-none transition-colors
        hover:bg-gray-100/50 dark:hover:bg-white/[0.04]
        focus-visible:ring-2 focus-visible:ring-gray-400/40 dark:focus-visible:ring-white/20
        focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-base"
    >
      {/* Icon + optional 24/7 overlay badge */}
      <div className="relative shrink-0 h-9 w-9" aria-hidden>
        <InstrumentLogo
          symbol={symbol}
          category={category}
          letterBadgeVariant="marketList"
          className="h-9 w-9 flex items-center justify-center"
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

      <div className="min-w-0 flex-1 flex flex-col gap-0.5">
        <p className="text-[14px] font-semibold text-gray-900 dark:text-white truncate">{symbol}</p>
        <p className="text-[11px] text-gray-500 dark:text-white/40 truncate">{displayName}</p>
      </div>

      {hasSparkline ? (
        <div className="shrink-0 w-[90px] h-[28px] flex items-center justify-center">
          <MobileHomeSparkline
            symbol={symbol}
            changePercent={changePercent}
            data={sparkline!}
            className="h-[28px] w-[90px]"
          />
        </div>
      ) : (
        <div className="shrink-0 w-[90px]" aria-hidden />
      )}

      <div className="shrink-0 text-right min-w-0">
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
          <p className="text-[11px] text-gray-400 dark:text-white/30 leading-tight">—</p>
        )}
      </div>
    </button>
  );
}
