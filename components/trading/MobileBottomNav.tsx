import { useEffect } from 'react';
import { Home, BarChart3, Briefcase, Wallet } from 'lucide-react';
import { Language } from '../../App';
import { translations } from '../../translations';

export type MobileBottomNavTab = 'home' | 'trade' | 'portfolio' | 'asset';

interface MobileBottomNavProps {
  activeTab: MobileBottomNavTab;
  onNavigate: (tab: MobileBottomNavTab) => void;
  language?: Language;
}

export function MobileBottomNav({
  activeTab,
  onNavigate,
  language = 'en',
}: MobileBottomNavProps) {
  const t = translations[language]?.trading || translations['en'].trading;

  // TEMP DEBUG — iOS viewport lifecycle (delete with utils/ttViewportDebug.ts)
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    void import('../../utils/ttViewportDebug').then((m) => {
      m.ttViewportDebugOnMobileBottomNavMount();
    });
  }, []);

  const TABS = [
    { key: 'home' as const, icon: Home, label: (t as any).navHome || 'Home' },
    { key: 'trade' as const, icon: BarChart3, label: (t as any).navTrade || 'Trade' },
    { key: 'portfolio' as const, icon: Briefcase, label: (t as any).navPortfolio || 'Portfolio' },
    { key: 'asset' as const, icon: Wallet, label: (t as any).navAsset || 'Asset' },
  ];

  return (
    <div
      data-tt-debug-mobile-bottom-nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-[60] bg-base"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <nav
        className="flex h-14 w-full items-stretch bg-base
          border-t border-gray-200/60 dark:border-white/[0.06]
          shadow-[0_-4px_20px_rgba(0,0,0,0.08)]"
        aria-label="Mobile navigation"
      >
      {TABS.map(({ key, icon: Icon, label }) => {
        const isActive = activeTab === key;

        return (
          <button
            key={key}
            type="button"
            aria-label={label}
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onNavigate(key)}
            className="flex-1 flex flex-col items-center justify-center gap-1 min-w-0
              transition-all duration-200 active:scale-95"
          >
            <Icon
              className={`w-[22px] h-[22px] shrink-0 transition-all ${
                isActive
                  ? 'text-gray-900 dark:text-white scale-110'
                  : 'text-gray-500 dark:text-gray-400 opacity-80'
              }`}
              strokeWidth={isActive ? 2.4 : 1.8}
            />

            <span
              className={`text-[10px] leading-none transition-all ${
                isActive
                  ? 'font-semibold text-gray-900 dark:text-white'
                  : 'font-medium text-gray-500 dark:text-gray-400'
              }`}
            >
              {label}
            </span>
          </button>
        );
      })}
      </nav>
    </div>
  );
}