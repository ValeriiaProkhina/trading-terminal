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
    <section
      className="hero-favorite-variant-root hero-favorite-copy relative min-h-[75vh] overflow-hidden bg-dark-primary antialiased section-divider md:flex md:min-h-[720px] md:flex-col"
    >
      {/* Layer 1: City skyline — hero-city-skyline-640/1024/1920.webp (isolated zoom, slightly stronger than global) */}
      <img
        src="/images/hero-city-skyline-1920.webp"
        srcSet="/images/hero-city-skyline-640.webp 640w, /images/hero-city-skyline-1024.webp 1024w, /images/hero-city-skyline-1920.webp 1920w"
        sizes="100vw"
        alt=""
        fetchPriority="high"
        className="hero-favorite-zoom-boost absolute inset-0 z-0 h-full w-full object-cover object-bottom md:object-center"
      />
      {/* Layer 2: Subtle brand green tint */}
      <div
        className="hero-banner-brand-tint pointer-events-none absolute inset-0 z-[1] mix-blend-soft-light"
        aria-hidden
      />
      {/* Layer 3: Vertical readability scrim */}
      <div className="hero-favorite-readability" aria-hidden />
      {/* Layer 4: Localized contrast behind left text column only (radial + L→R fade) */}
      <div className="hero-favorite-text-contrast" aria-hidden />

      {/* Content — low on mobile (darker band); md+ in-flow + flex-centered */}
      <div className="absolute bottom-0 left-0 right-0 z-10 flex w-full flex-col justify-end pt-6 pb-14 md:relative md:bottom-auto md:flex-1 md:justify-center md:pt-12 md:pb-0 lg:pt-14">
        <div className={CONTAINER_CLASS}>
          <HeroFavoriteCopyBlock
            copy={copy}
            onStartTradingClick={onStartTradingClick}
            onOpenAccountClick={onOpenAccountClick}
            user={user}
          />
        </div>
      </div>
    </section>
  );
}
