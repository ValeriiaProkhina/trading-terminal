/**
 * BACKUP — light premium hero (office / BF790656) before switching to city skyline.
 * Light veil: scoped in this file (`.hero-light-office-veil`). Optional globals/hitech-hero:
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
    <>
      {/* Scoped: softer zoom than global .hero-zoom (1.12); only this section */}
      <style>{`
        @keyframes hero-office-soft-zoom {
          from { transform: scale(1); }
          to { transform: scale(1.042); }
        }
        .hero-light-office-root .hero-office-soft-zoom-img {
          animation: hero-office-soft-zoom 18s ease-in-out infinite alternate;
          transform-origin: center top;
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-light-office-root .hero-office-soft-zoom-img {
            animation: none;
            transform: scale(1);
          }
        }
        /* Isolated light “backplate”: soft white / warm paper, dense under copy, clear on subject (ref screenshots) */
        .hero-light-office-root .hero-light-office-veil {
          position: absolute;
          inset: 0;
          z-index: 2;
          pointer-events: none;
          background:
            linear-gradient(
              to top right,
              rgba(255, 255, 255, 0.88) 0%,
              rgba(255, 255, 255, 0.38) 42%,
              rgba(255, 255, 255, 0.08) 62%,
              transparent 76%
            ),
            linear-gradient(
              90deg,
              rgba(250, 250, 249, 0.72) 0%,
              rgba(255, 255, 255, 0.32) 48%,
              rgba(255, 255, 255, 0.06) 68%,
              transparent 88%
            );
        }
        @media (min-width: 1024px) {
          .hero-light-office-root .hero-light-office-veil {
            background:
              linear-gradient(
                to top right,
                rgba(255, 255, 255, 0.55) 0%,
                rgba(255, 255, 255, 0.14) 50%,
                transparent 72%
              ),
              linear-gradient(
                90deg,
                rgba(255, 255, 255, 0.78) 0%,
                rgba(250, 250, 249, 0.4) 40%,
                rgba(255, 255, 255, 0.1) 58%,
                transparent 82%
              );
          }
        }
      `}</style>
    <section
      className="hero-light-office-root hero-banner--light relative min-h-[820px] overflow-hidden bg-[#FAFAF9] antialiased section-divider"
    >
      <img
        src="/images/BF790656-39FB-41CE-8B93-FA8BED8E8435.JPG"
        alt=""
        fetchPriority="high"
        className="hero-office-soft-zoom-img absolute inset-0 z-0 h-full w-full object-cover object-top"
      />
      {/* Soft white / paper veil — isolated; replaces dark scrim + global overlay--light */}
      <div className="hero-light-office-veil" aria-hidden />
      <div className="hero-banner-grain hero-banner-grain--light" aria-hidden />

      <div className={`absolute left-0 right-0 top-[55%] z-10 -translate-y-1/2 ${CONTAINER_CLASS}`}>
        <div className="max-w-[min(100%,36rem)] text-left lg:max-w-[560px] lg:pl-12 xl:pl-20 2xl:pl-[120px]">
          <h3 className="hero-eyebrow hero-banner-eyebrow-light font-sans text-label font-medium uppercase tracking-widest text-[#3a3a3a]">
            {bannerSubheadline}
          </h3>
          <h1 className="hero-title hero-banner-heading-light mt-3 max-w-[min(100%,36rem)] font-heading text-4xl font-light leading-[1.12] tracking-heading-1 text-[#141414] md:text-5xl xl:text-[3.25rem]">
            {titleParts.map((part, i) => (
              <span key={i}>{part}</span>
            ))}
          </h1>
          {bannerDescription && (
            <p className="hero-description hero-banner-body-light mt-6 font-sans text-[15px] font-normal leading-body text-[#3d3d3d] xl:text-[17px]">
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
    </>
  );
}
