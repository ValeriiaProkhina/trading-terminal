import type { Language } from '../../App';
import { translations } from '../../translations';
import { CONTAINER_CLASS } from '../../config/layout';
import { Breadcrumb } from '../Breadcrumb';
import { cn } from '../ui/utils';
import { AboutValidatedImage } from './AboutValidatedImage';
import { AboutPhotoCarousel } from './AboutPhotoCarousel';
import { ABOUT_LOCAL_HERO, ABOUT_UNSPLASH_SLIDES } from './aboutMedia';

export type AboutUsPageProps = {
  language: Language;
  onContactClick?: () => void;
  onOpenAccountClick?: () => void;
};

/** Same core SVGs as LiquidityPage pillar cards */
const ABOUT_VALUE_ICON_SRC = [
  '/icons/core-service.svg',
  '/icons/core-network.svg',
  '/icons/core-api.svg',
  '/icons/core-transparent.svg',
] as const;

export function AboutUsPage({ language, onContactClick, onOpenAccountClick }: AboutUsPageProps) {
  const t = translations[language]?.aboutPage ?? translations.en.aboutPage;
  const menuHome = translations[language]?.nav?.menu?.home ?? 'Home';

  const valueKeys = [
    { title: t.value1Title, body: t.value1Body },
    { title: t.value2Title, body: t.value2Body },
    { title: t.value3Title, body: t.value3Body },
    { title: t.value4Title, body: t.value4Body },
  ] as const;

  const principles = [
    { title: t.principle1Title, body: t.principle1Body },
    { title: t.principle2Title, body: t.principle2Body },
    { title: t.principle3Title, body: t.principle3Body },
    { title: t.principle4Title, body: t.principle4Body },
  ] as const;

  const lastSlide = ABOUT_UNSPLASH_SLIDES[ABOUT_UNSPLASH_SLIDES.length - 1] ?? ABOUT_UNSPLASH_SLIDES[0]!;

  return (
    <main className="min-h-screen bg-[#FAFAF9] text-foreground">
      {/* ── HERO — aligned with Liquidity (refined for About) ── */}
<section className="relative overflow-hidden border-b border-black/[0.05]">

{/* Background image */}
<AboutValidatedImage
  src={ABOUT_LOCAL_HERO}
  alt=""
  className="absolute inset-0 h-full w-full"
  imgClassName="
    h-full w-full object-cover

    object-[60%_55%]
    md:object-[65%_60%]
    lg:object-[70%_65%]
    xl:object-[68%_68%]
    2xl:object-[65%_72%]
  "
/>

{/* Atmosphere — як у Liquidity */}
<div className="pointer-events-none absolute inset-0">
  <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_40%,rgba(255,255,255,0.75),transparent_55%)]" />
  <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.65),transparent_60%)]" />
</div>

{/* Content */}
<div
  className={cn(
    'relative z-10 flex items-center',
    CONTAINER_CLASS,
    'min-h-[340px] py-10',
    'md:min-h-[420px] md:py-12',
    'xl:min-h-[460px]',
    '2xl:min-h-[600px]'
  )}
>
  <div className="max-w-[520px] w-full group/hero relative">

<div className="
  pointer-events-none absolute inset-[-16px] md:inset-[-20px]
  rounded-2xl

  bg-white/40 md:bg-white/30
  backdrop-blur-[6px] md:backdrop-blur-[8px]

  border border-white/40 md:border-white/30

  shadow-[0_20px_60px_rgba(0,0,0,0.06)]
