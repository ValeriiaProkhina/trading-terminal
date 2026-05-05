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
    <div className="
    relative overflow-hidden rounded-2xl
    bg-gradient-to-br from-[#0b1220] via-[#0f172a] to-[#0a1020] dark:from-base dark:via-surface dark:to-base
    border border-white/10
    shadow-[0_10px_40px_rgba(0,0,0,0.6)] transition-all duration-300 active:scale-[0.99] before:absolute before:inset-0 before:rounded-2xl
before:border before:border-white/5 before:pointer-events-none
  ">
    <div className="pointer-events-none absolute inset-0">
  <div className="absolute -top-10 right-[-40px] w-[180px] h-[180px]
    bg-primary/15 blur-[80px] rounded-full" />
</div>
<div className="px-5 pt-5 pb-5 relative z-10">
<p className="text-[10px] uppercase tracking-widest text-white/40 mb-2">
          Account Equity
        </p>
        {loadingBalance ? (
          <div className="h-10 w-36 animate-pulse rounded-lg bg-white/10" />
        ) : (
          <div className="flex items-end gap-3 flex-wrap">
            <span className="text-[30px] font-semibold tracking-tight text-white leading-none">
              {fmt(equity)}
            </span>
            {hasOpenPositions && netPL != null && (
              <span
                className={`flex items-center gap-1 text-[14px] font-semibold leading-none ${
                  plPositive
                    ? 'text-emerald-400 drop-shadow-[0_0_6px_rgba(16,185,129,0.5)]'
                    : 'text-red-400 drop-shadow-[0_0_6px_rgba(239,68,68,0.5)]'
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
      <div className="
  grid grid-cols-2 px-5 py-4 gap-y-3
  bg-white/[0.02] dark:bg-surface
  border-t border-white/5
">
        <div>
          <p className="text-[11px] text-white/40 mb-1">{t?.balance || 'Balance'}</p>
          {loadingBalance ? (
            <div className="h-5 w-20 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
          ) : (
            <p className="text-[15px] font-semibold text-white">{fmt(balance)}</p>
          )}
        </div>
        <div>
          <p className="text-[11px] text-white/40 mb-1">
            {t?.freeMargin || 'Free Margin'}
          </p>
          {loadingBalance ? (
            <div className="h-5 w-20 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
          ) : (
            <p className="text-[15px] font-semibold text-white">{fmt(freeMargin)}</p>
          )}
        </div>
      </div>
    </div>
  );
}
