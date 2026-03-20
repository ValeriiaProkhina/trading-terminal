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
      {/* Layer 1: Skyline hero — WebP (source JPG: 20845B21-93B5-4C7A-B183-E60BA9EE1FEF.JPG) */}
      <img
        src="/images/hero-city-skyline-1920.webp"
        srcSet="/images/hero-city-skyline-640.webp 640w, /images/hero-city-skyline-1024.webp 1024w, /images/hero-city-skyline-1920.webp 1920w"
        sizes="100vw"
        alt=""
        fetchPriority="high"
        className="hero-zoom hero-zoom--city absolute inset-0 h-full w-full object-cover object-center"
      />
      {/* Layer 2: Subtle brand green tint (midtones) — before readability gradient */}
      <div
        className="hero-banner-brand-tint absolute inset-0 pointer-events-none mix-blend-soft-light"
        aria-hidden
      />
      {/* Layer 3: Lighter left→right gradient — text readable, city visible */}
      <div
        className="hero-banner-overlay hero-banner-overlay--city absolute inset-0 pointer-events-none"
        aria-hidden
      />
      {/* Layer 4: Subtle right-side highlight (overlay blend) */}
      <div
        className="hero-banner-right-glow hero-banner-right-glow--city absolute inset-0 pointer-events-none mix-blend-overlay"
        aria-hidden
      />
      {/* Layer 5: Vignette — edge depth */}
      <div className="hero-banner-vignette hero-banner-vignette--city absolute inset-0 pointer-events-none" aria-hidden />

      {/* Content — slightly below center (55% top), minimal backdrop blur for readability */}
      <div className={`absolute left-0 right-0 top-[55%] z-10 -translate-y-1/2 ${CONTAINER_CLASS}`}>
        <div className="max-w-[520px]">
          <h3
            className="hero-eyebrow font-sans text-label font-medium uppercase tracking-widest text-white/70"
            style={{ textShadow: '0 1px 3px rgba(0,0,0,0.35)' }}
          >
            {bannerSubheadline}
          </h3>
          <h1
            className="hero-title mt-3 font-heading text-hero font-normal max-w-hero tracking-heading-1 text-white md:text-6xl xl:text-[4rem]"
            style={{ textShadow: '0 4px 12px rgba(0,0,0,0.5)' }}
          >
            {titleParts.map((part, i) => (
              <span key={i}>{part}</span>
            ))}
          </h1>
          {bannerDescription && (
            <p
              className="hero-description mt-6 font-sans text-[15px] font-normal leading-body text-white/80 xl:text-[17px]"
              style={{ textShadow: '0 1px 3px rgba(0,0,0,0.35)' }}
            >
              {bannerDescription}
            </p>
          )}
          <button
            type="button"
            onClick={onContactClick}
            className="hero-cta group mt-8 inline-flex h-[56px] items-center justify-center rounded bg-primary px-6 font-medium text-white shadow-md transition-[background-color,box-shadow] duration-200 ease-out hover:bg-primary/90 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-dark-primary"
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
