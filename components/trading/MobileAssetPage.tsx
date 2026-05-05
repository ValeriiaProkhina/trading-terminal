import React, { useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useTradingContext } from '../../contexts/TradingContext';
import { useMobileAccountSummary } from '../../hooks/useMobileAccountSummary';
import { DepositPanel } from './DepositPanel';
import { Language } from '../../App';
import { translations } from '../../translations';

interface MobileAssetPageProps {
  language: Language;
  onClose: () => void;
  /** Called when user taps "Trade" to navigate back to the chart */
  onTrade?: () => void;
}

export function MobileAssetPage({ language, onClose: _onClose, onTrade }: MobileAssetPageProps) {
  const t = translations[language]?.trading || translations['en'].trading;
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
    openCount,
    hasOpenPositions,
    plPositive,
    fmt,
    fmtPct,
  } = useMobileAccountSummary();

  const [showDeposit, setShowDeposit] = useState(false);

  const token = localStorage.getItem('auth_token') ?? '';

  return (
    <div className="fixed inset-x-0 top-0 z-[75] flex flex-col bg-[#0b1220] dark:bg-base md:hidden" style={{ bottom: 'calc(60px + env(safe-area-inset-bottom))' }}>
      {/* ── Header ── */}
      <div className="flex items-center justify-end border-b border-white/5 bg-[#0b1220] dark:bg-base px-4 shrink-0 h-[60px]">
        <ClipboardList className="w-[22px] h-[22px] text-primary drop-shadow-[0_0_6px_rgba(16,185,129,0.4)]" strokeWidth={2.2} />
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">

        {/* ── Section 1: Account Summary ── */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0b1220] via-[#0f172a] to-[#0a1020] dark:from-base dark:via-surface dark:to-base border border-white/10 shadow-[0_10px_40px_rgba(0,0,0,0.6)]">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -top-10 right-[-40px] w-[180px] h-[180px] bg-primary/20 blur-3xl rounded-full" />
          </div>
          <div className="relative z-10">
          {/* ── Equity hero ── */}
          <div className="px-5 pt-5 pb-5">
            <p className="text-[11px] font-medium uppercase tracking-widest text-white/40 mb-2">
              Account Equity
            </p>
            {loadingBalance ? (
              <div className="h-10 w-36 animate-pulse rounded-lg bg-white/10" />
            ) : (
              <div className="flex items-baseline gap-3">
                <span className="text-[34px] font-semibold tracking-tight text-white leading-none">
                  {fmt(equity)}
                </span>
                {hasOpenPositions && netPL != null && (
                  <span
                    className={`flex items-center gap-1 text-[15px] font-semibold leading-none ${
                      plPositive
                        ? 'text-emerald-400 drop-shadow-[0_0_6px_rgba(16,185,129,0.5)]'
                        : 'text-red-400 drop-shadow-[0_0_6px_rgba(239,68,68,0.5)]'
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
          <div className="bg-white/[0.02] dark:bg-surface border-t border-white/5 grid grid-cols-2 px-5 py-4 gap-y-4">
            {/* Balance */}
            <div>
              <p className="text-[11px] text-white/40 mb-1">
                {t?.balance || 'Balance'}
              </p>
              {loadingBalance ? (
                <div className="h-5 w-20 animate-pulse rounded bg-white/10" />
              ) : (
                <p className="text-[15px] font-semibold text-white">{fmt(balance)}</p>
              )}
            </div>

            {/* Free Margin */}
            <div>
              <p className="text-[11px] text-white/40 mb-1">
                {t?.freeMargin || 'Free Margin'}
              </p>
              <p className="text-[15px] font-semibold text-white">{fmt(freeMargin)}</p>
            </div>

            {/* Used Margin */}
            <div>
              <p className="text-[11px] text-white/40 mb-1">
                {t?.usedMargin || 'Used Margin'}
              </p>
              <p className="text-[15px] font-semibold text-white">{fmt(margin)}</p>
            </div>

            {/* Margin Level */}
            <div>
              <p className="text-[11px] text-white/40 mb-1">Margin Level</p>
              <p className="text-[15px] font-semibold text-white">
                {marginLevel != null ? `${marginLevel.toFixed(0)}%` : '—'}
              </p>
            </div>
          </div>

          {/* Credit row */}
          {creditEnabled && creditAmount != null && creditAmount > 0 && (
            <div className="border-t border-white/5 px-5 py-3 flex items-center justify-between">
              <p className="text-[11px] text-white/40">Credit</p>
              <p className="text-[15px] font-semibold text-blue-400">{fmt(creditAmount)}</p>
            </div>
          )}
          </div>
        </div>

        {/* ── Section 2: Deposit ── */}
        <button
          type="button"
          onClick={() => setShowDeposit(true)}
          className="w-full rounded-xl py-3 bg-gradient-to-r from-emerald-500 to-emerald-400 text-black font-semibold shadow-[0_6px_20px_rgba(16,185,129,0.35)] active:scale-[0.98] transition-all duration-200"
        >
          <span className="font-bold">{t?.deposit?.depositTitle || 'Deposit Funds'}</span>
        </button>

        {/* ── Section 3: Open Positions Summary ── */}
        {hasOpenPositions && (
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0b1220] via-[#0f172a] to-[#0a1020] dark:from-base dark:via-surface dark:to-base border border-white/10 shadow-[0_10px_40px_rgba(0,0,0,0.6)]">
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute -top-10 right-[-40px] w-[180px] h-[180px] bg-primary/20 blur-3xl rounded-full" />
            </div>
            <div className="relative z-10 overflow-hidden">
            <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-wide text-white/40">
                Open Positions
              </span>
              <span className="text-[11px] font-semibold text-white/40">
                {openCount} {openCount === 1 ? 'position' : 'positions'}
              </span>
            </div>

            <div className="px-4 py-3 flex items-center justify-between">
              <span className="text-sm text-white/40">
                Unrealised P/L
              </span>
              <span
                className={`text-sm font-bold ${
                  plPositive
                    ? 'text-emerald-400 drop-shadow-[0_0_6px_rgba(16,185,129,0.5)]'
                    : 'text-red-400 drop-shadow-[0_0_6px_rgba(239,68,68,0.5)]'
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
              <div className="border-t border-white/5 px-4 py-2.5">
                <button
                  type="button"
                  onClick={onTrade}
                  className="w-full flex items-center justify-center gap-1.5 text-sm font-medium text-primary hover:opacity-80 transition-opacity"
                >
                  View positions
                  <ChevronRight className="h-4 w-4 text-white/40" />
                </button>
              </div>
            )}
            </div>
          </div>
        )}
      </div>

      {/* ── Deposit Slide-over ── */}
      {showDeposit && (
        <div className="fixed inset-x-0 top-0 z-[76] flex flex-col bg-white dark:bg-elevated" style={{ bottom: 'calc(60px + env(safe-area-inset-bottom))' }}>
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
