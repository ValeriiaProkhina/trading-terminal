import type { KeyboardEvent } from 'react';
import type { Language } from '../../App';
import { translations } from '../../translations';
import { CONTAINER_CLASS } from '../../config/layout';
import { Breadcrumb } from '../Breadcrumb';
import { cn } from '../ui/utils';
import { AboutValidatedImage } from './AboutValidatedImage';

export type FundsProtectionPageProps = {
  language: Language;
  onContactClick?: () => void;
  /** Hero «Start Trading» — логін / термінал для залогінених. */
  onStartTradingClick?: () => void;
  /** Кнопки «Open account» — реєстрація (`#register`). */
  onOpenAccountClick?: () => void;
};

/** Pillar / list icons — same set as Liquidity (reuse per brief) */
const PILLAR_ICON_SRC = [
  '/icons/core-service.svg',
  '/icons/core-network.svg',
  '/icons/core-api.svg',
  '/icons/core-transparent.svg',
] as const;

/**
 * Accent card index → anchor (EN copy у translations)
 * 0 Daily segregation → principles (daily discipline, segregation у multi-layered principle)
 * 1 Real-time risk control → why it matters
 * 2 Conservative model → principles (operational resilience / neutral model)
 * 3 Additional reserves → coverage (багатошаровий захист, фінансові механізми)
 */
const FUNDS_PROTECTION_ACCENT_SECTION_IDS = [
  'funds-protection-model',
  'funds-protection-why',
  'funds-protection-model',
  'funds-protection-coverage',
] as const;

