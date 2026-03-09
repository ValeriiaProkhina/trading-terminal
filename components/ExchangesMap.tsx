import { useState, useEffect } from 'react';
import { Language } from '../App';
import { translations } from '../translations';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';
import { Plus, Minus } from 'lucide-react';

const CONTAINER_CLASS =
  'mx-auto w-full px-6 md:px-10 lg:px-12 2xl:max-w-[1440px] 3xl:max-w-[1520px]';

/** Desktop grid structure — exact match to reference (empty spacers, item offsets) */
const DESKTOP_GRID_BLOCKS = [
  {
    type: 'content' as const,
    offset: false,
    cities: [
      { city: 'Atlanta, United States', exchanges: ['ICE'] },
      { city: 'Chicago, United States', exchanges: ['CBOT', 'CBOE', 'CME', 'COMEX', 'NYMEX', 'NYSE ARCA'] },
      { city: 'Lenexa, United States', exchanges: ['BATS'] },
      { city: 'New York, United States', exchanges: ['NYSE AMEX', 'NASDAQ', 'NYSE', 'OTCMKTS'] },
    ],
  },
  { type: 'spacer' as const, offset: true },
  {
    type: 'content' as const,
    offset: false,
    cities: [
      { city: 'London, United Kingdom', exchanges: ['LSE', 'LSEAIM', 'LSEIOB'] },
      { city: 'Prague, Czech Republic', exchanges: ['PSE'] },
      { city: 'Frankfurt, Germany', exchanges: ['EUREX', 'FWB', 'XETRA'] },
      { city: 'Milan, Italy', exchanges: ['MIL'] },
      { city: 'Madrid, Spain', exchanges: ['BM'] },
    ],
  },
  {
    type: 'content' as const,
    offset: false,
    cities: [
      { city: 'Stockholm, Sweden', exchanges: ['SOMX'] },
      { city: 'Istanbul, Turkey', exchanges: ['BIST'], itemOffset: true },
    ],
  },
  {
    type: 'content' as const,
    offset: false,
    cities: [{ city: 'Zurich, Switzerland', exchanges: ['SIX'] }],
  },
  { type: 'spacer' as const, offset: false },
  {
    type: 'content' as const,
    offset: false,
    cities: [
      { city: 'Hong Kong, China', exchanges: ['HKEX'] },
      { city: 'Tokyo, Japan', exchanges: ['TSE'], itemOffset: true },
    ],
  },
];

const ACCORDION_ITEMS = [
  {
    id: 'us',
    titleKey: 'us',
    title: 'US',
    cities: [
      { city: 'Atlanta, United States', exchanges: ['ICE'] },
      { city: 'Chicago, United States', exchanges: ['CBOT', 'CBOE', 'CME', 'COMEX', 'NYMEX', 'NYSE ARCA'] },
      { city: 'Lenexa, United States', exchanges: ['BATS'] },
      { city: 'New York, United States', exchanges: ['NYSE AMEX', 'NASDAQ', 'NYSE', 'OTCMKTS'] },
    ],
  },
  {
    id: 'uk',
    titleKey: 'uk',
    title: 'UK',
    cities: [{ city: 'London, United Kingdom', exchanges: ['LSE', 'LSEAIM', 'LSEIOB'] }],
  },
  {
    id: 'europe',
    titleKey: 'europe',
    title: 'Europe',
    cities: [
      { city: 'Prague, Czech Republic', exchanges: ['PSE'] },
      { city: 'Frankfurt, Germany', exchanges: ['EUREX', 'FWB', 'XETRA'] },
      { city: 'Milan, Italy', exchanges: ['MIL'] },
      { city: 'Madrid, Spain', exchanges: ['BM'] },
      { city: 'Stockholm, Sweden', exchanges: ['SOMX'] },
      { city: 'Istanbul, Turkey', exchanges: ['BIST'] },
      { city: 'Zurich, Switzerland', exchanges: ['SIX'] },
    ],
  },
  {
    id: 'asia',
    titleKey: 'asia',
    title: 'Asia',
    cities: [
      { city: 'Hong Kong, China', exchanges: ['HKEX'] },
      { city: 'Tokyo, Japan', exchanges: ['TSE'] },
    ],
  },
];

const MARQUEE_ITEMS: { name: string; src: string }[] = [
  { name: 'NYSE', src: '/icons/exchanges/nyse.svg' },
  { name: 'Nasdaq', src: '/icons/exchanges/nasdaq.svg' },
  { name: 'Euronext', src: '/icons/exchanges/euronext.svg' },
  { name: 'JPX', src: '/icons/exchanges/jpx.svg' },
  { name: 'HKEX', src: '/icons/exchanges/hkex.svg' },
  { name: 'Deutsche Börse', src: '/icons/exchanges/deutsche_borse.svg' },
  { name: 'LSE', src: '/icons/exchanges/lse.svg' },
  { name: 'TSX', src: '/icons/exchanges/tsx.svg' },
  { name: 'SIX', src: '/icons/exchanges/six.svg' },
  { name: 'SGX', src: '/icons/exchanges/sgx.svg' },
  { name: 'Cboe', src: '/icons/exchanges/cboe.svg' },
];

