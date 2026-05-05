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

  const TABS = [
    { key: 'home' as const, icon: Home, label: (t as any).navHome || 'Home' },
    { key: 'trade' as const, icon: BarChart3, label: (t as any).navTrade || 'Trade' },
    { key: 'portfolio' as const, icon: Briefcase, label: (t as any).navPortfolio || 'Portfolio' },
    { key: 'asset' as const, icon: Wallet, label: (t as any).navAsset || 'Asset' },
  ];

  return (
    <div
      className="md:hidden fixed bottom-0 left-0 right-0 z-[60] bg-white dark:bg-base"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <nav
        className="flex h-[64px] w-full items-stretch
          bg-white/80 dark:bg-base
          backdrop-blur-md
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
            className="flex-1 flex flex-col items-center justify-center gap-[4px] relative
              transition-all duration-200 active:scale-95"
          >
            

            {/* ICON */}
            <Icon
              className={`relative z-10 w-[22px] h-[22px] transition-all ${
                isActive
                  ? 'text-gray-900 dark:text-white scale-110'
                  : 'text-gray-500 dark:text-gray-400 opacity-80'
              }`}
              strokeWidth={isActive ? 2.4 : 1.8}
            />

            {/* LABEL */}
            <span
              className={`relative z-10 text-[10px] leading-none transition-all ${
                isActive
                  ? 'font-semibold text-gray-900 dark:text-white'
                  : 'font-medium text-gray-500 dark:text-gray-400'
              }`}
            >
              {label}
            </span>

            {/* SMALL ACTIVE DOT */}
            {isActive && (
              <span className="absolute bottom-[6px] w-1 h-1 rounded-full bg-gray-900 dark:bg-white/80" />
            )}
          </button>
        );
      })}
      </nav>
    </div>
  );
}