import { useState, useEffect, useRef } from 'react';
import { Language } from '../App';
import { translations } from '../translations';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';
import { Plus, Minus } from 'lucide-react';
import { CONTAINER_CLASS } from '../config/layout';

type CityEntry = { city: string; exchanges: string[] };

type RegionGroup = {
  id: string;
  region: string;
  cities: CityEntry[];
};

/** Акцентный город в списке (иерархия + бренд); имя как в `REGIONS[].cities[].city`. */
const ACCENT_CITY_NAME = 'New York';

/** Grouped by region — city names short; map stays decorative (no coordinates). */
const REGIONS: RegionGroup[] = [
  {
    id: 'us',
    region: 'United States',
    cities: [
      { city: 'Chicago', exchanges: ['CBOE', 'CME'] },
      { city: 'New York', exchanges: ['NASDAQ', 'NYSE'] },
    ],
  },
  {
    id: 'europe',
    region: 'Europe',
    cities: [{ city: 'London', exchanges: ['LSE'] }],
  },
  {
    id: 'asia',
    region: 'Asia',
    cities: [{ city: 'Hong Kong', exchanges: ['HKEX'] }],
  },
];

type MarqueeItem = { name: string; src: string; scale?: number };

const MARQUEE_SEGMENTS = 4;

const MARQUEE_ITEMS: MarqueeItem[] = [
  { name: 'NYSE', src: '/icons/exchanges/nyse.svg' },
  { name: 'Nasdaq', src: '/icons/exchanges/Nasdaq-Logo.svg', scale: 1.32 },
  { name: 'HKEX', src: '/icons/exchanges/hkex.svg' },
  { name: 'LSE', src: '/icons/exchanges/lse.svg', scale: 1.32 },
  { name: 'CMEGroup', src: '/icons/exchanges/CME_Group-Logo.svg', scale: 1.5 },
  { name: 'Cboe', src: '/icons/exchanges/cboe-logo.svg' },
  
];

