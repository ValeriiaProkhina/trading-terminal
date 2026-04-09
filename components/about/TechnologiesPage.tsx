import type { KeyboardEvent } from 'react';
import type { Language } from '../../App';
import { translations } from '../../translations';
import { CONTAINER_CLASS } from '../../config/layout';
import { Breadcrumb } from '../Breadcrumb';
import { cn } from '../ui/utils';
import { AboutValidatedImage } from './AboutValidatedImage';

export type TechnologiesPageProps = {
  language: Language;
  onContactClick?: () => void;
  /** Hero «Start Trading» — логін / термінал для залогінених. */
  onStartTradingClick?: () => void;
  /** Кнопки «Open account» — реєстрація (`#register`). */
  onOpenAccountClick?: () => void;
};

/** Pillars: execution quality → reporting; resilience → network; liquidity access → transparent; routing logic → API */
const TECHNOLOGIES_PILLAR_ICON_SRC = [
  '/icons/core-reporting.svg',
  '/icons/core-network.svg',
  '/icons/core-transparent.svg',
  '/icons/core-api.svg',
] as const;

/** Principles: stability → network; consistency → API model; access quality → transparent; professional standard → service */
const TECHNOLOGIES_PRINCIPLE_ICON_SRC = [
  '/icons/core-network.svg',
  '/icons/core-api.svg',
  '/icons/core-transparent.svg',
  '/icons/core-service.svg',
] as const;

/**
 * Pillar index → anchor (копія сторінки)
 * 0 Execution quality → блок EXECUTION / what we mean by execution
 * 1 Technological resilience → Insight / why it matters (стабільність середовища)
 * 2 Liquidity access → Principles (Access quality у списку)
 * 3 Routing logic → Intro (order routing logic у тексті)
 */
const TECHNOLOGIES_PILLAR_SECTION_IDS = [
  'technologies-execution',
  'technologies-detail-2',
  'technologies-principles',
  'technologies-intro',
] as const;

