import { Language } from '../App';
import { translations } from '../translations';
import { ChevronRight } from 'lucide-react';

const CONTAINER_CLASS =
  'mx-auto w-full px-6 md:px-10 lg:px-12 2xl:max-w-[1440px] 3xl:max-w-[1520px]';

const FEATURES = [
  {
    titleKey: 'expertsInTech',
    title: 'Experts in Technology',
    descriptionKey: 'expertsInTechDesc',
    description:
      'Synchronised desktop, web, and mobile platforms accessible through a single, multi-currency account.',
  },
  {
    titleKey: 'customisation',
    title: 'Customisation and Integrations',
    descriptionKey: 'customisationDesc',
    description:
      'Bespoke white label, FIX/HTTP API, tailored instruments and end-client setups. No minimum commitment required for API access.',
  },
  {
    titleKey: 'distributedNetwork',
    title: 'Distributed Network',
    descriptionKey: 'distributedNetworkDesc',
    description:
      'Backed by distributed infrastructure across global trading hubs.',
  },
] as const;

interface TradingPlatformsProps {
  language: Language;
}

export function TradingPlatforms({ language }: TradingPlatformsProps) {
  const t = translations[language]?.platforms ?? translations['en'].platforms;
  const title = t?.title ?? 'Proprietary Trading Platforms';
  const learnMore = 'Learn More';

  return (
    <section
      className="relative overflow-hidden py-20 xl:py-24 2xl:py-30 antialiased dark-noise section-divider section-vignette"
      style={{
        background: 'linear-gradient(to right, #0b1117 0%, #0d141a 50%, #0b1117 100%)',
      }}
      aria-labelledby="trading-platforms-heading"
    >
      <div className="vignette-overlay" aria-hidden />
      <div className={`${CONTAINER_CLASS} relative z-10`}>
        <div className="relative xl:grid xl:grid-cols-12">
          {/* Left: Content */}
          <div className="relative z-10 xl:col-span-5 2xl:col-span-4 max-w-[440px]">
            <h2
              id="trading-platforms-heading"
              className="font-heading font-light text-[2rem] leading-heading-2 lg:leading-heading-desktop tracking-heading-2 text-white lg:text-[2.5rem] 2xl:text-5xl mb-5 md:mb-6 xl:mb-12"
            >
              {title}
            </h2>

            <ul className="space-y-6 md:space-y-8">
              {FEATURES.map((item) => {
                const itemTitle =
                  (t as Record<string, string>)?.[item.titleKey] ?? item.title;
                const itemDesc =
                  (t as Record<string, string>)?.[item.descriptionKey] ??
                  item.description;
                return (
                  <li key={item.titleKey}>
                    <strong className="mb-2 block font-semibold text-white text-[17px] 2xl:text-[19px]">
                      {itemTitle}
                    </strong>
                    <p className="font-heading font-normal text-[15px] leading-body text-[#C4CED0] 2xl:text-[17px]">
                      {itemDesc}
                    </p>
                  </li>
                );
              })}
            </ul>

            <a
              href="#"
              className="group mt-8 inline-flex h-12 items-center justify-center gap-2 rounded border-[1.5px] border-[#1d8f5a] px-6 font-medium text-[#1d8f5a] transition-colors hover:bg-[#1d8f5a]/10 focus-visible:ring-2 focus-visible:ring-[#1d8f5a] focus-visible:ring-offset-2 focus-visible:ring-offset-bg-dark"
              onClick={(e) => e.preventDefault()}
            >
              <span className="transition-transform duration-200 group-hover:-translate-x-0.5">
                {learnMore}
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 scale-0 opacity-0 transition-all duration-200 group-hover:scale-100 group-hover:opacity-100" />
            </a>
          </div>

          {/* Right: Image — mobile edge-to-edge, xl+ absolute bleed (clipped by section overflow-hidden) */}
          <div className="pointer-events-none relative mt-10 -mx-6 w-[calc(100%+3rem)] xl:absolute xl:-right-52 xl:-mt-10 xl:w-[1162px] 2xl:-right-42">
            <div className="platform-glow" aria-hidden />
            <img
              src="/images/devices.webp"
              alt=""
              aria-hidden
              className="w-full object-contain object-left xl:object-center xl:max-h-full"
              width={1162}
              height={600}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
