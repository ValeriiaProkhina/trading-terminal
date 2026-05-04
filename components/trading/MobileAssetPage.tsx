import React, { useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  ClipboardList,
  ChevronLeft,
} from 'lucide-react';
import { useTradingContext } from '../../contexts/TradingContext';
import { DepositPanel } from './DepositPanel';
import { Language } from '../../App';
import { translations } from '../../translations';

interface MobileAssetPageProps {
  language: Language;
  onClose: () => void;
  /** Called when user taps "Trade" to navigate back to the chart */
  onTrade?: () => void;
}

export function MobileAssetPage({ language, onClose, onTrade }: MobileAssetPageProps) {
  const t = translations[language]?.trading || translations['en'].trading;
  const {
    balance,
    loadingBalance,
    freeMargin,
    margin,
    netPL,
    netPLPct,
    orders,
    creditAmount,
    creditEnabled,
  } = useTradingContext();

  const [showDeposit, setShowDeposit] = useState(false);

  const token = localStorage.getItem('auth_token') ?? '';

  // Equity = balance + unrealised P/L (industry standard)
  const equity = balance != null ? balance + (netPL ?? 0) : null;

  // Margin level % = (equity / used_margin) * 100
  const marginLevel =
    equity != null && margin != null && margin > 0
      ? (equity / margin) * 100
      : null;

  const openCount = orders?.length ?? 0;
  const hasOpenPositions = openCount > 0;

  const fmt = (v: number | null | undefined, decimals = 2) =>
    v == null ? '—' : `$${v.toFixed(decimals)}`;

  const fmtPct = (v: number | null | undefined) =>
    v == null ? null : `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`;

  const plPositive = (netPL ?? 0) >= 0;

  return (
    <div className="fixed inset-x-0 top-0 z-[75] flex flex-col bg-gray-50 dark:bg-gray-950 md:hidden" style={{ bottom: 'calc(60px + env(safe-area-inset-bottom))' }}>
      {/* ── Header ── */}
      <div className="flex items-center justify-end border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 shrink-0 h-[60px]">
        <ClipboardList className="w-[22px] h-[22px] text-primary dark:text-primary-outline" strokeWidth={2.2} />
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">

        {/* ── Section 1: Account Summary ── */}
        <div className="rounded-2xl bg-white dark:bg-gray-900 border border-gray-200/80 dark:border-gray-800 shadow-sm overflow-hidden">

          {/* ── Equity hero ── */}
          <div className="px-5 pt-5 pb-5">
            <p className="text-[11px] font-medium uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-2">
              Account Equity
            </p>
            {loadingBalance ? (
              <div className="h-10 w-36 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-700" />
            ) : (
              <div className="flex items-baseline gap-3">
                <span className="text-[32px] font-bold tracking-tight text-gray-900 dark:text-white leading-none">
                  {fmt(equity)}
                </span>
                {hasOpenPositions && netPL != null && (
                  <span
                    className={`flex items-center gap-1 text-[15px] font-semibold leading-none ${
                      plPositive
                        ? 'text-emerald-500 dark:text-emerald-400'
                        : 'text-red-500 dark:text-red-400'
                    }`}
                  >
                    {plPositive ? (
                      <TrendingUp className="h-4 w-4" />
                    ) : (
                      <TrendingDown className="h-4 w-4" />
                    )}
                    {plPositive ? '+' : ''}{fmt(netPL)}
                    {netPLPct != null && (
                      <span className="text-[12px] opacity-75 ml-0.5">{fmtPct(netPLPct)}</span>
                    )}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* ── Stats row ── */}
          <div className="border-t border-gray-100 dark:border-gray-800 grid grid-cols-2 px-5 py-4 gap-y-4">
            {/* Balance */}
            <div>
              <p className="text-[11px] text-gray-400 dark:text-gray-500 mb-1">
                {t?.balance || 'Balance'}
              </p>
              {loadingBalance ? (
                <div className="h-5 w-20 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
              ) : (
                <p className="text-[15px] font-semibold text-gray-900 dark:text-white">{fmt(balance)}</p>
              )}
            </div>

            {/* Free Margin */}
            <div>
              <p className="text-[11px] text-gray-400 dark:text-gray-500 mb-1">
                {t?.freeMargin || 'Free Margin'}
              </p>
              <p className="text-[15px] font-semibold text-gray-900 dark:text-white">{fmt(freeMargin)}</p>
            </div>

            {/* Used Margin */}
            <div>
              <p className="text-[11px] text-gray-400 dark:text-gray-500 mb-1">
                {t?.usedMargin || 'Used Margin'}
              </p>
              <p className="text-[15px] font-semibold text-gray-900 dark:text-white">{fmt(margin)}</p>
            </div>

            {/* Margin Level */}
            <div>
              <p className="text-[11px] text-gray-400 dark:text-gray-500 mb-1">Margin Level</p>
              <p className="text-[15px] font-semibold text-gray-900 dark:text-white">
                {marginLevel != null ? `${marginLevel.toFixed(0)}%` : '—'}
              </p>
            </div>
          </div>

          {/* Credit row */}
          {creditEnabled && creditAmount != null && creditAmount > 0 && (
            <div className="border-t border-gray-100 dark:border-gray-800 px-5 py-3 flex items-center justify-between">
              <p className="text-[11px] text-gray-400 dark:text-gray-500">Credit</p>
              <p className="text-[15px] font-semibold text-blue-500 dark:text-blue-400">{fmt(creditAmount)}</p>
            </div>
          )}
        </div>

        {/* ── Section 2: Deposit ── */}
        <button
          type="button"
          onClick={() => setShowDeposit(true)}
          className="tt-buy-btn tt-buy-btn--full"
        >
          <span className="font-bold">{t?.deposit?.depositTitle || 'Deposit Funds'}</span>
        </button>

        {/* ── Section 3: Open Positions Summary ── */}
        {hasOpenPositions && (
          <div className="rounded-2xl overflow-hidden bg-white dark:bg-gray-900 border border-gray-200/80 dark:border-gray-800 shadow-sm">
            <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500">
                Open Positions
              </span>
              <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                {openCount} {openCount === 1 ? 'position' : 'positions'}
              </span>
            </div>

            <div className="px-4 py-3 flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Unrealised P/L
              </span>
              <span
                className={`text-sm font-bold ${
                  plPositive
                    ? 'text-emerald-500 dark:text-emerald-400'
                    : 'text-red-500 dark:text-red-400'
                }`}
              >
                {plPositive ? '+' : ''}
                {fmt(netPL)}
                {netPLPct != null && (
                  <span className="ml-1.5 font-medium opacity-80">{fmtPct(netPLPct)}</span>
                )}
              </span>
            </div>

            {onTrade && (
              <div className="border-t border-gray-100 dark:border-gray-800 px-4 py-2.5">
                <button
                  type="button"
                  onClick={onTrade}
                  className="w-full flex items-center justify-center gap-1.5 text-sm font-medium text-primary dark:text-primary-outline hover:opacity-80"
                >
                  View positions
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Deposit Slide-over ── */}
      {showDeposit && (
        <div className="fixed inset-x-0 top-0 z-[76] flex flex-col bg-white dark:bg-gray-900" style={{ bottom: 'calc(60px + env(safe-area-inset-bottom))' }}>
          <div className="flex items-center border-b border-gray-200 dark:border-gray-800 h-[60px] px-2 shrink-0 gap-2">
            <button
              type="button"
              onClick={() => setShowDeposit(false)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
              aria-label="Back"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <h2 className="flex-1 text-center text-base font-semibold text-gray-900 dark:text-white">
              {t?.deposit?.depositTitle || 'Deposit Funds'}
            </h2>
            {/* spacer to balance back button */}
            <div className="w-10 shrink-0" />
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-2">
            <DepositPanel language={language} token={token} />
          </div>
        </div>
      )}
    </div>
  );
}
