import { Language } from '../App';
import { translations } from '../translations';
import { ChevronRight } from 'lucide-react';

import { CONTAINER_CLASS } from '../config/layout';

/** Order: col1 row1 → col2 row1 → col1 row2 → col2 row2 (servicing_1 … servicing_4) */
const SERVICING_ICONS = [
  '/icons/servicing_1.069ede2f.svg',
  '/icons/servicing_2.73f22984.svg',
  '/icons/servicing_3.e05bd304.svg',
  '/icons/servicing_4.afbfe760.svg',
];

const TEAM_IMAGE = '/images/our-team.png';

type TeamItemCopy = { title: string; description: string };

const DEFAULT_TEAM_ITEMS: TeamItemCopy[] = [
  {
    title: 'Fast onboarding',
    description:
      'Connect to the platform, workspace, and key tools without unnecessary complexity.',
  },
  {
    title: 'Support in your language',
    description:
      'A servicing team in a convenient timezone with clear communication at every step.',
  },
  {
    title: 'Trading support',
    description:
      'Execution support, handling trading requests, and OTC operations assistance.',
  },
  {
    title: 'Post-trade service',
    description: 'Clearing, reconciliation, and operational support after your trades.',
  },
];

function resolveTeamItems(t: unknown): TeamItemCopy[] {
  const raw = (t as { items?: unknown }).items;
  if (!Array.isArray(raw) || raw.length === 0) return DEFAULT_TEAM_ITEMS;
  return raw.map((item, i) => {
    if (item && typeof item === 'object' && 'title' in item && 'description' in item) {
      const o = item as { title: string; description: string };
      return { title: o.title, description: o.description };
    }
    if (typeof item === 'string') {
      return { title: '', description: item };
    }
    return DEFAULT_TEAM_ITEMS[i] ?? DEFAULT_TEAM_ITEMS[0];
  });
}

interface TeamProps {
  language: Language;
  onGetStartedClick?: () => void;
}

export function Team({ language, onGetStartedClick }: TeamProps) {
  const t = translations[language].team;
  const heading = (t as { heading?: string }).heading ?? 'Our Teams Service Institutions and Professional Investors in Over 100 Countries';
  const items = resolveTeamItems(t);
  const getStarted = (t as { getStarted?: string }).getStarted ?? 'Get Started';

  return (
    <section
      className="py-20 bg-[#FAFAF9] xl:py-24 2xl:py-30"
      aria-labelledby="team-heading"
    >
      <div className={CONTAINER_CLASS}>
        <div className="flex flex-wrap lg:flex-nowrap gap-x-4 xl:gap-x-12 lg:gap-x-5">
          {/* Left: Heading + Grid + Button */}
          <div className="w-full lg:w-7/12">
            <h2
              id="team-heading"
              className="font-heading text-[2rem] font-light leading-heading-2 lg:leading-heading-desktop tracking-heading-2 text-foreground lg:text-[2.5rem] 2xl:text-5xl mb-5 md:mb-6 lg:mb-8"
            >
              {heading}
            </h2>

            <div className="grid grid-cols-1 gap-x-0 gap-y-4 sm:grid-cols-2 sm:gap-x-5 sm:gap-y-6">
              {items.slice(0, 4).map((item, i) => (
                <div key={i} className="flex flex-col gap-4">
                  <img
                    src={SERVICING_ICONS[i]}
                    alt=""
                    width={40}
                    height={40}
                    className="h-10 w-10 shrink-0 [filter:drop-shadow(0_0_6px_rgba(100,241,187,0.4))]"
                  />
                  <div className="flex flex-col gap-2">
                    {item.title ? (
                      <h3 className="font-sans text-[0.9375rem] font-medium leading-snug text-foreground 2xl:text-[1.0625rem]">
                        {item.title}
                      </h3>
                    ) : null}
                    <p className="font-sans text-[0.9375rem] font-normal leading-body text-foreground 2xl:text-[1.0625rem]">
                      {item.description}
                    </p>
                  </div>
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

          {/* Right: photo — contain <lg; lg–xl: cover + лёгкий blur (мягче боковой crop без overflow за контейнер); xl+: sharp */}
          <div className="flex w-full min-w-0 shrink-0 self-stretch lg:w-5/12">
            <div className="relative h-full w-full min-h-[300px] overflow-hidden rounded-lg bg-[#FAFAF9] sm:min-h-[360px] md:min-h-[480px] lg:min-h-[380px] lg:h-full">
              <img
                src={TEAM_IMAGE}
                alt=""
                loading="lazy"
                width={1592}
                height={988}
                decoding="async"
                className="absolute inset-0 h-full w-full rounded-lg max-lg:object-contain max-lg:object-center max-lg:[filter:grayscale(0.1)_brightness(0.95)_contrast(1.05)] lg:object-cover lg:object-[50%_center] lg:max-xl:[filter:grayscale(0.1)_brightness(0.95)_contrast(1.05)_blur(1.25px)] xl:object-[70%_center] xl:[filter:grayscale(0.1)_brightness(0.95)_contrast(1.05)]"
              />
              <div
                className="pointer-events-none absolute inset-0 rounded-lg"
                style={{
                  background:
                    'linear-gradient(to right, rgba(250,250,249,0.9) 0%, rgba(250,250,249,0.6) 40%, rgba(250,250,249,0.2) 70%, rgba(250,250,249,0) 100%)',
                }}
                aria-hidden
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
