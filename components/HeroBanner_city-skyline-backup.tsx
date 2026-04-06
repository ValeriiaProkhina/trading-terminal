import { Language } from '../App';
import { CONTAINER_CLASS } from '../config/layout';
import { getFavoriteHeroCopy } from './heroFavoriteCopy';
import { HeroFavoriteCopyBlock } from './HeroFavoriteCopyBlock';

interface HeroBannerProps {
  language: Language;
  onContactClick?: () => void;
  onStartTradingClick?: () => void;
  onOpenAccountClick?: () => void;
  user?: unknown;
}

export function HeroBanner({
  language,
  onStartTradingClick,
  onOpenAccountClick,
  user,
}: HeroBannerProps) {
  const copy = getFavoriteHeroCopy(language);

  return (
    <>
      <style>{`
        @keyframes heroCitySkylineZoomBoost {
          from { transform: scale(1); }
          to { transform: scale(1.075); }
        }
        .hero-city-skyline-variant .hero-city-skyline-zoom-boost {
          filter: brightness(1.05) contrast(1.05);
          animation: heroCitySkylineZoomBoost 20s ease-in-out infinite alternate;
          transform-origin: center center;
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-city-skyline-variant .hero-city-skyline-zoom-boost {
            animation: none;
            transform: scale(1);
          }
        }
      `}</style>
    <section
      className="hero-city-skyline-variant hero-favorite-copy relative min-h-[720px] overflow-hidden bg-dark-primary antialiased section-divider"
    >
      {/* Layer 1: Skyline hero — IMG_7778.JPG (isolated zoom, slightly stronger than global hero-zoom--city) */}
      <img
        src="/images/IMG_7778.JPG"
        alt=""
        fetchPriority="high"
        className="hero-city-skyline-zoom-boost absolute inset-0 h-full w-full object-cover object-center"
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

      {/* Content — same copy/CTA chrome as favorite; position unchanged */}
      <div className={`absolute left-0 right-0 top-[55%] z-10 -translate-y-1/2 ${CONTAINER_CLASS}`}>
        <HeroFavoriteCopyBlock
          copy={copy}
          language={language}
          onStartTradingClick={onStartTradingClick}
          onOpenAccountClick={onOpenAccountClick}
          user={user}
        />
      </div>
    </section>
    </>
  );
}
