import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../ui/utils';
import { AboutValidatedImage } from './AboutValidatedImage';

export type AboutCarouselSlide = { src: string; alt: string };

type AboutPhotoCarouselProps = {
  slides: AboutCarouselSlide[];
  ariaLabel: string;
  prevLabel: string;
  nextLabel: string;
  goToSlideLabel: string;
  autoPlayMs?: number;
  className?: string;
};

export function AboutPhotoCarousel({
  slides,
  ariaLabel,
  prevLabel,
  nextLabel,
  goToSlideLabel,
  autoPlayMs = 5500,
  className,
}: AboutPhotoCarouselProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const n = slides.length;
  const go = useCallback(
    (dir: -1 | 1) => {
      setIndex((i) => (i + dir + n) % n);
    },
    [n],
  );

  useEffect(() => {
    if (n <= 1 || paused || autoPlayMs <= 0) {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
      return;
    }
    timerRef.current = setInterval(() => go(1), autoPlayMs);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [n, paused, autoPlayMs, go]);

  if (!n) return null;

  return (
    <section
      className={cn('relative', className)}
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative aspect-[21/9] min-h-[200px] w-full overflow-hidden rounded-2xl border border-black/[0.06] bg-muted/10 shadow-sm sm:min-h-[240px] md:aspect-[2.4/1]">
        {slides.map((slide, i) => (
          <div
            key={slide.src}
            className={cn(
              'absolute inset-0 transition-opacity duration-700 ease-out',
              i === index ? 'z-[1] opacity-100' : 'z-0 opacity-0 pointer-events-none',
            )}
            aria-hidden={i !== index}
          >
            <AboutValidatedImage
              src={slide.src}
              alt={slide.alt}
              className="h-full w-full"
              imgClassName="object-cover"
            />
          </div>
        ))}

        <button
          type="button"
          onClick={() => go(-1)}
          className="absolute left-2 top-1/2 z-[2] flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-black/[0.08] bg-surface-frost/95 text-foreground shadow-md backdrop-blur-sm transition hover:bg-surface-frost focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:left-4 sm:size-11"
          aria-label={prevLabel}
        >
          <ChevronLeft className="size-5" strokeWidth={2} aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          className="absolute right-2 top-1/2 z-[2] flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-black/[0.08] bg-surface-frost/95 text-foreground shadow-md backdrop-blur-sm transition hover:bg-surface-frost focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:right-4 sm:size-11"
          aria-label={nextLabel}
        >
          <ChevronRight className="size-5" strokeWidth={2} aria-hidden />
        </button>
      </div>

      <div className="mt-4 flex justify-center gap-2" role="tablist" aria-label={goToSlideLabel}>
        {slides.map((slide, i) => (
          <button
            key={slide.src}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`${goToSlideLabel} ${i + 1}`}
            className={cn(
              'h-2 min-w-8 rounded-full transition-all duration-300 touch-manipulation',
              i === index ? 'bg-accent w-10' : 'bg-foreground/15 hover:bg-foreground/25',
            )}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </section>
  );
}
