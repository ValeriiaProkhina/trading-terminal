import { Home, TrendingUp, Briefcase, LayoutList } from 'lucide-react';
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
    { key: 'home'      as const, icon: Home,       label: (t as any).navHome      || 'Home'      },
    { key: 'trade'     as const, icon: TrendingUp, label: (t as any).navTrade     || 'Trade'     },
    { key: 'portfolio' as const, icon: Briefcase,  label: (t as any).navPortfolio || 'Portfolio' },
    { key: 'asset'     as const, icon: LayoutList, label: (t as any).navAsset     || 'Asset'     },
  ];

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-[60]
        h-[60px] bg-white dark:bg-gray-900
        border-t border-gray-200 dark:border-gray-700
        flex items-stretch"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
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
            className={`flex-1 flex flex-col items-center justify-center gap-[3px] h-full
              transition-colors duration-150 active:scale-95
              ${
                isActive
                  ? 'text-primary dark:text-primary-outline'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
          >
            <Icon className="w-[22px] h-[22px]" strokeWidth={isActive ? 2.2 : 1.8} />
            <span
              className={`text-[10px] leading-none ${isActive ? 'font-semibold' : 'font-medium'}`}
            >
              {label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

