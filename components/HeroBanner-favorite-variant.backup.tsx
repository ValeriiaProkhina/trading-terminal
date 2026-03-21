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

type FavoriteHeroCopy = {
  favoriteBannerHeadlineLine1?: string;
  favoriteBannerHeadlineLine2?: string;
  favoriteBannerDescription?: string;
  favoriteStatVolume?: string;
  favoriteStatVolumeLabel?: string;
  favoriteStatClients?: string;
  favoriteStatClientsLabel?: string;
  favoriteStatCountries?: string;
  favoriteStatCountriesLabel?: string;
  favoriteStatYear?: string;
  favoriteStatYearLabel?: string;
  startTrading?: string;
  openAccountCta?: string;
};

interface HeroBannerProps {
  language: Language;
  onContactClick?: () => void;
  onStartTradingClick?: () => void;
  onOpenAccountClick?: () => void;
}

export function HeroBanner({
  language,
  onStartTradingClick,
  onOpenAccountClick,
}: HeroBannerProps) {
  const t = (translations[language]?.hero ?? translations['en'].hero) as FavoriteHeroCopy;
  const headlineLine1 = t.favoriteBannerHeadlineLine1 ?? 'Institutional Access';
  const headlineLine2 = t.favoriteBannerHeadlineLine2 ?? 'for Private Capital';
  const description =
    t.favoriteBannerDescription ??
    'Frontegra Strategies is a U.S. broker providing direct access to global equities, derivatives, commodities, and digital assets through professional institutional-grade trading infrastructure.';
  const startTrading = t.startTrading ?? 'Start Trading';
  const openAccountCta = t.openAccountCta ?? 'Open Account';
  const stats: { value: string; label: string }[] = [
    { value: t.favoriteStatVolume ?? '$1.2B+', label: t.favoriteStatVolumeLabel ?? 'Total Trading Volume' },
    { value: t.favoriteStatClients ?? '15,000+', label: t.favoriteStatClientsLabel ?? 'Active Clients' },
    { value: t.favoriteStatCountries ?? '42', label: t.favoriteStatCountriesLabel ?? 'Countries Served' },
    { value: t.favoriteStatYear ?? '2011', label: t.favoriteStatYearLabel ?? 'Year Established' },
  ];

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
        /* Same motion as globals .hero-description / .hero-cta (heroFadeUp); slots between copy (0.5s) and CTAs (0.8s) */
        @keyframes heroFavoriteContentFadeUp {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .hero-favorite-variant-root .hero-favorite-stats-reveal {
          opacity: 0;
          animation: heroFavoriteContentFadeUp 0.88s ease 0.58s forwards;
        }
        /* After stats (≈0.58+0.88s); overrides global .hero-cta delay so order stays title → copy → stats → CTAs */
        .hero-favorite-variant-root .hero-cta {
          animation: heroFavoriteContentFadeUp 0.8s ease 1.42s forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-favorite-variant-root .hero-favorite-stats-reveal {
            animation: none;
            opacity: 1;
            transform: none;
          }
          .hero-favorite-variant-root .hero-cta {
            animation: none;
            opacity: 1;
            transform: none;
          }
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
        <div className="max-w-[min(100%,36rem)] lg:max-w-[40rem]">
          <h1
            className="hero-title font-heading text-4xl font-light leading-[1.12] tracking-[-0.02em] text-white md:text-5xl xl:text-[3.25rem]"
            style={{ textShadow: '0 1px 2px rgba(0,0,0,0.4)' }}
          >
            <span>{headlineLine1}</span>
            <span>{headlineLine2}</span>
          </h1>
          <p
            className="hero-description mt-5 font-sans text-[15px] font-normal leading-body text-white/85 xl:text-[17px]"
            style={{ textShadow: '0 1px 2px rgba(0,0,0,0.4)' }}
          >
            {description}
          </p>
          <div className="hero-favorite-stats-reveal mt-8 grid grid-cols-2 gap-x-6 gap-y-6 md:grid-cols-4 md:gap-x-8 md:gap-y-4">
            {stats.map(({ value, label }, i) => (
              <div key={i}>
                <div
                  className="font-heading text-2xl font-light tabular-nums text-white md:text-[1.75rem]"
                  style={{ textShadow: '0 1px 2px rgba(0,0,0,0.4)' }}
                >
                  {value}
                </div>
                <div
                  className="mt-1 max-w-[11rem] font-sans text-[11px] font-normal uppercase leading-snug tracking-wide text-white/70 md:text-xs"
                  style={{ textShadow: '0 1px 2px rgba(0,0,0,0.35)' }}
                >
                  {label}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onStartTradingClick?.()}
              className="hero-cta group inline-flex h-[56px] min-w-[10rem] items-center justify-center rounded-md bg-primary px-6 font-medium text-white shadow-md transition-[background-color,box-shadow] duration-200 ease-out hover:bg-primary/90 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-dark-primary"
            >
              <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">
                {startTrading}
              </span>
              <span className="btn-chevron-wrap btn-chevron-wrap-5">
                <ChevronRight className="h-5 w-5 btn-chevron-reveal" />
              </span>
            </button>
            <button
              type="button"
              onClick={() => onOpenAccountClick?.()}
              className="hero-cta inline-flex h-[56px] min-w-[10rem] items-center justify-center rounded-md border border-white/35 bg-transparent px-6 font-medium text-white shadow-sm transition-[background-color,border-color,box-shadow] duration-200 ease-out hover:border-white/50 hover:bg-white/10 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/35 focus-visible:ring-offset-2 focus-visible:ring-offset-dark-primary"
            >
              {openAccountCta}
            </button>
          </div>
        </div>
      </div>
    </section>
    </>
  );
}
