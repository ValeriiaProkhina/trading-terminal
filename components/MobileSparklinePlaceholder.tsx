import React from 'react';
import { cn } from './ui/utils';

export const MOBILE_SPARK_PLACEHOLDER_PATH =
  'M2 16.5c6 1 9-6 15.5-4.5 3.5 0.8 6.5-3 11-5 4-1.2 7 2.5 11 1 4.5-1.5 8.5 0.5 13-1 4-1 8 1.2 12.5-0.5 4-1 7.5 2 11.5 0.5 4.5-0.8 8 1.5 12-0.5';

export interface MobileSparklinePlaceholderProps {
  loading: boolean;
  /** Override slot size (default 90×28 for Home market rows); watchlist uses w-[107px]. */
  className?: string;
}

/**
 * Shared sparkline empty/loading slot — same visual language as Mobile Home:
 * radial veil, faint baseline, chart-memory SVG; optional live drift + veil breathe when loading.
 */
export function MobileSparklinePlaceholder({ loading, className }: MobileSparklinePlaceholderProps) {
  return (
    <div
      className={cn(
        'relative flex h-[28px] w-[90px] shrink-0 items-end justify-center overflow-hidden',
        className,
      )}
      aria-hidden
    >
      <div
        className={cn(
          'pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_78%_120%_at_50%_100%,rgb(15_23_42/0.032),transparent_72%)] motion-reduce:opacity-100 dark:bg-[radial-gradient(ellipse_78%_120%_at_50%_100%,rgb(255_255_255/0.018),transparent_78%)]',
          loading
            ? 'motion-safe:animate-mh-spark-veil-breathe motion-reduce:opacity-55'
            : 'opacity-70 dark:opacity-55',
        )}
      />
      <div
        className="pointer-events-none absolute bottom-[5px] left-2 right-2 h-px
          bg-gradient-to-r from-transparent via-gray-400/[0.11] to-transparent dark:via-white/[0.035]"
      />
      <svg
        viewBox="0 0 90 22"
        className={cn(
          'relative z-[1] mb-[3px] h-[18px] w-[95%] max-w-[102px] text-gray-500 transition-opacity duration-200 ease-out dark:text-white',
          loading
            ? 'opacity-[0.2] motion-safe:animate-mh-spark-live-drift motion-reduce:translate-x-0 dark:opacity-[0.085]'
            : 'opacity-[0.13] dark:opacity-[0.048]',
        )}
        preserveAspectRatio="none"
      >
        {!loading && (
          <path
            d={MOBILE_SPARK_PLACEHOLDER_PATH}
            fill="none"
            stroke="currentColor"
            strokeWidth="0.75"
            strokeOpacity={0.26}
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
            strokeLinejoin="round"
            transform="translate(0.45, -0.35)"
          />
        )}
        <path
          d={MOBILE_SPARK_PLACEHOLDER_PATH}
          fill="none"
          stroke="currentColor"
          strokeWidth={loading ? 0.85 : 0.8}
          strokeOpacity={loading ? 0.52 : 0.4}
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
