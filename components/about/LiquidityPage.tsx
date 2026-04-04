import type { Language } from '../../App';
import { translations } from '../../translations';
import { CONTAINER_CLASS } from '../../config/layout';
import { Breadcrumb } from '../Breadcrumb';
import { cn } from '../ui/utils';
import { AboutValidatedImage } from './AboutValidatedImage';

export type LiquidityPageProps = {
  language: Language;
  onOpenAccountClick?: () => void;
};

/** Block 5 pillars — core-* SVGs aligned with pillar copy (Tier-1 / aggregation / routing / standard) */
const PILLAR_ICON_SRC = [
  '/icons/core-service.svg',
  '/icons/core-network.svg',
  '/icons/core-api.svg',
  '/icons/core-transparent.svg',
] as const;

/** Block 8 hero — glass facade / geometric close-up (place file in public/images/liquidity-page/) */
const LIQUIDITY_PILLARS_IMAGE_SRC = '/images/liquidity-page/Image_26.JPG';

const TIER1_PROVIDERS = [
  { name: 'Citi',            logo: '/images/liquidity-page/logos/citi-1.svg' },
  { name: 'Bank of America', logo: '/images/liquidity-page/logos/bank-of-america-logo.svg' },
  { name: 'Deutsche Bank',   logo: '/images/liquidity-page/logos/deutsche-bank-1.svg' },
  { name: 'BNP Paribas',     logo: '/images/liquidity-page/logos/bnp-paribas-1.svg' },
  { name: 'Morgan Stanley',  logo: '/images/liquidity-page/logos/morgan-stanley-new.svg' },
  { name: 'Nomura',          logo: '/images/liquidity-page/logos/nomura-holdings-logo.svg' },
] as const;


