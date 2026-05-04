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
    <div className="rounded-2xl bg-white dark:bg-gray-900 border border-gray-200/80 dark:border-gray-800 shadow-sm overflow-hidden">
      <div className="px-5 pt-5 pb-4">
        <p className="text-[11px] font-medium uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-2">
          Account Equity
        </p>
        {loadingBalance ? (
          <div className="h-10 w-36 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-700" />
        ) : (
          <div className="flex items-baseline gap-3 flex-wrap">
            <span className="text-[28px] font-bold tracking-tight text-gray-900 dark:text-white leading-none">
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
      <div className="border-t border-gray-100 dark:border-gray-800 grid grid-cols-2 px-5 py-3.5 gap-y-3">
        <div>
          <p className="text-[11px] text-gray-400 dark:text-gray-500 mb-1">{t?.balance || 'Balance'}</p>
          {loadingBalance ? (
            <div className="h-5 w-20 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
          ) : (
            <p className="text-[15px] font-semibold text-gray-900 dark:text-white">{fmt(balance)}</p>
          )}
        </div>
        <div>
          <p className="text-[11px] text-gray-400 dark:text-gray-500 mb-1">
            {t?.freeMargin || 'Free Margin'}
          </p>
          {loadingBalance ? (
            <div className="h-5 w-20 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
          ) : (
            <p className="text-[15px] font-semibold text-gray-900 dark:text-white">{fmt(freeMargin)}</p>
          )}
        </div>
      </div>
    </div>
  );
}
