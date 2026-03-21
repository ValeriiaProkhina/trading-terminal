/**
 * BACKUP — «фаворит вариант» (city skyline HeroBanner)
 *
 * Снимок текущего `HeroBanner.tsx` на момент бекапа. Не подключён в App.
 * Восстановление: скопировать содержимое в `HeroBanner.tsx` или заменить импорт.
 *
 * Связанные стили: `styles/heroBanner-favorite-variant.backup.css`
 * (тот же набор правил дублируется в `styles/globals.css`.)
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
      <style>{`
        @keyframes heroFavoriteVariantZoomBoost {
          from { transform: scale(1.05); }
          to { transform: scale(1.09); }
        }
        .hero-favorite-variant-root .hero-favorite-zoom-boost {
          filter: brightness(1.08) contrast(1.04);
          animation: heroFavoriteVariantZoomBoost 8s ease-in-out 0s infinite alternate;
          transform-origin: center center;
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-favorite-variant-root .hero-favorite-zoom-boost {
            animation: none;
            transform: scale(1.05);
          }
        }
        /* Scoped overlay: replaces global .hero-banner-overlay--city (no double dark stack) */
        .hero-favorite-variant-root .hero-favorite-readability {
          position: absolute;
          inset: 0;
          z-index: 2;
          pointer-events: none;
          background: linear-gradient(
            90deg,
            rgba(0, 0, 0, 0.4) 0%,
            rgba(0, 0, 0, 0.3) 45%,
            rgba(0, 0, 0, 0.12) 62%,
            transparent 82%
          );
        }
        @media (max-width: 767px) {
          .hero-favorite-variant-root .hero-favorite-readability {
            background: linear-gradient(
              90deg,
              rgba(0, 0, 0, 0.42) 0%,
              rgba(0, 0, 0, 0.3) 48%,
              rgba(0, 0, 0, 0.14) 64%,
              transparent 85%
            );
          }
        }
        .hero-favorite-variant-root .hero-favorite-right-glow {
          position: absolute;
          inset: 0;
          z-index: 2;
          pointer-events: none;
          mix-blend-mode: overlay;
          background: linear-gradient(to left, rgba(255, 255, 255, 0.08), transparent 40%);
        }
        .hero-favorite-variant-root .hero-favorite-vignette {
          position: absolute;
          inset: 0;
          z-index: 2;
          pointer-events: none;
          background: radial-gradient(
            ellipse 100% 100% at 68% 42%,
            transparent 55%,
            rgba(0, 0, 0, 0.05) 82%,
            rgba(0, 0, 0, 0.09) 100%
          );
        }
      `}</style>
    <section
      className="hero-favorite-variant-root relative min-h-[720px] overflow-hidden bg-dark-primary antialiased section-divider"
    >
      {/* Layer 1: City skyline — hero-city-skyline-640/1024/1920.webp (isolated zoom, slightly stronger than global) */}
      <img
        src="/images/hero-city-skyline-1920.webp"
        srcSet="/images/hero-city-skyline-640.webp 640w, /images/hero-city-skyline-1024.webp 1024w, /images/hero-city-skyline-1920.webp 1920w"
        sizes="100vw"
        alt=""
        fetchPriority="high"
        className="hero-favorite-zoom-boost absolute inset-0 z-0 h-full w-full object-cover object-center"
      />
      {/* Layer 2: Subtle brand green tint */}
      <div
        className="hero-banner-brand-tint pointer-events-none absolute inset-0 z-[1] mix-blend-soft-light"
        aria-hidden
      />
      {/* Layer 3: Left-weighted readability (scoped — avoids global city overlay + vignette stack) */}
      <div className="hero-favorite-readability" aria-hidden />
      {/* Layer 4: Right-edge highlight */}
      <div className="hero-favorite-right-glow" aria-hidden />
      {/* Layer 5: Soft vignette (scoped — much lighter than global .hero-banner-vignette--city) */}
      <div className="hero-favorite-vignette" aria-hidden />

      {/* Content — slightly below center (55%) */}
      <div className={`absolute left-0 right-0 top-[55%] z-10 -translate-y-1/2 ${CONTAINER_CLASS}`}>
        <div className="max-w-[510px]">
          <h3
            className="hero-eyebrow font-sans text-sm font-light uppercase text-white/90"
            style={{ textShadow: '0 1px 2px rgba(0,0,0,0.4)' }}
          >
            {bannerSubheadline}
          </h3>
          <h1
            className="hero-title mt-3 font-heading text-5xl font-[300] leading-[1.15] tracking-[-0.01em] text-white md:text-6xl xl:text-[4rem]"
            style={{ textShadow: '0 1px 2px rgba(0,0,0,0.4)' }}
          >
            {titleParts.map((part, i) => (
              <span key={i}>{part}</span>
            ))}
          </h1>
          {bannerDescription && (
            <p
              className="hero-description mt-6 font-sans text-[15px] font-normal leading-body text-white/85 xl:text-[17px]"
              style={{ textShadow: '0 1px 2px rgba(0,0,0,0.4)' }}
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
    </>
  );
}
