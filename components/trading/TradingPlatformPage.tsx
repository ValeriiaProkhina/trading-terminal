import type { LucideIcon } from 'lucide-react';
import {
  Globe,
  Layout,
  LayoutList,
  LineChart,
  ListOrdered,
  Monitor,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Language } from '../../App';
import { translations } from '../../translations';
import { CONTAINER_CLASS, PAGE_CONTENT_MAX_CLASS } from '../../config/layout';
import { cn } from '../ui/utils';
import { ContentBanner } from '../ContentBanner';
import { Breadcrumb } from '../Breadcrumb';
import { AboutValidatedImage } from '../about/AboutValidatedImage';
import {
  TRADING_INTRO_ABOUT_IMAGE_WRAPPER_CLASS,
  TRADING_INTRO_IMG_CLASSES,
} from './TradingIntroVisualFigure';

/** Bold only the segment before the first ` — ` (inclusive of the dash in copy). */
function renderIntroLead(text: string) {
  const sep = ' — ';
  const i = text.indexOf(sep);
  if (i === -1) return text;
  const lead = text.slice(0, i);
  const rest = text.slice(i + sep.length);
  return (
    <>
      <span className="font-medium text-[#1f2933]">{lead}</span>
      {sep}
      {rest}
    </>
  );
}

export type TradingPlatformPageT = {
  heroTitle: string;
  heroSubtitle: string;
  heroBody: string;
  introHeading: string;
  introP1: string;
  introP2: string;
  heroButton: string;
  block2Label: string;
  block2Heading: string;
  block2P1: string;
  block2P2: string;
  feature1Title: string;
  feature1Body: string;
  feature2Title: string;
  feature2Body: string;
  feature3Title: string;
  feature3Body: string;
  feature4Title: string;
  feature4Body: string;
  visualGlassLabel: string;
  visualHeading: string;
  visualBody: string;
  visualCaption: string;
  availabilityHeading: string;
  availabilityLead1: string;
  availabilityLead2: string;
  availability1Title: string;
  availability1Body: string;
  availability2Title: string;
  availability2Body: string;
  availability3Title: string;
  availability3Body: string;
  availability4Title: string;
  availability4Body: string;
  availability5Title: string;
  availability5Body: string;
  availability6Title: string;
  availability6Body: string;
  marketsHeading: string;
  marketsLead1: string;
  marketsLead2: string;
  marketDir1: string;
  marketDir2: string;
  marketDir3: string;
  marketDir4: string;
  marketDir5: string;
  marketDir6: string;
  marketsFooter: string;
  block5Heading: string;
  block5P1: string;
  ctaHeading: string;
  ctaBody: string;
  ctaButton: string;
};

const PLATFORM_VISUAL_IMAGE = '/images/trading/2__.webp';
const PLATFORM_BLOCK5_BG = '/images/trading/trading-platform-global-access-bg.webp';

const FEATURE_ICONS: LucideIcon[] = [Monitor, Zap, ShieldCheck, Layout];

/** Icon order matches translation keys availability1–6. */
const AVAILABILITY_ICONS: LucideIcon[] = [
  LineChart,
  ListOrdered,
  SlidersHorizontal,
  LayoutList,
  Globe,
  RefreshCw,
];

/**
 * Order aligns with `marketDir1`–`marketDir6`. Futures row links to this page as placeholder until dedicated content exists.
 */
const TRADING_PLATFORM_MARKET_HREFS = [
  '/trade/instruments/stocks-etf',
  '/trade/instruments/indices',
  '/trade/instruments/currencies',
  '/trade/instruments/metals',
  '/trading-platform',
  '/trade/instruments/crypto',
] as const;

function getTradingPlatformPage(language: Language): TradingPlatformPageT {
  const t = translations[language] as unknown as { tradingPlatformPage?: TradingPlatformPageT };
  return (
    t.tradingPlatformPage ??
    (translations.en as unknown as { tradingPlatformPage: TradingPlatformPageT }).tradingPlatformPage
  );
}

