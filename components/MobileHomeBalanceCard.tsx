import React from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import type { Language } from '../App';
import { translations } from '../translations';
import { useMobileAccountSummary } from '../hooks/useMobileAccountSummary';

export function MobileHomeBalanceCard({ language }: { language?: Language }) {
  const t = translations[language ?? 'en']?.trading || translations['en'].trading;
  const {
    balance,
    loadingBalance,
    freeMargin,
    netPL,
    netPLPct,
    equity,
    hasOpenPositions,
    plPositive,
    fmt,
    fmtPct,
  } = useMobileAccountSummary();

  return (
    <div
      className="
        relative overflow-hidden rounded-2xl
        bg-white dark:bg-white/[0.04]
        border border-gray-200/70 dark:border-white/[0.06]
        shadow-[0_8px_24px_rgba(0,0,0,0.08)] dark:shadow-none
        transition-all duration-200
        hover:bg-gray-50/80 dark:hover:bg-[var(--tt-hover-bg)]
        active:scale-[var(--tt-press-scale,0.985)]
      "
    >
      <div className="px-5 pt-5 pb-5 relative z-10">
        <p className="text-[10px] uppercase tracking-widest text-gray-500 dark:text-white/50 mb-2">
          Account Equity
        </p>
        {loadingBalance ? (
          <div className="h-10 w-36 animate-pulse rounded-lg bg-gray-200 dark:bg-white/[0.08]" />
        ) : (
          <div className="flex items-end gap-3 flex-wrap">
            <span className="text-[30px] font-semibold tracking-tight text-gray-900 dark:text-white leading-none">
              {fmt(equity)}
            </span>
            {hasOpenPositions && netPL != null && (
              <span
                className={`flex items-center gap-1 text-[14px] font-semibold leading-none ${
                  plPositive
                    ? 'text-emerald-500 dark:text-emerald-400'
                    : 'text-red-500 dark:text-red-400'
                }`}
              >
                {plPositive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                {plPositive ? '+' : ''}
                {fmt(netPL)}
                {netPLPct != null && (
                  <span className="text-[11px] opacity-75 ml-0.5">{fmtPct(netPLPct)}</span>
                )}
              </span>
            )}
          </div>
        )}
      </div>
      <div
        className="
          grid grid-cols-2 px-5 py-4 gap-y-3
          bg-gray-50 dark:bg-white/[0.03]
          border-t border-gray-200/60 dark:border-white/[0.06]
        "
      >
        <div>
          <p className="text-[11px] text-gray-500 dark:text-white/50 mb-1">{t?.balance || 'Balance'}</p>
          {loadingBalance ? (
            <div className="h-5 w-20 animate-pulse rounded bg-gray-200 dark:bg-white/[0.08]" />
          ) : (
            <p className="text-[15px] font-semibold text-gray-900 dark:text-white">{fmt(balance)}</p>
          )}
        </div>
        <div>
          <p className="text-[11px] text-gray-500 dark:text-white/50 mb-1">
            {t?.freeMargin || 'Free Margin'}
          </p>
          {loadingBalance ? (
            <div className="h-5 w-20 animate-pulse rounded bg-gray-200 dark:bg-white/[0.08]" />
          ) : (
            <p className="text-[15px] font-semibold text-gray-900 dark:text-white">{fmt(freeMargin)}</p>
          )}
        </div>
      </div>
    </div>
  );
}
