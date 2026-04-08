import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import type { Language } from '../../App';
import { translations } from '../../translations';
import { CONTAINER_CLASS } from '../../config/layout';
import { Breadcrumb } from '../Breadcrumb';
import { BarChart3, ChevronRight, Globe, Search } from 'lucide-react';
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

/** Same TradingView country logo mapping as CalendarRow. */
const TV_FLAG_COUNTRY: Record<string, string> = {
  US: 'US',
  EU: 'EU',
  AS: 'JP',
  GL: 'UN',
  HK: 'HK',
};

const TV_FLAG_BASE = 'https://s3-symbol-logo.tradingview.com/country';

function tradingViewFlagSrc(countryCode: string): string {
  const code = TV_FLAG_COUNTRY[countryCode] ?? countryCode;
  return `${TV_FLAG_BASE}/${code}.svg`;
}

const COUNTRY_NAMES: Record<string, string> = {
  US: 'United States',
  CA: 'Canada',
  EU: 'European Union',
  AS: 'Asia',
  GL: 'Global',
  HK: 'Hong Kong',
  GB: 'United Kingdom',
  JP: 'Japan',
  CN: 'China',
  DE: 'Germany',
  FR: 'France',
  IT: 'Italy',
  ES: 'Spain',
  AU: 'Australia',
  NZ: 'New Zealand',
  CH: 'Switzerland',
  SE: 'Sweden',
  NO: 'Norway',
  KR: 'South Korea',
  IN: 'India',
  BR: 'Brazil',
  MX: 'Mexico',
};

function countryDisplayName(code: string): string {
  return COUNTRY_NAMES[code] ?? code;
}

