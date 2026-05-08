import React, { useState } from 'react';
import { ClipboardList, ChevronLeft, ChevronRight, TrendingUp, TrendingDown } from 'lucide-react';
import { useMobileAccountSummary } from '../../hooks/useMobileAccountSummary';
import { MobileBalanceSummaryCard } from '../MobileBalanceSummaryCard';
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
  const { netPL, netPLPct, openCount, hasOpenPositions, plPositive, fmt, fmtPct } = useMobileAccountSummary();

  const [showDeposit, setShowDeposit] = useState(false);

  const token = localStorage.getItem('auth_token') ?? '';

  return (
    <div
      className="fixed inset-x-0 top-0 z-[58] flex flex-col bg-base md:hidden"
      style={{ bottom: 'calc(3.5rem + env(safe-area-inset-bottom))' }}
    >
      {/* ── Header ── */}
      <div
        className="relative z-10 flex items-center justify-end border-b border-gray-200/70 dark:border-white/5 bg-base px-4 shrink-0 shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:shadow-none"
        style={{ height: 'calc(60px + env(safe-area-inset-top))', paddingTop: 'env(safe-area-inset-top)' }}
      >
        <ClipboardList className="w-[22px] h-[22px] text-primary dark:drop-shadow-[0_0_6px_rgba(16,185,129,0.4)]" strokeWidth={2.2} />
      </div>

      <div className="relative z-0 flex-1 min-h-0 overflow-y-auto px-4 py-4 space-y-4">

        {/* ── Section 1: Account Summary ── */}
        <MobileBalanceSummaryCard variant="asset" language={language} />

        {/* ── Section 2: Deposit ── */}
        <button
          type="button"
          onClick={() => setShowDeposit(true)}
          className="tt-buy-btn tt-buy-btn--toolbar w-full md:!w-full"
        >
          <div className="flex flex-col items-center justify-center">
            <span className="text-sm">{t?.deposit?.depositTitle || 'Deposit Funds'}</span>
          </div>
        </button>

        {/* ── Section 3: Open Positions Summary ── */}
        {hasOpenPositions && (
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
            <div className="relative z-10 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-200/60 dark:border-white/[0.06] flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-wide text-gray-500 dark:text-white/50">
                Open Positions
              </span>
              <span className="text-[11px] font-semibold text-gray-900 dark:text-white">
                {openCount} {openCount === 1 ? 'position' : 'positions'}
              </span>
            </div>

            <div className="px-4 py-3 flex items-center justify-between">
              <span className="text-sm text-gray-500 dark:text-white/50">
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
              <div className="border-t border-gray-200/60 dark:border-white/[0.06] px-4 py-2.5">
                <button
                  type="button"
                  onClick={onTrade}
                  className="w-full flex items-center justify-center gap-1.5 text-sm font-medium text-primary hover:opacity-80 transition-opacity"
                >
                  View positions
                  <ChevronRight className="h-4 w-4 text-gray-500 dark:text-white/50" />
                </button>
              </div>
            )}
            </div>
          </div>
        )}
      </div>

      {/* ── Deposit Slide-over ── */}
      {showDeposit && (
        <div
          className="fixed inset-x-0 top-0 z-[76] flex flex-col bg-white dark:bg-elevated"
          style={{ bottom: 'calc(3.5rem + env(safe-area-inset-bottom))' }}
        >
          <div
            className="relative z-10 flex items-center border-b border-gray-200 dark:border-gray-800 px-2 shrink-0 gap-2 shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:shadow-none"
            style={{ height: 'calc(60px + env(safe-area-inset-top))', paddingTop: 'env(safe-area-inset-top)' }}
          >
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
          <div className="relative z-0 flex-1 min-h-0 overflow-y-auto px-4 py-2">
            <DepositPanel language={language} token={token} />
          </div>
        </div>
      )}
    </div>
  );
}
