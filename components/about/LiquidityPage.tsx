import { BarChart2, GitMerge, ShieldCheck, Zap } from 'lucide-react';
import type { Language } from '../../App';
import { translations } from '../../translations';
import { CONTAINER_CLASS } from '../../config/layout';
import { Breadcrumb } from '../Breadcrumb';
import { cn } from '../ui/utils';
import { AboutValidatedImage } from './AboutValidatedImage';

export type LiquidityPageProps = {
  language: Language;
  onContactClick?: () => void;
  onOpenAccountClick?: () => void;
};

const PILLAR_ICONS = [ShieldCheck, GitMerge, BarChart2, Zap] as const;

const TIER1_PROVIDERS = [
  { name: 'Citi',            logo: '/images/liquidity-page/logos/citi.svg' },
  { name: 'Bank of America', logo: '/images/liquidity-page/logos/bank-of-america-logo.svg' },
  { name: 'Deutsche Bank',   logo: '/images/liquidity-page/logos/deutsche-bank-1.svg' },
  { name: 'BNP Paribas',     logo: '/images/liquidity-page/logos/bnp-paribas-2.svg' },
  { name: 'Morgan Stanley',  logo: '/images/liquidity-page/logos/morgan-stanley-new.svg' },
  { name: 'Nomura',          logo: '/images/liquidity-page/logos/nomura-holdings-logo.svg' },
] as const;

/**
 * Base tile class — mirrors InstrumentsGrid desktop tile style.
 * Primary-color overlay on hover; content sits on z-30 above it.
 */
const LOGO_TILE_BASE =
  "group relative z-0 flex min-h-[90px] flex-col items-center justify-center overflow-hidden bg-gray-50 px-6 py-8 shadow-instrumentTile transition-all duration-200 ease-in-out after:absolute after:inset-0 after:z-20 after:rounded-[6px] after:bg-primary after:opacity-0 after:invisible after:transition-all after:duration-200 after:ease-in-out after:content-[''] hover:z-10 hover:scale-[1.12] hover:rounded-[6px] hover:after:visible hover:after:opacity-100 focus:z-10 focus:scale-[1.12] focus:rounded-[6px] focus:after:visible focus:after:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset";

/** Corner rounding for the 6 outer tiles in a 3-column 2-row grid. */
const LOGO_TILE_CORNER: Record<number, string> = {
  0: 'rounded-tl-[6px]',
  2: 'rounded-tr-[6px]',
  3: 'rounded-bl-[6px]',
  5: 'rounded-br-[6px]',
};

