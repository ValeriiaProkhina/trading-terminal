import { useState } from 'react';
import type { Language } from '../App';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { HeroBanner as HeroBannerHitechHuman } from './HeroBanner_backup-hitech-human';
import { HeroBanner as HeroBannerCitySkyline } from './HeroBanner_city-skyline-backup';
import { HeroBanner as HeroBannerLightOffice } from './HeroBanner_light-office-backup';
import { HeroBanner as HeroBannerFavorite } from './HeroBanner-favorite-variant.backup';
import { cn } from './ui/utils';

const BANNER_COUNT = 4;

type HeroBannerSwitcherProps = {
  language: Language;
  onContactClick?: () => void;
  /** City skyline (favorite) primary CTA → login sidebar (#login) */
  onStartTradingClick?: () => void;
  /** City skyline (favorite) secondary CTA → Open Account sidebar (#register) */
  onOpenAccountClick?: () => void;
};

/**
 * Renders exactly one hero variant at a time (no cross-fade). Default: favorite (city skyline) = index 3.
 */
export function HeroBannerSwitcher({
  language,
  onContactClick,
  onStartTradingClick,
  onOpenAccountClick,
}: HeroBannerSwitcherProps) {
  const [currentIndex, setCurrentIndex] = useState(3);

  const go = (delta: number) => {
    setCurrentIndex((i) => (i + delta + BANNER_COUNT) % BANNER_COUNT);
  };

  const shared = { language, onContactClick };

  return (
    <div className="relative">
      {currentIndex === 0 && <HeroBannerHitechHuman {...shared} />}
      {currentIndex === 1 && <HeroBannerCitySkyline {...shared} />}
      {currentIndex === 2 && <HeroBannerLightOffice {...shared} />}
      {currentIndex === 3 && (
        <HeroBannerFavorite
          {...shared}
          onStartTradingClick={onStartTradingClick}
          onOpenAccountClick={onOpenAccountClick}
        />
      )}

      <div className="pointer-events-none absolute inset-0 z-[15] flex flex-col justify-between py-4 md:py-6">
        <div className="pointer-events-none flex min-h-0 flex-1 items-center justify-between px-1 md:px-3">
          <button
            type="button"
            aria-label="Previous hero variant"
            onClick={() => go(-1)}
            className="pointer-events-auto rounded p-1 text-white opacity-20 [text-shadow:0_1px_3px_rgba(0,0,0,0.85)] transition-opacity hover:opacity-50 focus-visible:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/35"
          >
            <ChevronLeft className="size-7 md:size-8" strokeWidth={1.25} aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Next hero variant"
            onClick={() => go(1)}
            className="pointer-events-auto rounded p-1 text-white opacity-20 [text-shadow:0_1px_3px_rgba(0,0,0,0.85)] transition-opacity hover:opacity-50 focus-visible:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/35"
          >
            <ChevronRight className="size-7 md:size-8" strokeWidth={1.25} aria-hidden />
          </button>
        </div>

        <div className="pointer-events-none flex justify-center gap-2 pb-1 md:pb-2">
          {Array.from({ length: BANNER_COUNT }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Hero variant ${i + 1} of ${BANNER_COUNT}`}
              aria-current={i === currentIndex ? 'true' : undefined}
              onClick={() => setCurrentIndex(i)}
              className={cn(
                'pointer-events-auto size-1.5 rounded-full transition-opacity [box-shadow:0_0_0_1px_rgba(0,0,0,0.25)]',
                i === currentIndex ? 'bg-white/55 opacity-60' : 'bg-white/25 opacity-30 hover:opacity-50',
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
