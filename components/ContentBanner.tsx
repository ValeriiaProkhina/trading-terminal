import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Language } from '../App';
import { translations } from '../translations';
import { PAGE_CONTENT_MAX_CLASS } from '../config/layout';
import { TRADING_PLATFORMS_DEVICES_SRC } from '../config/tradingPlatformSectionMedia';
import { cn } from './ui/utils';
import { openOpenAccountFlow } from '../utils/openOpenAccountFlow';

const BANNER_BG_WEBP = '/images/background1.webp';
const BANNER_BG_JPG = '/images/background1.JPG';

/** With `webp`, `<picture>` serves WebP when supported. With only `fallback`, a single raster (e.g. JPG) is used. */
export type ContentBannerBackground =
  | { webp: string; fallback: string }
  | { fallback: string };

export type ContentBannerVisualTheme = 'light' | 'platform';

export type ContentBannerProps = {
  language: Language;
  title: string;
  /** Основний абзац під заголовком. Якщо задано `subtitle`, це другий рівень (розгорнутий текст). */
  description: string;
  /** Опційний підзаголовок між `title` і `description` (наприклад, hero торгової платформи). */
  subtitle?: string;
  breadcrumbs?: ReactNode;
  /** Light photo hero (default) or dark «TradingPlatforms» section look (gradient, noise, devices art). */
  visualTheme?: ContentBannerVisualTheme;
  background?: ContentBannerBackground;
  ctaTo?: string;
  ctaText?: string;
  className?: string;
};

