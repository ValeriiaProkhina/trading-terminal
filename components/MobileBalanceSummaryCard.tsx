import React from 'react';
import { Eye, EyeOff, TrendingDown, TrendingUp } from 'lucide-react';
import type { Language } from '../App';
import { translations } from '../translations';
import { useTradingContext } from '../contexts/TradingContext';
import { useMobileAccountSummary } from '../hooks/useMobileAccountSummary';
import { useMobileBalancePrivacy } from '../hooks/useMobileBalancePrivacy';

const BALANCE_MASK = '******';

export type MobileBalanceSummaryVariant = 'home' | 'asset';

export interface MobileBalanceSummaryCardProps {
  variant: MobileBalanceSummaryVariant;
  language?: Language;
}

export function MobileBalanceSummaryCard({ variant, language }: MobileBalanceSummaryCardProps) {
  const t = translations[language ?? 'en']?.trading || translations['en'].trading;
  const { creditAmount, creditEnabled } = useTradingContext();
  const {
    balance,
    loadingBalance,
    freeMargin,
    margin,
    netPL,
    netPLPct,
    equity,
    marginLevel,
    hasOpenPositions,
    plPositive,
    fmt,
    fmtPct,
  } = useMobileAccountSummary();
  const { hidden, toggleHidden } = useMobileBalancePrivacy();

  const maskStr = (formatted: string) => (hidden ? BALANCE_MASK : formatted);

  const plBlock =
    !loadingBalance && hasOpenPositions && netPL != null ? (
      hidden ? (
        <span className="text-[14px] font-semibold leading-none text-gray-500 dark:text-white/50">
          {BALANCE_MASK}
        </span>
      ) : (
        <span
          className={`flex items-center gap-1 text-[14px] font-semibold leading-none ${
            plPositive ? 'text-emerald-500 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'
          }`}
        >
          {plPositive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
          {plPositive ? '+' : ''}
          {fmt(netPL)}
          {netPLPct != null && (
            <span className="text-[11px] opacity-75 ml-0.5">{fmtPct(netPLPct)}</span>
          )}
        </span>
      )
    ) : null;

  const plBlockAsset =
    !loadingBalance && hasOpenPositions && netPL != null ? (
      hidden ? (
        <span className="text-[15px] font-semibold leading-none text-gray-500 dark:text-white/50">
          {BALANCE_MASK}
        </span>
      ) : (
        <span
          className={`flex items-center gap-1 text-[15px] font-semibold leading-none ${
            plPositive ? 'text-emerald-500 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'
          }`}
        >
          {plPositive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
          {plPositive ? '+' : ''}
          {fmt(netPL)}
          {netPLPct != null && (
            <span className="text-[12px] opacity-75 ml-0.5">{fmtPct(netPLPct)}</span>
          )}
        </span>
      )
    ) : null;

  const privacyBtn = (
    <button
      type="button"
      className="shrink-0 rounded-md p-1 text-gray-500 transition-colors hover:bg-black/[0.04] hover:text-gray-700 dark:text-white/45 dark:hover:bg-white/[0.06] dark:hover:text-white/80"
      onClick={toggleHidden}
      aria-label={
        hidden
          ? t.balanceShowAria ?? 'Show balance amounts'
          : t.balanceHideAria ?? 'Hide balance amounts'
      }
      aria-pressed={hidden}
    >
      {hidden ? <EyeOff className="h-4 w-4" strokeWidth={2} /> : <Eye className="h-4 w-4" strokeWidth={2} />}
    </button>
  );

  if (variant === 'home') {
    return (
      <div className="tt-mobile-home-card">
        <div className="px-5 pt-5 pb-5 relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <p className="text-[10px] uppercase tracking-widest text-gray-500 dark:text-white/50 flex-1 min-w-0">
              Account Equity
            </p>
            {privacyBtn}
          </div>
          {loadingBalance ? (
            <div className="h-10 w-36 animate-pulse rounded-lg bg-gray-200 dark:bg-white/[0.08]" />
          ) : (
            <div className="flex items-end gap-3 flex-wrap">
              <span className="text-[30px] font-semibold tracking-tight text-gray-900 dark:text-white leading-none">
                {maskStr(fmt(equity))}
              </span>
              {plBlock}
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
              <p className="text-[15px] font-semibold text-gray-900 dark:text-white">{maskStr(fmt(balance))}</p>
            )}
          </div>
          <div>
            <p className="text-[11px] text-gray-500 dark:text-white/50 mb-1">
              {t?.freeMargin || 'Free Margin'}
            </p>
            {loadingBalance ? (
              <div className="h-5 w-20 animate-pulse rounded bg-gray-200 dark:bg-white/[0.08]" />
            ) : (
              <p className="text-[15px] font-semibold text-gray-900 dark:text-white">
                {maskStr(fmt(freeMargin))}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* variant === 'asset' */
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
      <div className="relative z-10">
        <div className="px-5 pt-5 pb-5">
          <div className="flex items-center gap-2 mb-2">
            <p className="text-[11px] font-medium uppercase tracking-widest text-gray-500 dark:text-white/50 flex-1 min-w-0">
              Account Equity
            </p>
            {privacyBtn}
          </div>
          {loadingBalance ? (
            <div className="h-10 w-36 animate-pulse rounded-lg bg-gray-200 dark:bg-white/[0.08]" />
          ) : (
            <div className="flex items-baseline gap-3">
              <span className="text-[34px] font-semibold tracking-tight text-gray-900 dark:text-white leading-none">
                {maskStr(fmt(equity))}
              </span>
              {plBlockAsset}
            </div>
          )}
        </div>

        <div
          className="
              grid grid-cols-2 px-5 py-4 gap-y-4
              bg-gray-50 dark:bg-white/[0.03]
              border-t border-gray-200/60 dark:border-white/[0.06]
            "
        >
          <div>
            <p className="text-[11px] text-gray-500 dark:text-white/50 mb-1">
              {t?.balance || 'Balance'}
            </p>
            {loadingBalance ? (
              <div className="h-5 w-20 animate-pulse rounded bg-gray-200 dark:bg-white/[0.08]" />
            ) : (
              <p className="text-[15px] font-semibold text-gray-900 dark:text-white">{maskStr(fmt(balance))}</p>
            )}
          </div>

          <div>
            <p className="text-[11px] text-gray-500 dark:text-white/50 mb-1">
              {t?.freeMargin || 'Free Margin'}
            </p>
            <p className="text-[15px] font-semibold text-gray-900 dark:text-white">
              {maskStr(fmt(freeMargin))}
            </p>
          </div>

          <div>
            <p className="text-[11px] text-gray-500 dark:text-white/50 mb-1">
              {t?.usedMargin || 'Used Margin'}
            </p>
            <p className="text-[15px] font-semibold text-gray-900 dark:text-white">{maskStr(fmt(margin))}</p>
          </div>

          <div>
            <p className="text-[11px] text-gray-500 dark:text-white/50 mb-1">Margin Level</p>
            <p className="text-[15px] font-semibold text-gray-900 dark:text-white">
              {hidden ? BALANCE_MASK : marginLevel != null ? `${marginLevel.toFixed(0)}%` : '—'}
            </p>
          </div>
        </div>

        {creditEnabled && creditAmount != null && creditAmount > 0 && (
          <div className="border-t border-gray-200/60 dark:border-white/[0.06] px-5 py-3 flex items-center justify-between">
            <p className="text-[11px] text-gray-500 dark:text-white/50">Credit</p>
            <p className="text-[15px] font-semibold text-blue-600 dark:text-blue-400">
              {maskStr(fmt(creditAmount))}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
