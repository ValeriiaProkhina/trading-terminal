import { useOutletContext, useLocation, Navigate } from 'react-router-dom';
import type { Language } from '../../App';
import { translations } from '../../translations';
import { getNavItems } from '../../config/nav';
import { CONTAINER_CLASS, PAGE_CONTENT_MAX_CLASS } from '../../config/layout';
import { cn } from '../ui/utils';
import { ContentBanner } from '../ContentBanner';
import { AboutValidatedImage } from '../about/AboutValidatedImage';
import { TradeBreadcrumbNav } from './TradeBreadcrumbs';
import { TRADE_CONTENT_BANNER_BACKGROUND } from './tradeContentBannerMedia';
import { getTradeInstrumentPageUi } from '../../config/tradeInstrumentPageUi';

type OutletCtx = { language: Language; user?: unknown; onStartTradingClick?: () => void };

type AbookPageT = {
  heroTitle: string;
  heroSubtitle: string;
  introP1: string;
  introP2: string;
  heroButton: string;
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
  block4Label: string;
  block4Heading: string;
  block4P1: string;
  block4P2: string;
  block5Heading: string;
  block5P1: string;
  block5P2: string;
  ctaHeading: string;
  ctaButton: string;
};

const ABOOK_FEATURE_ICONS = [
  '/icons/core-transparent.svg',
  '/icons/core-network.svg',
  '/icons/core-api.svg',
  '/icons/core-reporting.svg',
] as const;

const ABOOK_INTRO_BLOCK_IMAGE = '/images/trading/abook-intro-visual.webp';

function getAbookPage(language: Language): AbookPageT {
  const t = translations[language] as unknown as { abookPage?: AbookPageT };
  return t.abookPage ?? (translations.en as unknown as { abookPage: AbookPageT }).abookPage;
}