export function LiquidityPage({ language, onOpenAccountClick }: LiquidityPageProps) {
  const t = translations[language]?.liquidityPage ?? translations.en.liquidityPage;
  const menuHome = translations[language]?.nav?.menu?.home ?? 'Home';

  const pillars = [
    { title: t.pillar1Title, body: t.pillar1Body },
    { title: t.pillar2Title, body: t.pillar2Body },
    { title: t.pillar3Title, body: t.pillar3Body },
    { title: t.pillar4Title, body: t.pillar4Body },
  ] as const;

  const accents = [
    { title: t.accent1Title, body: t.accent1Body },
    { title: t.accent2Title, body: t.accent2Body },
    { title: t.accent3Title, body: t.accent3Body },
    { title: t.accent4Title, body: t.accent4Body },
  ] as const;

  return (
    <main className="min-h-screen bg-white text-foreground">

      {/* ── HERO — full-width image, white gradient from left, dark text ── */}
      <section className="relative overflow-hidden border-b border-black/[0.05]">

  {/* Background image — mobile: calmer left area; desktop: focal point right */}
  <AboutValidatedImage
    src="/images/liquidity-page/liquidity-hero.PNG"
    alt=""
    className="absolute inset-0 h-full w-full"
    imgClassName="h-full w-full object-cover object-[20%_center] lg:object-[90%_center]"
  />

  {/* Desktop: very subtle L→R veil (no solid white block) */}
  <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-white/80 via-white/40 to-transparent lg:block" />

  {/* Mobile: локальний градієнт лише під текстом — права частина фото без вибілення */}
  <div className="pointer-events-none absolute inset-y-0 left-0 w-[70%] bg-gradient-to-r from-white/80 via-white/50 to-transparent lg:hidden" />

  {/* Content */}
  <div
    className={`relative z-10 ${CONTAINER_CLASS} flex min-h-[340px] items-center py-10 lg:min-h-[380px] lg:py-12`}
  >
    <div className="max-w-[520px]">
      {/* Breadcrumb */}
      <div className="mb-3 [&_*]:!text-black/40 [&_a:hover]:!text-primary">
        <Breadcrumb
          embedded
          ariaLabel={translations[language]?.breadcrumb?.ariaLabel}
          items={[
            { label: menuHome, to: '/' },
            { label: t.breadcrumbAbout },
          ]}
        />
      </div>

      {/* Accent line */}
      <div className="mb-2 h-[2px] w-8 bg-primary/70" />

      {/* Title */}
      <h1 className="font-heading text-[34px] font-light leading-[1.15] tracking-[-0.01em] text-[#1f2933] md:text-[42px]">
        {t.heroTitle}
      </h1>

      {/* Text */}
      <div className="mt-3 space-y-2">
        <p className="text-[15px] font-medium text-content-heading">
          {t.heroLine1}
        </p>

        <p className="text-[14px] leading-relaxed text-black/60">
          {t.heroLine2}
        </p>

        <p className="text-[14px] leading-relaxed text-black/60">
          {t.heroLine3}
        </p>
      </div>

      {/* CTA — ті самі класи, що primary CTA в ContentBanner (homepage / trade hero) */}
      {onOpenAccountClick && (
        <div className="mt-6 md:mt-8">
          <button
            type="button"
            onClick={onOpenAccountClick}
            className={cn(
              'hero-cta hero-cta-primary hero-reveal group btn-hero-primary',
              '!shadow-none hover:!bg-primary-active hover:!shadow-[0_14px_32px_rgba(0,0,0,0.34)]',
              'motion-reduce:!animate-none motion-reduce:!opacity-100 motion-reduce:!translate-y-0',
            )}
          >
            <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">
              {translations[language]?.nav?.startTrading ?? 'Start Trading'}
            </span>
            <span className="btn-chevron-wrap btn-chevron-wrap-5">
              <svg
                className="h-5 w-5 btn-chevron-reveal"
                aria-hidden
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 18l6-6-6-6" />
              </svg>
            </span>
          </button>
        </div>
      )}
    </div>
  </div>
</section>

      {/* ── BLOCK 2: External Liquidity — text left, image right ── */}
      <section className={`${CONTAINER_CLASS} py-24 md:py-32`}>
        <div className="grid gap-16 lg:grid-cols-2 lg:items-center lg:gap-24">
          <div>
            <h2 className="font-heading text-2xl font-light tracking-tight text-content-heading sm:text-3xl md:text-[2rem]">
              {t.introHeading}
            </h2>
            <p className="mt-6 font-sans text-base leading-relaxed text-muted sm:text-[17px]">{t.introP1}</p>
            <p className="mt-5 font-sans text-base leading-relaxed text-muted sm:text-[17px]">{t.introP2}</p>
          </div>
          {/* Image with gradient mask fading in from white on its left edge */}
          <div className="relative">
            <AboutValidatedImage
              src="/images/liquidity-intro.PNG"
              alt=""
              aspectClassName="aspect-[4/3] w-full rounded-xl"
              imgClassName="transition duration-700 ease-out hover:scale-[1.02] opacity-[0.95]"
            />
            <div
              className="pointer-events-none absolute inset-y-0 left-0 w-[70%] bg-gradient-to-r from-white via-white/80 to-transparent lg:hidden"
              aria-hidden
            />
            <div
              className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-white via-white/70 to-transparent hidden lg:block"
              aria-hidden
            />
          </div>
        </div>
      </section>

      {/* ── BLOCK 3: Why it matters — centered text, visual rest ── */}
      <section className="border-y border-black/[0.05] bg-[#FAFAF9] py-32 md:py-40">
        <div className={`${CONTAINER_CLASS}`}>
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-heading text-3xl font-light tracking-tight text-content-heading md:text-4xl">
              {t.whyHeading}
            </h2>
            <p className="mt-8 font-sans text-lg leading-relaxed text-muted">{t.whyP1}</p>
            <p className="mt-5 font-sans text-lg leading-relaxed text-muted">{t.whyP2}</p>
          </div>
        </div>
      </section>

      {/* ── BLOCK 4: Tier-1 Providers — frosted glass over background photo ── */}
      <section className="relative overflow-hidden py-24 md:py-32">
        {/* Background photo */}
        <AboutValidatedImage
          src="/images/liquidity-page/liquidity-why.jpg"
          alt=""
          className="absolute inset-0 h-full w-full"
          imgClassName="h-full w-full"
        />
        {/* Frosted glass overlay */}
        <div className="pointer-events-none absolute inset-0 bg-white/80 backdrop-blur-md" aria-hidden />
        {/* Content */}
        <div className={`relative z-10 ${CONTAINER_CLASS}`}>
          <div className="grid gap-16 lg:grid-cols-2 lg:items-start lg:gap-20">
            <div>
              <h2 className="font-heading text-2xl font-light tracking-tight text-content-heading sm:text-3xl md:text-[2rem]">
                {t.tier1Heading}
              </h2>
              <p className="mt-6 font-sans text-base leading-relaxed text-muted sm:text-[17px]">{t.tier1P1}</p>
              <ul className="mt-6 space-y-2">
                {TIER1_PROVIDERS.map((p) => (
                  <li key={p.name} className="font-sans text-[15px] font-light text-content-heading">
                    {p.name}
                  </li>
                ))}
              </ul>
              <p className="mt-6 font-sans text-base leading-relaxed text-muted sm:text-[17px]">{t.tier1P2}</p>
            </div>
            {/* Logo grid — InstrumentsGrid tile style */}
            <div className="grid grid-cols-3 self-start rounded-[6px]">
              {TIER1_PROVIDERS.map((p, i) => (
                <div
                  key={p.name}
                  className={`${LOGO_TILE_BASE} ${LOGO_TILE_CORNER[i] ?? ''}`}
                >
                  <img
                    src={p.logo}
                    alt={p.name}
                    className="relative z-30 h-8 w-auto object-contain transition-all duration-200 ease-in-out group-hover:brightness-0 group-hover:invert"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── BLOCK 5: 4 Key Accents — 2×2 grid, thin-line icons ── */}
      <section className={`${CONTAINER_CLASS} py-24 md:py-32`}>
        <div className="grid gap-8 sm:grid-cols-2 lg:gap-10">
          {pillars.map((item, i) => {
            const Icon = PILLAR_ICONS[i] ?? Zap;
            return (
              <article
                key={item.title}
                className="rounded-2xl border border-black/[0.06] bg-white p-8 transition-shadow duration-300 hover:shadow-sm"
              >
                <div className="flex size-10 items-center justify-center rounded-lg border border-primary/20 text-primary">
                  <Icon className="size-5" strokeWidth={1.5} aria-hidden />
                </div>
                <h3 className="mt-5 font-heading text-lg font-light tracking-tight text-content-heading">{item.title}</h3>
                <p className="mt-3 font-sans text-[15px] leading-relaxed text-muted">{item.body}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* ── BLOCK 6: Model Core — image left (gradient mask right edge), text right ── */}
      <section className="border-y border-black/[0.05] bg-[#FAFAF9] py-24 md:py-32">
        <div className={`${CONTAINER_CLASS} grid gap-16 lg:grid-cols-2 lg:items-center lg:gap-20`}>
          {/* Image with gradient mask on its right edge */}
          <div className="relative">
            <AboutValidatedImage
              src="/images/liquidity-page/liquidity-detail.JPG"
              alt=""
              aspectClassName="aspect-[4/3] w-full rounded-2xl"
              imgClassName="transition duration-700 ease-out hover:scale-[1.03]"
            />
            <div
              className="pointer-events-none absolute inset-y-0 right-0 w-2/5 rounded-r-2xl bg-gradient-to-l from-[#FAFAF9] to-transparent"
              aria-hidden
            />
          </div>
          <div>
            <h2 className="font-heading text-2xl font-light tracking-tight text-content-heading sm:text-3xl md:text-[2rem]">
              {t.detail1Heading}
            </h2>
            <p className="mt-6 font-sans text-base leading-relaxed text-muted sm:text-[17px]">{t.detail1P1}</p>
            <p className="mt-4 font-sans text-base leading-relaxed text-muted sm:text-[17px]">{t.detail1P2}</p>
          </div>
        </div>
      </section>

      {/* ── BLOCK 7: Quality Support — centered text, visual rest ── */}
      <section className="py-32 md:py-40">
        <div className={`${CONTAINER_CLASS}`}>
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-heading text-3xl font-light tracking-tight text-content-heading md:text-4xl">
              {t.visionHeading}
            </h2>
            <p className="mt-8 font-sans text-lg leading-relaxed text-muted">{t.visionP1}</p>
            <p className="mt-5 font-sans text-lg leading-relaxed text-muted">{t.visionP2}</p>
          </div>
        </div>
      </section>

      {/* ── BLOCK 8: Model Pillars — 4 points left, dynamic image right ── */}
      <section className="border-t border-black/[0.05] bg-[#FAFAF9] py-24 md:py-32">
        <div className={`${CONTAINER_CLASS} grid gap-16 lg:grid-cols-2 lg:items-center lg:gap-20`}>
          <div>
            <h2 className="font-heading text-2xl font-light tracking-tight text-content-heading sm:text-3xl md:text-[2rem]">
              {t.accentsHeading}
            </h2>
            <ul className="mt-10 space-y-0 divide-y divide-black/[0.06]">
              {accents.map((a) => (
                <li key={a.title} className="py-7 first:pt-0 last:pb-0">
                  <h3 className="font-heading text-base font-light tracking-tight text-content-heading">{a.title}</h3>
                  <p className="mt-2 font-sans text-[15px] leading-relaxed text-muted">{a.body}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative">
            <AboutValidatedImage
              src="/images/liquidity-page/09637B03-2CFE-48BA-8D51-7670F2A86726.JPG"
              alt=""
              aspectClassName="aspect-[4/3] w-full rounded-2xl"
              imgClassName="transition duration-700 ease-out hover:scale-[1.03]"
            />
          </div>
        </div>
      </section>

      {/* ── CTA — solid dark brand green ── */}
      <section className="bg-primary py-24 md:py-32">
        <div className={`${CONTAINER_CLASS} text-center`}>
          <h2 className="mx-auto max-w-2xl font-heading text-2xl font-light leading-snug tracking-tight text-white sm:text-3xl md:text-4xl">
            {t.ctaHeading}
          </h2>
          {onOpenAccountClick && (
            <button
              type="button"
              onClick={onOpenAccountClick}
              className="mt-10 inline-flex rounded-md bg-white px-8 py-3.5 text-[15px] font-medium text-primary shadow-xs transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
            >
              {t.ctaButton}
            </button>
          )}
        </div>
      </section>
    </main>
  );
}
