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
  const bannerTitleRaw = (t as { bannerTitle?: string }).bannerTitle ?? 'Global. Prime. Broker.';
  const titleParts = bannerTitleRaw.split(/\s+/).filter(Boolean);
  const bannerSubheadline = (t as { bannerSubheadline?: string }).bannerSubheadline ?? 'FIFTEEN YEARS OF WEALTH';
  const bannerDescription = (t as { bannerDescription?: string }).bannerDescription ?? '';
  const contactUs = (t as { contactUs?: string }).contactUs ?? 'Contact Us';

  return (
    <section
      className="relative min-h-[720px] overflow-hidden bg-dark-primary antialiased section-divider mt-header"
    >
      {/* Layer 1: Skyline hero — institutional fintech look */}
      <img
        src="/images/1BE84892-88AE-4467-BF58-2B02A8E36BA2.jpg"
        alt=""
        fetchPriority="high"
        className="hero-zoom absolute inset-0 h-full w-full object-cover object-center"
      />
      {/* Layer 2: Cool steel tint — desaturated skyline, institutional tone */}
      <div
        className="hero-banner-steel-cool absolute inset-0 pointer-events-none mix-blend-soft-light"
        aria-hidden
      />
      {/* Layer 3: Lighter left→right gradient — text readable, city visible */}
      <div
        className="absolute inset-0 pointer-events-none hero-banner-overlay"
        aria-hidden
      />
      {/* Layer 4: Subtle right-side highlight (overlay blend) */}
      <div
        className="hero-banner-right-glow absolute inset-0 pointer-events-none mix-blend-overlay"
        aria-hidden
      />
      {/* Layer 5: Vignette — edge depth */}
      <div className="hero-banner-vignette absolute inset-0 pointer-events-none" aria-hidden />

      {/* Content — left-aligned, high contrast; focal crop stays center on mobile */}
      <div className={`absolute left-0 right-0 top-[55%] z-10 -translate-y-1/2 ${CONTAINER_CLASS}`}>
        <div className="max-w-[560px] text-left">
          <h3
            className="hero-eyebrow font-sans text-label font-medium uppercase tracking-widest text-[#FFFFFF]"
            style={{ textShadow: '0 2px 6px rgba(0,0,0,0.35)' }}
          >
            {bannerSubheadline}
          </h3>
          <h1
            className="hero-title mt-3 max-w-[min(100%,36rem)] font-heading text-hero font-extralight tracking-heading-1 text-[#FFFFFF] md:text-6xl xl:text-[4rem]"
            style={{ textShadow: '0 2px 6px rgba(0,0,0,0.35)' }}
          >
            {titleParts.map((part, i) => (
              <span key={i}>{part}</span>
            ))}
          </h1>
          {bannerDescription && (
            <p
              className="hero-description mt-6 font-sans text-[15px] font-normal leading-body text-[#FFFFFF] xl:text-[17px]"
              style={{ textShadow: '0 2px 6px rgba(0,0,0,0.35)' }}
            >
              {bannerDescription}
            </p>
          )}
          <button
            type="button"
            onClick={onContactClick}
            className="hero-cta group mt-8 inline-flex h-[56px] items-center justify-center rounded border border-white/15 bg-primary px-6 font-medium text-white shadow-lg shadow-black/25 transition-[background-color,box-shadow,border-color] duration-200 ease-out hover:border-white/25 hover:bg-primary/90 hover:shadow-xl hover:shadow-black/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:ring-offset-2 focus-visible:ring-offset-dark-primary"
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
