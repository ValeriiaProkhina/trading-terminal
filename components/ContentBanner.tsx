import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Language } from '../App';
import { translations } from '../translations';
import { PAGE_CONTENT_MAX_CLASS } from '../config/layout';
import { cn } from './ui/utils';
import { openOpenAccountFlow } from '../utils/openOpenAccountFlow';

const BANNER_BG_WEBP = '/images/background1.webp';
const BANNER_BG_JPG = '/images/background1.JPG';

export type ContentBannerProps = {
  language: Language;
  title: string;
  description: string;
  breadcrumbs?: ReactNode;
  background?: { webp: string; fallback: string };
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
  ctaTo,
  ctaText,
  className,
  breadcrumbs,
  background,
}: ContentBannerProps) {
  const bannerWebp = background?.webp ?? BANNER_BG_WEBP;
  const bannerFallback = background?.fallback ?? BANNER_BG_JPG;
  const useLink = Boolean(ctaTo);

  const openAccountLabel =
    translations[language]?.hero?.openAccountCta ?? translations.en.hero.openAccountCta;

  const linkOrButtonLabel = ctaText ?? openAccountLabel;

  const ctaClassName =
    'hero-cta hero-cta-primary hero-reveal group btn-hero-primary !shadow-none hover:!bg-primary-active hover:!shadow-[0_14px_32px_rgba(0,0,0,0.34)] motion-reduce:!animate-none motion-reduce:!opacity-100 motion-reduce:!translate-y-0';

  /** Match About hero: accent line moves only when the primary CTA is hovered, not the whole glass block. */
  const accentLineHoverClass =
    'group-has-[[data-content-banner-cta]:hover]/hero:translate-x-[180%]';

  return (
    <section
      className={cn(
        'relative w-full min-w-0 overflow-x-clip',
        'flex min-h-[320px] flex-col justify-center md:min-h-[380px] lg:min-h-[420px]',
        className,
      )}
    >
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden>
        <picture className="absolute inset-0 block">
          <source type="image/webp" srcSet={bannerWebp} />
          <img
            src={bannerFallback}
            alt=""
            className="h-full w-full object-cover object-center opacity-[0.6] saturate-[0.95]"
            decoding="async"
          />
        </picture>

        {/* Base overlay */}
        <div className="absolute inset-0 bg-white/10" />

        {/* Left gradient for readability */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.78) 22%, rgba(255,255,255,0.45) 42%, rgba(255,255,255,0.15) 65%, rgba(255,255,255,0.04) 82%, rgba(255,255,255,0) 96%)',
          }}
        />

        {/* Top fade */}
        <div className="absolute inset-x-0 top-0 h-[min(40%,220px)] bg-gradient-to-b from-white/70 to-transparent" />

        {/* Subtle depth */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(0,0,0,0.04),transparent_60%)]" />
      </div>

      {/* Content */}
      <div className={cn('relative z-10 py-12 md:py-16 lg:py-20', PAGE_CONTENT_MAX_CLASS)}>
        <div className="max-w-[520px] w-full text-left group/hero relative">
          
          {/* Glass panel — left edge = text column (no negative left; matches px-6 rail with body below) */}
          <div
            className="
              pointer-events-none absolute left-0 top-[-12px] bottom-[-12px] right-[-10px]
              sm:right-[-12px]
              md:top-[-14px] md:bottom-[-14px] md:right-[-14px]
              rounded-2xl
              border border-white/40
              bg-white/[0.14] md:bg-white/[0.10]
              shadow-[0_10px_40px_rgba(15,23,42,0.035)]
              backdrop-blur-[12px] md:backdrop-blur-[16px]
            "
          />

          {/* Inset from glass: ~20–24px ↔ matches rounded-2xl + border; ↕ balances top/bottom glass bleed */}
          <div className="relative z-10 px-5 py-4 md:px-6 md:py-5">
            {breadcrumbs && (
              <div className="mb-3 [&_*]:!text-black/50 [&_a:hover]:!text-primary">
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
            <h1 className="
              font-heading
              text-[30px] sm:text-[34px] md:text-[40px] xl:text-[42px]
              font-light
              leading-[1.12]
              tracking-[-0.015em]
              text-[#1f2933]
            ">
              {title}
            </h1>

            {/* Description */}
            <p className="mt-4 max-w-[460px] text-[15px] leading-[1.55] text-[#1f2933]/85">
              {description}
            </p>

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
                    {openAccountLabel}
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