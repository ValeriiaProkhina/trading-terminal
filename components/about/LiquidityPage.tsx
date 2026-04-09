import type { KeyboardEvent } from 'react';
import type { Language } from '../../App';
import { translations } from '../../translations';
import { CONTAINER_CLASS } from '../../config/layout';
import { Breadcrumb } from '../Breadcrumb';
import { cn } from '../ui/utils';
import { AboutValidatedImage } from './AboutValidatedImage';

export type LiquidityPageProps = {
  language: Language;
  /** Hero «Start Trading» — логін / термінал для залогінених. */
  onStartTradingClick?: () => void;
  /** Кнопка «Open account» внизу — реєстрація (`#register`). */
  onOpenAccountClick?: () => void;
};

/** Block 5 pillars — core-* SVGs aligned with pillar copy (Tier-1 / aggregation / routing / standard) */
const PILLAR_ICON_SRC = [
  '/icons/core-service.svg',
  '/icons/core-network.svg',
  '/icons/core-api.svg',
  '/icons/core-transparent.svg',
] as const;

const TIER1_PROVIDERS = [
  { name: 'Citi',            logo: '/images/liquidity-page/logos/citi-1.svg' },
  { name: 'Bank of America', logo: '/images/liquidity-page/logos/bank-of-america-logo.svg' },
  { name: 'Deutsche Bank',   logo: '/images/liquidity-page/logos/deutsche-bank-1.svg' },
  { name: 'BNP Paribas',     logo: '/images/liquidity-page/logos/bnp-paribas-1.svg' },
  { name: 'Morgan Stanley',  logo: '/images/liquidity-page/logos/morgan-stanley-new.svg' },
  { name: 'Nomura',          logo: '/images/liquidity-page/logos/nomura-holdings-logo.svg' },
] as const;

/**
 * Pillar index → anchor
 * 0 Tier-1 bank liquidity → providers grid
 * 1 Flow aggregation → intro (кілька джерел ліквідності)
 * 2 Routing quality → why / execution quality
 * 3 Professional standard → foundations list (accents)
 */
const LIQUIDITY_PILLAR_SECTION_IDS = [
  'tier1-liquidity',
  'liquidity-intro',
  'execution-quality',
  'liquidity-foundations',
] as const;

