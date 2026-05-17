import { Navigate, useOutletContext, useParams } from 'react-router-dom';
import type { Language } from '../../App';
import { translations } from '../../translations';
import { isTradeInstrumentSlug, TRADE_INSTRUMENT_NAV, type FooterTradingLabels } from '../../config/tradeInstrumentsNav';
import { CONTAINER_CLASS, PAGE_CONTENT_MAX_CLASS } from '../../config/layout';
import { cn } from '../ui/utils';
import { ContentBanner } from '../ContentBanner';
import { AboutValidatedImage } from '../about/AboutValidatedImage';
import { TradeBreadcrumbNav } from './TradeBreadcrumbs';
import { TRADE_CONTENT_BANNER_BACKGROUND } from './tradeContentBannerMedia';
import { getTradeInstrumentPageUi } from '../../config/tradeInstrumentPageUi';

type OutletCtx = { language: Language; user?: unknown; onStartTradingClick?: () => void };

function footerTrading(language: Language): FooterTradingLabels | undefined {
  const t = (translations[language] ?? translations.en) as { footer?: { trading?: FooterTradingLabels } };
  return t.footer?.trading;
}

type TradeInstrumentFeatureTileProps = {
  title: string;
  body: string;
  icon: string;
};

/** One shell for all 4-up feature / summary tiles on instrument pages (static look + shared left-accent hover). */
function TradeInstrumentFeatureTile({ title, body, icon }: TradeInstrumentFeatureTileProps) {
  return (
    <div
      className={cn(
        'group relative rounded-xl border border-black/[0.04] bg-white px-5 py-5',
        'shadow-[0_6px_20px_rgba(0,0,0,0.04)]',
      )}
    >
      <div className="pointer-events-none absolute inset-0 rounded-xl bg-[radial-gradient(circle_at_20%_0%,rgba(3,89,74,0.04),transparent_60%)]" />
      <div
        className={cn(
          'absolute left-0 top-4 bottom-4 w-[2px] rounded-full bg-primary/60',
          'transition-all duration-300 ease-out',
          'group-hover:top-3 group-hover:bottom-3 group-hover:w-[3px] group-hover:bg-primary',
        )}
      />
      <div className="relative z-10 pl-4">
        <div className="flex items-start gap-3">
          <img
            src={icon}
            alt=""
            className="mt-[2px] h-5 w-5 shrink-0 object-contain opacity-80"
            loading="lazy"
            decoding="async"
          />
          <h3 className="font-sans text-[14.5px] font-medium leading-snug text-[#1f2933]">{title}</h3>
        </div>
        <div className="mt-3 h-px w-10 bg-gradient-to-r from-primary/30 to-transparent" />
        <p className="mt-3 text-[13px] leading-[1.6] text-[#1f2933]/60">{body}</p>
      </div>
    </div>
  );
}

type StocksEtfT = {
  heroDescription: string;
  introP1: string;
  introP2: string;
  block2Heading: string;
  block2P1: string;
  block2P2: string;
  feature1Title: string; feature1Body: string;
  feature2Title: string; feature2Body: string;
  feature3Title: string; feature3Body: string;
  feature4Title: string; feature4Body: string;
  block4Heading: string;
  block4P1: string;
  block4P2: string;
  block5Heading: string;
  block5P1: string;
  block5P2: string;
  ctaHeading: string;
  ctaButton: string;
};

function getStocksEtf(language: Language): StocksEtfT {
  const t = translations[language] as unknown as { stocksEtfPage?: StocksEtfT };
  return t.stocksEtfPage ?? (translations.en as unknown as { stocksEtfPage: StocksEtfT }).stocksEtfPage;
}

/** Core-style SVGs (same family as Liquidity pillars) — order matches stocks/ETF feature cards. */
const STOCKS_ETF_FEATURE_ICON_SRC = [
  '/icons/core-reporting.svg', // public companies — reporting, expectations, fundamentals
  '/icons/core-asset-diviersification.svg', // ETFs & diversification
  '/icons/core-network.svg', // global reach, exchanges
  '/icons/core-api.svg', // flexibility of access / approach
] as const;

const STOCKS_ETF_INTRO_BLOCK_IMAGE = '/images/trading/stocks-etf-intro-visual.webp';

