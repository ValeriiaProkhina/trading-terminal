import { useState } from 'react';
import type { ReactNode } from 'react';
import { Search } from 'lucide-react';
import { cn } from '../ui/utils';
import { AboutValidatedImage } from '../about/AboutValidatedImage';
import { FAQ_HERO_IMAGE } from './faqMedia';

export type FAQHeroStrings = {
  heroTitle: string;
  searchAriaLabel: string;
  searchPlaceholder: string;
};

type FAQHeroProps = {
  copy: FAQHeroStrings;
  /** Shorter strip on category pages; desktop height capped ~248px */
  compact?: boolean;
  /** Хлебные крошки — отображаются только на полном (не compact) варианте. */
  breadcrumbs?: ReactNode;
};

export function FAQHero({ copy, compact = false, breadcrumbs }: FAQHeroProps) {
  const [query, setQuery] = useState('');

  return (
    <section
      className={cn(
        'relative w-full min-w-0 max-w-full overflow-x-clip overflow-y-hidden',
        compact
          ? 'min-h-[200px] h-[200px] sm:min-h-[220px] sm:h-[220px] lg:h-[248px] lg:min-h-[248px] lg:max-h-[248px]'
          : 'min-h-[min(58vh,600px)] md:min-h-[460px] lg:min-h-[500px]',
      )}
    >
      <AboutValidatedImage
        src={FAQ_HERO_IMAGE}
        alt=""
        className="absolute inset-0"
        imgClassName="h-full w-full object-cover object-center"
      />
      {/* Readability: dark wash + slight bottom weight (original FAQ hero) */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-black/45 to-black/65"
        aria-hidden
      />
      <div
        className={cn(
          'relative flex w-full min-w-0 max-w-full flex-col items-center justify-center px-4 sm:px-6',
          compact
            ? 'h-full min-h-0 py-6 sm:py-7 lg:py-5'
            : 'min-h-[min(58vh,600px)] py-20 sm:py-24 md:min-h-[460px] md:py-28 lg:min-h-[500px]',
        )}
      >
        <div
          className={cn(
            'mx-auto w-full min-w-0 max-w-full text-center',
            compact ? 'max-w-[min(560px,100%)]' : 'max-w-[640px]',
          )}
        >
            {!compact && breadcrumbs && (
              <div className="mb-5 flex justify-center">{breadcrumbs}</div>
            )}
            <h1
            className={cn(
              'font-sans tracking-tight text-white',
              compact
                ? 'text-xl font-semibold sm:text-2xl lg:text-2xl'
                : 'text-4xl font-semibold sm:text-5xl md:text-[2.85rem] md:leading-tight',
            )}
          >
            {copy.heroTitle}
          </h1>

          <div
            className={cn(
              'w-full min-w-0 max-w-full',
              compact ? 'mt-5 md:mt-4' : 'mt-12 md:mt-14',
            )}
          >
            <label className="sr-only" htmlFor="faq-help-search">
              {copy.searchAriaLabel}
            </label>
            <div className="group relative w-full min-w-0 max-w-full">
              <Search
                className={cn(
                  'pointer-events-none absolute left-4 top-1/2 z-[1] size-5 -translate-y-1/2 transition-colors duration-150 ease-linear',
                  'text-white/85 group-focus-within:text-content-heading/55',
                )}
                strokeWidth={2}
                aria-hidden
              />
              <input
                id="faq-help-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                autoComplete="off"
                aria-label={copy.searchAriaLabel}
                className={cn(
                  'peer box-border w-full min-w-0 max-w-full rounded-lg border border-black/[0.08] bg-white/10 font-sans text-white shadow-[0_1px_8px_rgba(0,0,0,0.1)] outline-none backdrop-blur-[2px] transition-[background-color,box-shadow,border-color,color] duration-150 ease-linear',
                  'placeholder:text-white/90',
                  'hover:bg-white/[0.16] hover:shadow-[0_2px_12px_rgba(0,0,0,0.12)]',
                  // Tighter focus shadow + 16px on compact mobile avoids iOS zoom/horizontal scroll
                  compact
                    ? 'focus:border-transparent focus:bg-white focus:text-content-heading focus:shadow-[0_2px_14px_rgba(0,0,0,0.12)] focus:placeholder:text-black/45'
                    : 'focus:border-transparent focus:bg-white focus:text-content-heading focus:shadow-[0_4px_24px_rgba(0,0,0,0.18)] focus:placeholder:text-black/45',
                  'focus:ring-0',
                  compact ? 'p-3 pl-11 text-base md:text-[15px]' : 'p-4 pl-12 text-lg',
                )}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
