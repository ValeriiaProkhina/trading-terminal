import { useState, type CSSProperties } from 'react';
import type { Language } from '../App';
import { MobileBottomNav } from './trading/MobileBottomNav';
import { MobileTopBar } from './trading/MobileTopBar';
import { DepositPanel } from './trading/DepositPanel';
import { MobileHomeBalanceCard } from './MobileHomeBalanceCard';
import { MobileHomeMarketTabs } from './MobileHomeMarketTabs';
import { MobileHomeFeaturedRow } from './MobileHomeFeaturedRow';
import { MobileHomeFavoriteRow } from './MobileHomeFavoriteRow';
import { MobileHomePositionsBlock } from './MobileHomePositionsBlock';
import { MobileHomePortfolioPreview } from './MobileHomePortfolioPreview';
import { MobileHomeOnboardingCard } from './MobileHomeOnboardingCard';
import { translations } from '../translations';
import {
  Wallet,
  LineChart,
  Briefcase,
  ChevronLeft,
  Search,
  Flame,
} from 'lucide-react';

/** Deposit / Trade / Portfolio tiles — matches watchlist card interaction tokens. */
const MOBILE_HOME_QUICK_ACTION_BTN =
  'group flex flex-col items-center justify-center gap-1.5 py-3 px-2 min-h-[72px] rounded-xl ' +

  /* BASE */
  'bg-white/90 dark:bg-white/[0.03] ' +
  'border border-gray-200/70 dark:border-white/[0.06] ' +

  /* LIGHT DEPTH */
  'shadow-[0_2px_6px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,0.6)] ' +
  'dark:shadow-none ' +

  'transition-all duration-200 ' +

  /* HOVER — як category/watchlist */
  'hover:bg-gray-100/80 dark:hover:bg-[var(--tt-hover-bg)] ' +
  'hover:border-gray-300/70 dark:hover:border-white/10 ' +
  'hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] dark:hover:shadow-none ' +

  /* OPTIONAL micro-lift */
  'hover:-translate-y-[1px] active:translate-y-0 ' +

  /* PRESS */
  'active:scale-[var(--tt-press-scale,0.985)] ' +

  /* FOCUS */
  'focus-visible:outline-none focus-visible:ring-2 ' +
  'focus-visible:ring-[var(--interactive-focus-ring)] ' +
  'focus-visible:ring-offset-2 focus-visible:ring-offset-white ' +
  'dark:focus-visible:ring-offset-base ' +
  'focus-visible:border-gray-300/60 dark:focus-visible:border-white/10';

const MOBILE_HOME_QUICK_ACTION_ICON_WRAP =
  'flex items-center justify-center w-9 h-9 rounded-lg ' +
  'bg-white/[0.12] dark:bg-white/[0.06] transition-colors duration-200 ' +
  'group-hover:bg-white/[0.18] dark:group-hover:bg-[var(--tt-hover-accent-bg)]';

const MOBILE_HOME_QUICK_ACTION_LABEL =
  'text-[12px] font-medium text-gray-700 dark:text-white/65 text-center';

const MOBILE_HOME_QUICK_ACTION_ICON = 'h-[18px] w-[18px] text-gray-700 dark:text-white/80';

interface MobileHomePageProps {
  /** Same as TradingTerminal / App theme — required for iOS top shell repaint. */
  isDarkMode: boolean;
  user?: unknown;
  onLogout?: () => void;
  language?: Language;
  setLanguage?: (lang: Language) => void;
  onGoToTerminal: (
    panel?: 'trade' | 'portfolio' | 'notifications' | 'chat' | 'profile' | 'asset' | 'home',
  ) => void;
  /** Open terminal trade tab with chart focused on this symbol (session + chart). */
  onOpenTradeForSymbol: (symbol: string) => void;
  /**
   * Mobile only: hand off search query to TradingTerminal watchlist search (existing debounce/API).
   */
  onDelegateMobileSearch: (query: string) => void;
  /** Same unread badge source as TradingTerminal (synced while home overlay is open). */
  unreadCount?: number;
}

