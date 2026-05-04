import React from 'react';
import { ChevronRight, Clock } from 'lucide-react';

export interface MobileHomeInstrumentCardProps {
  symbol: string;
  displayName: string;
  priceLabel: string;
  changePercent: number | null;
  is247?: boolean;
  onClick: () => void;
}

export function MobileHomeInstrumentCard({
  symbol,
  displayName,
  priceLabel,
  changePercent,
  is247,
  onClick,
}: MobileHomeInstrumentCardProps) {
  const pct =
    changePercent != null && Number.isFinite(changePercent)
      ? `${changePercent >= 0 ? '+' : ''}${changePercent.toFixed(2)}%`
      : null;
  const up = changePercent != null && changePercent >= 0;

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-3 rounded-xl border border-gray-200/80 dark:border-gray-800
        bg-white dark:bg-gray-900 px-4 py-3 text-left shadow-sm
        active:scale-[0.99] transition-transform duration-150
        hover:bg-gray-50 dark:hover:bg-gray-800/80"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <p className="text-[15px] font-semibold text-gray-900 dark:text-white truncate">{symbol}</p>
          {is247 && (
            <span className="shrink-0 flex items-center gap-0.5 rounded-full bg-emerald-50 dark:bg-emerald-900/30
              px-1.5 py-0.5 text-[9px] font-semibold text-emerald-600 dark:text-emerald-400 leading-none">
              <Clock className="h-2.5 w-2.5" />
              24/7
            </span>
          )}
        </div>
        <p className="text-[12px] text-gray-500 dark:text-gray-400 truncate">{displayName}</p>
      </div>
      <div className="shrink-0 text-right flex items-center gap-1">
        <div>
          <p className="text-[15px] font-semibold tabular-nums text-gray-900 dark:text-white">{priceLabel}</p>
          {pct != null ? (
            <p
              className={`text-[12px] font-medium tabular-nums ${
                up ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
              }`}
            >
              {pct}
            </p>
          ) : (
            <p className="text-[11px] text-gray-400 dark:text-gray-500">—</p>
          )}
        </div>
        <ChevronRight className="h-4 w-4 text-gray-400 shrink-0" aria-hidden />
      </div>
    </button>
  );
}
