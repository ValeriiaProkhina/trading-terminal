import { useEffect, useRef } from 'react';
import { AboutValidatedImage } from '../about/AboutValidatedImage';
import { cn } from '../ui/utils';
import { tradingImagesEncodedPath } from '../../utils/tradingImagesEncodedPath';

export type TradingIntroVisualUrls = {
  sm: string;
  md: string;
  lg: string;
};

const TRADING_INTRO_VISUAL_SIZES =
  '(max-width: 639px) 100vw, (max-width: 1023px) min(500px, 92vw), min(518px, min(42vw, 500px))';

export function tradingIntroUrlsFromFilenames(files: TradingIntroVisualUrls): TradingIntroVisualUrls {
  return {
    sm: tradingImagesEncodedPath(files.sm),
    md: tradingImagesEncodedPath(files.md),
    lg: tradingImagesEncodedPath(files.lg),
  };
}

/** Scroll-linked tilt (px). Was 10 — still subtle editorial, easier to perceive. */
const TRADING_INTRO_PARALLAX_MAX_PX = 16;
/** Idle half-sine bob amplitude (px). Was 4. */
const TRADING_INTRO_FLOAT_MAX_PX = 7;
/** One bob cycle (ms). Shorter = slightly livelier; was 7000. */
const TRADING_INTRO_BOB_MS = 5200;
/** Parallax easing toward target per frame — higher = reacts faster to scroll. Was 0.088. */
const TRADING_INTRO_PARALLAX_SMOOTH = 0.125;

const TRADING_INTRO_IMG_CLASSES = cn(
  'object-contain object-center origin-center',
  'transition-transform duration-700 ease-out',
  'motion-reduce:transition-none motion-reduce:hover:scale-100',
  'motion-safe:[@media(hover:hover)_and_(pointer:fine)]:hover:scale-[1.022]',
  'drop-shadow-none',
  '[filter:saturate(1.02)_contrast(1.05)]',
);

type TradingIntroVisualFigureProps = {
  visuals: TradingIntroVisualUrls;
  alt: string;
};

export function TradingIntroVisualFigure({ visuals, alt }: TradingIntroVisualFigureProps) {
  const columnRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const smoothYRef = useRef(0);
  const frameRef = useRef(0);

  const srcSet = `${visuals.sm} 322w, ${visuals.md} 495w, ${visuals.lg} 518w`;

  useEffect(() => {
    const col = columnRef.current;
    const slide = parallaxRef.current;
    if (!col || !slide || globalThis.window === undefined) return;

    const win = globalThis.window;
    const mqReduce = win.matchMedia('(prefers-reduced-motion: reduce)');

    let motionActive = false;

    const stopMotionLoop = () => {
      motionActive = false;
      if (frameRef.current) {
        win.cancelAnimationFrame(frameRef.current);
        frameRef.current = 0;
      }
      slide.style.removeProperty('transform');
      smoothYRef.current = 0;
    };

    const desiredTarget = () => {
      const rect = col.getBoundingClientRect();
      const vh = win.innerHeight || 800;
      const viewMid = vh * 0.5;
      const tileMid = rect.top + rect.height * 0.52;
      const nx = Math.max(-1, Math.min(1, (tileMid - viewMid) / (vh * 0.62)));
      return -nx * TRADING_INTRO_PARALLAX_MAX_PX;
    };

    const motionLoop = () => {
      frameRef.current = 0;
      if (!motionActive) return;
      if (mqReduce.matches) {
        stopMotionLoop();
        return;
      }

      const targetY = desiredTarget();
      smoothYRef.current += (targetY - smoothYRef.current) * TRADING_INTRO_PARALLAX_SMOOTH;
      const progress = (performance.now() % TRADING_INTRO_BOB_MS) / TRADING_INTRO_BOB_MS;
      const bob = -TRADING_INTRO_FLOAT_MAX_PX * Math.sin(Math.PI * progress);
      slide.style.transform = `translate3d(0,${(smoothYRef.current + bob).toFixed(3)}px,0)`;

      frameRef.current = win.requestAnimationFrame(motionLoop);
    };

    const startMotionLoop = () => {
      if (mqReduce.matches) return;
      motionActive = true;
      frameRef.current = win.requestAnimationFrame(motionLoop);
    };

    const onMqChange = () => {
      if (mqReduce.matches) stopMotionLoop();
      else startMotionLoop();
    };

    if (!mqReduce.matches) startMotionLoop();
    mqReduce.addEventListener('change', onMqChange);

    return () => {
      mqReduce.removeEventListener('change', onMqChange);
      stopMotionLoop();
    };
  }, []);

  return (
    <div
      ref={columnRef}
      className="relative w-full max-w-full shrink-0 self-center sm:max-w-[500px] lg:w-[min(100%,min(42vw,440px))] lg:max-w-none lg:self-start xl:w-[min(100%,min(42vw,500px))] px-1 py-8 sm:px-2 sm:py-11"
    >
      <div
  ref={parallaxRef}
  className={cn(
    'group will-change-transform motion-reduce:will-change-auto',
  )}
>
      <div
  className={cn(
    'relative',
    'transition-transform duration-500 ease-out',
    'motion-safe:[@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.018]',
  )}
>
          <div
            aria-hidden
            className={cn(
              'pointer-events-none absolute left-1/2 top-[92%] h-6 w-[58%] -translate-x-1/2',
              'rounded-full bg-black/[0.045] blur-2xl',
            )}
          />
          <AboutValidatedImage
            src={visuals.md}
            alt={alt}
            srcSet={srcSet}
            sizes={TRADING_INTRO_VISUAL_SIZES}
            aspectClassName="aspect-[518/404] h-auto w-full max-w-[518px] mx-auto lg:max-w-none"
            className="!bg-transparent shadow-none border-none ring-0 overflow-visible"
            imgClassName={TRADING_INTRO_IMG_CLASSES}
          />
        </div>
      </div>
    </div>
  );
}