export function FundsProtectionPage({
  language,
  onStartTradingClick,
  onOpenAccountClick,
}: FundsProtectionPageProps) {
  const t = translations[language]?.fundsProtectionPage ?? translations.en.fundsProtectionPage;
  const labels = translations[language]?.aboutLabels ?? translations.en.aboutLabels;
  const menuHome = translations[language]?.nav?.menu?.home ?? 'Home';

  const accents = [
    { title: t.accent1Title, body: t.accent1Body },
    { title: t.accent2Title, body: t.accent2Body },
    { title: t.accent3Title, body: t.accent3Body },
    { title: t.accent4Title, body: t.accent4Body },
  ] as const;

  const principles = [
    { title: t.principle1Title, body: t.principle1Body },
    { title: t.principle2Title, body: t.principle2Body },
    { title: t.principle3Title, body: t.principle3Body },
    { title: t.principle4Title, body: t.principle4Body },
  ] as const;

  const scrollToFundsProtectionSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const offset = 100;
    const y = el.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: y, behavior: 'smooth' });
  };

  return (
    <main className="min-h-screen bg-white text-foreground">
      {/* ── HERO — same shell as LiquidityPage ── */}
      <section className="relative overflow-hidden border-b border-black/[0.05]">
        <AboutValidatedImage
          src="/images/funds-protection-page/funds-protection-hero.webp"
          alt={t.heroImageAlt}
          className="absolute inset-0 h-full w-full"
          imgClassName="h-full w-full object-cover object-[50%_58%] md:object-[48%_52%] lg:object-[50%_65%]"
        />

        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_40%,rgba(255,255,255,0.75),transparent_55%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.65),transparent_60%)]" />
        </div>

        <div
          className={`relative z-10 ${CONTAINER_CLASS} flex min-h-[320px] items-center py-10 lg:min-h-[360px] lg:py-12`}
        >
          <div className="group/hero relative max-w-[520px]">
            <div
              className="
              pointer-events-none absolute inset-[-20px] rounded-2xl border border-white/40 bg-white/40
              shadow-[0_20px_60px_rgba(0,0,0,0.06)] backdrop-blur-[6px]
            "
            />

            <div className="relative z-10">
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

              <div className="relative mb-5 h-px w-full overflow-hidden">
                <div
                  className="
                    absolute left-0 top-0 h-full w-24 bg-gradient-to-r from-primary via-primary/40 to-transparent opacity-70
                    transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]
                    group-has-[button:hover]/hero:translate-x-[180%] md:w-32
                  "
                />
              </div>

              <h1
                className="
                font-heading text-[34px] font-light leading-[1.12] tracking-[-0.015em] text-[#1f2933] md:text-[42px]
              "
              >
                {t.heroTitle}
              </h1>

              <div className="mt-4 space-y-3">
                <p className="text-[15px] font-medium text-[#1f2933]/90">{t.heroSubtitle}</p>
                <p className="text-[14px] leading-[1.6] text-[#1f2933]/55">{t.heroP1}</p>
                <p className="text-[14px] leading-[1.6] text-[#1f2933]/45">{t.heroP2}</p>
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

      {/* ── BLOCK 2: Coverage — image shell matches Technologies principles; fade mirrored to the right ── */}
      <section
        id="funds-protection-coverage"
        className="about-section-py-editorial scroll-mt-[100px] border-y border-black/[0.03] bg-white"
      >
        <div className={`${CONTAINER_CLASS} about-grid-2col-balanced`}>
          <div className="relative group">
            <div className="about-image-detail-animate-wrap overflow-hidden">
              <AboutValidatedImage
                src="/images/funds-protection-page/img.webp"
                alt={t.coverageSectionImageAlt}
                aspectClassName="aspect-[5/3] w-full overflow-hidden rounded-2xl bg-muted/20"
                imgClassName="about-image-hover-detail !rounded-none"
              />

              <div
                className="pointer-events-none absolute inset-y-0 right-0 w-1/3 rounded-br-2xl rounded-tr-2xl bg-gradient-to-l from-white via-white/80 to-transparent"
                aria-hidden
              />
            </div>

            <div className="about-frame-glow-blob !bg-primary/5" />
          </div>

          <div className="about-content-max-md about-stack-md">
            <div className="about-label-row mb-3">
              <span className="about-label-dot" />
              <span className="about-label-text uppercase tracking-[0.3em]">{labels.coverage}</span>
            </div>

            <h2 className="about-heading-why">{t.coverageHeading}</h2>

            <div className="about-divider-h-accent" />

            <p className={cn('about-prose-statement', 'font-medium tracking-tight text-[#1a2429]')}>
              {t.coverageP1Lead}
            </p>
            <p className="about-prose-support">{t.coverageP1Support}</p>
          </div>
        </div>
      </section>

      

      {/* ── BLOCK 3: Key mechanisms — pillar cards (same card system as Liquidity) ── */}
      <section className={`${CONTAINER_CLASS} about-section-py-md`}>
        <div className="about-pillars-grid">
          {accents.map((item, i) => {
            const iconSrc = PILLAR_ICON_SRC[i] ?? PILLAR_ICON_SRC[0];
            const sectionId =
              FUNDS_PROTECTION_ACCENT_SECTION_IDS[i] ?? FUNDS_PROTECTION_ACCENT_SECTION_IDS[0];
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
                onClick={() => scrollToFundsProtectionSection(sectionId)}
                onKeyDown={(e: KeyboardEvent) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    scrollToFundsProtectionSection(sectionId);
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

      {/* ── BLOCK 4: Why it matters — insight grid ── */}
      <section
        id="funds-protection-why"
        className="about-section-py-sm relative scroll-mt-[100px] border-y border-black/[0.03] bg-[#FAFAF9]"
        aria-labelledby="funds-protection-why-heading"
      >
        <div className="pointer-events-none absolute inset-0 z-0 text-primary/[0.06]" aria-hidden>
          <svg className="h-full w-full">
            <defs>
              <pattern
                id="fundsProtectionWhyGrid"
                width={48}
                height={48}
                patternUnits="userSpaceOnUse"
              >
                <path d="M 48 0 L 0 0 0 48" fill="none" stroke="currentColor" strokeWidth="0.4" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#fundsProtectionWhyGrid)" />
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

              <h2 id="funds-protection-why-heading" className="about-heading-why">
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

      

      {/* ── BLOCK 8: Principles list (left) + image (right) ── */}
      <section
        id="funds-protection-model"
        className="about-section-py-editorial relative scroll-mt-[100px] overflow-hidden border-t border-black/[0.03] bg-white"
        aria-labelledby="funds-protection-model-heading"
      >
        <div className="about-bg-glow-mint-wrap">
          <div className="about-bg-glow-mint-blob" />
        </div>

        <div className={`${CONTAINER_CLASS}`}>
          <div className="about-grid-2col-balanced">
            <div className={cn('about-content-max-md about-stack-lg', 'about-sticky-aside')}>
              <div className="about-stack-md">
                <div className="about-label-row-model">
                  <span className="about-label-dot-model" />
                  <span className="about-label-text-model">{labels.protectionModel}</span>
                </div>

                <h2 id="funds-protection-model-heading" className="about-heading-model">
                  {t.principlesHeading}
                </h2>
              </div>

              <div className="about-list-accent-wrap">
                <div className="about-divider-v-accent" aria-hidden />
                <ul className="about-list-stack-accent">
                  {principles.map((p, i) => {
                    const iconSrc = PILLAR_ICON_SRC[i] ?? PILLAR_ICON_SRC[0];
                    return (
                      <li key={p.title} className="relative">
                        <div className="about-row-icon-gap">
                          <img src={iconSrc} alt="" className="about-list-item-icon" loading="lazy" />
                          <div>
                            <h3 className="about-list-item-title">{p.title}</h3>
                            <p className="about-list-item-body">{p.body}</p>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            <div className="relative group">
              <div
                className={cn('about-image-frame-premium', 'border-0')}
                style={{
                  boxShadow: '18px 28px 64px -24px rgba(0, 0, 0, 0.065)',
                }}
              >
                <AboutValidatedImage
                  src="/images/funds-protection-page/funds-protection-model.webp"
                  alt={t.modelSectionImageAlt}
                  aspectClassName="aspect-[5/3] md:aspect-[16/10] w-full"
                  className="!bg-white"
                  imgClassName={cn(
                    'about-image-execution-img',
                    'origin-[88%_48%] scale-[1.04] motion-reduce:scale-100',
                    'object-cover object-[76%_50%] md:object-[82%_48%] lg:object-[88%_46%]',
                  )}
                />
              </div>

              <div className="about-frame-glow-blob" />
            </div>
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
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
                      'motion-reduce:!animate-none motion-reduce:!translate-y-0 motion-reduce:!opacity-100',
                    )}
                  >
                    <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">
                      {t.ctaButton}
                    </span>

                    <span className="btn-chevron-wrap btn-chevron-wrap-5">
                      <svg
                        className="btn-chevron-reveal h-5 w-5"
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
