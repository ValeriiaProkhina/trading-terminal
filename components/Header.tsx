import { Language } from '../App';
import { translations } from '../translations';
import { ChevronDown } from 'lucide-react';

interface HeaderProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  onLoginClick?: () => void;
  onRegisterClick?: () => void;
  onStartTrading?: () => void;
  user?: any;
  onLogout?: () => void;
}

export function Header({ language, setLanguage, onLoginClick, onRegisterClick, onStartTrading, user, onLogout }: HeaderProps) {
  const t = translations[language].nav;

  const languages = [
    { code: 'en' as Language, name: 'English' },
    { code: 'ru' as Language, name: 'Русский' },
    { code: 'es' as Language, name: 'Español' },
    { code: 'pl' as Language, name: 'Polski' }
  ];

  return (
    <header className="fixed top-0 left-0 right-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm z-50 border-b border-gray-100 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <div className="text-2xl font-light tracking-wider dark:text-white">EXANTE</div>
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <a href="#clients" className="text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white text-sm">
              {t.clients}
            </a>
            <a href="#trading" className="text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white text-sm">
              {t.trading}
            </a>
            <a href="#technology" className="text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white text-sm">
              {t.technology}
            </a>
            <a href="#insights" className="text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white text-sm">
              {t.insights}
            </a>
            <a href="#about" className="text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white text-sm">
              {t.aboutUs}
            </a>
          </nav>

          {/* Language Selector & Buttons */}
          <div className="flex items-center space-x-4">
            <div className="relative group">
              <button className="flex items-center space-x-1 text-sm text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
                <span>{languages.find(l => l.code === language)?.name}</span>
                <ChevronDown className="w-4 h-4" />
              </button>
              <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-gray-800 rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => setLanguage(lang.code)}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    {lang.name}
                  </button>
                ))}
              </div>
            </div>

            {user ? (
              <>
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  {user.username}
                </span>
                {onStartTrading && (
                  <button
                    onClick={onStartTrading}
                    className="bg-green-600 text-white px-6 py-2 rounded-md text-sm hover:bg-green-700 transition-colors"
                  >
                    {t.startTrading}
                  </button>
                )}
                {onLogout && (
                  <button
                    onClick={onLogout}
                    className="text-sm text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                  >
                    {t.logout}
                  </button>
                )}
              </>
            ) : (
              <>
                <button
                  onClick={onLoginClick}
                  className="text-sm text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                >
                  {t.logIn}
                </button>
                <button
                  onClick={onRegisterClick}
                  className="bg-green-600 text-white px-6 py-2 rounded-md text-sm hover:bg-green-700 transition-colors"
                >
                  {t.getStarted}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