export function MobileHomePage({
  isDarkMode,
  user,
  language = 'en',
  onGoToTerminal,
  onOpenTradeForSymbol,
  onDelegateMobileSearch,
  unreadCount = 0,
}: MobileHomePageProps) {
  const t = translations[language]?.trading || translations['en'].trading;
  const [showDeposit, setShowDeposit] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter247, setFilter247] = useState(false);

  const handOffSearchToTerminal = (query: string) => {
    onDelegateMobileSearch(query);
    setSearchQuery('');
  };

  const token = localStorage.getItem('auth_token') ?? '';

  const typedUser = user as { avatar_url?: string | null; username?: string } | null | undefined;
  const homeAvatarUrl = typedUser?.avatar_url
    ? `${typedUser.avatar_url}?token=${token}`
    : null;
  const homeInitials = (typedUser?.username || '?')[0].toUpperCase();

  const shellStyle: CSSProperties = {
    backgroundColor: 'var(--bg-base)',
    transform: 'translateZ(0)',
  };

  return (
    <div className="flex flex-1 min-h-0 flex-col bg-base overflow-hidden" style={shellStyle}>
      {/* 1 ── Header */}
      <MobileTopBar
        isDarkMode={isDarkMode}
        omitMobileSafeArea
        unreadCount={unreadCount}
        avatarUrl={homeAvatarUrl}
        userInitials={homeInitials}
        onMenuClick={() => onGoToTerminal('profile')}
        onNotificationsClick={() => onGoToTerminal('notifications')}
      />

      <main
        data-home-root="true"
        className="flex-1 min-h-0 overflow-y-auto bg-base"
      >
        <div className="px-4 pt-3 pb-[calc(3.5rem_+_env(safe-area-inset-bottom)_+_1.5rem)] space-y-4">

        {/* 2 ── Segmented filter + search */}
        <div className="space-y-2">
  <div className="w-full max-w-[220px] rounded-full bg-base">
  <div
    className="hidden flex w-full rounded-full
      bg-base md:bg-glass
      md:backdrop-blur
      border border-gray-200/60 dark:border-white/[0.06]"
    role="tablist"
    aria-label="Market filter"
  >
    {(['All', '24/7'] as const).map((label) => {
      const active = label === '24/7' ? filter247 : !filter247;

      return (
        <button
          key={label}
          role="tab"
          type="button"
          aria-selected={active}
          onClick={() => setFilter247(label === '24/7')}
          className={`relative flex-1 flex items-center justify-center gap-1.5 rounded-full px-4 py-1.5 text-[12px] font-medium
            transition-all duration-200 whitespace-nowrap
            ${
              active
                ? 'text-white bg-gradient-to-r from-emerald-400/80 to-teal-400/80 shadow-[0_4px_12px_rgba(16,185,129,0.25)] before:absolute before:inset-0 before:rounded-full before:bg-white/10 before:blur-[6px] before:opacity-40'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
            }`}
        >
          {label === '24/7' ? (
            <>
              <Flame
                className={`h-3.5 w-3.5 shrink-0 ${
                  active ? 'text-white opacity-100' : 'opacity-60'
                }`}
                aria-hidden
              />
              <span>{label}</span>
            </>
          ) : (
            label
          )}
        </button>
      );
    })}
  </div>
  </div>

  <div className="relative">
    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 dark:text-gray-400 pointer-events-none opacity-80" />
    <input
      type="search"
      value={searchQuery}
      onChange={(e) => {
        const v = e.target.value;
        setSearchQuery(v);
        handOffSearchToTerminal(v);
      }}
      onFocus={(e) => handOffSearchToTerminal(e.currentTarget.value)}
      placeholder="Search markets"
      className="tt-search-input-home tt-search-input-home--compact"
    />
  </div>
</div>

        {/* 3 ── Onboarding CTA (dynamic, hides when all steps complete) */}
        <MobileHomeOnboardingCard
          user={user}
          onUploadId={() => onGoToTerminal('profile')}
        />

        {/* 4 ── Balance card */}
        <MobileHomeBalanceCard language={language} />

        {/* 4b ── Portfolio preview (compact; context + tap → portfolio) */}
        <MobileHomePortfolioPreview language={language} onOpenPortfolio={() => onGoToTerminal('portfolio')} />

        {/* 5 ── Featured instruments (horizontal scroll) */}
        <MobileHomeFeaturedRow onInstrumentClick={onOpenTradeForSymbol} filter247={filter247} />

        {/* 6 ── Watchlist / Favorites (hidden for guests or empty watchlist) */}
        <MobileHomeFavoriteRow onInstrumentClick={onOpenTradeForSymbol} />

        {/* 7 ── Quick actions */}
        <div className="grid grid-cols-3 gap-3">
          <button type="button" onClick={() => setShowDeposit(true)} className={MOBILE_HOME_QUICK_ACTION_BTN}>
            <div className={MOBILE_HOME_QUICK_ACTION_ICON_WRAP}>
              <Wallet className={MOBILE_HOME_QUICK_ACTION_ICON} />
            </div>
            <span className={MOBILE_HOME_QUICK_ACTION_LABEL}>
              {t?.deposit?.depositTitle ?? 'Deposit'}
            </span>
          </button>

          <button type="button" onClick={() => onGoToTerminal('trade')} className={MOBILE_HOME_QUICK_ACTION_BTN}>
            <div className={MOBILE_HOME_QUICK_ACTION_ICON_WRAP}>
              <LineChart className={MOBILE_HOME_QUICK_ACTION_ICON} />
            </div>
            <span className={MOBILE_HOME_QUICK_ACTION_LABEL}>Trade</span>
          </button>

          <button type="button" onClick={() => onGoToTerminal('portfolio')} className={MOBILE_HOME_QUICK_ACTION_BTN}>
            <div className={MOBILE_HOME_QUICK_ACTION_ICON_WRAP}>
              <Briefcase className={MOBILE_HOME_QUICK_ACTION_ICON} />
            </div>
            <span className={MOBILE_HOME_QUICK_ACTION_LABEL}>Portfolio</span>
          </button>
        </div>

        {/* 8 ── Open Positions (renders nothing when no positions) */}
        <MobileHomePositionsBlock
          onInstrumentClick={onOpenTradeForSymbol}
          onSeeAll={() => onGoToTerminal('portfolio')}
        />

        {/* 9 ── Market tabs (existing) */}
        <MobileHomeMarketTabs
          language={language}
          onInstrumentClick={onOpenTradeForSymbol}
          filter247={filter247}
          onViewMoreMarkets={() => onGoToTerminal('trade')}
        />
        </div>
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
          className="fixed inset-x-0 top-0 z-[210] flex flex-col bg-base md:hidden"
          style={{ bottom: 'calc(3.5rem + env(safe-area-inset-bottom))' }}
        >
          <div
            className="flex items-center border-b border-gray-200 dark:border-gray-800 px-2 shrink-0 gap-2"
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
