import { Moon, Sun } from 'lucide-react';
import { TradingTranslations } from '../../translations';

export function ThemeToggleCard({
  isDarkMode,
  onToggle,
  t,
}: {
  isDarkMode: boolean;
  onToggle: () => void;
  t: TradingTranslations;
}) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
            isDarkMode
              ? 'bg-indigo-100 dark:bg-indigo-900/30'
              : 'bg-yellow-100 dark:bg-yellow-900/30'
          }`}>
            {isDarkMode ? (
              <Moon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            ) : (
              <Sun className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
            )}
          </div>
          <div>
            <h3 className="text-xs font-bold text-gray-900 dark:text-gray-100">{t.themeLabel || 'Theme'}</h3>
            <p className="text-[10px] text-gray-500 dark:text-gray-400">{isDarkMode ? (t.themeDark || 'Dark') : (t.themeLight || 'Light')}</p>
          </div>
        </div>
        <div className={`relative w-12 h-6 rounded-full transition-all duration-300 shadow-inner ${
          isDarkMode ? 'bg-indigo-600' : 'bg-gray-300'
        }`}>
          <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-300 ${
            isDarkMode ? 'translate-x-5.5' : 'translate-x-0'
          }`}></div>
        </div>
      </div>
      <button
        onClick={onToggle}
        className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 rounded-lg text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 transition-all"
      >
        {t.switchTheme || 'Switch theme'}
      </button>
    </div>
  );
}
