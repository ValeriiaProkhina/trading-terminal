import { useCallback, useEffect, useState } from 'react';
import { cn } from '../ui/utils';
import { ABOUT_IMAGE_FALLBACK } from './aboutMedia';

type AboutValidatedImageProps = {
  src: string;
  alt: string;
  className?: string;
  /** `<img>` classes (e.g. editorial PNG: guarded `transition-transform` + `@media(hover:hover)` hover scale ≤1.015). */
  imgClassName?: string;
  /** Optional aspect ratio wrapper, e.g. "aspect-[4/3]" */
  aspectClassName?: string;
  /** Cleared automatically when the image falls back after a load error. */
  srcSet?: string;
  sizes?: string;
};


export function AboutValidatedImage({
  src,
  alt,
  className,
  imgClassName,
  aspectClassName,
  srcSet,
  sizes,
}: AboutValidatedImageProps) {
  const [activeSrc, setActiveSrc] = useState(src);
  const [failedOnce, setFailedOnce] = useState(false);

  useEffect(() => {
    setActiveSrc(src);
    setFailedOnce(false);
  }, [src]);

  const handleError = useCallback(() => {
    if (!failedOnce) {
      setFailedOnce(true);
      setActiveSrc(ABOUT_IMAGE_FALLBACK);
    }
  }, [failedOnce]);

  const handleLoad = useCallback(() => {
    // Successful load — no-op; could hook analytics here
  }, []);

  const useSrcSet = Boolean(srcSet && !failedOnce && activeSrc === src);

  const inner = (
    <img
      src={activeSrc}
      alt={alt}
      srcSet={useSrcSet ? srcSet : undefined}
      sizes={useSrcSet ? sizes : undefined}
      onError={handleError}
      onLoad={handleLoad}
      className={cn('h-full w-full object-cover', imgClassName)}
      loading="lazy"
      decoding="async"
    />
  );

  if (aspectClassName) {
    return (
      <div className={cn('overflow-hidden bg-muted/20', aspectClassName, className)}>{inner}</div>
    );
  }

  return <div className={cn('overflow-hidden', className)}>{inner}</div>;
}