/** Rich content for stocks-etf slug. */
function StocksEtfContent({ language, onStartTradingClick }: { language: Language; onStartTradingClick?: () => void }) {
  const t = getStocksEtf(language);
  const ui = getTradeInstrumentPageUi(language);
  const tNav = (translations[language] as { nav?: { startTrading?: string } }).nav;

  const features = [
    { title: t.feature1Title, body: t.feature1Body, icon: STOCKS_ETF_FEATURE_ICON_SRC[0] },
    { title: t.feature2Title, body: t.feature2Body, icon: STOCKS_ETF_FEATURE_ICON_SRC[1] },
    { title: t.feature3Title, body: t.feature3Body, icon: STOCKS_ETF_FEATURE_ICON_SRC[2] },
    { title: t.feature4Title, body: t.feature4Body, icon: STOCKS_ETF_FEATURE_ICON_SRC[3] },
  ];

  return (
    <section className="bg-gray-50">
      <div className={`${PAGE_CONTENT_MAX_CLASS} space-y-12 pb-10 pt-10 lg:pb-14 lg:pt-12`}>

{/* Block 1 — intro + visual (same shell as currencies / indices Block 1) */}
<div className="relative flex flex-col gap-8 sm:gap-10 lg:flex-row lg:items-start lg:gap-10 xl:gap-12">

  <div className="relative min-w-0 flex-1 lg:max-w-[760px]">
    <div className="pointer-events-none absolute inset-0 left-0 rounded-xl bg-gradient-to-r from-primary/[0.035] via-primary/[0.02] to-transparent" />
    <div className="relative space-y-7 px-2 py-2 md:px-4">
      <p className="text-[19px] sm:text-[20px] leading-[1.65] text-[#1f2933]/70 font-light tracking-[-0.01em]">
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
      <p className="max-w-[620px] text-[15.5px] sm:text-[16.5px] leading-[1.7] text-muted-foreground">
        {t.introP2}
      </p>
      <div className="pt-2">
        <div className="h-px w-20 bg-gradient-to-r from-primary/40 to-transparent" />
      </div>
    </div>
  </div>


  <div className="relative w-full max-w-full shrink-0 self-center sm:max-w-[500px] lg:w-[min(100%,min(42vw,440px))] lg:max-w-none lg:self-start xl:w-[min(100%,min(42vw,500px))]">

    <div
      className="pointer-events-none absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.07] blur-[100px] lg:h-[350px] lg:w-[350px]"
      aria-hidden
    />


    <div className="relative z-[1] overflow-hidden rounded-[2.5rem] border border-white/40 bg-white/[0.03] backdrop-blur-[4px] p-4 sm:p-6 shadow-[0_30px_60px_rgba(0,0,0,0.04)] transition-all duration-700 hover:scale-[1.02] hover:bg-white/[0.06]">
      

      <div className="absolute -inset-px rounded-[2.5rem] bg-gradient-to-br from-white/25 via-transparent to-transparent opacity-60 pointer-events-none z-[1]" />
      
      <div className="relative z-[2]">
        <AboutValidatedImage
          src={STOCKS_ETF_INTRO_BLOCK_IMAGE}
          alt="Stocks and ETF Market Map"
          aspectClassName="aspect-[1168/896] h-auto w-full"
          className="!bg-transparent shadow-none border-none ring-0 overflow-visible"
          imgClassName="
            object-contain 
            object-center 
            scale-110 
            lg:scale-[1.15]
            contrast-[1.1] 
            brightness-[1.02]
            drop-shadow-[0_20px_40px_rgba(0,0,0,0.07)]
            transition-transform duration-1000 ease-out hover:scale-[1.2]
          "
        />
      </div>
    </div>
  </div>
</div>


{/* Block 2 — section with background band */}
<section className="relative mt-20 py-14 md:py-16">

  {/* background band */}
  <div className="absolute inset-0 bg-gray-50/70" />

  <div className="relative">

    <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-12 items-start">

      {/* LEFT — anchor */}
      <div className="space-y-5 lg:sticky lg:top-24 h-fit">

        {/* label */}
        <div className="flex items-center gap-2">
          <span className="h-[3px] w-[3px] rounded-full bg-primary/70" />
          <span className="text-[11px] tracking-[0.2em] uppercase text-muted-foreground/60">
            {ui.marketInsight}
          </span>
        </div>

        {/* heading */}
        <h2
          className="
            text-[22px] sm:text-[24px]
            font-medium
            leading-tight
            text-[#1f2933]
            tracking-[-0.01em]
          "
        >
          {t.block2Heading}
        </h2>

        {/* visual anchor */}
        <div className="h-px w-12 bg-gradient-to-r from-primary/50 to-transparent" />
      </div>

      {/* RIGHT — content */}
      <div className="max-w-[640px] space-y-6">

        <p
          className="
            text-[16px]
            leading-[1.75]
            text-[#1f2933]/85
          "
        >
          {t.block2P1}
        </p>

        <p
          className="
            text-[15.5px]
            leading-[1.7]
            text-muted-foreground
          "
        >
          {t.block2P2}
        </p>

      </div>

    </div>

  </div>
</section>

       {/* Block 3 — Trading features (premium calm) */}
<div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
  {features.map((f) => (
    <TradeInstrumentFeatureTile key={f.title} title={f.title} body={f.body} icon={f.icon} />
  ))}
</div>

        {/* Block 4 */}
 
{/* Block 4 — editorial split */}
<section className="py-24 bg-white">
  <div className={`${PAGE_CONTENT_MAX_CLASS} grid lg:grid-cols-[1fr_1.4fr] gap-16`}>

    {/* LEFT */}
    <div className="space-y-6">

      <div className="flex items-center gap-2">
        <span className="h-[4px] w-[4px] rounded-full bg-primary" />
        <span className="text-[11px] tracking-[0.25em] uppercase text-muted-foreground/60">
          {ui.marketPerspective}
        </span>
      </div>

      <h2 className="text-[26px] sm:text-[30px] font-medium leading-[1.2] tracking-[-0.01em] text-[#1f2933] max-w-[420px]">
        {t.block4Heading}
      </h2>

      <div className="h-px w-16 bg-gradient-to-r from-primary/60 to-transparent" />
    </div>

    {/* RIGHT */}
    <div className="relative">

      {/* subtle background depth */}
      <div className="absolute inset-0 -inset-y-6 rounded-2xl bg-gradient-to-br from-primary/[0.04] to-transparent" />

      <div className="relative space-y-6 px-6 py-6">

        <p className="text-[18px] leading-[1.7] text-[#1f2933]/90 font-light italic">
          “{t.block4P1}”
        </p>

        <p className="text-[15.5px] leading-[1.75] text-muted-foreground max-w-[620px]">
          {t.block4P2}
        </p>

      </div>
    </div>

  </div>
</section>

        {/* Block 5  */}
<section className="relative py-20 lg:py-24">

{/* BACKGROUND */}
<div className="absolute inset-0">
  <div className="w-full h-full relative overflow-hidden rounded-xl">
    <AboutValidatedImage
      src="/images/trading/ETF.JPG"
      alt=""
      className="h-full w-full"
      imgClassName="h-full w-full object-cover brightness-[0.82] contrast-[1.1] saturate-[0.9]"
    />
    <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/25 to-transparent" />
    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
  </div>
</div>

{/* CONTENT */}
<div className={`relative z-10 ${CONTAINER_CLASS}`}>

  <div className="grid lg:grid-cols-2 gap-12 items-center">

    {/* LEFT  */}
    <div className="max-w-md text-white">

      <div className="flex items-center gap-2 mb-5">
        <span className="h-[3px] w-[3px] rounded-full bg-white/70" />
        <span className="text-[10px] uppercase tracking-[0.32em] text-white/60">{ui.structuralStandard}</span>
      </div>

      <h2 className="text-[28px] sm:text-[32px] font-medium leading-[1.3] mb-6">{t.block5Heading}</h2>

      <p className="text-[16px] leading-[1.7] text-white/85">{t.block5P1}</p>

    </div>

    {/* RIGHT — glass card */}
    <div
      className="
        max-w-md ml-auto
        rounded-2xl
        border border-white/40
        bg-white/80
        backdrop-blur-md
        shadow-[0_20px_60px_rgba(0,0,0,0.12)]
        p-8 md:p-10
      "
    >

      <p className="text-[16px] leading-[1.7] text-[#1f2933]/80 mb-6">
        {t.block5P2}
      </p>

      <div className="h-px w-12 bg-primary/40" />

    </div>

  </div>

</div>
</section>

      </div>

      {/* CTA — same glass shell as AboutUsPage */}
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
    </section>
  );
}

function getCurrencies(language: Language): StocksEtfT {
  const t = translations[language] as unknown as { currenciesPage?: StocksEtfT };
  return t.currenciesPage ?? (translations.en as unknown as { currenciesPage: StocksEtfT }).currenciesPage;
}

const CURRENCIES_INTRO_BLOCK_IMAGE = '/images/trading/intro-block-currencies-1.webp';

/** Rich content for currencies slug. */
function CurrenciesContent({ language, onStartTradingClick }: { language: Language; onStartTradingClick?: () => void }) {
  const t = getCurrencies(language);
  const ui = getTradeInstrumentPageUi(language);
  const tNav = (translations[language] as { nav?: { startTrading?: string } }).nav;

  const features = [
    { title: t.feature1Title, body: t.feature1Body, icon: '/icons/core-network.svg' },
    { title: t.feature2Title, body: t.feature2Body, icon: '/icons/core-reporting.svg' },
    { title: t.feature3Title, body: t.feature3Body, icon: '/icons/core-transparent.svg' },
    { title: t.feature4Title, body: t.feature4Body, icon: '/icons/core-api.svg' },
  ];

  return (
    <>
      <section className="bg-gray-50">
        <div className={`${PAGE_CONTENT_MAX_CLASS} space-y-12 pb-10 pt-10 lg:pb-14 lg:pt-12`}>

          {/* Block 1 — intro + visual (Currencies: G10 Majors focus) */}
          <div className="relative flex flex-col gap-10 sm:gap-12 lg:flex-row lg:items-center lg:gap-12 xl:gap-20 container mx-auto px-4 md:px-6">
  <div className="relative min-w-0 flex-1 lg:max-w-[720px] z-10">
    <div className="pointer-events-none absolute inset-0 left-0 rounded-xl bg-gradient-to-r from-primary/[0.035] via-primary/[0.02] to-transparent" />
    <div className="relative space-y-7 px-2 md:px-4 py-2">
      <p className="text-[19px] sm:text-[20px] leading-[1.65] text-[#1f2933]/70 font-light tracking-[-0.01em]">
        {(() => {
          const parts = t.introP1.split(' \u2014 ');
          if (parts.length < 2) return t.introP1;
          const [lead, ...rest] = parts;
          return (<><span className="font-medium text-[#1f2933]">{lead}</span>{' \u2014 '}{rest.join(' \u2014 ')}</>);
        })()}
      </p>
      <p className="text-[15.5px] sm:text-[16.5px] leading-[1.7] text-muted-foreground max-w-[620px]">{t.introP2}</p>
      <div className="pt-2"><div className="h-px w-20 bg-gradient-to-r from-primary/40 to-transparent" /></div>
    </div>
  </div>

  <div className="relative w-full max-w-full shrink-0 self-center sm:max-w-[500px] lg:w-[min(100%,min(42vw,440px))] lg:max-w-none lg:self-start xl:w-[min(100%,min(42vw,500px))]">
    <div
      className="pointer-events-none absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.07] blur-[100px]"
      aria-hidden
    />

    <div className="relative z-[1] overflow-hidden rounded-[2.5rem] border border-white/40 bg-white/[0.03] backdrop-blur-[4px] p-4 sm:p-6 shadow-[0_30px_60px_rgba(0,0,0,0.04)] transition-all duration-700 hover:scale-[1.02]">
      <div className="absolute -inset-px rounded-[2.5rem] bg-gradient-to-br from-white/25 via-transparent to-transparent opacity-60 pointer-events-none z-[1]" />
      
      <div className="relative z-[2]">
        <AboutValidatedImage
          src={CURRENCIES_INTRO_BLOCK_IMAGE}
          alt=""
          aspectClassName="aspect-[1168/896] h-auto w-full"
          className="!bg-transparent shadow-none border-none ring-0 overflow-visible"
          imgClassName="object-contain object-center scale-110 lg:scale-[1.15] contrast-[1.1] brightness-[1.03] drop-shadow-[0_20px_40px_rgba(0,0,0,0.07)] transition-transform duration-1000 ease-out hover:scale-[1.2]"
        />
      </div>
    </div>
  </div>
</div>

          {/* Block 2 — editorial 2-col */}
          <section className="relative py-14 md:py-16">
            <div className="absolute inset-0 bg-gray-50/70" />
            <div className="relative grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-12 items-start">
              <div className="space-y-5 lg:sticky lg:top-24 h-fit">
                <div className="flex items-center gap-2">
                  <span className="h-[3px] w-[3px] rounded-full bg-primary/70" />
                  <span className="text-[11px] tracking-[0.2em] uppercase text-muted-foreground/60">{ui.marketInsight}</span>
                </div>
                <h2 className="text-[22px] sm:text-[24px] font-medium leading-tight text-[#1f2933] tracking-[-0.01em]">{t.block2Heading}</h2>
                <div className="h-px w-12 bg-gradient-to-r from-primary/50 to-transparent" />
              </div>
              <div className="max-w-[640px] space-y-6">
                <p className="text-[16px] leading-[1.75] text-[#1f2933]/85">{t.block2P1}</p>
                <p className="text-[15.5px] leading-[1.7] text-muted-foreground">{t.block2P2}</p>
              </div>
            </div>
          </section>

          {/* Block 3 — feature cards */}
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {features.map((f) => (
              <TradeInstrumentFeatureTile key={f.title} title={f.title} body={f.body} icon={f.icon} />
            ))}
          </div>

          {/* Block 4 — editorial quote split */}
          <section className="py-24 bg-white">
            <div className={`${PAGE_CONTENT_MAX_CLASS} grid lg:grid-cols-[1fr_1.4fr] gap-16`}>
              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <span className="h-[4px] w-[4px] rounded-full bg-primary" />
                  <span className="text-[11px] tracking-[0.25em] uppercase text-muted-foreground/60">{ui.marketPerspective}</span>
                </div>
                <h2 className="text-[26px] sm:text-[30px] font-medium leading-[1.2] tracking-[-0.01em] text-[#1f2933] max-w-[420px]">{t.block4Heading}</h2>
                <div className="h-px w-16 bg-gradient-to-r from-primary/60 to-transparent" />
              </div>
              <div className="relative">
                <div className="absolute inset-0 -inset-y-6 rounded-2xl bg-gradient-to-br from-primary/[0.04] to-transparent" />
                <div className="relative space-y-6 px-6 py-6">
                  <p className="text-[18px] leading-[1.7] text-[#1f2933]/90 font-light italic">"{t.block4P1}"</p>
                  <p className="text-[15.5px] leading-[1.75] text-muted-foreground max-w-[620px]">{t.block4P2}</p>
                </div>
              </div>
            </div>
          </section>
          {/* Block 5 — image background */}
      <section className="relative py-20 lg:py-24">
        <div className="absolute inset-0">
          <div className="w-full h-full relative overflow-hidden rounded-xl">
            <AboutValidatedImage
              src="/images/trading/currencies-block5-global-finance-flow.webp"
              alt=""
              className="h-full w-full"
              imgClassName="h-full w-full object-cover brightness-[0.82] contrast-[1.1] saturate-[0.9]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/25 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
          </div>
        </div>
        <div className={`relative z-10 ${CONTAINER_CLASS}`}>
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="max-w-md text-white">
              <div className="flex items-center gap-2 mb-5">
                <span className="h-[3px] w-[3px] rounded-full bg-white/70" />
                <span className="text-[10px] uppercase tracking-[0.32em] text-white/60">{ui.structuralStandard}</span>
              </div>
              <h2 className="text-[28px] sm:text-[32px] font-medium leading-[1.3] mb-6">{t.block5Heading}</h2>
              <p className="text-[16px] leading-[1.7] text-white/85">{t.block5P1}</p>
            </div>
            <div className="max-w-md ml-auto rounded-2xl border border-white/40 bg-white/80 backdrop-blur-md shadow-[0_20px_60px_rgba(0,0,0,0.12)] p-8 md:p-10">
              <p className="text-[16px] leading-[1.7] text-[#1f2933]/80 mb-6">{t.block5P2}</p>
              <div className="h-px w-12 bg-primary/40" />
            </div>
          </div>
        </div>
      </section>

        </div>
      </section>

      

      {/* CTA */}
      <section className="about-section-py-md relative overflow-hidden bg-[#061c18]">
        <div className="about-bg-cta-glow-wrap"><div className="about-bg-cta-glow-blob" /></div>
        <div className={`${CONTAINER_CLASS} relative z-10`}>
          <div className="about-glass-cta-shell">
            <div className="about-glass-cta-highlight" />
            <div className="relative z-10 text-center">
              <h2 className="about-cta-heading whitespace-pre-line">{t.ctaHeading}</h2>
              <div className="mt-6 flex justify-center md:mt-8">
                <button type="button" onClick={onStartTradingClick} className={cn('hero-cta hero-cta-primary hero-reveal group btn-hero-primary', '!shadow-none hover:!bg-primary-active hover:!shadow-[0_14px_32px_rgba(0,0,0,0.34)]', 'motion-reduce:!animate-none motion-reduce:!opacity-100 motion-reduce:!translate-y-0')}>
                  <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">{t.ctaButton ?? tNav?.startTrading ?? 'Start Trading'}</span>
                  <span className="btn-chevron-wrap btn-chevron-wrap-5">
                    <svg className="h-5 w-5 btn-chevron-reveal" aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg>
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

type MetalsT = {
  heroDescription: string;
  introHeading: string;
  introP1: string;
  introP2: string;
  feature1Title: string; feature1Body: string;
  feature2Title: string; feature2Body: string;
  feature3Title: string; feature3Body: string;
  feature4Title: string; feature4Body: string;
  block3Heading: string;
  block3P1: string;
  block3P2: string;
  block4Heading: string;
  block4P1: string;
  block4P2: string;
  ctaHeading: string;
  ctaButton: string;
};

function getMetals(language: Language): MetalsT {
  const t = translations[language] as unknown as { metalsPage?: MetalsT };
  return t.metalsPage ?? (translations.en as unknown as { metalsPage: MetalsT }).metalsPage;
}

const METALS_INTRO_BLOCK_IMAGE = '/images/trading/mettals-1.webp';

/** Rich content for metals slug. */
function MetalsContent({ language, onStartTradingClick }: { language: Language; onStartTradingClick?: () => void }) {
  const t = getMetals(language);
  const ui = getTradeInstrumentPageUi(language);
  const tNav = (translations[language] as { nav?: { startTrading?: string } }).nav;

  const features = [
    { title: t.feature1Title, body: t.feature1Body, icon: '/icons/core-asset-diviersification.svg' },
    { title: t.feature2Title, body: t.feature2Body, icon: '/icons/core-service.svg' },
    { title: t.feature3Title, body: t.feature3Body, icon: '/icons/core-reporting.svg' },
    { title: t.feature4Title, body: t.feature4Body, icon: '/icons/core-network.svg' },
  ];

  return (
    <>
      <section className="bg-gray-50">
        <div className={`${PAGE_CONTENT_MAX_CLASS} space-y-12 pb-10 pt-10 lg:pb-14 lg:pt-12`}>

          {/* Block 1 — intro with heading + visual (aligned with currencies / crypto intro) */}
          <div className="relative flex flex-col gap-8 sm:gap-10 lg:flex-row lg:items-start lg:gap-10 xl:gap-12">
  <div className="relative min-w-0 flex-1 lg:max-w-[760px]">
    <div className="pointer-events-none absolute inset-0 left-0 rounded-xl bg-gradient-to-r from-primary/[0.035] via-primary/[0.02] to-transparent" />
    <div className="relative space-y-7 px-2 md:px-4 py-2">
      <div className="flex items-center gap-2">
        <span className="h-[3px] w-[3px] rounded-full bg-primary/70" />
        <span className="text-[11px] tracking-[0.2em] uppercase text-muted-foreground/60">{ui.marketStructure}</span>
      </div>
      <h2 className="text-[22px] sm:text-[26px] font-medium leading-[1.25] tracking-[-0.01em] text-[#1f2933]">{t.introHeading}</h2>
      <p className="text-[19px] sm:text-[20px] leading-[1.65] text-[#1f2933]/70 font-light tracking-[-0.01em]">
        {(() => {
          const parts = t.introP1.split(' \u2014 ');
          if (parts.length < 2) return t.introP1;
          const [lead, ...rest] = parts;
          return (<><span className="font-medium text-[#1f2933]">{lead}</span>{' \u2014 '}{rest.join(' \u2014 ')}</>);
        })()}
      </p>
      <p className="text-[15.5px] sm:text-[16.5px] leading-[1.7] text-muted-foreground max-w-[620px]">{t.introP2}</p>
      <div className="pt-2"><div className="h-px w-20 bg-gradient-to-r from-primary/40 to-transparent" /></div>
    </div>
  </div>

  <div className="relative w-full max-w-full shrink-0 self-center sm:max-w-[500px] lg:w-[min(100%,min(42vw,440px))] lg:max-w-none lg:self-start xl:w-[min(100%,min(42vw,500px))]">
    <div
      className="pointer-events-none absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.07] blur-[100px]"
      aria-hidden
    />

    <div className="relative z-[1] overflow-hidden rounded-[2.5rem] border border-white/40 bg-white/[0.03] backdrop-blur-[4px] p-4 sm:p-6 shadow-[0_30px_60px_rgba(0,0,0,0.04)] transition-all duration-700 hover:scale-[1.02]">
      <div className="absolute -inset-px rounded-[2.5rem] bg-gradient-to-br from-white/25 via-transparent to-transparent opacity-60 pointer-events-none z-[1]" />
      
      <div className="relative z-[2]">
        <AboutValidatedImage
          src={METALS_INTRO_BLOCK_IMAGE}
          alt=""
          aspectClassName="aspect-[1152/896] h-auto w-full"
          className="!bg-transparent shadow-none border-none ring-0 overflow-visible"
          imgClassName="object-contain object-center scale-110 lg:scale-[1.15] contrast-[1.08] brightness-[1.02] drop-shadow-[0_20px_40px_rgba(0,0,0,0.07)] transition-transform duration-1000 ease-out hover:scale-[1.2]"
        />
      </div>
    </div>
  </div>
</div>

          {/* Feature cards */}
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {features.map((f) => (
              <TradeInstrumentFeatureTile key={f.title} title={f.title} body={f.body} icon={f.icon} />
            ))}
          </div>

          {/* Block 3 — editorial 2-col */}
          <section className="relative py-14 md:py-16">
            <div className="absolute inset-0 bg-gray-50/70" />
            <div className="relative grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-12 items-start">
              <div className="space-y-5 lg:sticky lg:top-24 h-fit">
                <div className="flex items-center gap-2">
                  <span className="h-[3px] w-[3px] rounded-full bg-primary/70" />
                  <span className="text-[11px] tracking-[0.2em] uppercase text-muted-foreground/60">{ui.marketContext}</span>
                </div>
                <h2 className="text-[22px] sm:text-[24px] font-medium leading-tight text-[#1f2933] tracking-[-0.01em]">{t.block3Heading}</h2>
                <div className="h-px w-12 bg-gradient-to-r from-primary/50 to-transparent" />
              </div>
              <div className="max-w-[640px] space-y-6">
                <p className="text-[16px] leading-[1.75] text-[#1f2933]/85">{t.block3P1}</p>
                <p className="text-[15.5px] leading-[1.7] text-muted-foreground">{t.block3P2}</p>
              </div>
            </div>
          </section>

          {/* Block 4 — image background (closing editorial section) */}
      <section className="relative py-20 lg:py-24">
        <div className="absolute inset-0">
          <div className="w-full h-full relative overflow-hidden rounded-xl">
            <AboutValidatedImage
              src="/images/trading/metals-b4.webp"
              alt=""
              className="h-full w-full"
              imgClassName="h-full w-full object-cover brightness-[0.82] contrast-[1.1] saturate-[0.9]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/25 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
          </div>
        </div>
        <div className={`relative z-10 ${CONTAINER_CLASS}`}>
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="max-w-md text-white">
              <div className="flex items-center gap-2 mb-5">
                <span className="h-[3px] w-[3px] rounded-full bg-white/70" />
                <span className="text-[10px] uppercase tracking-[0.32em] text-white/60">{ui.structuralStandard}</span>
              </div>
              <h2 className="text-[28px] sm:text-[32px] font-medium leading-[1.3] mb-6">{t.block4Heading}</h2>
              <p className="text-[16px] leading-[1.7] text-white/85">{t.block4P1}</p>
            </div>
            <div className="max-w-md ml-auto rounded-2xl border border-white/40 bg-white/80 backdrop-blur-md shadow-[0_20px_60px_rgba(0,0,0,0.12)] p-8 md:p-10">
              <p className="text-[16px] leading-[1.7] text-[#1f2933]/80 mb-6">{t.block4P2}</p>
              <div className="h-px w-12 bg-primary/40" />
            </div>
          </div>
        </div>
      </section>

        </div>
      </section>

      

      {/* CTA */}
      <section className="about-section-py-md relative overflow-hidden bg-[#061c18]">
        <div className="about-bg-cta-glow-wrap"><div className="about-bg-cta-glow-blob" /></div>
        <div className={`${CONTAINER_CLASS} relative z-10`}>
          <div className="about-glass-cta-shell">
            <div className="about-glass-cta-highlight" />
            <div className="relative z-10 text-center">
              <h2 className="about-cta-heading whitespace-pre-line">{t.ctaHeading}</h2>
              <div className="mt-6 flex justify-center md:mt-8">
                <button type="button" onClick={onStartTradingClick} className={cn('hero-cta hero-cta-primary hero-reveal group btn-hero-primary', '!shadow-none hover:!bg-primary-active hover:!shadow-[0_14px_32px_rgba(0,0,0,0.34)]', 'motion-reduce:!animate-none motion-reduce:!opacity-100 motion-reduce:!translate-y-0')}>
                  <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">{t.ctaButton ?? tNav?.startTrading ?? 'Start Trading'}</span>
                  <span className="btn-chevron-wrap btn-chevron-wrap-5">
                    <svg className="h-5 w-5 btn-chevron-reveal" aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg>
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

type IndicesT = {
  heroDescription: string;
  introP1: string; introP2: string;
  block2Heading: string; block2P1: string; block2P2: string;
  feature1Title: string; feature1Body: string;
  feature2Title: string; feature2Body: string;
  feature3Title: string; feature3Body: string;
  feature4Title: string; feature4Body: string;
  block4Heading: string; block4P1: string; block4P2: string;
  block5Heading: string; block5P1: string; block5P2: string;
  block6Heading: string; block6P1: string; block6P2: string;
  card1Title: string; card1Body: string;
  card2Title: string; card2Body: string;
  card3Title: string; card3Body: string;
  card4Title: string; card4Body: string;
  ctaHeading: string; ctaButton: string;
};

function getIndices(language: Language): IndicesT {
  const t = translations[language] as unknown as { indicesPage?: IndicesT };
  return t.indicesPage ?? (translations.en as unknown as { indicesPage: IndicesT }).indicesPage;
}

const INDICES_INTRO_BLOCK_IMAGE = '/images/trading/intro-block-indices.webp';

/** Rich content for indices slug. */
function IndicesContent({ language, onStartTradingClick }: { language: Language; onStartTradingClick?: () => void }) {
  const t = getIndices(language);
  const ui = getTradeInstrumentPageUi(language);
  const tNav = (translations[language] as { nav?: { startTrading?: string } }).nav;

  const features = [
    { title: t.feature1Title, body: t.feature1Body, icon: '/icons/core-network.svg' },
    { title: t.feature2Title, body: t.feature2Body, icon: '/icons/core-transparent.svg' },
    { title: t.feature3Title, body: t.feature3Body, icon: '/icons/core-reporting.svg' },
    { title: t.feature4Title, body: t.feature4Body, icon: '/icons/core-api.svg' },
  ];

  const cards = [
    { title: t.card1Title, body: t.card1Body, icon: '/icons/core-network.svg' },
    { title: t.card2Title, body: t.card2Body, icon: '/icons/core-reporting.svg' },
    { title: t.card3Title, body: t.card3Body, icon: '/icons/core-transparent.svg' },
    { title: t.card4Title, body: t.card4Body, icon: '/icons/core-api.svg' },
  ];

  return (
    <>
      <section className="bg-gray-50">
        <div className={`${PAGE_CONTENT_MAX_CLASS} space-y-12 pb-10 pt-10 lg:pb-14 lg:pt-12`}>

          {/* Block 1 — intro + visual (Original text styles + Integrated visual) */}
          <div className="relative flex flex-col gap-8 sm:gap-10 lg:flex-row lg:items-start lg:gap-10 xl:gap-12">
  <div className="relative min-w-0 flex-1 lg:max-w-[760px]">
    <div className="pointer-events-none absolute inset-0 left-0 rounded-xl bg-gradient-to-r from-primary/[0.035] via-primary/[0.02] to-transparent" />
    <div className="relative space-y-7 px-2 md:px-4 py-2">
      <p className="text-[19px] sm:text-[20px] leading-[1.65] text-[#1f2933]/70 font-light tracking-[-0.01em]">
        {(() => {
          const parts = t.introP1.split(' \u2014 ');
          if (parts.length < 2) return t.introP1;
          const [lead, ...rest] = parts;
          return (
            <>
              <span className="font-medium text-[#1f2933]">{lead}</span>
              {' \u2014 '}
              {rest.join(' \u2014 ')}
            </>
          );
        })()}
      </p>
      <p className="text-[15.5px] sm:text-[16.5px] leading-[1.7] text-muted-foreground max-w-[620px]">
        {t.introP2}
      </p>
      <div className="pt-2">
        <div className="h-px w-20 bg-gradient-to-r from-primary/40 to-transparent" />
      </div>
    </div>
  </div>

  <div className="relative w-full max-w-full shrink-0 self-center sm:max-w-[500px] lg:w-[min(100%,min(42vw,440px))] lg:max-w-none lg:self-start xl:w-[min(100%,min(42vw,500px))]">
    <div
      className="pointer-events-none absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.07] blur-[100px]"
      aria-hidden
    />

    <div className="relative z-[1] overflow-hidden rounded-[2.5rem] border border-white/40 bg-white/[0.03] backdrop-blur-[4px] p-4 sm:p-6 shadow-[0_30px_60px_rgba(0,0,0,0.04)] transition-all duration-700 hover:scale-[1.02]">
      <div className="absolute -inset-px rounded-[2.5rem] bg-gradient-to-br from-white/25 via-transparent to-transparent opacity-60 pointer-events-none z-[1]" />
      
      <div className="relative z-[2]">
        <AboutValidatedImage
          src={INDICES_INTRO_BLOCK_IMAGE}
          alt=""
          aspectClassName="aspect-[1168/896] h-auto w-full"
          className="!bg-transparent shadow-none border-none ring-0 overflow-visible"
          imgClassName="object-contain object-center scale-110 lg:scale-[1.15] contrast-[1.1] brightness-[1.02] drop-shadow-[0_20px_40px_rgba(0,0,0,0.07)] transition-transform duration-1000 ease-out hover:scale-[1.2]"
        />
      </div>
    </div>
  </div>
</div>

          {/* Block 2 — editorial 2-col */}
<section className="relative py-16 md:py-20 bg-white overflow-hidden">

  <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none" 
       style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h40v1H0zM0 0v40h1V0z' fill='%2303594A' fill-rule='evenodd'/%3E%3C/svg%3E")` }} 
  />

  <div className={`${PAGE_CONTENT_MAX_CLASS} relative z-10 grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-16 items-start`}>
    <div className="space-y-6 lg:sticky lg:top-32">
      <div className="flex items-center gap-2">
        <span className="h-[1px] w-8 bg-primary/40" />
        <span className="text-[10px] tracking-[0.3em] uppercase text-primary/60 font-semibold">{ui.marketInsight}</span>
      </div>
      <h2 className="font-heading text-[24px] md:text-[28px] font-light leading-tight text-[#1f2933] tracking-tight">
        {t.block2Heading}
      </h2>
    </div>
    
    <div className="max-w-[600px] space-y-8 border-l border-black/[0.03] pl-10">
      <p className="text-[17px] leading-relaxed text-[#1f2933]/90 font-medium italic">
        {t.block2P1}
      </p>
      <p className="text-[15.5px] leading-relaxed text-muted-foreground font-light">
        {t.block2P2}
      </p>
    </div>
  </div>
</section>

          {/* Feature cards */}
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {features.map((f) => (
              <TradeInstrumentFeatureTile key={f.title} title={f.title} body={f.body} icon={f.icon} />
            ))}
          </div>

          {/* Block 4 — editorial quote split */}
          <section className="py-24 bg-white">
            <div className={`${PAGE_CONTENT_MAX_CLASS} grid lg:grid-cols-[1fr_1.4fr] gap-16`}>
              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <span className="h-[4px] w-[4px] rounded-full bg-primary" />
                  <span className="text-[11px] tracking-[0.25em] uppercase text-muted-foreground/60">{ui.marketPerspective}</span>
                </div>
                <h2 className="text-[26px] sm:text-[30px] font-medium leading-[1.2] tracking-[-0.01em] text-[#1f2933] max-w-[420px]">{t.block4Heading}</h2>
                <div className="h-px w-16 bg-gradient-to-r from-primary/60 to-transparent" />
              </div>
              <div className="relative">
                <div className="absolute inset-0 -inset-y-6 rounded-2xl bg-gradient-to-br from-primary/[0.04] to-transparent" />
                <div className="relative space-y-6 px-6 py-6">
                  <p className="text-[18px] leading-[1.7] text-[#1f2933]/90 font-light italic">"{t.block4P1}"</p>
                  <p className="text-[15.5px] leading-[1.75] text-muted-foreground max-w-[620px]">{t.block4P2}</p>
                </div>
              </div>
            </div>
          </section>
          {/* Block 5 — metals (enhanced typography) */}
<section className="relative py-20 lg:py-24">

{/* BACKGROUND */}
<div className="absolute inset-0">
  <div className="w-full h-full relative overflow-hidden rounded-xl">
    <AboutValidatedImage
      src="/images/liquidity-page/liquidity-why.webp"
      alt=""
      className="h-full w-full"
      imgClassName="h-full w-full object-cover brightness-[0.82] contrast-[1.1] saturate-[0.9]"
    />
    <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/25 to-transparent" />
    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
  </div>
</div>

{/* CONTENT */}
<div className={`relative z-10 ${CONTAINER_CLASS}`}>
  <div className="grid lg:grid-cols-2 gap-14 items-center">

    {/* LEFT */}
    <div className="max-w-md text-white">

      {/* label */}
      <div className="flex items-center gap-2 mb-6">
        <span className="h-[4px] w-[4px] rounded-full bg-white/80" />
        <span className="text-[10.5px] uppercase tracking-[0.38em] text-white/60 font-medium">{ui.structuralStandard}</span>
      </div>

      {/* Heading — stronger weight */}
      <h2
        className="
          text-[32px] sm:text-[38px]
          font-medium
          leading-[1.15]
          tracking-[-0.02em]
          text-white
          mb-6
        "
      >
        {t.block5Heading}
      </h2>

      {/* divider */}
      <div className="mb-6 h-px w-20 bg-gradient-to-r from-white/70 via-white/30 to-transparent" />

      {/* paragraph */}
      <p
        className="
          text-[17px]
          leading-[1.75]
          text-white/85
          font-light
        "
      >
        {t.block5P1}
      </p>

    </div>

    {/* RIGHT — glass card */}
    <div
      className="
        max-w-md ml-auto
        rounded-2xl
        border border-white/30
        bg-white/75
        backdrop-blur-xl
        shadow-[0_25px_80px_rgba(0,0,0,0.2)]
        p-9 md:p-11
      "
    >

      {/* stronger paragraph */}
      <p
        className="
          text-[17.5px]
          leading-[1.85]
          text-[#1f2933]/90
          font-light
          mb-6
        "
      >
        {t.block5P2}
      </p>

      {/* metallic divider */}
      <div className="h-px w-16 bg-gradient-to-r from-primary via-primary/40 to-transparent" />

    </div>

  </div>
</div>
</section>
      {/* Block 6 — summary section with mini-cards */}
<section className="bg-[#FAFAF9] py-20 lg:py-24 border-t border-black/[0.03]">
  <div className={`${PAGE_CONTENT_MAX_CLASS} space-y-16`}>
    
    {/* Text content with improved hierarchy */}
    <div className="max-w-[720px] space-y-6">
      <h2 className="font-heading text-[26px] sm:text-[32px] font-light leading-[1.15] tracking-[-0.02em] text-[#1f2933]">
        {t.block6Heading}
      </h2>
      
      <div className="space-y-5">
        <p className="text-[17px] md:text-[18px] leading-[1.6] text-[#1f2933]/90 font-medium">
          {t.block6P1}
        </p>
        
        <div className="h-px w-12 bg-primary/20" /> {/* Soft divider between lead and supporting copy */}
        
        <p className="text-[15px] md:text-[16px] leading-[1.7] text-[#1f2933]/50 font-light">
          {t.block6P2}
        </p>
      </div>
    </div>

    {/* Block 6 — Cards section (same tile shell as feature grid) */}
<div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
  {cards.map((c) => (
    <TradeInstrumentFeatureTile key={c.title} title={c.title} body={c.body} icon={c.icon} />
  ))}
</div>
  </div>
</section>

        </div>
      </section>

      

      

      {/* CTA */}
      <section className="about-section-py-md relative overflow-hidden bg-[#061c18]">
        <div className="about-bg-cta-glow-wrap"><div className="about-bg-cta-glow-blob" /></div>
        <div className={`${CONTAINER_CLASS} relative z-10`}>
          <div className="about-glass-cta-shell">
            <div className="about-glass-cta-highlight" />
            <div className="relative z-10 text-center">
              <h2 className="about-cta-heading whitespace-pre-line">{t.ctaHeading}</h2>
              <div className="mt-6 flex justify-center md:mt-8">
                <button type="button" onClick={onStartTradingClick} className={cn('hero-cta hero-cta-primary hero-reveal group btn-hero-primary', '!shadow-none hover:!bg-primary-active hover:!shadow-[0_14px_32px_rgba(0,0,0,0.34)]', 'motion-reduce:!animate-none motion-reduce:!opacity-100 motion-reduce:!translate-y-0')}>
                  <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">{t.ctaButton ?? tNav?.startTrading ?? 'Start Trading'}</span>
                  <span className="btn-chevron-wrap btn-chevron-wrap-5">
                    <svg className="h-5 w-5 btn-chevron-reveal" aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg>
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

type CryptoT = {
  heroDescription: string;
  introP1: string; introP2: string;
  block2Heading: string; block2P1: string; block2P2: string;
  feature1Title: string; feature1Body: string;
  feature2Title: string; feature2Body: string;
  feature3Title: string; feature3Body: string;
  feature4Title: string; feature4Body: string;
  block4Heading: string; block4P1: string; block4P2: string;
  block5Heading: string; block5P1: string; block5P2: string;
  ctaHeading: string; ctaButton: string;
};

function getCrypto(language: Language): CryptoT {
  const t = translations[language] as unknown as { cryptoPage?: CryptoT };
  return t.cryptoPage ?? (translations.en as unknown as { cryptoPage: CryptoT }).cryptoPage;
}

const CRYPTO_INTRO_GLOBE_WEBP = '/images/trading/intro-block-1.webp';

/** Rich content for crypto slug. */
function CryptoContent({ language, onStartTradingClick }: { language: Language; onStartTradingClick?: () => void }) {
  const t = getCrypto(language);
  const ui = getTradeInstrumentPageUi(language);
  const tNav = (translations[language] as { nav?: { startTrading?: string } }).nav;

  const features = [
    { title: t.feature1Title, body: t.feature1Body, icon: '/icons/core-proprietary-tech.svg' },
    { title: t.feature2Title, body: t.feature2Body, icon: '/icons/core-api.svg' },
    { title: t.feature3Title, body: t.feature3Body, icon: '/icons/core-network.svg' },
    { title: t.feature4Title, body: t.feature4Body, icon: '/icons/core-service.svg' },
  ];

  return (
    <>
      <section className="bg-gray-50">
        <div className={`${PAGE_CONTENT_MAX_CLASS} space-y-12 pb-10 pt-10 lg:pb-14 lg:pt-12`}>

          {/* Block 1 — intro + visual (layout + image shell match indices 784–827) */}
          <div className="relative flex flex-col gap-8 sm:gap-10 lg:flex-row lg:items-start lg:gap-10 xl:gap-12">
  <div className="relative min-w-0 flex-1 lg:max-w-[760px]">
    <div className="pointer-events-none absolute inset-0 left-0 rounded-xl bg-gradient-to-r from-primary/[0.035] via-primary/[0.02] to-transparent" />
    <div className="relative space-y-7 px-2 md:px-4 py-2">
      <p className="text-[19px] sm:text-[20px] leading-[1.65] text-[#1f2933]/70 font-light tracking-[-0.01em]">
        {(() => {
          const parts = t.introP1.split(' \u2014 ');
          if (parts.length < 2) return t.introP1;
          const [lead, ...rest] = parts;
          return (
            <>
              <span className="font-medium text-[#1f2933]">{lead}</span>
              {' \u2014 '}
              {rest.join(' \u2014 ')}
            </>
          );
        })()}
      </p>
      <p className="text-[15.5px] sm:text-[16.5px] leading-[1.7] text-muted-foreground max-w-[620px]">
        {t.introP2}
      </p>
      <div className="pt-2">
        <div className="h-px w-20 bg-gradient-to-r from-primary/40 to-transparent" />
      </div>
    </div>
  </div>

  <div className="relative w-full max-w-full shrink-0 self-center sm:max-w-[500px] lg:w-[min(100%,min(42vw,440px))] lg:max-w-none lg:self-start xl:w-[min(100%,min(42vw,500px))]">
    <div
      className="pointer-events-none absolute left-1/2 top-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.08] blur-[100px]"
      aria-hidden
    />

    <div className="relative z-[1] overflow-hidden rounded-[2.5rem] border border-white/40 bg-white/[0.02] backdrop-blur-[5px] p-4 sm:p-6 shadow-[0_35px_70px_rgba(0,0,0,0.05)] transition-all duration-700 hover:scale-[1.02]">
      <div className="absolute -inset-px rounded-[2.5rem] bg-gradient-to-br from-white/30 via-transparent to-transparent opacity-60 pointer-events-none z-[1]" />
      
      <div className="relative z-[2]">
        <AboutValidatedImage
          src={CRYPTO_INTRO_GLOBE_WEBP}
          alt="Decentralized Network Infrastructure"
          aspectClassName="aspect-[9/7] h-auto w-full"
          className="!bg-transparent shadow-none border-none ring-0 overflow-visible"
          imgClassName="
            object-contain 
            object-center 
            scale-110 
            lg:scale-[1.2]
            mix-blend-multiply
            contrast-[1.12] 
            brightness-[1.02]
            drop-shadow-[0_25px_50px_rgba(0,0,0,0.08)]
            transition-transform duration-1000 ease-out hover:scale-[1.25]
          "
        />
      </div>
    </div>
  </div>
</div>

          {/* Block 2 — editorial 2-col */}
          <section className="relative py-14 md:py-16">
            <div className="absolute inset-0 bg-gray-50/70" />
            <div className="relative grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-12 items-start">
              <div className="space-y-5 lg:sticky lg:top-24 h-fit">
                <div className="flex items-center gap-2">
                  <span className="h-[3px] w-[3px] rounded-full bg-primary/70" />
                  <span className="text-[11px] tracking-[0.2em] uppercase text-muted-foreground/60">{ui.marketInsight}</span>
                </div>
                <h2 className="text-[22px] sm:text-[24px] font-medium leading-tight text-[#1f2933] tracking-[-0.01em]">{t.block2Heading}</h2>
                <div className="h-px w-12 bg-gradient-to-r from-primary/50 to-transparent" />
              </div>
              <div className="max-w-[640px] space-y-6">
                <p className="text-[16px] leading-[1.75] text-[#1f2933]/85">{t.block2P1}</p>
                <p className="text-[15.5px] leading-[1.7] text-muted-foreground">{t.block2P2}</p>
              </div>
            </div>
          </section>

          {/* Feature cards */}
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {features.map((f) => (
              <TradeInstrumentFeatureTile key={f.title} title={f.title} body={f.body} icon={f.icon} />
            ))}
          </div>

          {/* Block 4 — editorial quote split */}
          <section className="py-24 bg-white">
            <div className={`${PAGE_CONTENT_MAX_CLASS} grid lg:grid-cols-[1fr_1.4fr] gap-16`}>
              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <span className="h-[4px] w-[4px] rounded-full bg-primary" />
                  <span className="text-[11px] tracking-[0.25em] uppercase text-muted-foreground/60">{ui.marketPerspective}</span>
                </div>
                <h2 className="text-[26px] sm:text-[30px] font-medium leading-[1.2] tracking-[-0.01em] text-[#1f2933] max-w-[420px]">{t.block4Heading}</h2>
                <div className="h-px w-16 bg-gradient-to-r from-primary/60 to-transparent" />
              </div>
              <div className="relative">
                <div className="absolute inset-0 -inset-y-6 rounded-2xl bg-gradient-to-br from-primary/[0.04] to-transparent" />
                <div className="relative space-y-6 px-6 py-6">
                  <p className="text-[18px] leading-[1.7] text-[#1f2933]/90 font-light italic">"{t.block4P1}"</p>
                  <p className="text-[15.5px] leading-[1.75] text-muted-foreground max-w-[620px]">{t.block4P2}</p>
                </div>
              </div>
            </div>
          </section>

          {/* Block 5 — image background */}
      <section className="relative py-20 lg:py-24">
        <div className="absolute inset-0">
          <div className="w-full h-full relative overflow-hidden rounded-xl">
            <AboutValidatedImage
              src="/images/trading/crypto-b5.webp"
              alt=""
              className="h-full w-full"
              imgClassName="h-full w-full object-cover brightness-[0.82] contrast-[1.1] saturate-[0.9]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/25 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
          </div>
        </div>
        <div className={`relative z-10 ${CONTAINER_CLASS}`}>
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="max-w-md text-white">
              <div className="flex items-center gap-2 mb-5">
                <span className="h-[3px] w-[3px] rounded-full bg-white/70" />
                <span className="text-[10px] uppercase tracking-[0.32em] text-white/60">{ui.structuralStandard}</span>
              </div>
              <h2 className="text-[28px] sm:text-[32px] font-medium leading-[1.3] mb-6">{t.block5Heading}</h2>
              <p className="text-[16px] leading-[1.7] text-white/85">{t.block5P1}</p>
            </div>
            <div className="max-w-md ml-auto rounded-2xl border border-white/40 bg-white/80 backdrop-blur-md shadow-[0_20px_60px_rgba(0,0,0,0.12)] p-8 md:p-10">
              <p className="text-[16px] leading-[1.7] text-[#1f2933]/80 mb-6">{t.block5P2}</p>
              <div className="h-px w-12 bg-primary/40" />
            </div>
          </div>
        </div>
      </section>

        </div>
      </section>

      

      {/* CTA */}
      <section className="about-section-py-md relative overflow-hidden bg-[#061c18]">
        <div className="about-bg-cta-glow-wrap"><div className="about-bg-cta-glow-blob" /></div>
        <div className={`${CONTAINER_CLASS} relative z-10`}>
          <div className="about-glass-cta-shell">
            <div className="about-glass-cta-highlight" />
            <div className="relative z-10 text-center">
              <h2 className="about-cta-heading whitespace-pre-line">{t.ctaHeading}</h2>
              <div className="mt-6 flex justify-center md:mt-8">
                <button type="button" onClick={onStartTradingClick} className={cn('hero-cta hero-cta-primary hero-reveal group btn-hero-primary', '!shadow-none hover:!bg-primary-active hover:!shadow-[0_14px_32px_rgba(0,0,0,0.34)]', 'motion-reduce:!animate-none motion-reduce:!opacity-100 motion-reduce:!translate-y-0')}>
                  <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">{t.ctaButton ?? tNav?.startTrading ?? 'Start Trading'}</span>
                  <span className="btn-chevron-wrap btn-chevron-wrap-5">
                    <svg className="h-5 w-5 btn-chevron-reveal" aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg>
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

/** Instrument page — rich content for stocks-etf, currencies, metals, indices, and crypto; placeholder for all others. */
export function TradeInstrumentPage() {
  const { slug } = useParams<{ slug: string }>();
  const { language, onStartTradingClick } = useOutletContext<OutletCtx>();
  const ft = footerTrading(language);

  if (!isTradeInstrumentSlug(slug)) {
    return <Navigate to="/trade/instruments/stocks-etf" replace />;
  }

  const item = TRADE_INSTRUMENT_NAV.find((i) => i.slug === slug)!;
  const title = ft?.[item.labelKey] ?? slug ?? item.slug;
  const tTrading = (translations[language] as { trading?: { contentBannerDescription?: string } }).trading;

  const isStocksEtf = slug === 'stocks-etf';
  const isCurrencies = slug === 'currencies';
  const isMetals = slug === 'metals';
  const isIndices = slug === 'indices';
  const isCrypto = slug === 'crypto';
  const stocksEtfT = isStocksEtf ? getStocksEtf(language) : null;
  const currenciesT = isCurrencies ? getCurrencies(language) : null;
  const metalsT = isMetals ? getMetals(language) : null;
  const indicesT = isIndices ? getIndices(language) : null;
  const cryptoT = isCrypto ? getCrypto(language) : null;

  return (
    <div className="pt-0">
      <ContentBanner
        language={language}
        background={TRADE_CONTENT_BANNER_BACKGROUND}
        breadcrumbs={<TradeBreadcrumbNav language={language} />}
        title={title}
        description={
          isStocksEtf
            ? (stocksEtfT?.heroDescription ?? tTrading?.contentBannerDescription ?? '')
            : isCurrencies
              ? (currenciesT?.heroDescription ?? tTrading?.contentBannerDescription ?? '')
              : isMetals
                ? (metalsT?.heroDescription ?? tTrading?.contentBannerDescription ?? '')
                : isIndices
                  ? (indicesT?.heroDescription ?? tTrading?.contentBannerDescription ?? '')
                  : isCrypto
                    ? (cryptoT?.heroDescription ?? tTrading?.contentBannerDescription ?? '')
                    : (tTrading?.contentBannerDescription ?? 'Access global markets with professional pricing, deep liquidity, and execution tailored to your strategy.')
        }
      />
      {isStocksEtf ? (
        <StocksEtfContent language={language} onStartTradingClick={onStartTradingClick} />
      ) : isCurrencies ? (
        <CurrenciesContent language={language} onStartTradingClick={onStartTradingClick} />
      ) : isMetals ? (
        <MetalsContent language={language} onStartTradingClick={onStartTradingClick} />
      ) : isIndices ? (
        <IndicesContent language={language} onStartTradingClick={onStartTradingClick} />
      ) : isCrypto ? (
        <CryptoContent language={language} onStartTradingClick={onStartTradingClick} />
      ) : (
        <section className="bg-gray-50">
          <div className={`${PAGE_CONTENT_MAX_CLASS} pb-10 pt-10 lg:pb-14 lg:pt-12`}>
            <p className="mb-6 text-xs font-medium uppercase tracking-widest text-muted-foreground">
              {(translations[language] as { trading?: { instruments?: string } }).trading?.instruments ??
                'Trading instruments'}
            </p>
            <div
              className="flex min-h-[320px] items-center justify-center rounded-lg border border-dashed border-border bg-white/60 px-6 py-16 text-center text-muted-foreground"
              aria-hidden={false}
            >
              <p className="max-w-md text-sm leading-relaxed">
                {(translations[language] as { trading?: { contentPlaceholder?: string } }).trading?.contentPlaceholder ??
                  'Content'}
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