function ABookContent({
  language,
  onStartTradingClick,
}: {
  language: Language;
  onStartTradingClick?: () => void;
}) {
  const t = getAbookPage(language);
  const ui = getTradeInstrumentPageUi(language);
  const tNav = (translations[language] as { nav?: { startTrading?: string } }).nav;

  const features = [
    { title: t.feature1Title, body: t.feature1Body, icon: ABOOK_FEATURE_ICONS[0] },
    { title: t.feature2Title, body: t.feature2Body, icon: ABOOK_FEATURE_ICONS[1] },
    { title: t.feature3Title, body: t.feature3Body, icon: ABOOK_FEATURE_ICONS[2] },
    { title: t.feature4Title, body: t.feature4Body, icon: ABOOK_FEATURE_ICONS[3] },
  ];

  return (
    <>
      <section className="bg-gray-50">
        <div className={`${PAGE_CONTENT_MAX_CLASS} space-y-12 pb-10 pt-10 lg:pb-14 lg:pt-12`}>
          {/* Block 1 — intro + visual (same shell as TradeInstrumentPage currencies/indices) */}
          <div className="relative flex flex-col gap-8 sm:gap-10 lg:flex-row lg:items-start lg:gap-10 xl:gap-12">
            <div className="relative min-w-0 flex-1 lg:max-w-[760px]">
              <div className="pointer-events-none absolute inset-0 left-0 rounded-xl bg-gradient-to-r from-primary/[0.035] via-primary/[0.02] to-transparent" />
              <div className="relative space-y-7 px-2 py-2 md:px-4">
                <p
                  className={cn(
                    'font-light tracking-tight text-[19px] leading-[1.65] text-[#1f2933]/70 sm:text-[20px]',
                    'tracking-[-0.01em]',
                  )}
                >
                  {(() => {
                    const parts = t.introP1.split(' — ');
                    if (parts.length < 2) return t.introP1;
                    const [lead, ...rest] = parts;
                    return (
                      <>
                        <span className="font-medium text-[#1f2933]">{lead}</span>
                        {' \u2014 '}
                        {rest.join(' — ')}
                      </>
                    );
                  })()}
                </p>
                <p className="max-w-[620px] font-light tracking-tight text-[15.5px] leading-[1.7] text-muted-foreground sm:text-[16.5px]">
                  {t.introP2}
                </p>
                <div className="pt-2">
                  <div className="h-px w-20 bg-gradient-to-r from-primary/40 to-transparent" />
                </div>
              </div>
            </div>

            <div className="relative w-full max-w-full shrink-0 self-center sm:max-w-[500px] lg:w-[min(100%,min(42vw,440px))] lg:max-w-none lg:self-start xl:w-[min(100%,min(42vw,500px))]">
  
  <div
    className="pointer-events-none absolute left-1/2 top-[42%] h-[240px] w-[240px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.06] blur-3xl sm:h-[300px] sm:w-[300px] lg:top-1/2 lg:h-[340px] lg:w-[340px]"
    aria-hidden
  />

  <div className="relative z-[1] overflow-hidden rounded-[2.5rem] border border-white/40 bg-white/[0.04] backdrop-blur-[3px] p-4 sm:p-6 shadow-[0_25px_60px_rgba(0,0,0,0.03)] transition-transform duration-700 hover:scale-[1.02]">
  
    <div className="absolute -inset-px rounded-[2.5rem] bg-gradient-to-br from-white/20 via-transparent to-transparent opacity-50 pointer-events-none z-[1]" />
    
    <div className="relative z-[2]">
      <AboutValidatedImage
        src={ABOOK_INTRO_BLOCK_IMAGE}
        alt="A-Book execution model visualization"
        aspectClassName="aspect-[1170/912] h-auto w-full"
        className="!bg-transparent shadow-none border-none ring-0 overflow-visible"
        imgClassName="
          object-contain 
          object-center 
          scale-[1.1] 
          lg:scale-[1.15]
          drop-shadow-[0_15px_35px_rgba(0,0,0,0.05)]
          contrast-[1.12] 
          brightness-[1.03]
          transition-transform duration-700 hover:scale-[1.2]
        "
      />
    </div>
  </div>
</div>
          </div>

          {/* Block 2 — editorial */}
          <section className="relative mt-20 py-14 md:py-16">
            <div className="absolute inset-0 bg-gray-50/70" />
            <div className="relative grid grid-cols-1 items-start gap-12 lg:grid-cols-[320px_1fr]">
              <div className="h-fit space-y-5 lg:sticky lg:top-24">
                <div className="flex items-center gap-2">
                  <span className="h-[3px] w-[3px] rounded-full bg-primary/70" />
                  <span className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground/60">
                    {ui.executionIntegrity}
                  </span>
                </div>
                <h2
                  className={cn(
                    'font-heading text-[22px] font-light leading-tight tracking-tight text-[#1f2933] sm:text-[24px]',
                    'tracking-[-0.01em]',
                  )}
                >
                  {t.block2Heading}
                </h2>
                <div className="h-px w-12 bg-gradient-to-r from-primary/50 to-transparent" />
              </div>
              <div className="max-w-[640px] space-y-6">
                <p className="text-[16px] leading-[1.75] text-[#1f2933]/85">{t.block2P1}</p>
                <p className="font-light tracking-tight text-[15.5px] leading-[1.7] text-muted-foreground">
                  {t.block2P2}
                </p>
              </div>
            </div>
          </section>

          {/* Block 3 — features */}
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {features.map((f) => (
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
                    <img
                      src={f.icon}
                      alt=""
                      className="mt-[2px] h-5 w-5 shrink-0 object-contain opacity-80"
                      loading="lazy"
                      decoding="async"
                    />
                    <h3 className="font-heading text-[14.5px] font-light leading-snug tracking-tight text-[#1f2933]">
                      {f.title}
                    </h3>
                  </div>
                  <div className="mt-3 h-px w-10 bg-gradient-to-r from-primary/30 to-transparent" />
                  <p className="mt-3 font-light tracking-tight text-[13px] leading-[1.6] text-[#1f2933]/60">
                    {f.body}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Block 4 — quote */}
          <section className="bg-[#f4f4f5] py-24">
            <div className={`${PAGE_CONTENT_MAX_CLASS} grid gap-16 lg:grid-cols-[1fr_1.4fr]`}>
              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <span className="h-[4px] w-[4px] rounded-full bg-primary" />
                  <span className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground/60">
                    {t.block4Label}
                  </span>
                </div>
                <h2
                  className={cn(
                    'font-heading max-w-[420px] text-[26px] font-light leading-[1.2] tracking-tight text-[#1f2933] sm:text-[30px]',
                    'tracking-[-0.01em]',
                  )}
                >
                  {t.block4Heading}
                </h2>
                <div className="h-px w-16 bg-gradient-to-r from-primary/60 to-transparent" />
              </div>
              <div className="relative">
                <div className="absolute inset-0 -inset-y-6 rounded-2xl bg-gradient-to-br from-primary/[0.04] to-transparent" />
                <div className="relative flex gap-4 px-6 py-6 md:gap-6">
                  <span
                    className="font-serif text-[4.5rem] font-light leading-none text-primary/25 select-none md:text-[5.5rem]"
                    aria-hidden
                  >
                    &ldquo;
                  </span>
                  <div className="min-w-0 flex-1 space-y-6 pt-2">
                    <p className="text-[18px] font-light italic leading-[1.7] tracking-tight text-[#1f2933]/90">
                      {t.block4P1}
                    </p>
                    <p className="max-w-[620px] font-light tracking-tight text-[15.5px] leading-[1.75] text-muted-foreground">
                      {t.block4P2}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Block 5 — full-bleed image (light editorial; dark type + airy glass) */}
          <section className="relative py-20 lg:py-24">
            <div className="absolute inset-0">
              <div className="relative h-full w-full overflow-hidden rounded-2xl ring-1 ring-black/[0.04]">
                <AboutValidatedImage
                  src="/images/abook-block5-bg.webp"
                  alt=""
                  className="h-full w-full"
                  imgClassName="h-full w-full object-cover brightness-[1.02] contrast-[1.02] saturate-[0.92]"
                />
                {/* Soft scrims so dark typography stays legible on a bright photo */}
                <div
                  className="absolute inset-0 bg-gradient-to-r from-white/[0.88] via-white/45 to-white/18"
                  aria-hidden
                />
                <div
                  className="absolute inset-0 bg-gradient-to-br from-stone-100/35 via-transparent to-stone-200/25"
                  aria-hidden
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-stone-100/40 via-transparent to-white/25"
                  aria-hidden
                />
              </div>
            </div>
            <div className={`relative z-10 ${CONTAINER_CLASS}`}>
              <div className="grid items-center gap-12 lg:grid-cols-2">
                <div className="max-w-md">
                  <div className="mb-5 flex items-center gap-2">
                    <span className="h-[3px] w-[3px] rounded-full bg-primary" />
                    <span className="text-[10px] font-medium uppercase tracking-[0.32em] text-[#1f2933]/45">
                      {ui.structuralStandard}
                    </span>
                  </div>
                  <h2
                    className={cn(
                      'font-heading mb-6 text-[28px] font-light leading-[1.3] tracking-tight text-[#1f2933] sm:text-[32px]',
                    )}
                  >
                    {t.block5Heading}
                  </h2>
                  <p className="font-light tracking-tight text-[16px] leading-[1.7] text-[#1f2933]/78">
                    {t.block5P1}
                  </p>
                </div>
                <div className={cn('about-glass-panel-photo', 'ml-auto max-w-md')}>
                  <div className="about-glass-inner-flex">
                    <div className="w-full">
                      <p className="mb-6 font-light tracking-tight text-[16px] leading-[1.7] text-[#1f2933]/75">
                        {t.block5P2}
                      </p>
                      <div className="h-px w-12 bg-gradient-to-r from-primary/45 to-primary/10" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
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
    </>
  );
}

/** Placeholder for Trade menu items that are not under /trade/instruments/:slug */
export function TradeOtherPage() {
  const { language, onStartTradingClick } = useOutletContext<OutletCtx>();
  const { pathname } = useLocation();
  const segment = pathname.replace(/^\/trade\/?/, '').replace(/\/$/, '');

  if (!segment || segment.startsWith('instruments')) {
    return <Navigate to="/trade/instruments/stocks-etf" replace />;
  }

  if (segment === 'abook') {
    const t = getAbookPage(language);
    return (
      <div className="pt-0">
        <ContentBanner
          language={language}
          background={TRADE_CONTENT_BANNER_BACKGROUND}
          breadcrumbs={<TradeBreadcrumbNav language={language} />}
          title={t.heroTitle}
          description={t.heroSubtitle}
          ctaText={t.heroButton}
        />
        <ABookContent language={language} onStartTradingClick={onStartTradingClick} />
      </div>
    );
  }

  const trade = getNavItems(language).find((n) => n.id === 'trade');
  const child = trade?.children?.find((c) => {
    const hrefPath = (c.href ?? '').replace(/^\//, '');
    return hrefPath === `trade/${segment}` || c.href === `/trade/${segment}`;
  });
  const title = child?.label ?? segment.replace(/-/g, ' ');
  const tTrading = (translations[language] as { trading?: { contentBannerDescription?: string } }).trading;

  return (
    <div className="pt-0">
      <ContentBanner
        language={language}
        background={TRADE_CONTENT_BANNER_BACKGROUND}
        breadcrumbs={<TradeBreadcrumbNav language={language} />}
        title={title}
        description={
          tTrading?.contentBannerDescription ??
          'Access global markets with professional pricing, deep liquidity, and execution tailored to your strategy.'
        }
      />
      <section className="bg-gray-50">
        <div className={`${PAGE_CONTENT_MAX_CLASS} pb-10 pt-10 lg:pb-14 lg:pt-12`}>
          <div className="flex min-h-[280px] items-center justify-center rounded-lg border border-dashed border-border bg-white/60 px-6 py-12 text-center text-sm text-muted-foreground">
            Coming soon.
          </div>
        </div>
      </section>
    </div>
  );
}
