import { useEffect } from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Language } from '../App';
import { translations } from '../translations';
import { CONTAINER_CLASS } from '../config/layout';
import { cn } from './ui/utils';

export type NotFoundPageProps = {
  language: Language;
  onStartTradingClick?: () => void;
};

const QUICK_LINKS = [
  { labelKey: 'home' as const, href: '/' },
  { labelKey: 'trade' as const, href: '/trade/instruments/stocks-etf' },
  { labelKey: 'news' as const, href: '/news' },
  { labelKey: 'contacts' as const, href: '/contacts' },
] as const;

const PRIMARY_CTA_CLASS = cn(
  'hero-cta hero-cta-primary group btn-hero-primary no-underline',
  'h-[56px] w-full min-w-0 sm:w-auto sm:min-w-[11.5rem]',
  'focus-visible:!ring-offset-white dark:focus-visible:!ring-offset-[#0B1117]',
  'motion-reduce:!animate-none motion-reduce:!opacity-100 motion-reduce:!translate-y-0',
);

const SECONDARY_CTA_CLASS = cn(
  'hero-cta hero-cta-secondary btn-hero-secondary',
  'h-[56px] w-full min-w-0 sm:w-auto sm:min-w-[11.5rem]',
  '!border-[#1f2933]/22 !bg-white !text-[#1f2933]',
  'shadow-[0_4px_18px_rgba(15,23,42,0.07)]',
  'transition-[background-color,border-color,transform,box-shadow] duration-200 ease-out',
  'hover:-translate-y-px hover:!border-primary/40 hover:!bg-[#f4f7f9] hover:shadow-[0_10px_28px_rgba(15,23,42,0.1)]',
  'focus-visible:!border-primary/45 focus-visible:!ring-2 focus-visible:!ring-primary/35 focus-visible:!ring-offset-2 focus-visible:!ring-offset-white',
  'dark:!border-white/28 dark:!bg-white/[0.07] dark:!text-white',
  'dark:hover:!border-white/42 dark:hover:!bg-white/[0.12]',
  'dark:focus-visible:!ring-white/30 dark:focus-visible:!ring-offset-[#0B1117]',
  'motion-reduce:!animate-none motion-reduce:!opacity-100 motion-reduce:!translate-y-0',
);

function useNotFoundPageMeta(metaTitle: string) {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = metaTitle;

    let robotsMeta = document.querySelector('meta[name="robots"]');
    const createdMeta = !robotsMeta;
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.setAttribute('name', 'robots');
      document.head.appendChild(robotsMeta);
    }
    const previousRobots = robotsMeta.getAttribute('content');
    robotsMeta.setAttribute('content', 'noindex, nofollow');

    return () => {
      document.title = previousTitle;
      if (createdMeta) {
        robotsMeta?.remove();
      } else if (previousRobots) {
        robotsMeta?.setAttribute('content', previousRobots);
      } else {
        robotsMeta?.removeAttribute('content');
      }
    };
  }, [metaTitle]);
}

function BackgroundAtmosphere() {
  return (
    <>
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#fcfdfe] via-light-section to-[#e8eef3]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(100,241,187,0.11),transparent_52%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_78%,rgba(3,89,74,0.07),transparent_46%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_42%,rgba(15,23,42,0.045)_100%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-16 bottom-0 hidden h-[min(42vh,320px)] w-[min(46vw,420px)] text-primary opacity-[0.11] md:block dark:opacity-[0.08]"
        aria-hidden
      >
        <svg className="h-full w-full" fill="none" viewBox="0 0 420 320" preserveAspectRatio="xMaxYMax meet">
          <path
            d="M24 248 C92 214 128 226 176 188 S268 156 320 118 S372 92 396 68"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <path
            d="M24 272 C108 236 152 248 204 206 S292 178 348 142 S384 118 396 96"
            stroke="currentColor"
            strokeWidth="0.75"
            strokeLinecap="round"
            opacity="0.55"
          />
          <circle cx="320" cy="118" r="3" fill="currentColor" opacity="0.65" />
          <circle cx="396" cy="68" r="3" fill="currentColor" />
        </svg>
      </div>
    </>
  );
}

