import type { Language } from '../App';
import { MobileBottomNav } from './trading/MobileBottomNav';
import { MobileTopBar } from './trading/MobileTopBar';

interface MobileHomePageProps {
  user?: any;
  onLogout?: () => void;
  language?: Language;
  setLanguage?: (lang: Language) => void;
  onGoToTerminal: (panel?: 'trade' | 'portfolio' | 'notifications' | 'chat' | 'profile') => void;
}

export function MobileHomePage({
  language,
  onGoToTerminal,
}: MobileHomePageProps) {
  return (
    <div className="flex flex-col h-dvh bg-white dark:bg-[#0f172a] overflow-hidden">
      {/* Mobile header — identical to TradingTerminal */}
      <MobileTopBar
        onMenuClick={() => onGoToTerminal('profile')}
        onNotificationsClick={() => onGoToTerminal('notifications')}
      />

      {/* Main content — placeholder */}
      <main className="flex-1 min-h-0 overflow-y-auto flex flex-col items-center justify-center gap-4 px-6 pb-[60px]">
        <p className="text-sm text-gray-400 dark:text-gray-500 text-center">
          Home screen coming soon
        </p>
        <button
          type="button"
          onClick={() => onGoToTerminal('trade')}
          className="px-6 py-2.5 rounded-lg bg-primary text-white text-sm font-semibold
            hover:bg-primary/90 active:scale-95 transition-all duration-150"
        >
          Open Terminal
        </button>
      </main>

      {/* Bottom nav */}
      <MobileBottomNav
        activeTab="home"
        language={language}
        onNavigate={(tab) => {
          if (tab !== 'home') onGoToTerminal(tab as any);
        }}
      />
    </div>
  );
}
