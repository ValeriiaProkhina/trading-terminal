import { TrendingUp, Wallet, Globe, User, MessageCircle } from 'lucide-react';
import { TradingTranslations } from '../../translations';

export function ProfilePanelTabs({
  profileTab,
  setProfileTab,
  t,
}: {
  profileTab: 'profile' | 'deposit' | 'withdrawal' | 'settings' | 'support';
  setProfileTab: (tab: 'profile' | 'deposit' | 'withdrawal' | 'settings' | 'support') => void;
  t: TradingTranslations;
}) {
  return (
    <div className="border-b border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-elevated/30 backdrop-blur-sm flex-shrink-0">
      <div className="flex space-x-0.5 px-2 py-1.5">
        <button
          onClick={() => setProfileTab('profile')}
          className={`flex-1 px-1.5 py-1.5 text-[10px] font-semibold transition-all rounded-md relative group ${
            profileTab === 'profile'
              ? 'bg-blue-500 text-white shadow-sm'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50'
          }`}
        >
          <div className="flex items-center justify-center">
            <User className={`w-3 h-3 flex-shrink-0 ${profileTab === 'profile' ? 'text-white' : ''}`} />
          </div>
        </button>
        <button
          onClick={() => setProfileTab('deposit')}
          className={`flex-1 px-1.5 py-1.5 text-[10px] font-semibold transition-all rounded-md relative group ${
            profileTab === 'deposit'
              ? 'bg-green-500 text-white shadow-sm'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50'
          }`}
        >
          <div className="flex items-center justify-center">
            <Wallet className={`w-3 h-3 flex-shrink-0 ${profileTab === 'deposit' ? 'text-white' : ''}`} />
          </div>
        </button>
        <button
          onClick={() => setProfileTab('withdrawal')}
          className={`flex-1 px-1.5 py-1.5 text-[10px] font-semibold transition-all rounded-md relative group ${
            profileTab === 'withdrawal'
              ? 'bg-orange-500 text-white shadow-sm'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50'
          }`}
        >
          <div className="flex items-center justify-center">
            <TrendingUp className={`w-3 h-3 rotate-180 flex-shrink-0 ${profileTab === 'withdrawal' ? 'text-white' : ''}`} />
          </div>
        </button>
        <button
          onClick={() => setProfileTab('settings')}
          className={`flex-1 px-1.5 py-1.5 text-[10px] font-semibold transition-all rounded-md relative group ${
            profileTab === 'settings'
              ? 'bg-purple-500 text-white shadow-sm'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50'
          }`}
        >
          <div className="flex items-center justify-center">
            <Globe className={`w-3 h-3 flex-shrink-0 ${profileTab === 'settings' ? 'text-white' : ''}`} />
          </div>
        </button>
        <button
          onClick={() => setProfileTab('support')}
          className={`flex-1 px-1.5 py-1.5 text-[10px] font-semibold transition-all rounded-md relative group flex flex-col items-center justify-center gap-0.5 ${
            profileTab === 'support'
              ? 'bg-teal-500 text-white shadow-sm'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50'
          }`}
          title={t.supportChat || 'Support Chat'}
        >
          <MessageCircle className={`w-3 h-3 flex-shrink-0 ${profileTab === 'support' ? 'text-white' : ''}`} />
          <span className="leading-tight">{t.supportChatShort || 'Chat'}</span>
        </button>
      </div>
    </div>
  );
}
