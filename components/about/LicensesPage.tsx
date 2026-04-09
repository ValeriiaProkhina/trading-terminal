import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Layers, Layout, ShieldCheck } from 'lucide-react';
import type { Language } from '../../App';
import { translations } from '../../translations';
import { CONTAINER_CLASS } from '../../config/layout';
import { Breadcrumb } from '../Breadcrumb';
import { cn } from '../ui/utils';

export type LicensesPageProps = {
  language: Language;
  /** Кнопка «Open account» — як на AboutUsPage CTA. */
  onOpenAccountClick?: () => void;
};

const SEC_EDGAR_URL = 'https://www.sec.gov/edgar/browse/?CIK=1340442';
const FINRA_BROKERCHECK_URL = 'https://brokercheck.finra.org/firm/summary/137529';
const FINRA_PDF_URL = 'https://files.brokercheck.finra.org/firm/firm_137529.pdf';
const OPENCORPORATES_URL = 'https://opencorporates.com/companies/us_il/LLC_08013136';

/**
 * Банер: з `image-3.png` → 1x + @2x WebP (як раніше). Зверху — легкий градієнт у білий блок колонок.
 */
const LICENSES_BAND_1X = '/images/licenses-page/licenses-building.webp';
const LICENSES_BAND_2X = '/images/licenses-page/licenses-building@2x.webp';
const LICENSES_BAND_SRC_SET = `${LICENSES_BAND_1X} 792w, ${LICENSES_BAND_2X} 1584w`;

const LICENSES_BAND_IMAGE_WIDTH = 1584;
const LICENSES_BAND_IMAGE_HEIGHT = 672;

const LICENSES_PILLAR_ICONS: readonly [LucideIcon, LucideIcon] = [Layout, ShieldCheck];

const FUNDS_PROTECTION_CARD_ICONS: readonly [LucideIcon, LucideIcon] = [Layers, ShieldCheck];

function RegLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  const isExternal = href.startsWith('http');
  return (
    <a
      href={href}
      className={cn(
        'font-medium text-primary underline decoration-primary/40 underline-offset-2 transition-colors hover:text-primaryHover hover:decoration-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        className,
      )}
      {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {children}
    </a>
  );
}

function RegulatorLogoLink({
  href,
  label,
  imgClassName,
  src,
}: {
  href: string;
  label: string;
  imgClassName: string;
  src: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={cn(
        'group/reglogo relative inline-flex max-w-full rounded-xl p-1.5 -m-1.5',
        'outline-none',
        'focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white',
      )}
    >
  
      <span
        className="pointer-events-none absolute -inset-3 z-0 rounded-2xl bg-primary/[0.11] opacity-0 blur-2xl transition-opacity duration-300 ease-out motion-reduce:transition-none group-hover/reglogo:opacity-100 motion-reduce:group-hover/reglogo:opacity-0"
        aria-hidden
      />
      <img
        src={src}
        alt=""
        role="presentation"
        decoding="async"
        loading="lazy"
        className={cn(
          imgClassName,
          'relative z-[1] will-change-transform',
          'transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
          'group-hover/reglogo:scale-[1.06]',
          'motion-reduce:transition-none motion-reduce:group-hover/reglogo:scale-100',
        )}
      />
    </a>
  );
}

