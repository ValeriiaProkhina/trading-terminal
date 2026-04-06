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
        /* Match reference: strong read on left, ~right third nearly clear; teal-black not flat neutral */
        .hero-hitech-human-root .hero-hitech-human-readability {
          background: linear-gradient(
            90deg,
            rgba(4, 42, 36, 0.56) 0%,
            rgba(6, 38, 32, 0.22) 30%,
            rgba(4, 28, 24, 0.07) 46%,
            transparent 62%
          );
        }
        @media (max-width: 767px) {
          .hero-hitech-human-root .hero-hitech-human-readability {
            background: linear-gradient(
              90deg,
              rgba(4, 42, 36, 0.6) 0%,
              rgba(6, 38, 32, 0.26) 38%,
              rgba(4, 28, 24, 0.1) 54%,
              transparent 72%
            );
          }
        }
        @keyframes heroHitechHumanZoom {
          0% {
            transform: scale(1);
          }
          100% {
            transform: scale(1.08);
          }
        }
        .hero-hitech-human-root .hero-hitech-human-bg {
          filter: brightness(1.06) saturate(1.02) contrast(0.93);
          transform-origin: center center;
          animation: heroHitechHumanZoom 8s ease-out infinite alternate;
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-hitech-human-root .hero-hitech-human-bg {
            animation: none;
            transform: scale(1);
          }
        }
        /* Default .hero-banner-right-glow + overlay can crush midtones — keep lift subtle */
        .hero-hitech-human-root .hero-hitech-human-right-glow {
          opacity: 0.42;
        }
      `}</style>
    <section
      className="hero-hitech-human-root hero-favorite-copy relative min-h-[720px] overflow-hidden bg-dark-primary antialiased section-divider"
    >
      {/* Layer 1: Dark 3D abstract — premium fintech identity */}
      <img
        src="/images/1BE84892-88AE-4467-BF58-2B02A8E36BA2.jpg"
        alt=""
        fetchPriority="high"
        className="hero-hitech-human-bg absolute inset-0 z-0 h-full w-full object-cover object-center"
      />
      {/* Layer 2: Neutral steel lift */}
      <div
        className="hero-banner-steel-cool absolute inset-0 z-0 pointer-events-none mix-blend-soft-light"
        aria-hidden
      />
      {/* Layer 3: Subtle moving highlight (GPU: transform only) */}
      <div className="hero-banner-abstract-light" aria-hidden>
        <div className="hero-banner-abstract-light__beam" />
      </div>
      {/* Layer 4: Directional readability — early fade so right ~35% stays open (ref screenshot) */}
      <div
        className="hero-hitech-human-readability pointer-events-none absolute inset-0 z-[2]"
        aria-hidden
      />
      {/* Layer 5: Soft right lift */}
      <div
        className="hero-hitech-human-right-glow hero-banner-right-glow pointer-events-none absolute inset-0 z-[2] mix-blend-overlay"
        aria-hidden
      />
      {/* Layer 6: Edge vignette — minimal; biased so right highlights stay vivid */}
      <div
        className="hero-banner-vignette pointer-events-none absolute inset-0 z-[2]"
        style={{
          background:
            'radial-gradient(ellipse 95% 115% at 72% 42%, transparent 52%, rgba(4, 32, 28, 0.04) 82%, rgba(3, 24, 20, 0.07) 100%)',
        }}
        aria-hidden
      />
      {/* Layer 7: Soft specular on cube geometry */}
      <div className="hero-banner-edge-glow" aria-hidden />
      {/* Layer 8: Subtle film grain (flatness break) */}
      <div className="hero-banner-grain" aria-hidden />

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