export function LiquidityPage({ language, onStartTradingClick, onOpenAccountClick }: LiquidityPageProps) {
  const t = translations[language]?.liquidityPage ?? translations.en.liquidityPage;
  const labels = translations[language]?.aboutLabels ?? translations.en.aboutLabels;
  const menuHome = translations[language]?.nav?.menu?.home ?? 'Home';

  const pillars = [
    { title: t.pillar1Title, body: t.pillar1Body },
    { title: t.pillar2Title, body: t.pillar2Body },
    { title: t.pillar3Title, body: t.pillar3Body },
    { title: t.pillar4Title, body: t.pillar4Body },
  ] as const;

  const accents = [
    { title: t.accent1Title, body: t.accent1Body },
    { title: t.accent2Title, body: t.accent2Body },
    { title: t.accent3Title, body: t.accent3Body },
    { title: t.accent4Title, body: t.accent4Body },
  ] as const;

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;

    const offset = 100;
    const y = el.getBoundingClientRect().top + window.scrollY - offset;

    window.scrollTo({ top: y, behavior: 'smooth' });
  };

  return (
    <main className="min-h-screen bg-white text-foreground">

      {/* ── HERO — layered premium (no harsh white fade) ── */}
<section className="relative overflow-hidden border-b border-black/[0.05]">

{/* Background image */}
<AboutValidatedImage
  src="/images/liquidity-page/liquidity-hero.webp"
  alt=""
  className="absolute inset-0 h-full w-full"
  imgClassName="h-full w-full object-cover object-[20%_center] lg:object-[90%_center]"
/>

{/* ✨ Atmospheric depth (instead of white wash) */}
<div className="pointer-events-none absolute inset-0">
  
  {/* radial light */}
  <div className="
    absolute inset-0
    bg-[radial-gradient(circle_at_20%_40%,rgba(255,255,255,0.75),transparent_55%)]
  " />

  {/* soft left fade */}
  <div className="
    absolute inset-0
    bg-[linear-gradient(to_right,rgba(255,255,255,0.65),transparent_60%)]
  " />
</div>

{/* Content */}
<div
  className={`relative z-10 ${CONTAINER_CLASS} flex min-h-[320px] items-center py-10 lg:min-h-[360px] lg:py-12`}
>
  <div className="max-w-[520px] group/hero relative">
    
    {/* ✨ Glass plane (very subtle, premium separation) */}
    <div className="
      pointer-events-none absolute inset-[-20px]
      rounded-2xl
      bg-white/40
      backdrop-blur-[6px]
      border border-white/40
      shadow-[0_20px_60px_rgba(0,0,0,0.06)]
    " />

    {/* actual content */}
    <div className="relative z-10">
      
      {/* Breadcrumb */}
      <div className="mb-3 [&_*]:!text-black/40 [&_a:hover]:!text-primary">
        <Breadcrumb
          embedded
          ariaLabel={translations[language]?.breadcrumb?.ariaLabel}
          items={[
            { label: menuHome, to: '/' },
            { label: t.breadcrumbAbout },
          ]}
        />
      </div>

      {/* Accent line */}
      <div className="mb-5 relative h-px w-full overflow-hidden">
        <div
          className="
            absolute left-0 top-0 h-full w-24 md:w-32
            bg-gradient-to-r from-primary via-primary/40 to-transparent
            opacity-70
            transition-transform duration-1000
            ease-[cubic-bezier(0.22,1,0.36,1)]
            group-has-[button:hover]/hero:translate-x-[180%]
          "
        />
      </div>

      {/* Title */}
      <h1 className="
        font-heading
        text-[34px] md:text-[42px]
        font-light
        leading-[1.12]
        tracking-[-0.015em]
        text-[#1f2933]
      ">
        {t.heroTitle}
      </h1>

      {/* Text */}
      <div className="mt-4 space-y-3">
        <p className="
          text-[15px]
          font-medium
          text-[#1f2933]/90
        ">
          {t.heroLine1}
        </p>

        <p className="
          text-[14px]
          leading-[1.6]
          text-[#1f2933]/55
        ">
          {t.heroLine2}
        </p>

        <p className="
          text-[14px]
          leading-[1.6]
          text-[#1f2933]/45
        ">
          {t.heroLine3}
        </p>
      </div>

      {/* CTA */}
      {(onStartTradingClick ?? onOpenAccountClick) && (
        <div className="mt-6 md:mt-8">
          <button
            type="button"
            onClick={onStartTradingClick ?? onOpenAccountClick!}
            className={cn(
              'hero-cta hero-cta-primary hero-reveal group btn-hero-primary',
              '!shadow-none hover:!bg-primary-active hover:!shadow-[0_14px_32px_rgba(0,0,0,0.34)]',
              'motion-reduce:!animate-none motion-reduce:!opacity-100 motion-reduce:!translate-y-0',
            )}
          >
            <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">
              {translations[language]?.nav?.startTrading ?? 'Start Trading'}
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
      )}

    </div>
  </div>
</div>
</section>

      {/* ── BLOCK 2: External Liquidity — text left, image right ── */}
      <section
        id="liquidity-intro"
        className={`${CONTAINER_CLASS} about-section-py-lg scroll-mt-[100px]`}
      >
        <div className="about-grid-2col-balanced">
          <div>
            <h2 className="about-heading-intro">{t.introHeading}</h2>
            <p className="about-body-paragraph mt-6">{t.introP1}</p>
            <p className="about-body-paragraph mt-5">{t.introP2}</p>
          </div>
          <div className="relative">
            <AboutValidatedImage
              src="/images/liquidity-page/liquidity-intro.webp"
              alt=""
              aspectClassName="aspect-[4/3] w-full rounded-xl"
              imgClassName="about-image-hover-block2"
            />
            <div className="about-image-mask-intro-mobile" aria-hidden />
            <div className="about-image-mask-intro-desktop" aria-hidden />
          </div>
        </div>
      </section>

    {/* ── BLOCK 3: Why it matters — clean compact premium ── */}
<section
  id="execution-quality"
  className="about-section-py-sm relative scroll-mt-[100px] border-y border-black/[0.03] bg-[#FAFAF9]"
  aria-labelledby="liquidity-why-heading"
>
  {/* subtle grid */}
  <div className="pointer-events-none absolute inset-0 z-0 text-primary/[0.06]" aria-hidden>
    <svg className="h-full w-full">
      <defs>
        <pattern id="liquidityWhyGrid" width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M 48 0 L 0 0 0 48" fill="none" stroke="currentColor" strokeWidth="0.4" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#liquidityWhyGrid)" />
    </svg>
  </div>

  <div className={`relative z-10 ${CONTAINER_CLASS}`}>
    <div className="about-grid-2col-asymmetric">
      <div className="about-sticky-insight">
        <div className="about-insight-divider-v" />

        <div className="about-label-row">
          <span className="about-label-dot" />
          <span className="about-label-text tracking-[0.28em]">{labels.insight}</span>
        </div>

        <h2 id="liquidity-why-heading" className="about-heading-why">
          {t.whyHeading}
        </h2>
      </div>

      <div className="about-content-max-md about-stack-sm">
        <p className="about-prose-statement">{t.whyP1}</p>
        <p className="about-prose-support">{t.whyP2}</p>
      </div>
    </div>
  </div>
</section>

     {/* ── BLOCK 4: Tier-1 Providers ── */}
     <section
       id="tier1-liquidity"
       className="about-section-py-lg relative scroll-mt-[100px] overflow-hidden"
     >
  {/* Background */}
  <div className="absolute inset-0 z-0">
    <AboutValidatedImage
      src="/images/liquidity-page/liquidity-why.webp"
      alt=""
      className="h-full w-full"
      imgClassName="h-full w-full object-cover"
    />
    <div className="absolute inset-0 bg-white/5" />
  </div>

  <div className={`relative z-10 ${CONTAINER_CLASS}`}>
    
    {/* Glass Card */}
    <div className="about-glass-panel-photo">
      
      <div className="about-glass-inner-flex">
        <div className="about-tier1-copy-col">
          <h2 className="about-glass-photo-heading">{t.tier1Heading}</h2>
          <p className="about-glass-photo-lead">{t.tier1P1}</p>
        </div>

        <div className="about-tier1-logo-grid">
          {TIER1_PROVIDERS.map((p) => (
            <div key={p.name} className="group about-logo-tile-photo">
              <img
                src={p.logo}
                alt={p.name}
                className="about-logo-tile-img"
                loading="lazy"
              />
            </div>
          ))}
        </div>

      </div>
    </div>
  </div>
</section>

     {/* ── BLOCK 5: Key Pillars — enhanced depth & geometry ── */}
<section className={`${CONTAINER_CLASS} about-section-py-md`}>
  <div className="about-pillars-grid">
    {pillars.map((item, i) => {
      const iconSrc = PILLAR_ICON_SRC[i] ?? PILLAR_ICON_SRC[0];
      const sectionId = LIQUIDITY_PILLAR_SECTION_IDS[i] ?? LIQUIDITY_PILLAR_SECTION_IDS[0];

      return (
        <article
          key={item.title}
          role="button"
          tabIndex={0}
          className={cn(
            'group about-card-pillar',
            'cursor-pointer hover:ring-1 hover:ring-primary/20',
          )}
          aria-label={item.title}
          onClick={() => scrollToSection(sectionId)}
          onKeyDown={(e: KeyboardEvent) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              scrollToSection(sectionId);
            }
          }}
        >

          <div className="about-card-pillar-layer-base" />

          <div className="about-card-pillar-layer-radial" />

          <div className="about-card-pillar-layer-sheen" />

          {/* content */}
          <div className="relative z-10">

            {/* icon */}
            <div className="about-card-pillar-icon-shell">
              <img src={iconSrc} alt="" className="about-card-pillar-icon-img" loading="lazy" />
            </div>

            <h3 className="about-card-pillar-title">{item.title}</h3>

            <p className="about-card-pillar-body">{item.body}</p>

          </div>
        </article>
      );
    })}
  </div>
</section>

     {/* ── BLOCK 6: Model Core — compact continuation ── */}
<section className="about-section-py-compact border-t border-black/[0.04] bg-[#FAFAF9]">
  <div className={`${CONTAINER_CLASS} about-grid-2col-compact`}>
    <div className="about-image-detail-animate-wrap">
      <AboutValidatedImage
        src="/images/liquidity-page/liquidity-detail.webp"
        alt=""
        aspectClassName="aspect-[5/3] w-full rounded-2xl"
        imgClassName="about-image-hover-detail"
      />

      <div className="about-image-mask-bg-right" aria-hidden />
    </div>

    <div className="about-content-max-sm">
      <div className={cn('about-label-row mb-3 about-motion-fadeup', '[animation-delay:100ms]')}>
        <span className="about-label-dot" />
        <span className="about-label-text tracking-[0.3em]">{labels.infrastructure}</span>
      </div>

      <h2 className={cn('about-heading-detail about-motion-fadeup', '[animation-delay:150ms]')}>
        {t.detail1Heading}
      </h2>

      <p className={cn('about-body-muted-15 mt-5 about-motion-fadeup', '[animation-delay:250ms]')}>{t.detail1P1}</p>

      <p className={cn('about-body-muted-15 mt-3 about-motion-fadeup', '[animation-delay:350ms]')}>{t.detail1P2}</p>
    </div>
  </div>
</section>

      {/* ── BLOCK 7: Quality Support — Editorial Summary (Static Version) ── */}
<section className="about-section-py-editorial relative overflow-hidden border-t border-black/[0.03] bg-white">
  <div className={`${CONTAINER_CLASS}`}>
    <div className="about-content-heading-row">
      <div className="about-label-row-glow">
        <span className="about-label-dot-glow" />
        <span className="about-label-text-bold">{labels.executionQuality}</span>
      </div>
      <h2 className="about-heading-editorial">{t.visionHeading}</h2>
    </div>

    <div className="about-grid-2col-editorial">
      <div className="relative">
        <p className="about-prose-editorial">{t.visionP1}</p>

        <div className="about-divider-h-accent" />
      </div>

      <div className="about-callout-soft">
        <div className="about-callout-soft-bg" />

        <p className="about-prose-pullquote">{t.visionP2}</p>
      </div>

    </div>
  </div>
</section>

    {/* ── BLOCK 8: Execution Model — clean premium ── */}
<section
  id="liquidity-foundations"
  className="about-section-py-editorial relative scroll-mt-[100px] overflow-hidden border-t border-black/[0.03] bg-white"
  aria-labelledby="liquidity-model-heading"
>
  <div className="about-bg-glow-mint-wrap">
    <div className="about-bg-glow-mint-blob" />
  </div>

  <div className={`${CONTAINER_CLASS}`}>
    <div className="about-grid-2col-balanced">
      
      {/* 🔴 LEFT: Image */}
      <div className="relative group">
        <div className="about-image-frame-premium">
          <AboutValidatedImage
            src="/images/liquidity-page/liquidity-execution-model.webp"
            alt=""
            aspectClassName="aspect-[5/3] md:aspect-[16/10] w-full"
            imgClassName="about-image-execution-img"
          />

          <div className="about-image-fade-left-soft" />

          <div className="about-image-highlight-radial" />
        </div>

        <div className="about-frame-glow-blob" />
      </div>

      <div className={cn('about-content-max-md about-stack-lg', 'about-sticky-aside')}>
        <div className="about-stack-md">
          <div className="about-label-row-model">
            <span className="about-label-dot-model" />
            <span className="about-label-text-model">{labels.executionModel}</span>
          </div>

          <h2 id="liquidity-model-heading" className="about-heading-model">
            {t.accentsHeading}
          </h2>
        </div>

        <div className="about-list-accent-wrap">
          <div className="about-divider-v-accent" aria-hidden />

          <ul className="about-list-stack-accent">
          {accents.map((a, i) => {
            const iconSrc = PILLAR_ICON_SRC[i] ?? PILLAR_ICON_SRC[0];

            return (
              <li key={a.title} className="relative">
                <div className="about-row-icon-gap">
                  <img src={iconSrc} alt="" className="about-list-item-icon" loading="lazy" />

                  <div>
                    <h3 className="about-list-item-title">{a.title}</h3>

                    <p className="about-list-item-body">{a.body}</p>
                  </div>
                </div>
              </li>
            );
          })}
          </ul>
        </div>
      </div>
    </div>
  </div>
</section>

     {/* ── FINAL CTA — Refined Compact Premium ── */}
<section className="about-section-py-md relative overflow-hidden bg-[#061c18]">

<div className="about-bg-cta-glow-wrap">
  <div className="about-bg-cta-glow-blob" />
</div>

<div className={`${CONTAINER_CLASS} relative z-10`}>
  
  <div className="about-glass-cta-shell">

    <div className="about-glass-cta-highlight" />

    <div className="relative z-10 text-center">

      <h2 className="about-cta-heading">{t.ctaHeading}</h2>

      {onOpenAccountClick && (
        <div className="mt-6 flex justify-center md:mt-8">
          <button
            type="button"
            onClick={onOpenAccountClick}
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
      )}

    </div>
  </div>
</div>
</section>
    </main>
  );
}