export function LiquidityPage({ language, onOpenAccountClick }: LiquidityPageProps) {
  const t = translations[language]?.liquidityPage ?? translations.en.liquidityPage;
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
  src="/images/liquidity-page/liquidity-hero.PNG"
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
      {onOpenAccountClick && (
        <div className="mt-6 md:mt-8">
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
      <section className={`${CONTAINER_CLASS} py-24 md:py-32`}>
        <div className="grid gap-16 lg:grid-cols-2 lg:items-center lg:gap-24">
          <div>
            <h2 className="font-heading text-2xl font-light tracking-tight text-content-heading sm:text-3xl md:text-[2rem]">
              {t.introHeading}
            </h2>
            <p className="mt-6 font-sans text-base leading-relaxed text-muted sm:text-[17px]">{t.introP1}</p>
            <p className="mt-5 font-sans text-base leading-relaxed text-muted sm:text-[17px]">{t.introP2}</p>
          </div>
          {/* Image with gradient mask fading in from white on its left edge */}
          <div className="relative">
            <AboutValidatedImage
              src="/images/liquidity-intro.PNG"
              alt=""
              aspectClassName="aspect-[4/3] w-full rounded-xl"
              imgClassName="transition duration-700 ease-out hover:scale-[1.02] opacity-[0.95]"
            />
            <div
              className="pointer-events-none absolute inset-y-0 left-0 w-[70%] bg-gradient-to-r from-white via-white/80 to-transparent lg:hidden"
              aria-hidden
            />
            <div
              className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-white via-white/70 to-transparent hidden lg:block"
              aria-hidden
            />
          </div>
        </div>
      </section>

    {/* ── BLOCK 3: Why it matters — clean compact premium ── */}
<section
  id="execution-quality"
  className="relative border-y border-black/[0.03] bg-[#FAFAF9] py-14 md:py-16"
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
    <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">

      {/* 🟢 LEFT */}
      <div className="lg:sticky lg:top-28 lg:self-start space-y-4 relative">
        
        {/* single vertical divider */}
        <div className="hidden lg:block absolute right-[-28px] top-1 h-[100px] w-px bg-gradient-to-b from-primary/60 via-primary/30 to-transparent" />

        <div className="flex items-center gap-2">
          <span className="h-[5px] w-[5px] rounded-full bg-primary" />
          <span className="text-[10px] uppercase tracking-[0.28em] text-primary/70">
            Insight
          </span>
        </div>

        <h2
          id="liquidity-why-heading"
          className="
            font-heading
            text-[24px] md:text-[30px]
            font-light
            leading-[1.2]
            tracking-tight
            text-[#1f2933]
          "
        >
          {t.whyHeading}
        </h2>
      </div>

      {/* 🔵 RIGHT */}
      <div className="space-y-4 max-w-[520px]">
        
        {/* main statement */}
        <p className="
          text-[15px] md:text-[16px]
          leading-[1.55]
          text-[#1f2933]
        ">
          {t.whyP1}
        </p>

        {/* supporting */}
        <p className="
          text-[14px]
          leading-[1.6]
          text-muted/70
        ">
          {t.whyP2}
        </p>

      </div>

    </div>
  </div>
</section>

     {/* ── BLOCK 4: Tier-1 Providers ── */}
     <section id="tier1-liquidity" className="relative overflow-hidden py-24 md:py-32">
  {/* Background */}
  <div className="absolute inset-0 z-0">
    <AboutValidatedImage
      src="/images/liquidity-page/liquidity-why.jpg"
      alt=""
      className="h-full w-full"
      imgClassName="h-full w-full object-cover"
    />
    <div className="absolute inset-0 bg-white/5" />
  </div>

  <div className={`relative z-10 ${CONTAINER_CLASS}`}>
    
    {/* Glass Card */}
    <div
      className="
        relative
        rounded-[32px]
        border border-white/40
        bg-white/10
        p-8 md:p-14
        backdrop-blur-xl
        shadow-xl
        lg:flex lg:items-center lg:gap-16

        before:absolute before:inset-0
        before:rounded-[32px]
        before:bg-gradient-to-br
        before:from-white/20 before:to-transparent
        before:opacity-50
        before:z-0
      "
    >
      
      {/* Content wrapper (above ::before) */}
      <div className="relative z-10 lg:flex lg:items-center lg:gap-16 w-full">
        
        {/* Text */}
        <div className="lg:max-w-[40%]">
          <h2 className="font-heading text-2xl font-light tracking-tight text-[#1f2933] md:text-[2.5rem] leading-tight">
            {t.tier1Heading}
          </h2>
          <p className="mt-6 font-sans text-base leading-relaxed text-[#1f2933]/70">
            {t.tier1P1}
          </p>
        </div>

        {/* Logos */}
        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:mt-0 lg:flex-1">
          {TIER1_PROVIDERS.map((p) => (
            <div
              key={p.name}
              className="
                group flex h-24 items-center justify-center
                rounded-xl border border-white/30 bg-white/10 px-6
                transition-all duration-300
                hover:bg-white/30 hover:shadow-lg
              "
            >
              <img
                src={p.logo}
                alt={p.name}
                className="
                  h-10 w-full object-contain opacity-90
                  transition-transform duration-500
                  group-hover:scale-110 group-hover:opacity-100
                "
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
<section className={`${CONTAINER_CLASS} py-20 md:py-24`}>
  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
    {pillars.map((item, i) => {
      const iconSrc = PILLAR_ICON_SRC[i] ?? PILLAR_ICON_SRC[0];

      return (
        <article
          key={item.title}
          className={cn(
            `
            group
            relative overflow-hidden
            rounded-2xl
            border border-black/[0.04]
            bg-white/80 backdrop-blur-sm
            p-6

            shadow-[0_10px_30px_rgba(0,0,0,0.06)]
            transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]

            hover:shadow-[0_20px_50px_rgba(0,0,0,0.08)]
            hover:-translate-y-[2px]
          `,
            (i === 0 || i === 2) && 'cursor-pointer hover:ring-1 hover:ring-primary/20',
          )}
          {...(i === 0 || i === 2
            ? {
                role: 'button' as const,
                tabIndex: 0,
                onClick: () => {
                  if (i === 0) scrollToSection('tier1-liquidity');
                  if (i === 2) scrollToSection('execution-quality');
                },
                onKeyDown: (e: React.KeyboardEvent) => {
                  if (e.key === 'Enter') {
                    if (i === 0) scrollToSection('tier1-liquidity');
                    if (i === 2) scrollToSection('execution-quality');
                  }
                },
              }
            : {})}
        >

          {/* subtle gradient base */}
          <div className="
            absolute inset-0
            bg-gradient-to-br from-primary/[0.04] to-transparent
          " />

          {/* ✨ radial glow */}
          <div className="
            pointer-events-none absolute -right-10 -top-10
            h-32 w-32 rounded-full
            bg-primary/[0.08]
            blur-2xl
            opacity-0
            transition duration-500
            group-hover:opacity-100
          " />

          {/* ✨ diagonal accent */}
          <div className="
            pointer-events-none absolute inset-0
            bg-[linear-gradient(120deg,transparent_40%,rgba(3,89,74,0.06)_50%,transparent_60%)]
            opacity-0
            transition duration-700
            group-hover:opacity-100
          " />

          {/* content */}
          <div className="relative z-10">

            {/* icon */}
            <div className="
              mb-4 flex size-11 items-center justify-center
              rounded-lg
              border border-primary/20
              bg-primary/5

              transition-all duration-300
              group-hover:bg-primary/10
              group-hover:scale-[1.05]
            ">
              <img
                src={iconSrc}
                alt=""
                className="
                  size-7 object-contain opacity-90
                  transition duration-300
                  group-hover:opacity-100
                "
                loading="lazy"
              />
            </div>

            {/* title */}
            <h3 className="
              font-heading text-[15px] font-medium
              tracking-tight text-content-heading
            ">
              {item.title}
            </h3>

            {/* text */}
            <p className="
              mt-2 text-[13.5px] leading-relaxed
              text-muted
            ">
              {item.body}
            </p>

          </div>
        </article>
      );
    })}
  </div>
</section>

     {/* ── BLOCK 6: Model Core — compact continuation ── */}
<section className="border-t border-black/[0.04] bg-[#FAFAF9] py-16 md:py-20">
  <div className={`${CONTAINER_CLASS} grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-14`}>
    
    {/* Image: avoid opacity-0/translate-y (conflicts with animate forwards) */}
    <div className="relative [animation:fadeUp_1.15s_cubic-bezier(0.22,1,0.36,1)_forwards] motion-reduce:[animation:none] motion-reduce:opacity-100">
      <AboutValidatedImage
        src="/images/liquidity-page/liquidity-detail.JPG"
        alt=""
        aspectClassName="aspect-[5/3] w-full rounded-2xl"
        imgClassName="opacity-[0.95] transition duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none hover:scale-[1.02] hover:opacity-100"
      />
      
      <div
        className="pointer-events-none absolute inset-y-0 right-0 w-1/3 rounded-r-2xl bg-gradient-to-l from-[#FAFAF9] via-[#FAFAF9]/80 to-transparent"
        aria-hidden
      />
    </div>

    {/* Content */}
    <div className="max-w-[480px]">
      
      {/* label */}
      <div className="mb-3 flex animate-fadeUp items-center gap-2 motion-reduce:animate-none motion-reduce:opacity-100 [animation-delay:100ms]">
        <span className="h-[5px] w-[5px] rounded-full bg-primary" />
        <span className="text-[10px] uppercase tracking-[0.3em] text-primary/70">
          Infrastructure
        </span>
      </div>

      {/* title */}
      <h2 className="font-heading animate-fadeUp text-[24px] font-light leading-[1.2] tracking-tight text-content-heading motion-reduce:animate-none motion-reduce:opacity-100 md:text-[28px] [animation-delay:150ms]">
        {t.detail1Heading}
      </h2>

      {/* text 1 */}
      <p className="mt-5 animate-fadeUp font-sans text-[15px] leading-relaxed text-muted motion-reduce:animate-none motion-reduce:opacity-100 [animation-delay:250ms]">
        {t.detail1P1}
      </p>

      {/* text 2 */}
      <p className="mt-3 animate-fadeUp font-sans text-[15px] leading-relaxed text-muted motion-reduce:animate-none motion-reduce:opacity-100 [animation-delay:350ms]">
        {t.detail1P2}
      </p>
    </div>

  </div>
</section>

      {/* ── BLOCK 7: Quality Support — Editorial Summary (Static Version) ── */}
<section className="relative overflow-hidden bg-white py-20 md:py-28 border-t border-black/[0.03]">
  <div className={`${CONTAINER_CLASS}`}>
    
    {/* Heading */}
    <div className="max-w-4xl">
      <div className="flex items-center gap-3 mb-6">
        <span className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(3,89,74,0.4)]" />
        <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary/60">Execution Quality</span>
      </div>
      <h2 className="font-heading text-[28px] md:text-[38px] font-light leading-[1.1] tracking-tight text-[#1f2933]">
        {t.visionHeading}
      </h2>
    </div>

    {/* Two-column content */}
    <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-24 items-start">
      
      {/* Left column */}
      <div className="relative">
        <p className="font-sans text-[16px] md:text-[17px] leading-[1.7] text-black/70 font-light">
          {t.visionP1}
        </p>
        
        {/* Static accent line */}
        <div className="mt-10 hidden lg:block h-px w-full bg-gradient-to-r from-primary/30 via-primary/5 to-transparent" />
      </div>

      {/* Right column: glass callout */}
      <div className="relative rounded-2xl border border-primary/10 bg-primary/[0.02] p-8 md:p-10 backdrop-blur-sm overflow-hidden">
        {/* Inner gradient depth */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(3,89,74,0.06),transparent_70%)] pointer-events-none" />
        
        <p className="relative z-10 font-sans text-[16px] md:text-[17px] leading-[1.7] text-[#1f2933] font-medium italic opacity-90">
          {t.visionP2}
        </p>
      </div>

    </div>
  </div>
</section>

    {/* ── BLOCK 8: Execution Model — clean premium ── */}
<section
  className="relative overflow-hidden border-t border-black/[0.03] bg-white py-20 md:py-28"
  aria-labelledby="liquidity-model-heading"
>
  {/* subtle background glow */}
  <div className="pointer-events-none absolute inset-0 -z-10">
    <div
      className="
        absolute left-1/2 top-1/2 h-[600px] w-[900px]
        -translate-x-1/2 -translate-y-1/2
        bg-[radial-gradient(circle_at_center,rgba(3,89,74,0.04),transparent_70%)]
        blur-3xl
      "
    />
  </div>

  <div className={`${CONTAINER_CLASS}`}>
    <div className="grid gap-16 lg:grid-cols-2 lg:items-center lg:gap-24">
      
      {/* 🔴 LEFT: Image */}
      <div className="relative group">
        <div
          className="
            relative overflow-hidden rounded-3xl
            border border-black/[0.04]
            shadow-[0_30px_60px_rgba(0,0,0,0.06)]
          "
        >
          <AboutValidatedImage
            src="/images/CC5FEB0C-FE91-421A-AE97-7F0E472C9C05.JPG"
            alt=""
            aspectClassName="aspect-[5/3] md:aspect-[16/10] w-full"
            imgClassName="
              brightness-[1.06]
              contrast-[0.94]
              saturate-[0.92]
              opacity-[0.96]

              transition duration-[1000ms] ease-[cubic-bezier(0.22,1,0.36,1)]

              group-hover:scale-[1.045]
              group-hover:brightness-[1.08]
              group-hover:opacity-100
            "
          />

          {/* subtle light fade */}
          <div
            className="
              pointer-events-none absolute inset-y-0 left-0 w-[45%]
              bg-gradient-to-r from-white/40 via-white/10 to-transparent
            "
          />

          {/* inner highlight */}
          <div
            className="
              pointer-events-none absolute inset-0
              bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.25),transparent_60%)]
              opacity-60
            "
          />
        </div>

        {/* glow accent */}
        <div
          className="
            pointer-events-none absolute -bottom-12 -right-12
            h-48 w-48 rounded-full bg-primary/10 blur-3xl
            opacity-70
            transition duration-700
            group-hover:scale-110 group-hover:opacity-90
          "
        />
      </div>

      {/* 🔵 RIGHT: Content */}
      <div className="max-w-[520px] space-y-10 lg:sticky lg:top-32 lg:self-start">

        {/* Header */}
        <div className="space-y-5">
          <div className="flex items-center gap-2">
            <span className="h-[6px] w-[6px] rounded-full bg-primary shadow-[0_0_6px_rgba(3,89,74,0.4)]" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.32em] text-primary/60">
              Execution Model
            </span>
          </div>

          <h2
            id="liquidity-model-heading"
            className="
              font-heading
              text-[28px] md:text-[38px]
              font-light leading-[1.15]
              tracking-tight text-[#1f2933]
            "
          >
            {t.accentsHeading}
          </h2>
        </div>

        {/* List */}
        <ul className="relative space-y-10 pl-8">
          
          {/* vertical line */}
          <div className="absolute left-0 top-2 bottom-2 w-px bg-gradient-to-b from-primary/40 via-primary/20 to-transparent" />

          {accents.map((a, i) => {
            const iconSrc = PILLAR_ICON_SRC[i] ?? PILLAR_ICON_SRC[0];

            return (
              <li key={a.title} className="relative">
                <div className="flex items-start gap-5">
                  
                  {/* icon */}
                  <img
                    src={iconSrc}
                    alt=""
                    className="
                      mt-[2px]
                      size-[22px] md:size-[24px]
                      shrink-0 object-contain

                      opacity-90
                      scale-[1.02]

                      drop-shadow-[0_2px_6px_rgba(3,89,74,0.15)]
                    "
                    loading="lazy"
                  />

                  {/* text */}
                  <div>
                    <h3
                      className="
                        font-heading text-[15px] font-medium
                        tracking-tight text-content-heading
                      "
                    >
                      {a.title}
                    </h3>

                    <p
                      className="
                        mt-1 text-[14px] leading-relaxed
                        text-muted/85
                      "
                    >
                      {a.body}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

      </div>
    </div>
  </div>
</section>

     {/* ── FINAL CTA — Refined Compact Premium ── */}
<section className="relative overflow-hidden bg-[#061c18] py-20 md:py-24">

<div className="pointer-events-none absolute inset-0">
  <div className="
    absolute left-1/2 top-1/2
    h-[420px] w-[700px]
    -translate-x-1/2 -translate-y-1/2
    bg-primary/20 blur-[120px]
    opacity-60
  " />
</div>

<div className={`${CONTAINER_CLASS} relative z-10`}>
  
  <div className="
    relative mx-auto max-w-4xl

    rounded-[24px]  
    border border-white/10
    bg-white/[0.03]
    backdrop-blur-xl

    px-6 py-12 md:px-12 md:py-14 

    shadow-[0_30px_80px_rgba(0,0,0,0.4)]
  ">

    <div className="
      pointer-events-none absolute inset-0 rounded-[24px]
      bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.1),transparent_60%)]
    " />

    <div className="relative z-10 text-center">

      <h2 className="
        mx-auto max-w-2xl
        font-heading
        text-[26px] md:text-[34px] 
        font-light leading-[1.2]
        tracking-tight
        text-white
      ">
        {t.ctaHeading}
      </h2>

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
