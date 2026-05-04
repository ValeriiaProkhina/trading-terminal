import React, { useState } from 'react';
import type { Language } from '../App';
import { MobileBottomNav } from './trading/MobileBottomNav';
import { MobileTopBar } from './trading/MobileTopBar';
import { DepositPanel } from './trading/DepositPanel';
import { MobileHomeBalanceCard } from './MobileHomeBalanceCard';
import { MobileHomeMarketTabs } from './MobileHomeMarketTabs';
import { MobileHomeFeaturedRow } from './MobileHomeFeaturedRow';
import { MobileHomeFavoriteRow } from './MobileHomeFavoriteRow';
import { MobileHomePositionsBlock } from './MobileHomePositionsBlock';
import { MobileHomeOnboardingCard } from './MobileHomeOnboardingCard';
import { translations } from '../translations';
import {
  Wallet,
  LineChart,
  Briefcase,
  ChevronLeft,
  Search,
} from 'lucide-react';

interface MobileHomePageProps {
  user?: unknown;
  onLogout?: () => void;
  language?: Language;
  setLanguage?: (lang: Language) => void;
  onGoToTerminal: (
    panel?: 'trade' | 'portfolio' | 'notifications' | 'chat' | 'profile' | 'asset' | 'home',
  ) => void;
  /** Open terminal trade tab with chart focused on this symbol (session + chart). */
  onOpenTradeForSymbol: (symbol: string) => void;
}

export function MobileHomePage({
  user,
  language = 'en',
  onGoToTerminal,
  onOpenTradeForSymbol,
}: MobileHomePageProps) {
  const t = translations[language]?.trading || translations['en'].trading;
  const [showDeposit, setShowDeposit] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter247, setFilter247] = useState(false);

  const token = localStorage.getItem('auth_token') ?? '';

  return (
    <div className="flex flex-col h-dvh bg-gray-50 dark:bg-[#0f172a] overflow-hidden">
      {/* 1 ── Header */}
      <MobileTopBar
        onMenuClick={() => onGoToTerminal('profile')}
        onNotificationsClick={() => onGoToTerminal('notifications')}
      />

      <main className="flex-1 min-h-0 overflow-y-auto px-4 pt-3 pb-[72px] space-y-4">

        {/* 2 ── Search + filter */}
        <div className="space-y-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-500 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search instruments"
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700
                bg-white dark:bg-gray-900 pl-9 pr-4 py-2.5
                text-[14px] text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500
                outline-none focus:ring-2 focus:ring-primary/30 dark:focus:ring-primary-outline/30
                transition"
            />
          </div>
          <div className="flex gap-2">
            {(['All', '24/7'] as const).map((label) => {
              const active = label === '24/7' ? filter247 : !filter247;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setFilter247(label === '24/7')}
                  className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors ${
                    active
                      ? 'bg-primary text-white dark:bg-primary-outline dark:text-gray-900'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3 ── Onboarding CTA (dynamic, hides when all steps complete) */}
        <MobileHomeOnboardingCard
          user={user}
          onUploadId={() => onGoToTerminal('profile')}
        />

        {/* 4 ── Featured instruments (horizontal scroll) */}
        <MobileHomeFeaturedRow onInstrumentClick={onOpenTradeForSymbol} filter247={filter247} />

        {/* 4b ── Watchlist / Favorites (hidden for guests or empty watchlist) */}
        <MobileHomeFavoriteRow onInstrumentClick={onOpenTradeForSymbol} />

        {/* 5 ── Balance card */}
        <MobileHomeBalanceCard language={language} />

        {/* 6 ── Quick actions */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setShowDeposit(true)}
            className="tt-buy-btn flex flex-col items-center justify-center gap-1 py-3 px-2 min-h-[72px]"
          >
            <Wallet className="h-5 w-5 opacity-90" />
            <span className="text-[12px] font-semibold leading-tight text-center">
              {t?.deposit?.depositTitle ?? 'Deposit'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onGoToTerminal('trade')}
            className="tt-buy-btn flex flex-col items-center justify-center gap-1 py-3 px-2 min-h-[72px]"
          >
            <LineChart className="h-5 w-5 opacity-90" />
            <span className="text-[12px] font-semibold leading-tight text-center">Trade</span>
          </button>
          <button
            type="button"
            onClick={() => onGoToTerminal('portfolio')}
            className="tt-buy-btn flex flex-col items-center justify-center gap-1 py-3 px-2 min-h-[72px]"
          >
            <Briefcase className="h-5 w-5 opacity-90" />
            <span className="text-[12px] font-semibold leading-tight text-center">Portfolio</span>
          </button>
        </div>

        {/* 7 ── Open Positions (renders nothing when no positions) */}
        <MobileHomePositionsBlock
          onInstrumentClick={onOpenTradeForSymbol}
          onSeeAll={() => onGoToTerminal('portfolio')}
        />

        {/* 8 ── Market tabs (existing) */}
        <MobileHomeMarketTabs language={language} onInstrumentClick={onOpenTradeForSymbol} filter247={filter247} />
      </main>

      <MobileBottomNav
        activeTab="home"
        language={language}
        onNavigate={(tab) => {
          if (tab !== 'home') onGoToTerminal(tab);
        }}
      />

      {/* Deposit slide-over */}
      {showDeposit && (
        <div
          className="fixed inset-x-0 top-0 z-[210] flex flex-col bg-white dark:bg-gray-900 md:hidden"
          style={{ bottom: 'calc(60px + env(safe-area-inset-bottom))' }}
        >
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
            <div className="w-10 shrink-0" />
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto px-4 py-2">
            <DepositPanel language={language} token={token} />
          </div>
        </div>
      )}
    </div>
  );
}