export function TechnologiesPage({
  language,
  onStartTradingClick,
  onOpenAccountClick,
}: TechnologiesPageProps) {
  const t = translations[language]?.technologiesPage ?? translations.en.technologiesPage;
  const labels = translations[language]?.aboutLabels ?? translations.en.aboutLabels;
  const menuHome = translations[language]?.nav?.menu?.home ?? 'Home';

  const pillars = [
    { title: t.pillar1Title, body: t.pillar1Body },
    { title: t.pillar2Title, body: t.pillar2Body },
    { title: t.pillar3Title, body: t.pillar3Body },
    { title: t.pillar4Title, body: t.pillar4Body },
  ] as const;

  const principles = [
    { title: t.principle1Title, body: t.principle1Body },
    { title: t.principle2Title, body: t.principle2Body },
    { title: t.principle3Title, body: t.principle3Body },
    { title: t.principle4Title, body: t.principle4Body },
  ] as const;

  const scrollToTechnologiesSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const offset = 100;
    const y = el.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: y, behavior: 'smooth' });
  };

  return (
    <main className="min-h-screen bg-[#FAFAF9] text-foreground">
      {/* ── Hero — same layout as AboutUsPage ── */}
      <section className="relative overflow-hidden border-b border-black/[0.05]">
        <AboutValidatedImage
          src="/images/technologies-page/technologies-hero-background.webp"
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

        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_40%,rgba(255,255,255,0.75),transparent_55%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.65),transparent_60%)]" />
        </div>

        <div
          className={cn(
            'relative z-10 flex items-center',
            CONTAINER_CLASS,
            'min-h-[340px] py-10',
            'md:min-h-[420px] md:py-12',
            'xl:min-h-[460px]',
            '2xl:min-h-[600px]',
          )}
        >
          <div className="max-w-[520px] w-full group/hero relative">
            <div
              className="
                pointer-events-none absolute inset-[-16px] md:inset-[-20px]
                rounded-2xl
                bg-white/40 md:bg-white/30
                backdrop-blur-[6px] md:backdrop-blur-[8px]
                border border-white/40 md:border-white/30
                shadow-[0_20px_60px_rgba(0,0,0,0.06)]
              "
            />

            <div className="relative z-10">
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

              <h1
                className="
                  font-heading
                  text-[30px] sm:text-[34px] md:text-[40px] xl:text-[42px]
                  font-light
                  leading-[1.12]
                  tracking-[-0.015em]
                  text-[#1f2933]
                "
              >
                {t.heroTitle}
              </h1>

              <div className="mt-4 space-y-3 max-w-[480px]">
                <p className="text-[15px] font-medium text-[#1f2933]/90">{t.heroLine1}</p>
                <p className="text-[14px] leading-[1.6] text-[#1f2933]/60">{t.heroLine2}</p>
                <p className="text-[14px] leading-[1.6] text-[#1f2933]/50">{t.heroLine3}</p>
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

      {/* ── Block 2: Intro — same layout as AboutUs intro ── */}
      <section
        id="technologies-intro"
        className={`${CONTAINER_CLASS} about-section-py-lg scroll-mt-[100px]`}
      >
        <div className="about-grid-2col-balanced">
          <div className="about-content-max-md about-stack-md">
            <div className="about-label-row mb-3">
              <span className="about-label-dot" />
              <span className="about-label-text uppercase tracking-[0.3em]">{labels.technology}</span>
            </div>

            <h2 className="about-heading-why">{t.introHeading}</h2>

            <div className="about-divider-h-accent" />

            <p className="about-prose-statement">{t.introP1}</p>
            <p className="about-prose-support">{t.introP2}</p>
          </div>

          <div className="relative">
            <AboutValidatedImage
              src="/images/technologies-page/technologies-intro-financial-office.webp"
              alt=""
              aspectClassName="aspect-[4/3] w-full rounded-xl"
              imgClassName="about-image-hover-block2"
            />

            <div
              className="pointer-events-none absolute inset-y-0 left-0 hidden lg:block"
              style={{
                width: '32%',
                background: `linear-gradient(
            to right,
            #FAFAF9 0%,
            rgba(250,250,249,0.85) 30%,
            rgba(250,250,249,0.4) 55%,
            rgba(250,250,249,0) 75%
          )`,
              }}
            />

            <div
              className="pointer-events-none absolute inset-y-0 left-0 lg:hidden"
              style={{
                width: '50%',
                background: `linear-gradient(
            to right,
            #FAFAF9 0%,
            rgba(250,250,249,0.9) 35%,
            rgba(250,250,249,0.5) 60%,
            rgba(250,250,249,0) 80%
          )`,
              }}
            />
          </div>
        </div>
      </section>

      {/* ── Block 3: 4 Pillars — same card system as LiquidityPage block 5 ── */}
      <section className={`${CONTAINER_CLASS} about-section-py-md`}>
        <div className="about-pillars-grid">
          {pillars.map((item, i) => {
            const iconSrc = TECHNOLOGIES_PILLAR_ICON_SRC[i] ?? TECHNOLOGIES_PILLAR_ICON_SRC[0];
            const sectionId = TECHNOLOGIES_PILLAR_SECTION_IDS[i] ?? TECHNOLOGIES_PILLAR_SECTION_IDS[0];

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
                onClick={() => scrollToTechnologiesSection(sectionId)}
                onKeyDown={(e: KeyboardEvent) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    scrollToTechnologiesSection(sectionId);
                  }
                }}
              >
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
      </section>

      {/* ── Block 4: Detail 1 — Liquidity compact detail layout (execution) ── */}
      <section
        id="technologies-execution"
        className="about-section-py-compact scroll-mt-[100px] border-t border-black/[0.04] bg-[#FAFAF9]"
      >
        <div className={`${CONTAINER_CLASS} about-grid-2col-compact`}>
          <div className="about-image-detail-animate-wrap">
            <AboutValidatedImage
              src="/images/technologies-page/tech-execution-monitor.webp"
              alt=""
              aspectClassName="aspect-[5/3] w-full rounded-2xl"
              imgClassName="about-image-hover-detail"
            />

            <div className="about-image-mask-bg-right" aria-hidden />
          </div>

          <div className="about-content-max-sm">
            <div className={cn('about-label-row mb-3 about-motion-fadeup', '[animation-delay:100ms]')}>
              <span className="about-label-dot" />
              <span className="about-label-text uppercase tracking-[0.3em]">{labels.execution}</span>
            </div>

            <h2 className={cn('about-heading-detail about-motion-fadeup', '[animation-delay:150ms]')}>
              {t.detail1Heading}
            </h2>

            <p className={cn('about-body-muted-15 mt-5 about-motion-fadeup', '[animation-delay:250ms]')}>
              {t.detail1P1}
            </p>

            <p className={cn('about-body-muted-15 mt-3 about-motion-fadeup', '[animation-delay:350ms]')}>
              {t.detail1P2}
            </p>
          </div>
        </div>
      </section>

      {/* ── Block 5: Detail 2 — Liquidity “Why it matters” layout (no image) ── */}
      <section
        id="technologies-detail-2"
        className="about-section-py-sm relative scroll-mt-[100px] border-y border-black/[0.03] bg-[#FAFAF9]"
        aria-labelledby="technologies-detail2-heading"
      >
        <div className="pointer-events-none absolute inset-0 z-0 text-primary/[0.06]" aria-hidden>
          <svg className="h-full w-full">
            <defs>
              <pattern
                id="technologiesDetail2Grid"
                width="48"
                height="48"
                patternUnits="userSpaceOnUse"
              >
                <path d="M 48 0 L 0 0 0 48" fill="none" stroke="currentColor" strokeWidth="0.4" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#technologiesDetail2Grid)" />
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

              <h2 id="technologies-detail2-heading" className="about-heading-why">
                {t.detail2Heading}
              </h2>
            </div>

            <div className="about-content-max-md about-stack-sm">
              <p className="about-prose-statement">{t.detail2P1}</p>
              <p className="about-prose-support">{t.detail2P2}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Block 6: Key Principles — Refined blend with white background ── */}
<section
  id="technologies-principles"
  className="about-section-py-editorial relative scroll-mt-[100px] overflow-hidden border-t border-black/[0.03] bg-white"
  aria-labelledby="technologies-principles-heading"
>
  <div className="about-bg-glow-mint-wrap">
    <div className="about-bg-glow-mint-blob" />
  </div>

  <div className={`${CONTAINER_CLASS}`}>
    <div className="about-grid-2col-balanced">
      <div
        className={cn(
          'w-full max-w-[720px]',
          'flex flex-col gap-7',
          'about-sticky-aside',
        )}
      >
        <div className="about-stack-md">
          <div className="about-label-row-model">
            <span className="about-label-dot-model" />
            <span className="about-label-text-model uppercase tracking-[0.3em]">
              {labels.principles}
            </span>
          </div>

          <h2
            id="technologies-principles-heading"
            className="about-heading-model max-w-[520px] !mb-5"
          >
            {t.principlesHeading}
          </h2>
        </div>

        <div className="about-list-accent-wrap">
          <div className="about-divider-v-accent" aria-hidden />

          <ul className="about-list-stack-accent grid gap-x-10 gap-y-6 xl:grid-cols-2">
            {principles.map((p, i) => {
              const iconSrc =
                TECHNOLOGIES_PRINCIPLE_ICON_SRC[i] ?? TECHNOLOGIES_PRINCIPLE_ICON_SRC[0];

              return (
                <li key={p.title} className="relative !mt-0">
                  <div className="about-row-icon-gap">
                    <img
                      src={iconSrc}
                      alt=""
                      className="about-list-item-icon"
                      loading="lazy"
                    />
                    <div>
                      <h3 className="about-list-item-title">{p.title}</h3>
                      <p className="about-list-item-body leading-[1.6]">{p.body}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="relative group">
        <div className="about-image-detail-animate-wrap overflow-hidden">
          <AboutValidatedImage
            src="/images/technologies-page/technologies-hero-minimalist-office.webp"
            alt=""
            aspectClassName="overflow-hidden bg-muted/20 aspect-[5/3] w-full rounded-2xl"
            imgClassName="about-image-hover-detail !rounded-none" 
          />

          <div 
            className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-white via-white/80 to-transparent" 
            aria-hidden 
          />
        </div>

        {/* Делікатне фонове світіння за картинкою */}
        <div className="about-frame-glow-blob !bg-primary/5" />
      </div>
    </div>
  </div>
</section>

      {/* ── Block 7: Vision — Liquidity “Why it matters” layout ── */}
      <section
        id="technologies-vision"
        className="about-section-py-sm relative border-y border-black/[0.03] bg-[#FAFAF9]"
        aria-labelledby="technologies-vision-heading"
      >
        <div className="pointer-events-none absolute inset-0 z-0 text-primary/[0.06]" aria-hidden>
          <svg className="h-full w-full">
            <defs>
              <pattern
                id="technologiesVisionGrid"
                width="48"
                height="48"
                patternUnits="userSpaceOnUse"
              >
                <path d="M 48 0 L 0 0 0 48" fill="none" stroke="currentColor" strokeWidth="0.4" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#technologiesVisionGrid)" />
          </svg>
        </div>

        <div className={`relative z-10 ${CONTAINER_CLASS}`}>
          <div className="about-grid-2col-asymmetric">
            <div className="about-sticky-insight">
              <div className="about-insight-divider-v" />

              <div className="about-label-row">
                <span className="about-label-dot" />
                <span className="about-label-text tracking-[0.28em]">{labels.vision}</span>
              </div>

              <h2 id="technologies-vision-heading" className="about-heading-why">
                {t.visionHeading}
              </h2>
            </div>

            <div className="about-content-max-md about-stack-sm">
              <p className="about-prose-statement">{t.visionP1}</p>
              <p className="about-prose-support">{t.visionP2}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── FINAL CTA — Refined Compact Premium (Liquidity) ── */}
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