export function NotFoundPage({ language, onStartTradingClick }: NotFoundPageProps) {
  const t = translations[language]?.notFoundPage ?? translations.en.notFoundPage;
  const navMenu = translations[language]?.nav?.menu ?? translations.en.nav.menu;

  useNotFoundPageMeta(t.metaTitle);

  return (
    <main
      className="relative flex min-h-[calc(100dvh-var(--header-height))] flex-col items-center justify-center overflow-hidden bg-light-section text-foreground antialiased"
      id="main-content"
    >
      <BackgroundAtmosphere />

      <p
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[46%] z-[1] -translate-x-1/2 -translate-y-1/2 select-none font-heading text-[clamp(8rem,30vw,18rem)] font-extralight leading-none tracking-[-0.06em] text-primary/[0.035] dark:text-primary/[0.05]"
      >
        404
      </p>

      <div
        className={cn(
          CONTAINER_CLASS,
          'relative z-10 flex w-full flex-col items-center py-10 sm:py-12 md:py-16 lg:py-20',
        )}
      >
        <div
          className={cn(
            'relative w-full max-w-[34rem] overflow-hidden rounded-[2rem] border border-black/[0.07] bg-white/95 p-8 text-center',
            'shadow-[0_28px_80px_rgba(15,23,42,0.08),0_2px_0_rgba(255,255,255,0.85)_inset]',
            'backdrop-blur-md dark:border-white/[0.08] dark:bg-[#0f1419]/88 dark:shadow-[0_28px_80px_rgba(0,0,0,0.42)]',
            'md:max-w-[38rem] md:rounded-[2.25rem] md:p-10 lg:p-12',
          )}
        >
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/25 to-transparent"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-primary/[0.05] blur-3xl dark:bg-primary/[0.12]"
            aria-hidden
          />

          <p className="relative text-[11px] font-semibold uppercase tracking-[0.22em] text-primary/75 dark:text-primary-outline/80">
            {t.eyebrow}
          </p>

          <h1 className="relative mt-3 font-heading text-[1.75rem] font-light leading-tight tracking-tight text-[#1f2933] dark:text-white sm:text-[2rem] md:text-[2.25rem]">
            {t.title}
          </h1>

          <p className="relative mx-auto mt-3 max-w-[28rem] text-[0.9375rem] leading-relaxed text-[#1f2933]/65 dark:text-white/65 md:text-base">
            {t.subtitle}
          </p>

          <div className="relative mt-9 flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-center sm:gap-4">
            <Link to="/" className={PRIMARY_CTA_CLASS}>
              <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">
                {t.ctaHome}
              </span>
              <span className="btn-chevron-wrap btn-chevron-wrap-5">
                <ChevronRight className="h-5 w-5 btn-chevron-reveal" aria-hidden />
              </span>
            </Link>

            <button type="button" onClick={() => onStartTradingClick?.()} className={SECONDARY_CTA_CLASS}>
              {t.ctaTrading}
            </button>
          </div>

          <nav
            className="relative mt-9 border-t border-black/[0.06] pt-6 dark:border-white/[0.08]"
            aria-label={t.quickNavLabel}
          >
            <ul className="flex flex-wrap items-center justify-center gap-x-1 gap-y-2">
              {QUICK_LINKS.map(({ labelKey, href }, index) => (
                <li key={labelKey} className="flex items-center">
                  {index > 0 && (
                    <span className="mx-2 text-[#1f2933]/20 dark:text-white/20" aria-hidden>
                      ·
                    </span>
                  )}
                  <Link
                    to={href}
                    className="rounded-md px-2 py-1 text-[13px] font-medium text-[#1f2933]/55 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 dark:text-white/55 dark:hover:text-primary-outline"
                  >
                    {navMenu[labelKey]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </main>
  );
}