" />

    <div className="relative z-10">

      {/* Breadcrumb */}
      <div className="mb-3 [&_*]:!text-black/50 [&_a:hover]:!text-primary">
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
        text-[30px] sm:text-[34px] md:text-[40px] xl:text-[42px]
        font-light
        leading-[1.12]
        tracking-[-0.015em]
        text-[#1f2933]
      ">
        {t.heroTitle}
      </h1>

      {/* Text */}
      <div className="mt-4 space-y-3 max-w-[480px]">
        <p className="text-[15px] font-medium text-[#1f2933]/90">
          {t.heroLine1}
        </p>

        <p className="text-[14px] leading-[1.6] text-[#1f2933]/60">
          {t.heroLine2}
        </p>

        <p className="text-[14px] leading-[1.6] text-[#1f2933]/50">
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

      {/* Carousel */}
      <section className={`${CONTAINER_CLASS} about-section-py-md`}>
        <AboutPhotoCarousel
          slides={ABOUT_UNSPLASH_SLIDES}
          ariaLabel={t.carouselLabel}
          prevLabel={t.prevSlide}
          nextLabel={t.nextSlide}
          goToSlideLabel={t.goToSlide}
        />
      </section>

      {/* Intro two columns */}
      <section className={`${CONTAINER_CLASS} about-section-py-lg`}>
        <div className="about-grid-2col-balanced">
          <div className="about-stack-md">
            <h2 className="about-heading-intro">{t.introHeading}</h2>
            <p className="about-body-paragraph">{t.introP1}</p>
            <p className="about-body-paragraph">{t.introP2}</p>
          </div>
          <div className="relative">
            <AboutValidatedImage
              src={ABOUT_UNSPLASH_SLIDES[0]!.src}
              alt={ABOUT_UNSPLASH_SLIDES[0]!.alt}
              aspectClassName="aspect-[4/3] w-full rounded-xl"
              className="about-image-rounded"
              imgClassName="about-image-hover-block2"
            />
            <div className="about-image-mask-intro-mobile" aria-hidden />
            <div className="about-image-mask-intro-desktop" aria-hidden />
          </div>
        </div>
      </section>

      {/* Values — Liquidity pillar system */}
      <section className="about-section-py-md border-y border-black/[0.03] bg-white">
        <div className={CONTAINER_CLASS}>
          <div className="about-pillars-grid">
            {valueKeys.map((item, i) => {
              const iconSrc = ABOUT_VALUE_ICON_SRC[i] ?? ABOUT_VALUE_ICON_SRC[0];
              return (
                <article key={item.title} className="group about-card-pillar">
                  <div className="about-card-pillar-layer-base" />
                  <div className="about-card-pillar-layer-radial" />
                  <div className="about-card-pillar-layer-sheen" />

                  <div className="relative z-10">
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
        </div>
      </section>

      {/* Detail 1 — text left, image right */}
      <section className={`${CONTAINER_CLASS} about-section-py-editorial`}>
        <div className="about-grid-2col-balanced">
          <div className="about-content-max-md about-stack-md">
            <h2 className="about-heading-why">{t.detail1Heading}</h2>
            <div className="about-divider-h-accent" />
            <p className="about-prose-statement">{t.detail1P1}</p>
            <p className="about-prose-support">{t.detail1P2}</p>
          </div>
          <div className="relative">
            <AboutValidatedImage
              src={lastSlide.src}
              alt={lastSlide.alt}
              aspectClassName="aspect-[5/3] w-full rounded-2xl"
              className="about-image-rounded"
              imgClassName="about-image-hover-block2"
            />
            <div className="about-image-mask-intro-mobile" aria-hidden />
            <div className="about-image-mask-intro-desktop" aria-hidden />
          </div>
        </div>
      </section>

      {/* Detail 2 — image left, text right */}
      <section className="about-section-py-editorial border-y border-black/[0.03] bg-white">
        <div className={`${CONTAINER_CLASS} about-grid-2col-balanced`}>
          <div className="relative">
            <AboutValidatedImage
              src={ABOUT_LOCAL_HERO}
              alt=""
              aspectClassName="aspect-[5/3] w-full rounded-2xl"
              className="about-image-rounded"
              imgClassName="about-image-hover-block2"
            />
            <div className="about-image-mask-bg-right" aria-hidden />
          </div>
          <div className="about-content-max-md about-stack-md">
            <h2 className="about-heading-why">{t.detail2Heading}</h2>
            <div className="about-divider-h-accent" />
            <p className="about-prose-statement">{t.detail2P1}</p>
            <p className="about-prose-support">{t.detail2P2}</p>
          </div>
        </div>
      </section>

      {/* Principles — pillar system */}
      <section className={`${CONTAINER_CLASS} about-section-py-lg`}>
        <div className="about-stack-lg">
          <h2 className="about-heading-intro">{t.principlesHeading}</h2>
          <div className="about-pillars-grid">
            {principles.map((p, i) => {
              const iconSrc = ABOUT_VALUE_ICON_SRC[i] ?? ABOUT_VALUE_ICON_SRC[0];
              return (
                <article key={p.title} className="group about-card-pillar">
                  <div className="about-card-pillar-layer-base" />
                  <div className="about-card-pillar-layer-radial" />
                  <div className="about-card-pillar-layer-sheen" />

                  <div className="relative z-10">
                    <div className="about-card-pillar-icon-shell">
                      <img src={iconSrc} alt="" className="about-card-pillar-icon-img" loading="lazy" />
                    </div>
                    <h3 className="about-card-pillar-title">{p.title}</h3>
                    <p className="about-card-pillar-body">{p.body}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA — Liquidity glass system */}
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
