import { ChevronRight } from 'lucide-react';
import type { Language } from '../App';
import type { FavoriteHeroResolvedCopy } from './heroFavoriteCopy';
import { cn } from './ui/utils';

type HeroFavoriteCopyBlockProps = {
  copy: FavoriteHeroResolvedCopy;
  /** Used for locale-specific typography (e.g. `lang-ru` headline tuning); English unchanged when omitted or not `ru`. */
  language?: Language;
  onStartTradingClick?: () => void;
  onOpenAccountClick?: () => void;
  user?: unknown;
};

export function HeroFavoriteCopyBlock({
  copy,
  language,
  onStartTradingClick,
  onOpenAccountClick,
  user,
}: HeroFavoriteCopyBlockProps) {
  const { headlineWord1, headlineWord2, headlineWord3, description, startTrading, openAccountCta, stats } = copy;

  return (
    <div
      className={cn(
        'hero-favorite-copy hero-favorite-text-wrap max-w-[22rem] md:max-w-[32rem] lg:max-w-[40rem]',
        language === 'ru' && 'lang-ru',
      )}
    >
      <h1 className="hero-title font-heading text-[1.85rem] font-light leading-[1.08] tracking-[-0.03em] sm:text-[2.2rem] md:tracking-[-0.035em] md:text-5xl xl:text-[3.6rem]">
        <span className="hero-reveal font-medium">{headlineWord1}</span>
        <span className="hero-reveal font-light">{headlineWord2}</span>
        <span className="hero-reveal-muted font-extralight">{headlineWord3}</span>
      </h1>
      <p className="hero-description hero-reveal mt-3 sm:mt-4 max-w-[26rem] font-sans text-[14px] font-light leading-[1.55] text-white/70">
        {description}
      </p>
      <div className="hero-favorite-stats-reveal hero-reveal w-fit relative mt-3 sm:mt-4 rounded-md border border-white/15 bg-white/[0.05] px-3 py-4 shadow-[0_8px_24px_rgba(0,0,0,0.25)] backdrop-blur-[3px] md:px-4">
  
  <div
    className="
      grid
      grid-cols-2 gap-x-5 gap-y-4 
      
      lg:grid-flow-col lg:auto-cols-max lg:gap-x-10 lg:gap-y-3
    "
  >
    {stats.map(({ value, label }, i) => (
      <div key={i} className={cn('min-w-[80px]', i === 2 && 'lg:pl-[10px]')}>
        
        <div className="font-heading text-[1.4rem] font-light tabular-nums text-white md:text-[1.75rem] whitespace-nowrap">
          {value}
        </div>

        <div className="mt-1 max-w-[10rem] font-sans text-[11px] font-normal uppercase leading-tight tracking-wide text-white/50 md:text-xs">
          {label}
        </div>

      </div>
    ))}
  </div>
</div>
      <div className="mt-4 sm:mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => onStartTradingClick?.()}
          className="hero-cta hero-cta-primary hero-reveal group btn-hero-primary"
        >
          <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">
            {startTrading}
          </span>
          <span className="btn-chevron-wrap btn-chevron-wrap-5">
            <ChevronRight className="h-5 w-5 btn-chevron-reveal" />
          </span>
        </button>
        {!user && (
          <button
            type="button"
            onClick={() => onOpenAccountClick?.()}
            className="hero-cta hero-cta-secondary hero-reveal btn-hero-secondary"
          >
            {openAccountCta}
          </button>
        )}
      </div>
    </div>
  );
}
