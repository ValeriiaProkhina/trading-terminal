import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Language } from '../../App';
import { translations } from '../../translations';
import { CONTAINER_CLASS } from '../../config/layout';
import { Breadcrumb } from '../Breadcrumb';
import { ChevronRight, Loader2 } from 'lucide-react';
import { cn } from '../ui/utils';
import { NEWS_ARTICLES } from '../../data/newsArticles';
import { PostCard } from './PostCard';

const NEWS_TABS = [
  { id: 'market' as const, labelKey: 'market' as const },
  { id: 'calendar' as const, labelKey: 'calendar' as const },
];

type NewsTabId = (typeof NEWS_TABS)[number]['id'];

function tabFromSearchParam(value: string | null): NewsTabId {
  return value === 'calendar' ? 'calendar' : 'market';
}

const CALENDAR_LOCALE: Record<Language, string> = {
  en: 'en-US',
  ru: 'ru-RU',
  es: 'es-ES',
  pl: 'pl-PL',
};

export type NewsPageTranslations = {
  breadcrumbNews: string;
  heroTitle: string;
  heroDescription: string;
  tabsNavLabel: string;
  tabs: { market: string; calendar: string };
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

export function NewsPage({
  language,
  onStartTradingClick,
}: {
  language: Language;
  /** Primary CTA — same flow as article / about (login or terminal). */
  onStartTradingClick?: () => void;
}) {
  const t = getNewsPageT(language);
  const menuHome = translations[language]?.nav?.menu?.home ?? 'Home';
  const breadcrumbAria =
    (translations[language] as { breadcrumb?: { ariaLabel?: string } }).breadcrumb?.ariaLabel ?? 'Breadcrumb';

  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab: NewsTabId = tabFromSearchParam(tabParam);

  const [contentOpacity, setContentOpacity] = useState(1);
  const prevTabRef = useRef<NewsTabId>(activeTab);

  const tvRef = useRef<HTMLDivElement | null>(null);
  const [calendarWidgetLoading, setCalendarWidgetLoading] = useState(true);

  useEffect(() => {
    if (activeTab !== 'calendar') return;

    // Defer append: Strict Mode can unmount before external script runs; detached tag → parentNode null in _replaceScript.
    let cancelled = false;
    let scriptEl: HTMLScriptElement | null = null;
    let failSafe = 0;

    const finishLoading = () => setCalendarWidgetLoading(false);

    const mountWidget = () => {
      if (cancelled) return;
      const el = tvRef.current;
      if (!el) return;

      setCalendarWidgetLoading(true);

      el.querySelector<HTMLScriptElement>('script[src*="embed-widget-events"]')?.remove();
      el.querySelector('.tradingview-widget-container__widget')?.replaceChildren();

      const script = document.createElement('script');
      script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-events.js';
      script.async = true;
      script.type = 'text/javascript';
      script.innerHTML = JSON.stringify({
        colorTheme: 'dark',
        isTransparent: true,
        width: '100%',
        height: '100%',
        locale: CALENDAR_LOCALE[language] ?? 'en',
        importanceFilter: '0,1',
        currencyFilter: 'USD,EUR',
      });

      script.addEventListener('load', finishLoading);
      script.addEventListener('error', finishLoading);

      el.appendChild(script);
      scriptEl = script;

      failSafe = window.setTimeout(finishLoading, 10000);
    };

    const deferId = window.setTimeout(mountWidget, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(deferId);
      window.clearTimeout(failSafe);
      if (scriptEl) {
        scriptEl.removeEventListener('load', finishLoading);
        scriptEl.removeEventListener('error', finishLoading);
        scriptEl.remove();
        scriptEl = null;
      }
      tvRef.current?.querySelector('.tradingview-widget-container__widget')?.replaceChildren();
    };
  }, [language, activeTab]);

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

    <div className="max-w-[680px] space-y-6">

      <h1 className="
        relative
        font-heading
        text-[2.2rem] sm:text-[2.6rem]
        font-semibold
        leading-[1.15]
        tracking-[-0.02em]
        text-[#1f2933]
      ">
        {t.heroTitle}


        <span className="absolute left-0 -bottom-2 h-[6px] w-24 bg-primary/30 blur-sm rounded-full" />
      </h1>

      <p className="
        text-[16px]
        leading-[1.7]
        text-foreground/70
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
          className="mb-6 flex flex-wrap gap-2 pb-1 md:gap-6 md:pb-2"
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
                  'relative rounded-lg px-3 py-2 text-[14px] font-medium transition-all duration-200 ease-out md:rounded-md md:py-1.5 md:text-[15px]',
                  selected
                    ? cn(
                        'text-foreground',
                        'max-md:bg-primary/[0.06] max-md:shadow-[0_1px_2px_rgba(3,2,19,0.05)] max-md:ring-1 max-md:ring-primary/[0.1]',
                        'md:bg-transparent md:shadow-none md:ring-0',
                      )
                    : cn(
                        'text-foreground/55',
                        'hover:text-foreground/80 hover:bg-black/[0.025]',
                      ),
                )}
              >
                {t.tabs[tab.labelKey]}
  
                {/* underline — desktop only */}
                <span
                  className={cn(
                    'absolute -bottom-1 left-0 hidden h-[2px] w-full origin-left bg-primary/90 transition-transform duration-300 ease-out md:block',
                    selected ? 'scale-x-100' : 'scale-x-0',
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
                  {/* mobile — grid */}
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:hidden">
                    {marketPosts.map((post) => (
                      <PostCard key={post.slug} post={post} lang={language} />
                    ))}
                  </div>
  
                  {/* desktop */}
                  <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {marketPosts.map((post) => (
                      <PostCard key={post.slug} post={post} lang={language} />
                    ))}
                  </div>
                </>
              )}
  
            </div>
          )}
  
          {/* CALENDAR */}
          {activeTab === 'calendar' && (
            <div id="news-panel-calendar" className="min-h-0">
              <div
                className="
                  relative
                  flex
                  min-h-0
                  flex-col
                  overflow-hidden
                  rounded-2xl
                  border border-black/[0.05]
                  bg-[#0b0f14]
                  px-4 sm:px-6 md:px-8
                  shadow-[0_8px_30px_rgba(0,0,0,0.04)]
                "
              >
                {/* header — fixed */}
                <div className="flex shrink-0 items-center justify-between border-b border-white/[0.06] bg-[#0b0f14] px-3 py-2">

                  <div className="flex items-center gap-2">
                    {/* TEMP: hidden — TradingView Economic Calendar widget provides importance / currency filters */}
                  </div>
                </div>

                <div
                  className="relative min-h-[420px] h-[420px] md:h-[440px]"
                  aria-busy={calendarWidgetLoading}
                >
                  {calendarWidgetLoading ? (
                    <div
                      className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#0b0f14]/70"
                      aria-hidden
                    >
                      <Loader2 className="h-8 w-8 animate-spin text-white/45" />
                    </div>
                  ) : null}
                  <div ref={tvRef} className="tradingview-widget-container h-full w-full">
                    <div className="tradingview-widget-container__widget" />
                  </div>
                </div>
              </div>

            </div>
          )}
  
        </div>
      </div>

      {/* CTA — same glass system as About / Liquidity pages */}
      <section className="about-section-py-md relative mt-14 overflow-hidden bg-[#061c18] md:mt-20">
        <div className="about-bg-cta-glow-wrap">
          <div className="about-bg-cta-glow-blob" />
        </div>

        <div className={`${CONTAINER_CLASS} relative z-10`}>
          <div className="about-glass-cta-shell">
            <div className="about-glass-cta-highlight" />

            <div className="relative z-10 text-center">
              <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.22em] text-white/45">
                {t.ctaLabel}
              </p>
              <h2 className="about-cta-heading">{t.ctaTitle}</h2>
              <p className="mx-auto mt-4 max-w-[520px] text-[15px] leading-[1.65] text-white/65 md:text-[16px] md:leading-[1.7]">
                {t.ctaText}
              </p>

              {onStartTradingClick ? (
                <div className="mt-6 flex justify-center md:mt-8">
                  <button
                    type="button"
                    onClick={onStartTradingClick}
                    className={cn(
                      'hero-cta hero-cta-primary hero-reveal group btn-hero-primary',
                      '!shadow-none hover:!bg-primary-active hover:!shadow-[0_14px_32px_rgba(0,0,0,0.34)]',
                      'motion-reduce:!animate-none motion-reduce:!opacity-100 motion-reduce:!translate-y-0',
                    )}
                  >
                    <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">
                      {t.ctaButton}
                    </span>
                    <span className="btn-chevron-wrap btn-chevron-wrap-5">
                      <ChevronRight className="h-5 w-5 btn-chevron-reveal" aria-hidden />
                    </span>
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
