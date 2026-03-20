/**
 * BACKUP — light premium hero (office / BF790656) before switching to city skyline.
 * Styles: globals.css — .hero-banner--light, .hero-zoom--light, .hero-banner-overlay--light,
 * .hero-banner-grain--light, .hero-banner-heading-light, .hero-banner-body-light, .hero-banner-eyebrow-light
 * Not wired in App; restore by copying into HeroBanner.tsx if needed.
 */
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
      className="hero-banner--light relative min-h-[720px] overflow-hidden bg-[#FAFAF9] antialiased section-divider mt-header"
    >
      <img
        src="/images/BF790656-39FB-41CE-8B93-FA8BED8E8435.JPG"
        alt=""
        fetchPriority="high"
        className="hero-zoom hero-zoom--light absolute inset-0 z-0 h-full w-full object-cover object-top"
      />
      <div
        className="hero-banner-overlay--light absolute inset-0 z-[2] pointer-events-none"
        aria-hidden
      />
      <div className="hero-banner-grain hero-banner-grain--light" aria-hidden />

      <div className={`absolute left-0 right-0 top-[55%] z-10 -translate-y-1/2 ${CONTAINER_CLASS}`}>
        <div className="max-w-[min(100%,36rem)] text-left lg:max-w-[560px] lg:pl-12 xl:pl-20 2xl:pl-[120px]">
          <h3 className="hero-eyebrow hero-banner-eyebrow-light font-sans text-label font-medium uppercase tracking-widest text-[#555555]">
            {bannerSubheadline}
          </h3>
          <h1 className="hero-title hero-banner-heading-light mt-3 max-w-[min(100%,36rem)] font-heading text-hero font-light tracking-heading-1 text-[#1A1A1A] md:text-6xl xl:text-[4rem]">
            {titleParts.map((part, i) => (
              <span key={i}>{part}</span>
            ))}
          </h1>
          {bannerDescription && (
            <p className="hero-description hero-banner-body-light mt-6 font-sans text-[15px] font-normal leading-body text-[#555555] xl:text-[17px]">
              {bannerDescription}
            </p>
          )}
          <button
            type="button"
            onClick={onContactClick}
            className="hero-cta group mt-8 inline-flex h-[56px] items-center justify-center rounded border border-primary/25 bg-primary px-6 font-medium text-white shadow-md shadow-black/10 transition-[background-color,box-shadow,transform,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary hover:brightness-[1.03] hover:shadow-lg hover:shadow-black/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAF9]"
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
