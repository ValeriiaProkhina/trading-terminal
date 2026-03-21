import { useCallback, useEffect, useState } from 'react';
import { cn } from '../ui/utils';
import { ABOUT_IMAGE_FALLBACK } from './aboutMedia';

type AboutValidatedImageProps = {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  /** Optional aspect ratio wrapper, e.g. "aspect-[4/3]" */
  aspectClassName?: string;
};

/**
 * Image with load validation: on error switches to a guaranteed local fallback.
 */
export function AboutValidatedImage({
  src,
  alt,
  className,
  imgClassName,
  aspectClassName,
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

  const inner = (
    <img
      src={activeSrc}
      alt={alt}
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
