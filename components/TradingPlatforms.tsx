import { Link } from 'react-router-dom';
import { Language } from '../App';
import { translations } from '../translations';
import { ChevronRight } from 'lucide-react';

import { CONTAINER_CLASS } from '../config/layout';
import { TRADING_PLATFORMS_DEVICES_SRC } from '../config/tradingPlatformSectionMedia';
import { AboutValidatedImage } from './about/AboutValidatedImage';
import { cn } from './ui/utils';
import {
  TRADING_INTRO_ABOUT_IMAGE_WRAPPER_CLASS,
  TRADING_INTRO_IMG_CLASSES,
} from './trading/TradingIntroVisualFigure';

const FEATURES = [
  {
    titleKey: 'expertsInTech',
    title: 'Unified trading environment',
    descriptionKey: 'expertsInTechDesc',
    description:
      'Work across desktop, web, and mobile within one synchronised infrastructure and a single account.',
  },
  {
    titleKey: 'customisation',
    title: 'Integrations for your workflows',
    descriptionKey: 'customisationDesc',
    description:
      'Flexible platform configuration, white label, and API access for a more precise working setup.',
  },
  {
    titleKey: 'distributedNetwork',
    title: 'Global infrastructure footprint',
    descriptionKey: 'distributedNetworkDesc',
    description:
      'Presence in key trading centres for stable market access and execution.',
  },
] as const;

interface TradingPlatformsProps {
  language: Language;
}

export function TradingPlatforms({ language }: TradingPlatformsProps) {
  const t = translations[language]?.platforms ?? translations['en'].platforms;
  const title = t?.title ?? 'Frontegra trading platform';
  const learnMore =
    (t as { learnMore?: string })?.learnMore ?? 'About the platform';

  return (
    <section
      className="relative overflow-hidden py-20 xl:py-28 2xl:py-32 antialiased dark-noise section-divider section-vignette bg-section-platform"
      aria-labelledby="trading-platforms-heading"
    >
      <div className="vignette-overlay" aria-hidden />
      <div className={`${CONTAINER_CLASS} relative z-10`}>
        <div className="relative xl:grid xl:grid-cols-12">
          {/* Left: Content */}
          <div className="relative z-10 xl:col-span-5 2xl:col-span-4 max-w-[440px]">
            <div className="relative pl-6">
              <div
                className="absolute left-0 top-2 h-[84%] w-[2px] bg-primary opacity-60"
                aria-hidden
              />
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
                      <strong className="relative mb-2 block text-[17px] font-semibold text-white 2xl:text-[19px]">
                        <span
                          className="absolute -left-3 top-2 h-[6px] w-[6px] rounded-full bg-primary shadow-[0_0_6px_rgba(3,89,74,0.5)]"
                          aria-hidden
                        />
                        {itemTitle}
                      </strong>
                      <p className="font-heading text-[15px] font-normal leading-body text-on-dark 2xl:text-[17px]">
                        {itemDesc}
                      </p>
                    </li>
                  );
                })}
              </ul>

              <Link
                to="/trading-platform"
                className="trading-platforms-cta group btn-base mt-8 inline-flex h-[59px] items-center justify-center rounded border border-primary px-6 font-medium text-primary transition-all duration-200 hover:bg-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg-dark"
              >
                <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">
                  {learnMore}
                </span>
                <span className="btn-chevron-wrap btn-chevron-wrap-5">
                  <ChevronRight className="h-5 w-5 btn-chevron-reveal" />
                </span>
              </Link>
            </div>
          </div>

          {/* Right: Image — mobile edge-to-edge, xl+ absolute bleed (clipped by section overflow-hidden) */}
          <div className="pointer-events-none relative mt-10 -mx-6 w-[calc(100%+3rem)] xl:absolute xl:-right-52 xl:-mt-10 xl:w-[1162px] 2xl:-right-42">
            <div className="platform-glow" aria-hidden />
            <div
              className="absolute right-0 top-1/2 z-0 h-[300px] w-[300px] -translate-y-1/2 bg-primary/10 blur-[120px]"
              aria-hidden
            />
            <div className="relative z-[1] w-full" aria-hidden>
              <AboutValidatedImage
                src={TRADING_PLATFORMS_DEVICES_SRC}
                alt=""
                className={cn('w-full xl:max-h-full', TRADING_INTRO_ABOUT_IMAGE_WRAPPER_CLASS)}
                imgClassName={cn(
                  'w-full object-left xl:object-center xl:max-h-full',
                  TRADING_INTRO_IMG_CLASSES,
                )}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
