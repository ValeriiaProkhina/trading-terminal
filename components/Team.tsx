import { Language } from '../App';
import { translations } from '../translations';
import { ChevronRight } from 'lucide-react';

import { CONTAINER_CLASS } from '../config/layout';

const SERVICING_ICONS = [
  '/icons/core-asset-diviersification.svg',
  '/icons/core-proprietary-tech.svg',
  '/icons/core-transparent.svg',
  '/icons/core-service.svg',
];

const TEAM_IMAGE =
  'https://images.unsplash.com/photo-1581093805071-a04e696db334?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=1080';

interface TeamProps {
  language: Language;
  onGetStartedClick?: () => void;
}

export function Team({ language, onGetStartedClick }: TeamProps) {
  const t = translations[language].team;
  const heading = (t as { heading?: string }).heading ?? 'Our Teams Service Institutions and Professional Investors in Over 100 Countries';
  const items = (t as { items?: string[] }).items ?? [
    'Fast onboarding with instant access to platforms and API tools',
    'A global team, speaking your language in your timezone',
    'Professional trade desk support and management of OTC trades',
    'Post-trade support covering clearance and reconciliation',
  ];
  const getStarted = (t as { getStarted?: string }).getStarted ?? 'Get Started';

  return (
    <section
      className="py-20 bg-light-section xl:py-24 2xl:py-30"
      aria-labelledby="team-heading"
    >
      <div className={CONTAINER_CLASS}>
        <div className="flex flex-wrap lg:flex-nowrap gap-x-4 xl:gap-x-12 gap-y-10 lg:gap-x-5">
          {/* Left: Heading + Grid + Button */}
          <div className="w-full lg:w-7/12">
            <h2
              id="team-heading"
              className="font-heading text-[2rem] font-light leading-heading-2 lg:leading-heading-desktop tracking-heading-2 text-foreground lg:text-[2.5rem] 2xl:text-5xl mb-5 md:mb-6 lg:mb-8"
            >
              {heading}
            </h2>

            <div className="grid grid-cols-1 gap-x-0 gap-y-4 sm:grid-cols-2 sm:gap-x-5 sm:gap-y-6">
              {items.slice(0, 4).map((text, i) => (
                <div key={i} className="flex flex-col gap-4">
                  <img
                    src={SERVICING_ICONS[i]}
                    alt=""
                    width={40}
                    height={40}
                    className="h-10 w-10 shrink-0"
                  />
                  <p className="font-sans text-[0.9375rem] font-normal leading-body text-foreground 2xl:text-[1.0625rem]">
                    {text}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 w-full">
              <button
                type="button"
                onClick={onGetStartedClick}
                className="group inline-flex h-[56px] shrink-0 cursor-pointer items-center justify-center rounded-[6px] bg-primary px-5 text-[15px] font-medium leading-6 text-primary-foreground shadow-xs transition-colors duration-200 ease-out btn-primary-hover hover:bg-primary-active focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
              >
                <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">
                  {getStarted}
                </span>
                <span className="btn-chevron-wrap btn-chevron-wrap-4">
                  <ChevronRight className="h-4 w-4 btn-chevron-reveal" />
                </span>
              </button>
            </div>
          </div>

          {/* Right: 1 image — right of text column on desktop */}
          <div className="flex w-full shrink-0 lg:w-5/12">
            <img
              src={TEAM_IMAGE}
              alt="Team"
              loading="lazy"
              width={1592}
              height={988}
              className="w-full h-auto rounded-lg object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
