import { Language } from '../App';
import { translations } from '../translations';
import { Facebook, Linkedin, Youtube, Instagram, Twitter, ChevronRight } from 'lucide-react';

interface FooterProps {
  language: Language;
  setLanguage: (lang: Language) => void;
}

export function Footer({ language, setLanguage }: FooterProps) {
  const t = translations[language].footer;

  const languages = [
    { code: 'en' as Language, name: 'English' },
    { code: 'ru' as Language, name: 'Русский' },
    { code: 'es' as Language, name: 'Español' },
    { code: 'pl' as Language, name: 'Polski' }
  ];

  return (
    <footer className="bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Top Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 pb-8 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3 mb-4 md:mb-0">
            <div className="text-2xl font-light tracking-wider dark:text-white">EXANTE</div>
            <div className="w-10 h-10 bg-slate-900 rounded-full flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-white rounded-full"></div>
            </div>
          </div>

          <div className="text-sm text-gray-600 dark:text-gray-400">
            {t.address}
          </div>

          <div className="relative group mt-4 md:mt-0">
            <button className="flex items-center space-x-2 text-sm text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
              <span className="mr-1">🌐</span>
              <span>{languages.find(l => l.code === language)?.name}</span>
              <ChevronRight className="w-4 h-4 rotate-90" />
            </button>
            <div className="absolute right-0 bottom-full mb-2 w-40 bg-white dark:bg-gray-800 rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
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
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
          {/* Clients */}
          <div>
            <h3 className="text-sm mb-4 dark:text-white">
              {t.clients.title}
            </h3>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.clients.banks}</a></li>
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.clients.brokerages}</a></li>
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.clients.assetManagers}</a></li>
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.clients.familyOffices}</a></li>
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.clients.professionalTraders}</a></li>
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.clients.individualInvestors}</a></li>
            </ul>
          </div>

          {/* Trading */}
          <div>
            <h3 className="text-sm mb-4 dark:text-white">
              {t.trading.title}
            </h3>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.trading.allMarkets}</a></li>
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.trading.currencies}</a></li>
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.trading.stocks}</a></li>
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.trading.options}</a></li>
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.trading.futures}</a></li>
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.trading.bonds}</a></li>
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.trading.metals}</a></li>
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.trading.rates}</a></li>
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.trading.pricing}</a></li>
            </ul>
          </div>

          {/* Technology */}
          <div>
            <h3 className="text-sm mb-4 dark:text-white">
              {t.technology.title}
            </h3>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.technology.platforms}</a></li>
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.technology.api}</a></li>
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.technology.downloads}</a></li>
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.technology.demo}</a></li>
            </ul>
          </div>

          {/* Insights */}
          <div>
            <h3 className="text-sm mb-4 dark:text-white">
              {t.insights.title}
            </h3>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.insights.marketUpdates}</a></li>
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.insights.events}</a></li>
            </ul>
          </div>

          {/* About Us */}
          <div>
            <h3 className="text-sm mb-4 dark:text-white">
              {t.about.title}
            </h3>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.about.ourStory}</a></li>
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.about.press}</a></li>
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.about.blog}</a></li>
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.about.mediaCentre}</a></li>
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.about.awards}</a></li>
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.about.contact}</a></li>
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.about.careers}</a></li>
              <li><a href="#!" className="hover:text-gray-900 dark:hover:text-white">{t.about.helpCentre}</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="pt-8 border-t border-gray-200 dark:border-gray-700">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-4 md:mb-0">
              © 2011-2026 EXANTE. All rights Reserved<br />
              Cyprus<br />
              EXT LTD is incorporated as a Limited Liability Company under Cyprus law with the registration number HE 335866.<br />
              EXT LTD is authorised to provide the Investment Services by CySEC. Licence No.: 165/12.
            </div>

            <div className="flex space-x-4">
              <a href="#!" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#!" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                <Linkedin className="w-5 h-5" />
              </a>
              <a href="#!" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                <Youtube className="w-5 h-5" />
              </a>
              <a href="#!" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#!" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                <Twitter className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-4 text-xs text-gray-500 dark:text-gray-400">
            <a href="#!" className="hover:text-gray-700 dark:hover:text-gray-300">Cookie Declaration</a>
            <a href="#!" className="hover:text-gray-700 dark:hover:text-gray-300">Trading risk warning</a>
            <a href="#!" className="hover:text-gray-700 dark:hover:text-gray-300">GDPR Compliance</a>
            <a href="#!" className="hover:text-gray-700 dark:hover:text-gray-300">Document Centre</a>
            <a href="#!" className="hover:text-gray-700 dark:hover:text-gray-300">Site map</a>
            <a href="#!" className="hover:text-gray-700 dark:hover:text-gray-300">Commissions</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