function CtaLink({
  to,
  className,
  children,
  ...linkRest
}: {
  to: string;
  className: string;
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<typeof Link>, 'to' | 'className' | 'children'>) {
  if (to.includes('#')) {
    const [pathname, hashPart] = to.split('#');
    return (
      <Link
        to={{ pathname: pathname || '/', hash: hashPart || undefined }}
        className={className}
        {...linkRest}
      >
        {children}
      </Link>
    );
  }
  return (
    <Link to={to} className={className} {...linkRest}>
      {children}
    </Link>
  );
}

export function ContentBanner({
  language,
  title,
  description,
  subtitle,
  ctaTo,
  ctaText,
  className,
  breadcrumbs,
  background,
  visualTheme = 'light',
}: ContentBannerProps) {
  const isPlatform = visualTheme === 'platform';
  const bannerWebp =
    isPlatform
      ? undefined
      : background == null
        ? BANNER_BG_WEBP
        : 'webp' in background
          ? background.webp
          : undefined;
  const bannerFallback =
    isPlatform ? '' : (background?.fallback ?? BANNER_BG_JPG);
  const useLink = Boolean(ctaTo);

  const openAccountLabel =
    translations[language]?.hero?.openAccountCta ?? translations.en.hero.openAccountCta;

  const linkOrButtonLabel = ctaText ?? openAccountLabel;

  const ctaClassName =
    'hero-cta hero-cta-primary hero-reveal group btn-hero-primary !shadow-none hover:!bg-primary-active hover:!shadow-[0_14px_32px_rgba(0,0,0,0.34)] motion-reduce:!animate-none motion-reduce:!opacity-100 motion-reduce:!translate-y-0';

  /** Match About hero: accent line moves only when the primary CTA is hovered, not the whole glass block. */
  const accentLineHoverClass =
    'group-has-[[data-content-banner-cta]:hover]/hero:translate-x-[180%]';

  const bannerMinHeightClass = isPlatform
    ? 'min-h-[420px] md:min-h-[480px] lg:min-h-[560px]'
    : 'min-h-[380px] md:min-h-[440px] lg:min-h-[480px]';

  return (
    <section
      className={cn(
        'relative w-full min-w-0',
        isPlatform ? 'overflow-hidden' : 'overflow-x-clip',
        'flex flex-col justify-center',
        bannerMinHeightClass,
        isPlatform &&
          'antialiased dark-noise section-divider section-vignette bg-section-platform text-on-dark-body',
        className,
      )}
    >
      {/* Background */}
      {isPlatform ? (
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden>
          <div
            className="
            absolute inset-y-0 top-10 right-0 z-0
            flex items-center justify-end
          
            w-[1100px] max-w-none
          
            max-lg:right-[-10%]
            xl:right-[-140px]
            2xl:right-[-100px]
          "
          >
            <div className="relative h-full w-full min-h-[200px] max-lg:pb-2">
              <div className="platform-glow" aria-hidden />
              <div
                className="absolute right-[6%] top-[42%] z-0 h-[min(260px,42vw)] w-[min(260px,42vw)] max-h-[320px] max-w-[320px] -translate-y-1/2 bg-primary/10 blur-[100px] xl:top-1/2 xl:blur-[120px]"
                aria-hidden
              />
              <img
  src={TRADING_PLATFORMS_DEVICES_SRC}
  alt=""
  width={1162}
  height={600}
  decoding="async"
  className="
  relative z-[1] ml-auto w-full
  object-contain object-right

  h-auto
  max-h-[320px]
  sm:max-h-[380px]
  md:max-h-[440px]
  lg:max-h-[500px]
  xl:max-h-[560px]

  xl:object-center
"
/>
            </div>
          </div>
          <div
            className="
              absolute inset-y-0 left-0 z-[2] w-[min(100%,920px)] max-w-[88%]
              bg-gradient-to-r from-bg-dark/95 via-bg-dark/70 to-transparent
              sm:max-w-[82%] md:max-w-[76%] lg:via-bg-dark/78 xl:max-w-[58%] xl:via-bg-dark/45
            "
            aria-hidden
          />
          <div className="vignette-overlay !z-[3]" aria-hidden />
        </div>
      ) : (
        <div className="pointer-events-none absolute inset-0 z-0" aria-hidden>

  <picture className="absolute inset-0 block">
    {bannerWebp ? <source type="image/webp" srcSet={bannerWebp} /> : null}
    <img
      src={bannerFallback}
      alt=""
      className="h-full w-full object-cover object-right 
        opacity-[0.75] contrast-[1.35] brightness-[1.02] saturate-[0.8] sharp-img"
      decoding="async"
    />
  </picture>


  <div
    className="absolute inset-0"
    style={{
      background:
        'linear-gradient(90deg, #FFFFFF 0%, #FFFFFF 25%, rgba(255,255,255,0.8) 40%, rgba(255,255,255,0) 70%)',
    }}
  />

  <div 
    className="absolute inset-0"
    style={{
      background: 'radial-gradient(circle at 75% 45%, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0) 55%)',
    }}
  />

  <div 
    className="absolute inset-0 opacity-50"
    style={{
      background: 'linear-gradient(115deg, transparent 60%, rgba(255,255,255,0.3) 70%, rgba(255,255,255,0.6) 72%, rgba(255,255,255,0.1) 75%, transparent 85%)',
    }}
  />

  <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />

  <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_50%,rgba(3,89,74,0.05)_0%,transparent_40%)]" />
</div>
      )}

      {/* Content */}
      <div className={cn('relative z-10 py-12 md:py-16 lg:py-20', PAGE_CONTENT_MAX_CLASS)}>
        <div className="max-w-[520px] w-full text-left group/hero relative">
          
          {/* Glass panel — left edge = text column (no negative left; matches px-6 rail with body below) */}
          <div
            className={cn(
              'pointer-events-none absolute left-0 top-[-12px] bottom-[-12px] right-[-10px]',
              'sm:right-[-12px]',
              'md:top-[-14px] md:bottom-[-14px] md:right-[-14px]',
              'rounded-2xl backdrop-blur-[12px] md:backdrop-blur-[16px]',
              isPlatform
                ? 'border border-white/10 bg-white/[0.04] backdrop-blur-[18px] shadow-[0_20px_60px_rgba(0,0,0,0.45)]'
                : 'border border-white/40 bg-white/[0.14] md:bg-white/[0.10] shadow-[0_10px_40px_rgba(15,23,42,0.035)]',
            )}
          />

          {/* Inset from glass: ~20–24px ↔ matches rounded-2xl + border; ↕ balances top/bottom glass bleed */}
          <div className="relative z-10 px-5 py-4 md:px-6 md:py-5">
            {breadcrumbs && (
              <div
                className={cn(
                  'mb-3 [&_a:hover]:!text-primary',
                  isPlatform
                    ? '[&_*]:!text-white/55 [&_a]:!text-white/60'
                    : '[&_*]:!text-black/50',
                )}
              >
                {breadcrumbs}
              </div>
            )}

            {/* Accent line — animates on CTA hover only (see About hero) */}
            <div className="mb-5 relative h-px w-full overflow-hidden">
              <div
                className={cn(
                  'absolute left-0 top-0 h-full w-24 md:w-32',
                  'bg-gradient-to-r from-primary via-primary/40 to-transparent',
                  'opacity-70 transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]',
                  accentLineHoverClass,
                )}
              />
            </div>

            {/* Title */}
            <h1
              className={cn(
                'font-heading text-[30px] sm:text-[34px] md:text-[40px] xl:text-[42px]',
                'font-light leading-[1.12] tracking-[-0.015em]',
                isPlatform ? 'text-on-dark-heading' : 'text-[#1f2933]',
              )}
            >
              {title}
            </h1>

            {/* Subtitle (optional) + description */}
            {subtitle ? (
              <>
                <p
                  className={cn(
                    'mt-4 max-w-[460px] text-[15px] font-normal leading-[1.55]',
                    isPlatform ? 'text-on-dark' : 'text-[#1f2933]/85',
                  )}
                >
                  {subtitle}
                </p>
                <p
                  className={cn(
                    'mt-3 max-w-[480px] text-[14px] font-light leading-[1.6]',
                    isPlatform ? 'text-on-dark/90' : 'text-[#1f2933]/75',
                  )}
                >
                  {description}
                </p>
              </>
            ) : (
              <p
                className={cn(
                  'mt-4 max-w-[460px] text-[15px] leading-[1.55]',
                  isPlatform ? 'text-on-dark' : 'text-[#1f2933]/85',
                )}
              >
                {description}
              </p>
            )}

            {/* CTA */}
            <div className="mt-6 md:mt-8">
              {useLink ? (
                <CtaLink
                  to={ctaTo!}
                  className={cn(ctaClassName, 'no-underline')}
                  data-content-banner-cta
                >
                  <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">
                    {linkOrButtonLabel}
                  </span>
                  <span className="btn-chevron-wrap btn-chevron-wrap-5">
                    <svg
                      className="h-5 w-5 btn-chevron-reveal"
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
                </CtaLink>
              ) : (
                <button
                  type="button"
                  className={ctaClassName}
                  data-content-banner-cta
                  onClick={openOpenAccountFlow}
                >
                  <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">
                    {linkOrButtonLabel}
                  </span>
                  <span className="btn-chevron-wrap btn-chevron-wrap-5">
                    <svg
                      className="h-5 w-5 btn-chevron-reveal"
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
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}