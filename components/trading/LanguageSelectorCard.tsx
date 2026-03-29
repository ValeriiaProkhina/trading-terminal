import { Check, Globe } from 'lucide-react';
import { Language } from '../../App';
import { TradingTranslations } from '../../translations';

export function LanguageSelectorCard({
  language,
  onSelect,
  t,
}: {
  language: Language;
  onSelect: (code: Language) => void;
  t: TradingTranslations;
}) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="flex items-center space-x-2 mb-3">
        <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
          <Globe className="w-4 h-4 text-purple-600 dark:text-purple-400" />
        </div>
        <div>
          <h3 className="text-xs font-bold text-gray-900 dark:text-gray-100">{t.languageLabel || 'Language'}</h3>
          <p className="text-[10px] text-gray-500 dark:text-gray-400">{t.languageOf || 'Interface'}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {[
          { code: 'en' as Language, name: 'English', flag: '🇬🇧' },
          { code: 'ru' as Language, name: 'Русский', flag: '🇷🇺' },
          { code: 'es' as Language, name: 'Español', flag: '🇪🇸' },
          { code: 'pl' as Language, name: 'Polski', flag: '🇵🇱' }
        ].map((lang) => (
          <button
            key={lang.code}
            onClick={() => onSelect(lang.code)}
            className={`relative flex flex-col items-center justify-center space-y-1 px-2 py-2 rounded-lg border-2 transition-all ${
              language === lang.code
                ? 'border-purple-500 bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-md'
                : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 hover:border-purple-300 dark:hover:border-purple-600 text-gray-700 dark:text-gray-300'
            }`}
          >
            <span className="text-xl">{lang.flag}</span>
            <span className={`text-[10px] font-semibold ${language === lang.code ? 'text-white' : 'text-gray-700 dark:text-gray-300'}`}>
              {lang.name}
            </span>
            {language === lang.code && (
              <div className="absolute top-1 right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center">
                <Check className="w-2.5 h-2.5 text-purple-600" />
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