function ColumnItemContent({
  city,
  exchanges,
  hasOffset,
}: {
  city: string;
  exchanges: string[];
  hasOffset?: boolean;
}) {
  return (
    <div
      className={`mb-4 font-normal ${hasOffset ? 'mt-auto' : ''}`}
    >
      <h6 className="mb-2 font-heading text-[11px] font-normal uppercase tracking-[0.15em] text-[#686C6E]">
        {city}
      </h6>
      <ul className="space-y-0.5">
        {exchanges.map((ex) => (
          <li
            key={ex}
            className="font-heading text-[14px] font-[300] leading-tight text-[#242B2D]"
          >
            {ex}
          </li>
        ))}
      </ul>
    </div>
  );
}

function MarqueeLogo({ name, src }: { name: string; src: string }) {
  return (
    <div
      className="flex h-[48px] shrink-0 items-center justify-center transition-opacity duration-300 hover:opacity-100"
      aria-label={name}
    >
      <img
        src={src}
        alt=""
        className="h-full w-auto min-w-0 object-contain"
        style={{ colorScheme: 'normal' }}
        loading="lazy"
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

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 1280);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const t = translations[language]?.exchanges ?? translations['en'].exchanges;
  const title = (t as { onePlatformAllExchanges?: string })?.onePlatformAllExchanges ?? 'One Platform. All Exchanges';

  return (
    <section
      className="relative overflow-hidden bg-light-section py-20 xl:py-24 2xl:py-30 antialiased"
      aria-labelledby="exchanges-map-heading"
    >
      {/* Desktop: Video background — xl+ with centered layout and slight offset */}
      {isDesktop && (
        <div className="absolute inset-0 flex w-full items-center justify-center overflow-hidden">
          <div className="flex h-full w-full items-center justify-center translate-x-[1%] translate-y-[3%]">
            <video
              autoPlay
              muted
              loop
              playsInline
              poster="/images/map@2x.jpg"
              className="h-full w-full object-cover min-w-full min-h-full"
              aria-hidden
            >
              <source src="/videos/map.mp4" type="video/mp4" />
            </video>
          </div>
        </div>
      )}

      <div className="relative z-10">
        <div className={CONTAINER_CLASS}>
          <h2
            id="exchanges-map-heading"
            className="mb-12 font-heading text-[2rem] font-light leading-heading-2 lg:leading-heading-desktop tracking-heading-2 text-[#242B2D] 2xl:text-5xl"
          >
            {title}
          </h2>

          {isDesktop ? (
            /* Desktop: Map + columns — exact structure from reference */
            <div className="mb-20 flex min-h-[495px] w-full flex-wrap gap-2">
              {DESKTOP_GRID_BLOCKS.map((block, i) => (
                <div
                  key={i}
                  className={`min-w-30 flex-grow ${block.type === 'spacer' ? '' : 'flex flex-col gap-4'} ${block.offset ? '2xl:ml-[10%]' : ''}`}
                >
                  {block.type === 'content' &&
                    block.cities.map((col) => (
                      <ColumnItemContent
                        key={col.city}
                        city={col.city}
                        exchanges={col.exchanges}
                        hasOffset={'itemOffset' in col ? col.itemOffset : false}
                      />
                    ))}
                </div>
              ))}
            </div>
          ) : (
            /* Mobile: Static map image + accordion */
            <>
              <div className="relative mb-8 aspect-video w-full overflow-hidden rounded-lg bg-[#e5e7eb]">
                <img
                  src="/images/map@2x.jpg"
                  alt=""
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>

              <div className="mb-12 border-t border-[#E5E7EB]">
                {ACCORDION_ITEMS.map((item) => {
                  const isOpen = openAccordionId === item.id;
                  return (
                    <Collapsible
                      key={item.id}
                      open={isOpen}
                      onOpenChange={(open) =>
                        setOpenAccordionId(open ? item.id : null)
                      }
                    >
                      <CollapsibleTrigger className="flex w-full items-center justify-between border-b border-[#E5E7EB] py-5 text-left">
                        <span className="font-heading text-[16px] font-semibold text-[#242B2D]">
                          {(t as Record<string, string>)?.[item.titleKey] ?? item.title}
                        </span>
                        <span className="text-primary">
                          {isOpen ? (
                            <Minus className="h-5 w-5" aria-hidden />
                          ) : (
                            <Plus className="h-5 w-5" aria-hidden />
                          )}
                        </span>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <div className="space-y-4 border-b border-[#E5E7EB] py-4">
                          {item.cities.map((col) => (
                            <ColumnItemContent
                                key={col.city}
                                city={col.city}
                                exchanges={col.exchanges}
                              />
                          ))}
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Marquee — below map/accordion */}
        <div className="relative z-10 overflow-hidden bg-transparent">
          <div className="flex w-max min-h-[48px] flex-nowrap animate-marquee gap-[60px]">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
              <MarqueeLogo key={`${item.name}-${i}`} name={item.name} src={item.src} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