export function LicensesPage({ language, onOpenAccountClick }: LicensesPageProps) {
  const t = translations[language]?.licensesPage ?? translations.en.licensesPage;
  const menuHome = translations[language]?.nav?.menu?.home ?? 'Home';

  const cards = [
    {
      key: 'sec',
      logoHref: SEC_EDGAR_URL,
      logo: '/images/licenses-page/sec--1.svg',
      logoClassName: 'h-[4.5rem] w-[4.5rem] shrink-0 object-contain object-left md:h-[5rem] md:w-[5rem]',
      logoAlt: t.card1LogoAlt,
      title: t.card1Title,
      body: (
        <>
          <p className="text-[0.9375rem] leading-relaxed text-foreground/90">
            {t.card1BeforeLink}
            <RegLink href={SEC_EDGAR_URL} className="whitespace-nowrap">
              {t.card1LinkText}
            </RegLink>
            {t.card1AfterLink}
          </p>
          <p className="mt-4 text-[0.9375rem] leading-relaxed text-muted-foreground">{t.card1P2}</p>
        </>
      ),
    },
    {
      key: 'finra',
      logoHref: FINRA_BROKERCHECK_URL,
      logo: '/images/licenses-page/finra-seeklogo.png',
      logoClassName:
        'h-10 w-auto max-w-[min(100%,220px)] object-contain object-left sm:h-11 sm:max-w-[min(100%,260px)] md:h-12 md:max-w-[min(100%,280px)]',
      logoAlt: t.card2LogoAlt,
      title: t.card2Title,
      body: (
        <>
          <p className="text-[0.9375rem] leading-relaxed text-foreground/90">
            {t.card2P1Before}
            <RegLink href={FINRA_BROKERCHECK_URL} className="whitespace-nowrap">
              {t.card2P1LinkText}
            </RegLink>
            {t.card2P1After}
          </p>
          <p className="mt-4 text-[0.9375rem] leading-relaxed text-muted-foreground">{t.card2P2}</p>
          <p className="mt-5">
            <RegLink
              href={FINRA_PDF_URL}
              className="text-xs font-normal text-muted-foreground decoration-muted-foreground/50 hover:text-primary hover:decoration-primary"
            >
              {t.card2ViewDocumentLabel}
            </RegLink>
          </p>
        </>
      ),
    },
    {
      key: 'opencorporates',
      logoHref: OPENCORPORATES_URL,
      logo: '/images/licenses-page/OpenCorporates_logo.svg',
      logoClassName:
        'h-9 w-auto max-w-[min(100%,240px)] object-contain object-left sm:h-10 sm:max-w-[min(100%,270px)] md:h-11 md:max-w-[min(100%,290px)]',
      logoAlt: t.card3LogoAlt,
      title: (
        <a
          href={OPENCORPORATES_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary transition-colors hover:text-primaryHover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {t.card3Title}
        </a>
      ),
      body: (
        <>
          <p className="text-[0.9375rem] leading-relaxed text-foreground/90">{t.card3P1}</p>
          <p className="mt-4 text-[0.9375rem] leading-relaxed text-muted-foreground">{t.card3P2}</p>
        </>
      ),
    },
  ] as const;

  const pillars = [
    {
      Icon: LICENSES_PILLAR_ICONS[0],
      title: t.riskPillarTitle,
      body: t.riskPillarBody,
    },
    {
      Icon: LICENSES_PILLAR_ICONS[1],
      title: t.negBalPillarTitle,
      body: t.negBalPillarBody,
    },
  ] as const;

  const fundsProtectionCards = [
    {
      Icon: FUNDS_PROTECTION_CARD_ICONS[0],
      title: t.fundsProtectionCard1Title,
      body: t.fundsProtectionCard1Body,
    },
    {
      Icon: FUNDS_PROTECTION_CARD_ICONS[1],
      title: t.fundsProtectionCard2Title,
      body: t.fundsProtectionCard2Body,
    },
  ] as const;

  return (
    <main className="min-h-screen bg-white text-foreground">
      <section className="border-b border-border bg-white">
        <div className={`${CONTAINER_CLASS} py-12 md:py-16 lg:py-20`}>
          <div className="mb-8 [&_*]:!text-muted-foreground [&_a:hover]:!text-primary">
            <Breadcrumb
              embedded
              ariaLabel={translations[language]?.breadcrumb?.ariaLabel}
              items={[
                { label: menuHome, to: '/' },
                { label: translations[language]?.nav?.menu?.aboutUs ?? 'About Us', to: '/about' },
                { label: t.breadcrumbCurrent },
              ]}
            />
          </div>

          <div className="max-w-3xl">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-2.5 w-2.5 shrink-0 bg-primary" aria-hidden />
              <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground md:text-3xl lg:text-[2rem] lg:leading-tight">
                {t.heroTitle}
              </h1>
            </div>
            <p className="text-base font-semibold leading-snug text-foreground md:text-lg">{t.heroDescription}</p>
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-white">
        <div className={CONTAINER_CLASS}>
          <div className="grid divide-y divide-border lg:grid-cols-3 lg:divide-x lg:divide-y-0">
            {cards.map((card) => (
              <article
                key={card.key}
                className="flex flex-col px-6 py-10 md:px-8 md:py-12 lg:px-10"
              >
                <div className="mb-9 flex min-h-[4.5rem] items-center justify-center md:mb-10 md:min-h-[5rem] md:justify-start">
                  <RegulatorLogoLink
                    href={card.logoHref}
                    label={card.logoAlt}
                    src={card.logo}
                    imgClassName={card.logoClassName}
                  />
                </div>
                <h2 className="mb-5 font-heading text-lg font-bold leading-snug text-foreground md:text-xl">
                  {card.title}
                </h2>
                <div className="flex-1">{card.body}</div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative border-b border-black/[0.04] bg-light-section">
        <div className="relative left-1/2 w-screen max-w-[100vw] -translate-x-1/2 overflow-hidden bg-light-section">
          <div className="relative isolate">
            <img
              src={LICENSES_BAND_1X}
              srcSet={LICENSES_BAND_SRC_SET}
              alt={t.bandImageAlt}
              width={LICENSES_BAND_IMAGE_WIDTH}
              height={LICENSES_BAND_IMAGE_HEIGHT}
              sizes="100vw"
              decoding="async"
              loading="lazy"
              className="relative z-0 block h-auto w-full min-h-[min(28vw,220px)] max-h-[min(78vh,880px)] object-cover object-[50%_42%] sm:object-[50%_40%] lg:object-[50%_38%]"
            />
            <div
              className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-16 bg-gradient-to-b from-white from-0% via-white/35 to-transparent md:h-24"
              aria-hidden
            />
          </div>
        </div>
      </section>

      <section className="border-b border-black/[0.04] bg-white">
        <div className={`${CONTAINER_CLASS} py-12 md:py-16 lg:py-20`}>
          <div className="grid gap-12 md:grid-cols-2 md:gap-x-14 lg:gap-x-20">
            {pillars.map((pillar) => {
              const PillarIcon = pillar.Icon;
              return (
              <div key={pillar.title} className="group relative">
                <div
                  className="absolute left-0 top-1 bottom-1 w-[2px] rounded-full bg-primary/65 transition-colors group-hover:bg-primary md:top-2 md:bottom-2"
                  aria-hidden
                />
                <div className="relative pl-5 md:pl-6">
                  <PillarIcon
                    className="mb-4 size-6 shrink-0 stroke-[1.6] text-[#1f2933]/70 opacity-85 transition-colors duration-200 group-hover:text-primary md:size-7"
                    aria-hidden
                  />
                  <h2 className="font-heading text-lg font-bold leading-snug text-foreground md:text-xl">
                    {pillar.title}
                  </h2>
                  <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted-foreground md:text-base">
                    {pillar.body}
                  </p>
                </div>
              </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 bg-[#061c18]">
        <div className={`${CONTAINER_CLASS} py-14 md:py-16 lg:py-20`}>
          <header className="mb-10 max-w-3xl md:mb-12">
            <h2 className="font-heading text-2xl font-bold tracking-tight text-white md:text-3xl">
              {t.fundsProtectionHeading}
            </h2>
            <p className="mt-4 text-base font-normal leading-relaxed text-white/85 md:text-lg">
              {t.fundsProtectionIntro}
            </p>
          </header>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
            {fundsProtectionCards.map((card) => {
              const CardIcon = card.Icon;
              return (
              <article
                key={card.title}
                className="group border border-black/[0.06] bg-white px-6 py-8 md:px-8 md:py-10"
              >
                <CardIcon
                  className="mb-5 size-10 shrink-0 stroke-[1.6] text-[#1f2933]/70 opacity-90 transition-colors duration-200 group-hover:text-primary"
                  aria-hidden
                />
                <h3 className="font-heading text-lg font-bold leading-snug text-foreground md:text-xl">
                  {card.title}
                </h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-foreground md:text-base">
                  {card.body}
                </p>
              </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="about-section-py-md relative overflow-hidden bg-[#061c18]">
        <div className="about-bg-cta-glow-wrap">
          <div className="about-bg-cta-glow-blob" />
        </div>

        <div className={`${CONTAINER_CLASS} relative z-10`}>
          <div className="about-glass-cta-shell">
            <div className="about-glass-cta-highlight" />

            <div className="relative z-10 text-center">
              <h2 className="about-cta-heading">{t.ctaHeading}</h2>

              {onOpenAccountClick && (
                <div className="mt-6 flex justify-center md:mt-8">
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
                      {t.ctaButton}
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
        </div>
      </section>
    </main>
  );
}