function RegionContent({ group }: { group: RegionGroup }) {
  return (
    <div className="space-y-3">
      {group.cities.map(({ city, exchanges }) => {
        const isAccent = city === ACCENT_CITY_NAME;
        return (
           <div key={city} className="group cursor-default">
            <div className="flex items-center gap-2">
              <span
  className="h-[6px] w-[6px] shrink-0 rounded-full bg-primary shadow-[0_0_6px_rgba(3,89,74,0.4)] transition-all duration-300 group-hover:scale-125"
                aria-hidden
              />
              <p
                className={`font-heading text-base font-semibold ${
                  isAccent ? 'text-primary' : 'text-foreground/70'
                }`}
              >
                {city}
              </p>
            </div>
            {/* 6px точка + gap-2 — список бирж под текстом города */}
            <ul className="mt-1 flex flex-col gap-0.5 pl-[14px]">
              {exchanges.map((ex) => (
                <li key={ex} className="font-heading text-sm font-normal text-foreground/70">
                  {ex}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

function MarqueeLogo({ name, src, scale = 1 }: { name: string; src: string; scale?: number }) {
  const scaled = scale !== 1;

  return (
    <div
      className={`
        group
        flex h-14 w-[140px] shrink-0 items-center justify-center
        transition-all duration-500
        ${scaled ? 'z-[1]' : ''}
      `}
      aria-label={name}
    >
      <img
        src={src}
        alt=""
        className="
          max-h-10 w-full object-contain

          opacity-80 
          transition-all duration-500

          group-hover:opacity-100
          group-hover:scale-105
        "
        style={scaled ? { transform: `scale(${scale})` } : undefined}
      />
    </div>
  );
}

interface ExchangesMapProps {
  language: Language;
}

export function ExchangesMap({ language }: ExchangesMapProps) {
  const [isDesktop, setIsDesktop] = useState(true);
  const [openAccordionId, setOpenAccordionId] = useState<string | null>(null);
  const mapRef = useRef<HTMLImageElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 1280);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    const img = mapRef.current;
    const section = sectionRef.current;
    if (!img || !section) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const setTransform = (yPx: number) => {
      /* Лёгкий горизонтальный параллакс вместе с вертикальм — усиливает ощущение скольжения */
      const xPercent = 8 + yPx * 0.025;
      img.style.transform = `translate3d(${xPercent}%, ${yPx}px, 0) scale(1.12)`;
    };

    const apply = () => {
      if (mq.matches) {
        img.style.willChange = 'auto';
        setTransform(0);
        return;
      }
      img.style.willChange = 'transform';
      if (!mapRef.current || !sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const sectionTop = rect.top;
      const sectionHeight = rect.height;
      const sectionProgress = -sectionTop / (viewportHeight + sectionHeight);
      /* Сильнее вертикальный сдвиг при скролле (скольжение карты) */
      const movement = sectionProgress * 200;
      setTransform(movement);
    };

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          apply();
          ticking = false;
        });
        ticking = true;
      }
    };

    apply();
    const onMq = () => apply();
    mq.addEventListener('change', onMq);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      mq.removeEventListener('change', onMq);
      window.removeEventListener('scroll', onScroll);
      img.style.willChange = 'auto';
    };
  }, []);

  const t = translations[language]?.exchanges ?? translations['en'].exchanges;
  const tx = t as Record<string, string>;

  const regionTitle = (group: RegionGroup) =>
    language === 'en' ? group.region : (tx[group.id] ?? group.region);

  const titleRaw =
    (t as { onePlatformAllExchanges?: string })?.onePlatformAllExchanges ??
    'One Platform. All Exchanges';
  const titleParts = titleRaw.includes('. ') ? titleRaw.split('. ').filter(Boolean) : [titleRaw];
  const titleLine1 = titleParts.length >= 2 ? `${titleParts[0]}.` : titleRaw;
  const titleLine2 = titleParts.length >= 2 ? titleParts.slice(1).join('. ') : null;

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-[#f4f6f5] py-24 xl:py-28 2xl:py-30 antialiased"
      aria-labelledby="exchanges-map-heading"
    >
      <div className="absolute inset-0 w-full min-w-full xl:flex xl:items-center xl:justify-center xl:overflow-hidden">
        <img
          ref={mapRef}
          src="/images/exchanges-map-bg.webp"
          alt=""
          className="h-full min-h-full w-full min-w-full object-cover object-right opacity-80"
          aria-hidden
          loading="lazy"
          decoding="async"
        />
      </div>

      <div className="exchanges-overlay-base exchanges-overlay-light-left z-[1]" aria-hidden />
      <div className="exchanges-overlay-base exchanges-overlay-radial z-[1]" aria-hidden />
      <div className="exchanges-overlay-base exchanges-overlay-vignette z-[1]" aria-hidden />

      <div className="relative z-10">
        <div className={CONTAINER_CLASS}>
          <h2
            id="exchanges-map-heading"
            className="exchanges-map-title mb-8 max-w-[520px] font-heading text-[40px] font-semibold leading-[1.1] tracking-[-0.5px] text-foreground lg:text-[44px] 2xl:text-[48px]"
          >
            {titleLine2 ? (
              <>
                {titleLine1}
                <br />
                {titleLine2}
              </>
            ) : (
              titleRaw
            )}
          </h2>

          {isDesktop ? (
            <div
            className="
              exchanges-map-regions-shade
              mb-16 max-w-md
          
              rounded-2xl
              px-5 py-5
          
              bg-white/40
              backdrop-blur-xl
          
              border border-white/40
              shadow-[0_8px_30px_rgba(0,0,0,0.08)]
          
              relative overflow-hidden
            "
          >
            <div
  className="pointer-events-none absolute inset-0 opacity-40"
  style={{
    background:
      'radial-gradient(circle at 20% 20%, rgba(3,89,74,0.15), transparent 60%)',
  }}
/>
              {REGIONS.map((group, index) => (
                <div
                  key={group.id}
                  className={
                    index > 0 ? 'mt-4 border-t border-primary/40 pt-4' : undefined
                  }
                >
                  <h3 className="mb-2 font-heading text-xs font-medium uppercase text-foreground/60 tracking-[0.12em]">
                    {regionTitle(group)}
                  </h3>
                  <RegionContent group={group} />
                </div>
              ))}
            </div>
          ) : (
            <div className="lg:exchanges-map-regions-shade mb-12 max-w-md pl-3 sm:pl-4">
              {REGIONS.map((group) => {
                const isOpen = openAccordionId === group.id;
                return (
                  <Collapsible
                    key={group.id}
                    open={isOpen}
                    onOpenChange={(open) => setOpenAccordionId(open ? group.id : null)}
                  >
                    <CollapsibleTrigger className="exchanges-map-accordion-trigger relative flex w-full items-center justify-between gap-3 overflow-hidden border-b border-primary/20 py-4 text-left outline-none transition-colors duration-300 ease-out hover:bg-neutral-200/25 focus-visible:bg-neutral-200/20">
                      <span
                        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
                        aria-hidden
                      >
                        <span className="exchanges-map-accordion-trigger-sweep" />
                      </span>
                      <span className="relative z-[1] flex min-w-0 flex-1 items-center justify-between gap-3">
                        <span className="font-heading text-xs font-medium uppercase tracking-widest text-foreground/70">
                          {regionTitle(group)}
                        </span>
                        <span className="shrink-0 text-primary">
                          {isOpen ? (
                            <Minus className="h-5 w-5" aria-hidden />
                          ) : (
                            <Plus className="h-5 w-5" aria-hidden />
                          )}
                        </span>
                      </span>
                    </CollapsibleTrigger>
                    <CollapsibleContent className="exchanges-map-collapsible-content overflow-hidden">
                      <div className="border-b border-primary/20 py-3">
                        <RegionContent group={group} />
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                );
              })}
            </div>
          )}
        </div>

        <div className="relative mt-10 overflow-hidden">
        
          <div className="absolute inset-0 bg-gradient-to-r from-primary/[0.06] via-transparent to-primary/[0.06]" />

          <div className="relative animate-marquee-exchanges flex w-max items-center gap-16 py-4">
            {Array.from({ length: MARQUEE_SEGMENTS }, (_, seg) =>
              MARQUEE_ITEMS.map((item, j) => (
                <MarqueeLogo
                  key={`${item.name}-${seg}-${j}`}
                  name={item.name}
                  src={item.src}
                  scale={item.scale}
                />
              )),
            ).flat()}
          </div>
        </div>
      </div>
    </section>
  );
}
