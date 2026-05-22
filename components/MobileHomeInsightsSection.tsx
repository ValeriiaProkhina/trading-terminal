import { useMemo, useState } from 'react';
import type { Language } from '../App';
import { NEWS_ARTICLES } from '../data/newsArticles';
import { MobileNewsCard } from './MobileNewsCard';
import { MobileCalendarWidget } from './MobileCalendarWidget';
import { translations } from '../translations';
import { primePulseArticleHistoryBack } from '../utils/pulseArticleBack';

export interface MobileHomeInsightsSectionProps {
  language: Language;
  isDarkMode: boolean;
}

const NEWS_CATEGORY_KEYS: Record<string, 'newsCatCommodities' | 'newsCatCrypto' | 'newsCatCurrencies' | 'newsCatStocksEtfs'> = {
  Commodities: 'newsCatCommodities',
  Crypto: 'newsCatCrypto',
  Currencies: 'newsCatCurrencies',
  'Stocks & ETFs': 'newsCatStocksEtfs',
};

export function MobileHomeInsightsSection({ language, isDarkMode }: MobileHomeInsightsSectionProps) {
  const tInsights = (translations[language]?.trading ?? translations['en'].trading).mobileHomeInsights;
  const [activeNewsTab, setActiveNewsTab] = useState<'news' | 'calendar'>('news');
  const [activeNewsCat, setActiveNewsCat] = useState<'all' | string>('all');

  const marketNewsArticles = useMemo(
    () => NEWS_ARTICLES.filter((a) => a.pulseTab === 'market'),
    [],
  );

  const newsCategoryChips = useMemo(() => {
    const set = new Set<string>();
    for (const a of marketNewsArticles) {
      if (a.category?.trim()) set.add(a.category);
    }
    return [...set].sort((x, y) => x.localeCompare(y));
  }, [marketNewsArticles]);

  const filteredNews = useMemo(() => {
    if (activeNewsTab !== 'news') return [];

    let list = marketNewsArticles;
    if (activeNewsCat !== 'all') {
      list = list.filter((a) => a.category === activeNewsCat);
    }

    return [...list].sort((a, b) => b.dateIso.localeCompare(a.dateIso)).slice(0, 5);
  }, [activeNewsTab, activeNewsCat, marketNewsArticles]);

  return (
    <section className="px-4 pt-4 pb-2">
      {/* Main tab row: News | Calendar */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex gap-4 border-b border-gray-200/60 dark:border-white/[0.06] w-full pb-0">
          {(['news', 'calendar'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveNewsTab(tab)}
              className={`pb-2 text-[14px] font-semibold border-b-2 transition-colors ${
                activeNewsTab === tab
                  ? 'border-gray-900 dark:border-white text-gray-900 dark:text-white'
                  : 'border-transparent text-gray-400 dark:text-white/40'
              }`}
            >
              {tab === 'news' ? tInsights.tabNews : tInsights.tabCalendar}
            </button>
          ))}
          {/* Spacer + View all (only in news tab) */}
          {activeNewsTab === 'news' && (
            <button
              type="button"
              onClick={() => globalThis.location.assign('/news')}
              className="ml-auto pb-2 text-[13px] font-medium text-primary dark:text-primary-outline"
            >
              {tInsights.viewAll}
            </button>
          )}
        </div>
      </div>

      {activeNewsTab === 'news' && (
        <>
          {/* Category sub-tabs */}
          <div className="flex gap-2 mb-3 overflow-x-auto scrollbar-hide">
            {['all' as const, ...newsCategoryChips].map((cat) => {
              const isActive = activeNewsCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveNewsCat(cat)}
                  className={`shrink-0 rounded-full border px-3 py-1 text-[12px] font-medium transition-colors ${
                    isActive
                      ? 'border-primary/20 bg-primary/10 text-primary'
                      : 'border-gray-200/50 text-gray-500 dark:border-white/10 dark:text-white/50'
                  }`}
                >
                  {cat === 'all'
                    ? tInsights.catAll
                    : (NEWS_CATEGORY_KEYS[cat]
                        ? tInsights[NEWS_CATEGORY_KEYS[cat]]
                        : cat)}
                </button>
              );
            })}
          </div>

          {/* News list */}
          <div>
            {filteredNews.length === 0 ? (
              <p className="text-[13px] text-gray-500 dark:text-white/50 py-4 text-center">
                No articles
              </p>
            ) : (
              filteredNews.map((article) => (
                <MobileNewsCard
                  key={article.slug}
                  lang={language}
                  article={article}
                  onClick={() => {
                    primePulseArticleHistoryBack();
                    globalThis.location.assign(`/news/${article.slug}`);
                  }}
                />
              ))
            )}
          </div>
        </>
      )}

      {activeNewsTab === 'calendar' && (
        <MobileCalendarWidget
          key={`${isDarkMode ? 'dark' : 'light'}-${language}`}
          isDarkMode={isDarkMode}
          language={language}
        />
      )}
    </section>
  );
}
