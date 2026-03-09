import { Language } from '../App';
import { CONTAINER_CLASS } from '../config/layout';
import { translations } from '../translations';
import { ChevronRight } from 'lucide-react';

interface HeroBannerProps {
  language: Language;
  onContactClick?: () => void;
}

export function HeroBanner({ language, onContactClick }: HeroBannerProps) {
  const t = translations[language]?.hero ?? translations['en'].hero;
  const bannerTitle = (t as { bannerTitle?: string }).bannerTitle ?? 'Global. Prime. Broker.';
  const bannerSubheadline = (t as { bannerSubheadline?: string }).bannerSubheadline ?? 'FIFTEEN YEARS OF WEALTH';
  const bannerDescription = (t as { bannerDescription?: string }).bannerDescription ?? '';
  const contactUs = (t as { contactUs?: string }).contactUs ?? 'Contact Us';

  return (
    <section
      className="relative min-h-[600px] flex items-center overflow-hidden bg-dark-primary antialiased section-divider"
      style={{ marginTop: '72px' }}
    >
      {/* Layer 1: Background image */}
      <img
        src="/images/hero-fireworks.webp"
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-bottom hero-zoom"
      />
      {/* Layer 2: Strong dark gradient from left (text readability); smoother on mobile */}
      <div
        className="absolute inset-0 pointer-events-none hero-banner-overlay"
        aria-hidden
      />
      {/* Layer 3: Subtle right-side glow (fireworks area) */}
      <div className="absolute inset-0 bg-gradient-to-l from-orange-500/10 via-transparent to-transparent pointer-events-none mix-blend-screen" aria-hidden />

      {/* Content */}
      <div className={`relative z-10 ${CONTAINER_CLASS}`}>
        <div className="max-w-[420px]">
          <h3
            className="font-sans text-sm font-light uppercase tracking-[0.2em] text-white/90"
            style={{ textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}
          >
            {bannerSubheadline}
          </h3>
          <h1
            className="mt-3 font-heading text-5xl font-light leading-heading-1 lg:leading-heading-desktop tracking-heading-1 text-white md:text-6xl xl:text-[4rem]"
            style={{ textShadow: '0 2px 4px rgba(0,0,0,0.4)' }}
          >
            {bannerTitle}
          </h1>
          {bannerDescription && (
            <p
              className="mt-6 font-sans text-[15px] font-normal leading-body text-white/90 xl:text-[17px]"
              style={{ textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}
            >
              {bannerDescription}
            </p>
          )}
          <button
            type="button"
            onClick={onContactClick}
            className="group mt-8 inline-flex h-[56px] items-center justify-center rounded bg-primary px-6 font-medium text-white transition-colors duration-200 ease-out btn-primary-hover hover:bg-primary-active focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-dark-primary"
          >
            <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">
              {contactUs}
            </span>
            <span className="btn-chevron-wrap btn-chevron-wrap-5">
              <ChevronRight className="h-5 w-5 btn-chevron-reveal" />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