function CountryModalFlag({ code, className }: { code: string; className?: string }) {
  const [flagOk, setFlagOk] = useState(true);
  if (!flagOk) {
    return (
      <span
        className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold uppercase tracking-wide text-white/70 ring-1 ring-white/15',
          className,
        )}
      >
        {code}
      </span>
    );
  }
  return (
    <img
      src={tradingViewFlagSrc(code)}
      alt=""
      className={cn('h-8 w-8 shrink-0 rounded-full object-contain', className)}
      onError={() => setFlagOk(false)}
    />
  );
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

  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab: NewsTabId = isNewsTabId(tabParam) ? tabParam : 'market';

  const [contentOpacity, setContentOpacity] = useState(1);
  const prevTabRef = useRef<NewsTabId>(activeTab);

  const [impactFilter, setImpactFilter] = useState<'all' | 'high'>('all');
  const [isCountryModalOpen, setIsCountryModalOpen] = useState(false);
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [tempSelectedCountries, setTempSelectedCountries] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const countries = useMemo(() => {
    const map = new Map<string, string>();

    for (const row of ECONOMIC_CALENDAR_ROWS) {
      map.set(row.countryCode, row.countryCode);
    }

    return Array.from(map.values()).sort();
  }, []);

  const countryCodeSet = useMemo(() => new Set(countries), [countries]);

  const countryCounts = useMemo(() => {
    const countMap = new Map<string, number>();

    for (const row of ECONOMIC_CALENDAR_ROWS) {
      countMap.set(row.countryCode, (countMap.get(row.countryCode) ?? 0) + 1);
    }

    return Array.from(countMap.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([code]) => code);
  }, []);

  const filteredCountries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return countries;

    return countries.filter((code) => {
      const name = countryDisplayName(code).toLowerCase();
      return code.toLowerCase().includes(q) || name.includes(q);
    });
  }, [countries, searchQuery]);

  const selectedCountriesRef = useRef(selectedCountries);
  selectedCountriesRef.current = selectedCountries;

  useEffect(() => {
    if (!isCountryModalOpen) return;
    setTempSelectedCountries(
      selectedCountriesRef.current.filter((code) => countryCodeSet.has(code)),
    );
  }, [isCountryModalOpen, countryCodeSet]);

  useEffect(() => {
    const lock = isCountryModalOpen && activeTab === 'calendar';
    if (lock) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isCountryModalOpen, activeTab]);

  useEffect(() => {
    setIsCountryModalOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!isCountryModalOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target;
      if (!(target instanceof Node)) return;
      const modal = document.getElementById('country-modal');
      if (!modal || !modal.contains(target)) {
        setIsCountryModalOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    return () => document.removeEventListener('pointerdown', onPointerDown, true);
  }, [isCountryModalOpen]);

  const toggleCountry = (code: string) => {
    if (!countryCodeSet.has(code)) return;
    setTempSelectedCountries((prev) => {
      if (prev.includes(code)) {
        return prev.filter((c) => c !== code);
      }
      return [...prev, code];
    });
  };

  const removeTempCountry = (code: string) => {
    setTempSelectedCountries((prev) => prev.filter((c) => c !== code));
  };

  const hasCountryFilter = useMemo(
    () => selectedCountries.some((code) => countryCodeSet.has(code)),
    [selectedCountries, countryCodeSet],
  );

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

    const activeCountryCodes = selectedCountries.filter((code) =>
      countryCodeSet.has(code),
    );

    const filtered = sorted.filter((row) => {
      if (impactFilter === 'high' && row.impact !== 'high') return false;

      if (
        activeCountryCodes.length > 0 &&
        !activeCountryCodes.includes(row.countryCode)
      ) {
        return false;
      }

      return true;
    });

    const groups: { dateIso: string; rows: EconomicCalendarRow[] }[] = [];

    for (const row of filtered) {
      const tail = groups[groups.length - 1];
      if (tail && tail.dateIso === row.dateIso) {
        tail.rows.push(row);
      } else {
        groups.push({ dateIso: row.dateIso, rows: [row] });
      }
    }

    return groups;
  }, [impactFilter, selectedCountries, countryCodeSet]);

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
  const top20 = useMemo(() => countryCounts.slice(0, 20), [countryCounts]);

  const isTop20Active =
    tempSelectedCountries.length === top20.length &&
    top20.every((c) => tempSelectedCountries.includes(c));

  const isAllActive = tempSelectedCountries.length === 0;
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
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:hidden">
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
            <>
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

                    {/* Impact filter */}
                    <button
                      type="button"
                      className={cn(
                        'flex h-8 w-8 items-center justify-center rounded-md transition',
                        impactFilter === 'high'
                          ? 'text-primary-outline bg-primary/[0.08]'
                          : 'text-white/70 hover:bg-white/[0.06]',
                      )}
                      onClick={() =>
                        setImpactFilter((prev) => (prev === 'high' ? 'all' : 'high'))
                      }
                    >
                      <BarChart3 className="h-5 w-5" />
                    </button>

                    {/* Country filter */}
                    <button
                      type="button"
                      className={cn(
                        'flex h-8 w-8 items-center justify-center rounded-md transition',
                        isCountryModalOpen || hasCountryFilter
                          ? 'text-primary-outline bg-primary/[0.08]'
                          : 'text-white/70 hover:bg-white/[0.06]',
                      )}
                      onClick={() => setIsCountryModalOpen(true)}
                    >
                      <Globe className="h-5 w-5" />
                    </button>

                  </div>
                </div>

                <div
                  className="min-h-[220px] overflow-y-auto overscroll-contain max-h-[420px] md:max-h-[440px]"
                >
                  {calendarGrouped.length === 0 ? (
                    <p className="px-3 py-10 text-center text-sm text-white/50">
                      {t.emptyCalendar}
                    </p>
                  ) : (
                    <div className="min-h-0">
                      {calendarGrouped.map((group, groupIndex) => {
                        const isToday = group.dateIso === todayIso;
                        const dateLabel = formatCalendarGroupDate(group.dateIso, calendarLocale);

                        return (
                          <div
                            key={group.dateIso}
                            className={cn(
                              groupIndex > 0 && 'mt-8',
                              isToday && 'rounded-xl border border-primary-outline bg-primary/[0.04] px-3 py-3'
                            )}
                          >

                            {/* DATE LABEL */}
                            <div className="relative my-4 flex items-center">
                              <div className="h-px flex-1 bg-white/10" />

                              <span className="px-3 text-[11px] uppercase tracking-wider text-white/60">
                                {dateLabel}
                                {isToday && (
                                  <span className="ml-2 text-primary-outline">
                                    {t.calendarToday}
                                  </span>
                                )}
                              </span>

                              <div className="h-px flex-1 bg-white/10" />
                            </div>

                            {/* ROWS */}
                            {group.rows.map((row) => (
                              <CalendarRow key={row.id} row={row} labels={calendarRowLabels} />
                            ))}

                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* footer — fixed */}
                <div className="shrink-0 border-t border-white/[0.06] bg-[#0b0f14] px-3 py-3">
                  <button className="flex items-center gap-1 text-[13px] text-primary-outline transition hover:underline">
                    More events
                    <svg viewBox="0 0 18 18" className="h-4 w-4 fill-current">
                      <path d="M9.84 9 6.62 5.33l.76-.66L11.16 9l-3.78 4.33-.76-.66L9.84 9Z" />
                    </svg>
                  </button>
                </div>
              </div>

              {isCountryModalOpen && (
                <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
                  <div
                    id="country-modal"
                    className="flex max-h-[80vh] w-full max-w-[720px] flex-col overflow-hidden rounded-lg border border-white/[0.08] bg-[#1c1f26] shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="country-modal-title"
                  >
                    <div className="shrink-0 px-4 pt-4">
                      {/* header */}
                      <div className="mb-3 flex items-center justify-between">
                        <h3 id="country-modal-title" className="text-lg font-medium text-white">
                          Select countries
                        </h3>
                        <button
                          type="button"
                          className="text-white/70 transition hover:text-white"
                          onClick={() => setIsCountryModalOpen(false)}
                          aria-label="Close"
                        >
                          ✕
                        </button>
                      </div>

                      {/* search */}
                      <div className="relative mb-3">
                        <Search
                          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40"
                          aria-hidden
                        />

                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search"
                          className="w-full rounded-md border border-white/[0.06] bg-white/[0.04] py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-white/20"
                        />
                      </div>

                      {/* quick options */}
                      <div className="mb-3 flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => setTempSelectedCountries([])}
                          className={cn(
                            'rounded px-3 py-2 text-sm transition',
                            isAllActive
                              ? 'bg-white text-black'
                              : 'bg-white/10 text-white hover:bg-white/[0.06]'
                          )}
                        >
                          Entire world
                        </button>

                        <button
                          type="button"
                          onClick={() => setTempSelectedCountries(top20)}
                          className={cn(
                            'rounded px-3 py-2 text-sm transition',
                            isTop20Active
                              ? 'bg-white text-black'
                              : 'bg-white/10 text-white hover:bg-white/[0.06]'
                          )}
                        >
                          Top 20
                        </button>
                      </div>

                      {/* selected chips */}
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        {tempSelectedCountries
                          .filter((code) => countryCodeSet.has(code))
                          .map((code) => (
                            <div
                              key={code}
                              className="flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-white/[0.06] px-2 py-1 text-xs text-white"
                            >
                              <CountryModalFlag code={code} className="h-3.5 w-3.5" />
                              <span className="uppercase">{code}</span>

                              <button
                                type="button"
                                className="text-white/50 transition hover:text-white"
                                onClick={() => removeTempCountry(code)}
                                aria-label={`Remove ${code}`}
                              >
                                ×
                              </button>
                            </div>
                          ))}

                        {tempSelectedCountries.length > 0 ? (
                          <button
                            type="button"
                            className="ml-1 text-xs text-white/50 transition hover:text-white"
                            onClick={() => setTempSelectedCountries([])}
                          >
                            Clear
                          </button>
                        ) : null}
                      </div>
                    </div>

                    {/* scrollable list — fills remaining space inside max-h-[80vh] */}
                    <div className="min-h-0 flex-1 overflow-y-auto px-4">
                      <div className="grid grid-cols-2 gap-x-6 pb-3">
                        {filteredCountries.map((code) => {
                          const selected = tempSelectedCountries.includes(code);

                          return (
                            <button
                              key={code}
                              type="button"
                              onClick={() => toggleCountry(code)}
                              className={cn(
                                'flex items-center gap-2 rounded-md px-2 py-2 text-left text-sm transition-colors',
                                selected
                                  ? 'bg-white text-black'
                                  : 'text-white/80 hover:bg-white/[0.06]',
                              )}
                            >
                              <CountryModalFlag code={code} className="h-4 w-4" />

                              <span className="min-w-0 truncate">{countryDisplayName(code)}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* footer */}
                    <div className="flex shrink-0 justify-end gap-2 border-t border-white/[0.08] px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setIsCountryModalOpen(false)}
                        className="text-sm text-white/60 transition hover:text-white"
                      >
                        Cancel
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCountries(
                            tempSelectedCountries.filter((code) => countryCodeSet.has(code)),
                          );
                          setIsCountryModalOpen(false);
                        }}
                        className="rounded bg-white px-4 py-1.5 text-sm text-black transition hover:bg-white/90"
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
            </>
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