export function TradingPlatformPage({
  language,
  onStartTradingClick,
}: {
  language: Language;
  onStartTradingClick?: () => void;
}) {
  const t = getTradingPlatformPage(language);
  const tNav = (translations[language] as { nav?: { startTrading?: string } }).nav;
  const menuHome = translations[language]?.nav?.menu?.home ?? 'Home';
  const menuPlatform = 'Trading platform';
  const breadcrumbAria =
    (translations[language] as { breadcrumb?: { ariaLabel?: string } }).breadcrumb?.ariaLabel ?? 'Breadcrumb';

  const features = [
    { title: t.feature1Title, body: t.feature1Body, Icon: FEATURE_ICONS[0] },
    { title: t.feature2Title, body: t.feature2Body, Icon: FEATURE_ICONS[1] },
    { title: t.feature3Title, body: t.feature3Body, Icon: FEATURE_ICONS[2] },
    { title: t.feature4Title, body: t.feature4Body, Icon: FEATURE_ICONS[3] },
  ];

  const availabilityItems = [
    { title: t.availability1Title, body: t.availability1Body, Icon: AVAILABILITY_ICONS[0] },
    { title: t.availability2Title, body: t.availability2Body, Icon: AVAILABILITY_ICONS[1] },
    { title: t.availability3Title, body: t.availability3Body, Icon: AVAILABILITY_ICONS[2] },
    { title: t.availability4Title, body: t.availability4Body, Icon: AVAILABILITY_ICONS[3] },
    { title: t.availability5Title, body: t.availability5Body, Icon: AVAILABILITY_ICONS[4] },
    { title: t.availability6Title, body: t.availability6Body, Icon: AVAILABILITY_ICONS[5] },
  ];

  const marketDirections = [
    t.marketDir1,
    t.marketDir2,
    t.marketDir3,
    t.marketDir4,
    t.marketDir5,
    t.marketDir6,
  ];

  const marketTiles = marketDirections.map((label, i) => ({
    labelKey: `platform-market-${i}`,
    label,
    href: TRADING_PLATFORM_MARKET_HREFS[i] ?? '/trading-platform',
  }));

  const showIntroP2 = Boolean(t.introP2?.trim());
  const showBlock2P2 = Boolean(t.block2P2?.trim());
  const showBlock5Heading = Boolean(t.block5Heading?.trim());

  return (
    <main className="min-h-[100dvh] bg-white text-foreground">
      <ContentBanner
        language={language}
        visualTheme="platform"
        breadcrumbs={
          <Breadcrumb
            embedded
            ariaLabel={breadcrumbAria}
            items={[{ label: menuHome, to: '/' }, { label: menuPlatform }]}
          />
        }
        title={t.heroTitle}
        subtitle={t.heroSubtitle}
        description={t.heroBody}
        ctaText={t.heroButton}
      />

      <section className="bg-gray-50">
        <div className={`${PAGE_CONTENT_MAX_CLASS} space-y-12 pb-10 pt-10 lg:pb-14 lg:pt-12`}>
          {/* Block 1 — intro */}
          <div className="relative max-w-[760px] lg:max-w-none">
            <div className="pointer-events-none absolute inset-0 left-0 rounded-xl bg-gradient-to-r from-primary/[0.035] via-primary/[0.02] to-transparent" />
            <div className="relative space-y-7 px-2 py-2 md:px-4">
              <h2 className="font-heading text-[22px] font-medium leading-tight tracking-tight text-[#1f2933] sm:text-[24px] md:text-[26px]">
                {t.introHeading}
              </h2>
              <div
                className={cn(
                  'space-y-7',
                  showIntroP2 &&
                    'lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-12 lg:gap-y-0 lg:space-y-0',
                )}
              >
                <p
                  className={cn(
                    'text-[19px] font-light leading-[1.65] tracking-tight text-[#1f2933]/70 sm:text-[20px]',
                    'tracking-[-0.01em]',
                    showIntroP2 && 'lg:border-r lg:border-black/[0.06] lg:pr-10',
                  )}
                >
                  {renderIntroLead(t.introP1)}
                </p>
                {showIntroP2 && (
                  <p className="text-[15.5px] font-light leading-[1.7] tracking-tight text-muted-foreground sm:text-[16.5px] lg:pt-0.5">
                    {t.introP2}
                  </p>
                )}
              </div>
              <div className="pt-2">
                <div className="h-px w-20 bg-gradient-to-r from-primary/40 to-transparent" />
              </div>
            </div>
          </div>

          {/* Block 2 — editorial (Indices-style) */}
          <section className="relative overflow-hidden bg-white py-16 md:py-20">
            <div
              className="pointer-events-none absolute inset-0 z-0 opacity-[0.03]"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h40v1H0zM0 0v40h1V0z' fill='%2303594A' fill-rule='evenodd'/%3E%3C/svg%3E")`,
              }}
            />
            <div
              className={`${PAGE_CONTENT_MAX_CLASS} relative z-10 grid grid-cols-1 items-start gap-16 lg:grid-cols-[300px_1fr]`}
            >
              <div className="space-y-6 lg:sticky lg:top-32">
                <div className="flex items-center gap-2">
                  <span className="h-px w-8 bg-primary/40" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-primary/60">
                    {t.block2Label}
                  </span>
                </div>
                <h2 className="font-heading text-[24px] font-light leading-tight tracking-tight text-[#1f2933] md:text-[28px]">
                  {t.block2Heading}
                </h2>
              </div>
              <div className="max-w-[600px] space-y-8 border-l border-black/[0.03] pl-10">
                <p className="text-[17px] font-medium italic leading-relaxed text-[#1f2933]/90">
                  {t.block2P1}
                </p>
                {showBlock2P2 && (
                  <p className="text-[15.5px] font-light leading-relaxed text-muted-foreground">{t.block2P2}</p>
                )}
              </div>
            </div>
          </section>
        </div>
      </section>

      {/* Block 3 — features + visual (FAFAF9 rhythm) */}
      <section className="bg-[#FAFAF9]">
        <div className={`${PAGE_CONTENT_MAX_CLASS} space-y-16 py-16 md:py-20`}>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {features.map((f) => {
              const Icon = f.Icon;
              return (
                <div
                  key={f.title}
                  className="group relative rounded-xl border border-black/[0.04] bg-white px-5 py-5 shadow-[0_6px_20px_rgba(0,0,0,0.04)]"
                >
                  <div className="pointer-events-none absolute inset-0 rounded-xl bg-[radial-gradient(circle_at_20%_0%,rgba(3,89,74,0.04),transparent_60%)]" />
                  <div
                    className={cn(
                      'absolute bottom-4 left-0 top-4 w-[2px] origin-center rounded-full bg-primary/60',
                      'transition-all duration-300 ease-out',
                      'group-hover:bottom-3 group-hover:top-3 group-hover:w-[3px] group-hover:bg-primary',
                    )}
                  />
                  <div className="relative z-10 pl-4">
                    <div className="flex items-start gap-3">
                      <Icon
                        className="mt-[2px] size-5 shrink-0 stroke-[1.6] text-[#1f2933]/70 opacity-85 transition-colors duration-200 group-hover:text-primary"
                        aria-hidden
                      />
                      <h3 className="font-heading text-[14.5px] font-light leading-snug tracking-tight text-[#1f2933]">
                        {f.title}
                      </h3>
                    </div>
                    <div className="mt-3 h-px w-10 bg-gradient-to-r from-primary/30 to-transparent" />
                    <p className="mt-3 text-[13px] font-light leading-[1.6] tracking-tight text-[#1f2933]/60">
                      {f.body}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Full-bleed workspace band — #FAFAF9 to match section */}
          <div className="relative left-1/2 w-screen max-w-[100vw] -translate-x-1/2 bg-[#FAFAF9] py-2 md:py-4">
            <div
              className={`${PAGE_CONTENT_MAX_CLASS} grid gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center`}
            >
              <div className="space-y-5">
                <div className="flex items-center gap-2">
                  <span className="h-px w-8 bg-primary/40" />
                  <span className="text-[10px] uppercase tracking-[0.3em] text-primary/60">
                    {t.visualGlassLabel}
                  </span>
                </div>

                <h2 className="font-heading text-[30px] md:text-[34px] font-light leading-tight text-[#1f2933]">
                  {t.visualHeading}
                </h2>

                <p className="max-w-[480px] text-[15.5px] font-light leading-[1.7] text-[#1f2933]/70">
                  {t.visualBody}
                </p>

                <div className="h-px w-14 bg-gradient-to-r from-primary/50 to-transparent" />
              </div>

              <div className="relative w-full bg-[#FAFAF9]">
                <AboutValidatedImage
                  src={PLATFORM_VISUAL_IMAGE}
                  alt=""
                  className={cn(
                    TRADING_INTRO_ABOUT_IMAGE_WRAPPER_CLASS,
                    'flex w-full p-2 md:p-3 items-center justify-center overflow-hidden aspect-[5/3] md:aspect-[16/10] bg-[#FAFAF9]',
                  )}
                  imgClassName={cn('h-full w-full', TRADING_INTRO_IMG_CLASSES)}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Availability grid — premium cards + icons */}
      <section className="border-y border-black/[0.06] bg-gradient-to-b from-[#FAFAFA] via-white to-[#FAFAF9] py-20 md:py-24">
        <div className={`${PAGE_CONTENT_MAX_CLASS}`}>
          <h2 className="font-heading text-[28px] font-medium leading-[1.15] tracking-tight text-[#1f2933] md:text-[32px] lg:text-[34px]">
            {t.availabilityHeading}
          </h2>
          <div className="mt-7 max-w-3xl space-y-4 text-[15.5px] font-light leading-[1.75] text-[#1f2933]/72 md:text-[16px]">
            <p>{t.availabilityLead1}</p>
            {Boolean(t.availabilityLead2?.trim()) && <p>{t.availabilityLead2}</p>}
          </div>
          <ul className="mt-14 grid list-none gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3 lg:gap-10">
            {availabilityItems.map((item) => {
              const Icon = item.Icon;
              return (
                <li key={item.title}>
                  <div
                    className={cn(
                      'group relative h-full overflow-hidden rounded-2xl border border-black/[0.07] bg-white',
                      'p-6 shadow-[0_6px_20px_rgba(0,0,0,0.04)]',
                    )}
                  >
                    <div className="pointer-events-none absolute inset-0 rounded-2xl bg-[radial-gradient(ellipse_90%_60%_at_10%_-10%,rgba(3,89,74,0.07),transparent_55%)]" />
                    <div
                      className={cn(
                        'absolute bottom-5 left-0 top-5 w-[3px] rounded-full bg-primary/50',
                        'transition-all duration-300 ease-out',
                        'group-hover:bottom-4 group-hover:top-4 group-hover:bg-primary',
                      )}
                    />
                    <div className="relative z-10 pl-5">
                      <div className="flex items-start gap-3">
                        <Icon
                          className="mt-[2px] size-5 shrink-0 stroke-[1.6] text-[#1f2933]/70 opacity-85 transition-colors duration-200 group-hover:text-primary"
                          aria-hidden
                        />
                        <h3 className="min-w-0 font-heading text-[14.5px] font-medium leading-snug tracking-tight text-[#1f2933] md:text-[15px]">
                          {item.title}
                        </h3>
                      </div>
                      <div className="mt-4 h-px w-12 bg-gradient-to-r from-primary/45 to-transparent" />
                      <p className="mt-4 text-[13.5px] font-light leading-[1.65] tracking-tight text-[#1f2933]/64 md:text-[14px]">
                        {item.body}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Key markets — light wash + subtle primary linear gradient */}
      <section
        className="relative z-20 max-lg:z-[45] -mt-5 overflow-x-visible max-lg:overflow-visible border-t border-black/[0.04] bg-gradient-to-b from-white via-primary/[0.028] to-[#f5f9f8] pb-20 pt-14 lg:-mt-10 lg:pb-22 lg:pt-16 2xl:pb-30 lg:overflow-visible"
        aria-labelledby="trading-platform-markets-heading"
      >
        <div className={`${CONTAINER_CLASS} overflow-x-visible lg:overflow-visible`}>
          <h2
            id="trading-platform-markets-heading"
            className="font-heading text-[26px] font-light leading-tight tracking-tight text-[#1f2933] md:text-[30px]"
          >
            {t.marketsHeading}
          </h2>
          <div className="mt-6 max-w-3xl space-y-4 text-[15px] font-light leading-[1.7] text-[#1f2933]/75 md:text-[15.5px]">
            <p>{t.marketsLead1}</p>
            {Boolean(t.marketsLead2?.trim()) && <p>{t.marketsLead2}</p>}
          </div>

          <div className="mobile-cards mt-10 lg:hidden -mx-6 overflow-visible pb-2">
            <div className="overflow-x-auto overscroll-x-contain py-3 snap-x snap-mandatory scroll-smooth [&::-webkit-scrollbar]:h-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-primary/20">
              <div className="flex w-max gap-0.5 pl-6 pr-6">
                {marketTiles.map(({ labelKey, label, href }) => (
                  <Link
                    key={labelKey}
                    to={href}
                    className="Instrument_instrument group relative z-0 flex min-h-[80px] w-[min(200px,calc(100vw-5rem))] shrink-0 snap-start flex-col items-center justify-center overflow-hidden rounded-[6px] bg-gray-50 px-5 py-[32px] text-center font-medium text-foreground shadow-instrumentTile transition-all duration-200 ease-in-out after:absolute after:inset-0 after:z-20 after:rounded-[6px] after:bg-primary after:opacity-0 after:invisible after:transition-all after:duration-200 after:ease-in-out after:content-[''] hover:z-[49] hover:scale-[1.16] hover:rounded-[6px] hover:after:visible hover:after:opacity-100 focus:z-[49] focus:scale-[1.16] focus:rounded-[6px] focus:after:visible focus:after:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
                  >
                    <span className="relative z-30 inline-block text-[15px] font-medium text-foreground transition-all duration-200 ease-in-out group-hover:scale-[0.862] group-focus:scale-[0.862] group-hover:text-white group-focus:text-white md:text-[16px]">
                      {label}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div className="instruments-grid-desktop mt-10 hidden lg:grid lg:grid-cols-3 xl:grid-cols-[repeat(auto-fit,minmax(0,1fr))] lg:auto-rows-fr lg:rounded-[6px]">
            {marketTiles.map(({ labelKey, label, href }, i) => {
              const colsLg = 3;
              const colsXl = 6;
              const totalRowsLg = Math.ceil(marketTiles.length / colsLg);
              const totalRowsXl = Math.ceil(marketTiles.length / colsXl);
              const colLg = i % colsLg;
              const rowLg = Math.floor(i / colsLg);
              const isTopLeftLg = colLg === 0 && rowLg === 0;
              const isTopRightLg = colLg === colsLg - 1 && rowLg === 0;
              const isBottomLeftLg = colLg === 0 && rowLg === totalRowsLg - 1;
              const isBottomRightLg = colLg === colsLg - 1 && rowLg === totalRowsLg - 1;
              const isSingleRowXl = totalRowsXl === 1;
              let roundedClass = isTopLeftLg
                ? 'lg:rounded-tl-[6px]'
                : isTopRightLg
                  ? 'lg:rounded-tr-[6px]'
                  : isBottomLeftLg
                    ? 'lg:rounded-bl-[6px]'
                    : isBottomRightLg
                      ? 'lg:rounded-br-[6px]'
                      : '';
              if (isSingleRowXl) {
                roundedClass +=
                  i === 0
                    ? ' xl:rounded-l-[6px]'
                    : i === marketTiles.length - 1
                      ? ' xl:rounded-r-[6px]'
                      : ' xl:rounded-none';
              }
              return (
                <Link
                  key={labelKey}
                  to={href}
                  className={`Instrument_instrument group relative z-0 flex min-h-[80px] flex-col items-center justify-center overflow-hidden bg-gray-50 py-[40px] px-6 text-center font-medium text-foreground shadow-instrumentTile transition-all duration-200 ease-in-out after:absolute after:inset-0 after:z-20 after:rounded-[6px] after:bg-primary after:opacity-0 after:invisible after:transition-all after:duration-200 after:ease-in-out after:content-[''] hover:z-10 hover:scale-[1.16] hover:rounded-[6px] hover:after:visible hover:after:opacity-100 focus:z-10 focus:scale-[1.16] focus:rounded-[6px] focus:after:visible focus:after:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset ${roundedClass}`}
                >
                  <span className="relative z-30 inline-block text-[15px] font-medium text-foreground transition-all duration-200 ease-in-out group-hover:scale-[0.862] group-focus:scale-[0.862] group-hover:text-white group-focus:text-white md:text-[16px]">
                    {label}
                  </span>
                </Link>
              );
            })}
          </div>

          <p className="mt-10 max-w-3xl text-[15px] font-light leading-relaxed text-[#1f2933]/70">{t.marketsFooter}</p>
        </div>
      </section>

      {/* Block 5 — mobile: extra space before dark CTA (Start Trading) */}
      <section className="bg-white max-md:pb-10 overflow-hidden">
        <div className={`${PAGE_CONTENT_MAX_CLASS} py-12 lg:py-20`}>
    
    <div className="relative">
      
      {/* BACKGROUND IMAGE — aspect on wrapper so img fills height; tall ratio on small screens */}
      <div className="relative overflow-hidden rounded-2xl">
        <AboutValidatedImage
          src={PLATFORM_BLOCK5_BG}
          alt=""
          aspectClassName={cn(
            'w-full',
            'aspect-square',
            'md:aspect-[16/6] lg:aspect-[16/5]',
          )}
          className="!bg-transparent"
          imgClassName="h-full w-full object-cover object-center"
        />

       
        <div className="pointer-events-none absolute inset-0 
          bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.06),transparent_70%)]" 
        />
      </div>

      {/* GLASS PANEL */}
      <div className="absolute inset-0 flex items-center justify-center px-4">
        <div
          className={cn(
            'w-full max-w-xl text-center',
            'rounded-2xl p-8 md:p-10',

      
            'bg-white/20 backdrop-blur-[24px]',
            'border border-white/40',

            'shadow-[0_20px_60px_rgba(0,0,0,0.08)]'
          )}
        >
        
          <div className="absolute inset-0 rounded-2xl 
            bg-gradient-to-br from-white/30 via-transparent to-white/10 pointer-events-none" 
          />

          <div className="relative z-10">
            {showBlock5Heading && (
              <>
                <div
                  className="mb-5 flex items-center justify-center gap-3 md:mb-6"
                  aria-hidden
                >
              
                </div>
                <h2 className="font-heading mb-4 text-[22px] font-medium leading-tight tracking-tight text-[#1f2933] md:mb-5 md:text-[26px]">
                  {t.block5Heading}
                </h2>
              </>
            )}

            <p
              className={cn(
                'mx-auto max-w-lg text-[15.5px] font-light leading-relaxed text-[#1f2933]/70',
                !showBlock5Heading && 'max-w-xl',
              )}
            >
              {t.block5P1}
            </p>

            <div className="mt-6 flex justify-center">
              <div className="h-px w-16 bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
            </div>
          </div>
        </div>
      </div>

        </div>
      </div>
      </section>
      {/* CTA */}
      <section className="about-section-py-md relative overflow-hidden bg-[#061c18]">
        <div className="about-bg-cta-glow-wrap">
          <div className="about-bg-cta-glow-blob" />
        </div>
        <div className={`${CONTAINER_CLASS} relative z-10`}>
          <div className="about-glass-cta-shell">
            <div className="about-glass-cta-highlight" />
            <div className="relative z-10 text-center">
              <h2 className="about-cta-heading whitespace-pre-line">{t.ctaHeading}</h2>
              <p className="mx-auto mt-5 max-w-xl text-[15.5px] font-light leading-relaxed text-white/85 md:mt-6">
                {t.ctaBody}
              </p>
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
                    {t.ctaButton ?? tNav?.startTrading ?? 'Start Trading'}
                  </span>
                  <span className="btn-chevron-wrap btn-chevron-wrap-5">
                    <svg
                      className="h-5 w-5 btn-chevron-reveal"
                      aria-hidden
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M9 18l6-6-6-6" />
                    </svg>
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
