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
  ctaLabel: string;
  ctaTitle: string;
  ctaText: string;
  ctaButton: string;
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
    <main className="min-h-screen bg-gray-50 text-foreground">
      
      {/* HERO */}
      <div className="relative overflow-hidden">

  {/* IMAGE */}
  <div className="absolute inset-0">
    <img
      src="/images/news-hero.webp"
      alt=""
      className="
        w-full h-full
        object-cover
        object-center
        md:object-[85%_60%]
        contrast-[1.05] brightness-[0.98]
      "
    />
  </div>

  {/* LEFT FADE */}
  <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/70 to-transparent" />

  {/* RIGHT DEPTH */}
  <div className="absolute inset-0 bg-gradient-to-l from-black/10 via-transparent to-transparent" />

  {/* TOP/BOTTOM BALANCE */}
  <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-transparent to-white/60" />

  {/* SUBTLE BRAND TINT */}
  <div className="absolute inset-0 bg-primary/[0.04]" />

  {/* GLOW */}
  <div className="pointer-events-none absolute inset-0">
    <div className="absolute left-[12%] top-[22%] h-[260px] w-[260px] rounded-full bg-primary/20 blur-[120px]" />
  </div>

  {/* CONTENT */}
  <div className={`relative z-10 ${CONTAINER_CLASS} pb-14 pt-10 md:pb-16 md:pt-12`}>

    <Breadcrumb
      className="mb-4 [&_a]:text-foreground/55 [&_a:hover]:text-foreground/80 [&_span]:text-foreground/45"
      ariaLabel={breadcrumbAria}
      items={[{ label: menuHome, to: '/' }, { label: t.breadcrumbNews }]}
    />

    <div className="max-w-[640px] space-y-6">

      <h1 className="
        relative
        font-heading
        text-[2.2rem] sm:text-[2.6rem]
        font-medium
        leading-[1.15]
        tracking-[-0.02em]
        text-[#1f2933]
      ">
        {t.heroTitle}


        <span className="absolute left-0 -bottom-2 h-[6px] w-24 bg-primary/20 blur-md rounded-full" />
      </h1>

      <p className="
        text-[17px]
        leading-[1.7]
        text-muted-foreground
        max-w-[520px]
      ">
        {t.heroDescription}
      </p>

      <div className="h-px w-16 bg-gradient-to-r from-primary/60 to-transparent opacity-80" />

    </div>
  </div>

</div>

      {/* PAGE BODY */}
      <div className={`${CONTAINER_CLASS} py-10 md:py-12`}>
  
        {/* TABS */}
        <div
          className="-mx-6 mb-10 flex gap-6 overflow-x-auto px-6 pb-2 md:mx-0 md:flex-wrap md:gap-8 md:px-0"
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
                  'relative shrink-0 pb-1 text-[15px] font-medium transition-colors duration-200',
                  selected
                    ? 'text-foreground'
                    : 'text-foreground/50 hover:text-foreground/80'
                )}
              >
                {t.tabs[tab.labelKey]}
  
                {/* underline */}
                <span
                  className={cn(
                    'absolute left-0 -bottom-1 h-[2px] w-full bg-primary transition-transform duration-300',
                    selected ? 'scale-x-100' : 'scale-x-0'
                  )}
                />
              </button>
            );
          })}
        </div>
  
        {/* CONTENT SWITCH */}
        <div
          className="transition-opacity duration-300 ease-out"
          style={{ opacity: contentOpacity }}
        >
  
          {/* MARKET */}
          {activeTab === 'market' && (
            <div id="news-panel-market" className="space-y-8">
  
              {marketPosts.length === 0 ? (
                <p className="text-center text-muted-foreground">{t.emptyMarket}</p>
              ) : (
                <>
                  {/* mobile */}
                  <div className="-mx-6 flex snap-x gap-6 overflow-x-auto px-6 md:hidden">
                    {marketPosts.map((post) => (
                      <PostCard key={post.slug} post={post} />
                    ))}
                  </div>
  
                  {/* desktop */}
                  <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {marketPosts.map((post) => (
                      <PostCard key={post.slug} post={post} />
                    ))}
                  </div>
                </>
              )}
  
            </div>
          )}
  
          {/* EVENTS */}
          {activeTab === 'events' && (
            <div id="news-panel-events" className="space-y-8">
  
              {eventPosts.length === 0 ? (
                <p className="text-center text-muted-foreground">{t.emptyEvents}</p>
              ) : (
                <>
                  <div className="-mx-6 flex snap-x gap-6 overflow-x-auto px-6 md:hidden">
                    {eventPosts.map((post) => (
                      <PostCard key={post.slug} post={post} variant="event" />
                    ))}
                  </div>
  
                  <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {eventPosts.map((post) => (
                      <PostCard key={post.slug} post={post} variant="event" />
                    ))}
                  </div>
                </>
              )}
  
            </div>
          )}
  
          {/* CALENDAR */}
          {activeTab === 'calendar' && (
            <div id="news-panel-calendar">
  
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
  
                  {/* header */}
                  <div className="hidden border-b border-black/[0.04] py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground sm:grid sm:grid-cols-[5rem_3.5rem_minmax(0,1fr)_auto] sm:gap-4">
                    <div>{t.calendarColumnTime}</div>
                    <div className="text-center">{t.calendarColumnRegion}</div>
                    <div>{t.calendarColumnEvent}</div>
                    <div className="text-end">{t.calendarColumnImpact}</div>
                  </div>
  
                  <div>
  
                    {calendarGrouped.map((group, groupIndex) => {
                      const isToday = group.dateIso === todayIso;
                      const dateLabel = formatCalendarGroupDate(group.dateIso, calendarLocale);
  
                      return (
                        <div
                          key={group.dateIso}
                          className={cn(
                            groupIndex > 0 && 'mt-8',
                            isToday && 'rounded-xl border border-primary/20 bg-primary/[0.04] px-3 py-3'
                          )}
                        >
  
                          {/* DATE LABEL */}
                          <div className="flex items-center gap-2 mb-3">
                            <span className="h-[4px] w-[4px] rounded-full bg-primary/70" />
                            <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground/60">
                              {dateLabel}
                              {isToday && (
                                <span className="ml-2 text-foreground/60">
                                  — {t.calendarToday}
                                </span>
                              )}
                            </p>
                          </div>
  
                          {/* ROWS */}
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