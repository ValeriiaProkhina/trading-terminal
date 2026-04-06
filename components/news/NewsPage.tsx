import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Language } from '../../App';
import { translations } from '../../translations';
import { CONTAINER_CLASS } from '../../config/layout';
import { Breadcrumb } from '../Breadcrumb';
import { cn } from '../ui/utils';
import {
  ECONOMIC_CALENDAR_ROWS,
  NEWS_ARTICLES,
  type EconomicCalendarRow,
} from '../../data/newsArticles';
import { PostCard } from './PostCard';
import { CalendarRow } from './CalendarRow';

const NEWS_TABS = [
  { id: 'market' as const, labelKey: 'market' as const },
  { id: 'events' as const, labelKey: 'events' as const },
  { id: 'calendar' as const, labelKey: 'calendar' as const },
];

type NewsTabId = (typeof NEWS_TABS)[number]['id'];

function isNewsTabId(value: string | null): value is NewsTabId {
  return value === 'market' || value === 'events' || value === 'calendar';
}

const CALENDAR_LOCALE: Record<Language, string> = {
  en: 'en-US',
  ru: 'ru-RU',
  es: 'es-ES',
  pl: 'pl-PL',
};

function getLocalDateIso(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatCalendarGroupDate(dateIso: string, locale: string): string {
  return new Date(`${dateIso}T12:00:00`).toLocaleDateString(locale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export type NewsPageTranslations = {
  breadcrumbNews: string;
  heroTitle: string;
  heroDescription: string;
  tabsNavLabel: string;
  tabs: { market: string; events: string; calendar: string };
  calendarColumnTime: string;
  calendarColumnRegion: string;
  calendarColumnEvent: string;
  calendarColumnImpact: string;
  impactLow: string;
  impactMedium: string;
  impactHigh: string;
  calendarToday: string;
  calendarPrev: string;
  calendarFcst: string;
  calendarAct: string;
  emptyMarket: string;
  emptyEvents: string;
  emptyCalendar: string;
};

function getNewsPageT(language: Language): NewsPageTranslations {
  const t = translations[language] as unknown as { newsPage?: NewsPageTranslations };
  return (
    t.newsPage ?? (translations.en as unknown as { newsPage: NewsPageTranslations }).newsPage
  );
}

export function NewsPage({ language }: { language: Language }) {
  const t = getNewsPageT(language);
  const menuHome = translations[language]?.nav?.menu?.home ?? 'Home';
  const breadcrumbAria =
    (translations[language] as { breadcrumb?: { ariaLabel?: string } }).breadcrumb?.ariaLabel ?? 'Breadcrumb';

  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab: NewsTabId = isNewsTabId(tabParam) ? tabParam : 'market';

  const [contentOpacity, setContentOpacity] = useState(1);
  const prevTabRef = useRef<NewsTabId>(activeTab);

  useLayoutEffect(() => {
    if (prevTabRef.current === activeTab) return;
    prevTabRef.current = activeTab;
    setContentOpacity(0);
    const id = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setContentOpacity(1));
    });
    return () => window.cancelAnimationFrame(id);
  }, [activeTab]);

  const setTab = (id: NewsTabId) => {
    setSearchParams(id === 'market' ? {} : { tab: id }, { replace: true });
  };

  const marketPosts = useMemo(() => NEWS_ARTICLES.filter((p) => p.pulseTab === 'market'), []);
  const eventPosts = useMemo(() => NEWS_ARTICLES.filter((p) => p.pulseTab === 'events'), []);
  const calendarGrouped = useMemo(() => {
    const sorted = [...ECONOMIC_CALENDAR_ROWS].sort(
      (a, b) => a.dateIso.localeCompare(b.dateIso) || a.time.localeCompare(b.time),
    );
    const groups: { dateIso: string; rows: EconomicCalendarRow[] }[] = [];
    for (const row of sorted) {
      const tail = groups[groups.length - 1];
      if (tail && tail.dateIso === row.dateIso) {
        tail.rows.push(row);
      } else {
        groups.push({ dateIso: row.dateIso, rows: [row] });
      }
    }
    return groups;
  }, []);

  const calendarLocale = CALENDAR_LOCALE[language] ?? 'en-US';
  const todayIso = getLocalDateIso();

  const calendarRowLabels = {
    impactLow: t.impactLow,
    impactMedium: t.impactMedium,
    impactHigh: t.impactHigh,
    calendarPrev: t.calendarPrev,
    calendarFcst: t.calendarFcst,
    calendarAct: t.calendarAct,
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-white to-gray-50 text-foreground">
      <div className="relative overflow-hidden">

{/* BACKGROUND IMAGE */}
<div
  className="absolute inset-0 bg-cover bg-center"
  style={{ backgroundImage: "url('/images/background1.webp')" }}
/>

{/* OVERLAY */}
<div className="absolute inset-0 bg-gradient-to-b from-white/80 via-white/70 to-white/90" />

{/* GLOW */}
<div className="pointer-events-none absolute inset-0 opacity-40">
  <div className="absolute left-[10%] top-[20%] h-[280px] w-[280px] rounded-full bg-primary/20 blur-[100px]" />
</div>

<div className={`relative z-10 ${CONTAINER_CLASS} pb-14 pt-10 md:pb-16 md:pt-12`}>
  
  <Breadcrumb
    className="mb-4 [&_a]:text-foreground/55 [&_a:hover]:text-foreground/80 [&_span]:text-foreground/45"
    ariaLabel={breadcrumbAria}
    items={[{ label: menuHome, to: '/' }, { label: t.breadcrumbNews }]}
  />

  <div className="max-w-[640px] space-y-6">

    {/* TITLE */}
    <h1 className="
      font-heading
      text-[2.2rem] sm:text-[2.6rem]
      font-medium
      leading-[1.15]
      tracking-[-0.02em]
      text-[#1f2933]
    ">
      {t.heroTitle}
    </h1>

    {/* DESCRIPTION */}
    <p className="
      text-[17px]
      leading-[1.7]
      text-muted-foreground
      max-w-[520px]
    ">
      {t.heroDescription}
    </p>

    {/* DIVIDER */}
    <div className="h-px w-16 bg-gradient-to-r from-primary/50 to-transparent" />

  </div>
</div>
</div>

      <div className={`${CONTAINER_CLASS} py-10 md:py-12`}>
        <div
          className="-mx-6 mb-8 flex gap-2 overflow-x-auto px-6 pb-1 scroll-smooth md:mx-0 md:flex-wrap md:gap-3 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-300"
          role="tablist"
          aria-label={t.tabsNavLabel}
        >
          {NEWS_TABS.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                id={`news-tab-${tab.id}`}
                aria-controls={`news-panel-${tab.id}`}
                onClick={() => setTab(tab.id)}
                className={cn(
                  'shrink-0 rounded-xl border border-black/[0.06] px-4 py-2.5 text-[15px] font-medium transition-colors duration-200 md:px-5',
                  selected
                   ? 'text-foreground'
  : 'text-foreground/50 hover:text-foreground/80'
                )}
              >
                {t.tabs[tab.labelKey]}
              </button>
            );
          })}
        </div>

        <div
          className="transition-opacity duration-300 ease-out motion-reduce:transition-none"
          style={{ opacity: contentOpacity }}
        >
          {activeTab === 'market' && (
            <div id="news-panel-market" role="tabpanel" aria-labelledby="news-tab-market">
              {marketPosts.length === 0 ? (
                <p className="text-center text-muted-foreground">{t.emptyMarket}</p>
              ) : (
                <>
                  <div className="-mx-6 flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-2 scroll-smooth md:hidden [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-300">
                    {marketPosts.map((post) => (
                      <PostCard key={post.slug} post={post} />
                    ))}
                  </div>
                  <div className="hidden md:grid md:grid-cols-2 md:items-stretch md:gap-6 md:overflow-visible lg:grid-cols-3 lg:gap-8 xl:grid-cols-4 [&>article]:h-full">
                    {marketPosts.map((post) => (
                      <PostCard key={post.slug} post={post} />
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === 'events' && (
            <div id="news-panel-events" role="tabpanel" aria-labelledby="news-tab-events">
              {eventPosts.length === 0 ? (
                <p className="text-center text-muted-foreground">{t.emptyEvents}</p>
              ) : (
                <>
                  <div className="-mx-6 flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-2 scroll-smooth md:hidden [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-300">
                    {eventPosts.map((post) => (
                      <PostCard key={post.slug} post={post} variant="event" />
                    ))}
                  </div>
                  <div className="hidden md:grid md:grid-cols-2 md:items-stretch md:gap-6 md:overflow-visible lg:grid-cols-3 lg:gap-8 xl:grid-cols-4 [&>article]:h-full">
                    {eventPosts.map((post) => (
                      <PostCard key={post.slug} post={post} variant="event" />
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === 'calendar' && (
            <div id="news-panel-calendar" role="tabpanel" aria-labelledby="news-tab-calendar">
              {calendarGrouped.length === 0 ? (
                <p className="text-center text-muted-foreground">{t.emptyCalendar}</p>
              ) : (
                <div className="
  overflow-hidden
  rounded-2xl
  border border-black/[0.05]
  bg-white
  px-4 sm:px-6 md:px-8
  shadow-[0_8px_30px_rgba(0,0,0,0.04)]
">
                  <div className="hidden border-b border-black/[0.04] py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground sm:grid sm:grid-cols-[5rem_3.5rem_minmax(0,1fr)_auto] sm:gap-4">
                    <div>{t.calendarColumnTime}</div>
                    <div className="text-center">{t.calendarColumnRegion}</div>
                    <div>{t.calendarColumnEvent}</div>
                    <div className="text-end">{t.calendarColumnImpact}</div>
                  </div>
                  <div aria-label={t.tabs.calendar}>
                    {calendarGrouped.map((group, groupIndex) => {
                      const isToday = group.dateIso === todayIso;
                      const dateLabel = formatCalendarGroupDate(group.dateIso, calendarLocale);
                      return (
                        <div
                          key={group.dateIso}
                          className={cn(
                            groupIndex > 0 && 'mt-6',
                            isToday && 'rounded-xl bg-primary/5 px-2 py-2',
                          )}
                        >
                          <p className="mb-2 text-sm font-medium text-muted-foreground">
                            {dateLabel}
                            {isToday ? (
                              <>
                                {' '}
                                <span className="text-foreground/60">— {t.calendarToday}</span>
                              </>
                            ) : null}
                          </p>
                          {group.rows.map((row) => (
                            <CalendarRow key={row.id} row={row} labels={calendarRowLabels} />
                          ))}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
