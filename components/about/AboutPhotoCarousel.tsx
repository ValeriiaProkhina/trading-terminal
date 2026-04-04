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
      <div
        className="
          group relative
          aspect-[21/9] min-h-[200px] w-full
          overflow-hidden rounded-2xl
  
          border border-black/[0.06]
          bg-black/5
  
          shadow-[0_20px_60px_rgba(0,0,0,0.12)]
          sm:min-h-[240px]
          md:aspect-[2.4/1]
        "
      >
        {/* Slides */}
        {slides.map((slide, i) => (
          <div
            key={slide.src}
            className={cn(
              'absolute inset-0 transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]',
              i === index ? 'z-[1] opacity-100' : 'z-0 opacity-0 pointer-events-none',
            )}
            aria-hidden={i !== index}
          >
            <AboutValidatedImage
              src={slide.src}
              alt={slide.alt}
              className="h-full w-full"
              imgClassName="object-cover scale-[1.02] transition-transform duration-[1600ms] ease-out group-hover:scale-[1.04]"
            />
          </div>
        ))}
  
        {/* ✨ CINEMATIC OVERLAY (без білого) */}
        <div className="pointer-events-none absolute inset-0 z-[1]">
          {/* subtle dark depth */}
          <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.18),transparent_60%)]" />
  
          {/* soft vignette */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,transparent_60%,rgba(0,0,0,0.25))]" />
        </div>
  
        {/* LEFT BUTTON */}
        <button
          type="button"
          onClick={() => go(-1)}
          className="
            absolute left-3 sm:left-4 top-1/2 z-[2]
            flex size-10 sm:size-11
            -translate-y-1/2
  
            items-center justify-center
            rounded-full
  
            border border-white/20
            bg-white/10
            backdrop-blur-xl
  
            text-white
  
            shadow-[0_8px_30px_rgba(0,0,0,0.25)]
  
            opacity-0 translate-y-2 scale-95
            group-hover:opacity-100 group-hover:translate-y-0 group-hover:scale-100
  
            transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]
  
            hover:bg-white/20 hover:shadow-[0_12px_40px_rgba(0,0,0,0.35)]
  
            focus-visible:outline-none
            focus-visible:ring-2 focus-visible:ring-white/40
          "
          aria-label={prevLabel}
        >
          <ChevronLeft className="size-5" strokeWidth={2} aria-hidden />
        </button>
  
        {/* RIGHT BUTTON */}
        <button
          type="button"
          onClick={() => go(1)}
          className="
            absolute right-3 sm:right-4 top-1/2 z-[2]
            flex size-10 sm:size-11
            -translate-y-1/2
  
            items-center justify-center
            rounded-full
  
            border border-white/20
            bg-white/10
            backdrop-blur-xl
  
            text-white
  
            shadow-[0_8px_30px_rgba(0,0,0,0.25)]
  
            opacity-0 translate-y-2 scale-95
            group-hover:opacity-100 group-hover:translate-y-0 group-hover:scale-100
  
            transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]
  
            hover:bg-white/20 hover:shadow-[0_12px_40px_rgba(0,0,0,0.35)]
  
            focus-visible:outline-none
            focus-visible:ring-2 focus-visible:ring-white/40
          "
          aria-label={nextLabel}
        >
          <ChevronRight className="size-5" strokeWidth={2} aria-hidden />
        </button>
      </div>
  
      {/* DOTS */}
      <div
        className="mt-5 flex justify-center gap-2.5"
        role="tablist"
        aria-label={goToSlideLabel}
      >
        {slides.map((slide, i) => (
          <button
            key={slide.src}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`${goToSlideLabel} ${i + 1}`}
            className={cn(
              `
              h-[6px]
              rounded-full
              transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]
            `,
              i === index
                ? 'w-10 bg-primary shadow-[0_0_0_1px_rgba(0,0,0,0.05)]'
                : 'w-6 bg-black/20 hover:bg-black/40',
            )}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </section>
  );
}