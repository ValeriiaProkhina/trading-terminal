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
      className="hero-favorite-variant-root hero-favorite-copy relative flex min-h-[min(100svh,735px)] flex-col overflow-hidden bg-dark-primary antialiased section-divider md:min-h-[720px]"
    >
      <img
        src="/images/hero-city-skyline-1920.webp"
        srcSet="/images/hero-city-skyline-640.webp 640w, /images/hero-city-skyline-1024.webp 1024w, /images/hero-city-skyline-1920.webp 1920w"
        sizes="100vw"
        alt=""
        className="hero-favorite-zoom-boost absolute inset-0 z-0 h-full w-full object-cover md:object-center hero-favorite-image-inline"
      />

      <div
        className="hero-banner-brand-tint pointer-events-none absolute inset-0 z-[1] mix-blend-soft-light"
        aria-hidden
      />
      <div
        className="absolute inset-0 z-[2] pointer-events-none hero-favorite-overlay-readability-inline"
      />

      <div
        className="absolute inset-y-0 left-0 z-[3] pointer-events-none hero-favorite-overlay-left-focus-inline"
      />

      <div
        className="absolute inset-0 z-[4] pointer-events-none md:hidden hero-favorite-overlay-mobile-extra-inline"
      />

      {/* Content */}
      <div className="relative z-10 flex flex-1 w-full flex-col justify-end pt-6 pb-10 sm:pb-14 md:justify-center md:pt-12 md:pb-0 lg:pt-14">
        <div className={CONTAINER_CLASS}>
          <HeroFavoriteCopyBlock
            copy={copy}
            language={language}
            onStartTradingClick={onStartTradingClick}
            onOpenAccountClick={onOpenAccountClick}
            user={user}
          />
        </div>
      </div>
    </section>
  );
}