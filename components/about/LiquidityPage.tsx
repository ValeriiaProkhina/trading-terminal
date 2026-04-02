import { BarChart2, GitMerge, ShieldCheck, Zap } from 'lucide-react';
import type { Language } from '../../App';
import { translations } from '../../translations';
import { CONTAINER_CLASS } from '../../config/layout';
import { Breadcrumb } from '../Breadcrumb';
import { AboutValidatedImage } from './AboutValidatedImage';
import { ABOUT_LOCAL_HERO, ABOUT_UNSPLASH_SLIDES } from './aboutMedia';

export type LiquidityPageProps = {
  language: Language;
  onContactClick?: () => void;
  onOpenAccountClick?: () => void;
};

const PILLAR_ICONS = [ShieldCheck, GitMerge, BarChart2, Zap] as const;

const TIER1_PROVIDERS = [
  { name: 'Citi',            logo: 'https://upload.wikimedia.org/wikipedia/commons/1/1e/Citibank.svg' },
  { name: 'Bank of America', logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a4/Bank_of_America_logo.svg' },
  { name: 'Deutsche Bank',   logo: 'https://upload.wikimedia.org/wikipedia/commons/7/7b/Deutsche_Bank_logo_without_wordmark.svg' },
  { name: 'BNP Paribas',     logo: 'https://upload.wikimedia.org/wikipedia/commons/4/4f/BNP_Paribas_logo.svg' },
  { name: 'Morgan Stanley',  logo: 'https://upload.wikimedia.org/wikipedia/commons/3/34/Morgan_Stanley_Logo_1.svg' },
  { name: 'Nomura',          logo: 'https://upload.wikimedia.org/wikipedia/commons/0/01/Nomura_logo.svg' },
] as const;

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
    <main className="min-h-screen bg-[#FAFAF9] text-foreground">
      {/* ── Hero ── */}
      <section className="relative overflow-hidden border-b border-black/[0.06]">
        <div className="grid min-h-[min(100vh,720px)] grid-cols-1 lg:grid-cols-2 lg:min-h-[480px]">
          <div className={`${CONTAINER_CLASS} flex flex-col justify-center py-16 lg:max-w-none lg:pl-12 lg:pr-8 xl:pl-16`}>
            <Breadcrumb
              embedded
              ariaLabel={translations[language]?.breadcrumb?.ariaLabel}
              className="mb-6"
              items={[
                { label: menuHome, to: '/' },
                { label: t.breadcrumbAbout },
              ]}
            />
            <h1 className="font-sans text-3xl font-light leading-tight tracking-tight text-content-heading sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
              {t.heroTitle}
            </h1>
            <div className="mt-6 max-w-xl space-y-4 font-sans leading-relaxed">
              <p className="text-lg font-medium text-content-heading sm:text-xl">{t.heroLine1}</p>
              <p className="text-base text-muted sm:text-[17px]">{t.heroLine2}</p>
              <p className="text-base text-muted sm:text-[17px]">{t.heroLine3}</p>
            </div>
            {onOpenAccountClick && (
              <button
                type="button"
                onClick={onOpenAccountClick}
                className="mt-8 w-max rounded-md bg-primary px-6 py-3 text-[15px] font-medium text-primary-foreground shadow-xs transition-colors hover:bg-primary-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {translations[language].nav.getStarted}
              </button>
            )}
          </div>

          <div className="relative min-h-[280px] lg:min-h-0">
            <AboutValidatedImage
              src={ABOUT_UNSPLASH_SLIDES[2]!.src}
              alt={ABOUT_UNSPLASH_SLIDES[2]!.alt}
              className="absolute inset-0 h-full w-full"
              imgClassName="h-full w-full object-cover object-center"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#FAFAF9] via-[#FAFAF9]/85 to-transparent lg:from-[#FAFAF9] lg:via-[#FAFAF9]/70"
              aria-hidden
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#FAFAF9]/40 to-transparent lg:hidden"
              aria-hidden
            />
          </div>
        </div>
      </section>

      {/* ── Block 2: Intro ── */}
      <section className={`${CONTAINER_CLASS} py-16 md:py-20`}>
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div>
            <h2 className="font-sans text-2xl font-light text-content-heading sm:text-3xl">{t.introHeading}</h2>
            <p className="mt-5 font-sans text-base leading-relaxed text-muted sm:text-[17px]">{t.introP1}</p>
            <p className="mt-4 font-sans text-base leading-relaxed text-muted sm:text-[17px]">{t.introP2}</p>
          </div>
          <AboutValidatedImage
            src={ABOUT_UNSPLASH_SLIDES[0]!.src}
            alt={ABOUT_UNSPLASH_SLIDES[0]!.alt}
            aspectClassName="aspect-[4/3] w-full rounded-2xl"
            className="shadow-sm ring-1 ring-black/[0.06]"
          />
        </div>
      </section>

      {/* ── Block 3: Why it matters — text left, image right ── */}
      <section className="border-y border-black/[0.06] bg-white/60 py-16 md:py-20">
        <div className={`${CONTAINER_CLASS} grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16`}>
          <div>
            <h2 className="font-sans text-2xl font-light text-content-heading sm:text-3xl">{t.whyHeading}</h2>
            <p className="mt-5 font-sans text-base leading-relaxed text-muted sm:text-[17px]">{t.whyP1}</p>
            <p className="mt-4 font-sans text-base leading-relaxed text-muted sm:text-[17px]">{t.whyP2}</p>
          </div>
          <AboutValidatedImage
            src={ABOUT_UNSPLASH_SLIDES[4]!.src}
            alt={ABOUT_UNSPLASH_SLIDES[4]!.alt}
            aspectClassName="aspect-[4/3] w-full rounded-2xl"
            className="shadow-sm ring-1 ring-black/[0.06]"
          />
        </div>
      </section>

      {/* ── Block 4: Tier-1 providers ── */}
      <section className={`${CONTAINER_CLASS} py-16 md:py-20`}>
        <div className="grid gap-12 lg:grid-cols-2 lg:items-start lg:gap-16">
          <div>
            <h2 className="font-sans text-2xl font-light text-content-heading sm:text-3xl">{t.tier1Heading}</h2>
            <p className="mt-5 font-sans text-base leading-relaxed text-muted sm:text-[17px]">{t.tier1P1}</p>
            <ul className="mt-5 space-y-2">
              {TIER1_PROVIDERS.map((p) => (
                <li key={p.name} className="font-sans text-[15px] font-medium text-content-heading">
                  {p.name}
                </li>
              ))}
            </ul>
            <p className="mt-5 font-sans text-base leading-relaxed text-muted sm:text-[17px]">{t.tier1P2}</p>
          </div>

          {/* Logo grid */}
          <div className="grid grid-cols-3 gap-6 self-start sm:gap-8">
            {TIER1_PROVIDERS.map((p) => (
              <div
                key={p.name}
                className="flex items-center justify-center rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm"
              >
                <img
                  src={p.logo}
                  alt={p.name}
                  className="h-8 w-auto object-contain grayscale transition-all duration-200 hover:grayscale-0"
                  loading="lazy"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = 'none';
                    const span = document.createElement('span');
                    span.className = 'text-[13px] font-medium text-muted text-center';
                    span.textContent = p.name;
                    e.currentTarget.parentElement?.appendChild(span);
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Block 5: 4 Pillars ── */}
      <section className="border-y border-black/[0.06] bg-white/60 py-16 md:py-20">
        <div className={CONTAINER_CLASS}>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
            {pillars.map((item, i) => {
              const Icon = PILLAR_ICONS[i] ?? Zap;
              return (
                <article
                  key={item.title}
                  className="rounded-2xl border border-black/[0.06] bg-[#FAFAF9] p-6 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="flex size-11 items-center justify-center rounded-xl bg-accent/10 text-accent">
                    <Icon className="size-5" strokeWidth={1.75} aria-hidden />
                  </div>
                  <h3 className="mt-4 font-sans text-lg font-medium text-content-heading">{item.title}</h3>
                  <p className="mt-2 font-sans text-[15px] leading-relaxed text-muted">{item.body}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Block 6: Detail — image left, text right ── */}
      <section className={`${CONTAINER_CLASS} py-16 md:py-20`}>
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
          <AboutValidatedImage
            src={ABOUT_LOCAL_HERO}
            alt=""
            aspectClassName="aspect-[4/3] w-full rounded-2xl"
            className="shadow-sm ring-1 ring-black/[0.06]"
          />
          <div>
            <h2 className="font-sans text-2xl font-light text-content-heading sm:text-3xl">{t.detail1Heading}</h2>
            <p className="mt-5 font-sans text-base leading-relaxed text-muted sm:text-[17px]">{t.detail1P1}</p>
            <p className="mt-4 font-sans text-base leading-relaxed text-muted sm:text-[17px]">{t.detail1P2}</p>
          </div>
        </div>
      </section>

      {/* ── Block 7: Vision — text left, image right ── */}
      <section className="border-y border-black/[0.06] bg-white/60 py-16 md:py-20">
        <div className={`${CONTAINER_CLASS} grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16`}>
          <div>
            <h2 className="font-sans text-2xl font-light text-content-heading sm:text-3xl">{t.visionHeading}</h2>
            <p className="mt-5 font-sans text-base leading-relaxed text-muted sm:text-[17px]">{t.visionP1}</p>
            <p className="mt-4 font-sans text-base leading-relaxed text-muted sm:text-[17px]">{t.visionP2}</p>
          </div>
          <AboutValidatedImage
            src={ABOUT_UNSPLASH_SLIDES[3]!.src}
            alt={ABOUT_UNSPLASH_SLIDES[3]!.alt}
            aspectClassName="aspect-[4/3] w-full rounded-2xl"
            className="shadow-sm ring-1 ring-black/[0.06]"
          />
        </div>
      </section>

      {/* ── Block 8: Short accents ── */}
      <section className={`${CONTAINER_CLASS} py-16 md:py-20`}>
        <h2 className="font-sans text-2xl font-light text-content-heading sm:text-3xl">{t.accentsHeading}</h2>
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          {accents.map((a) => (
            <article
              key={a.title}
              className="rounded-2xl border border-black/[0.06] bg-white/60 p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <h3 className="font-sans text-lg font-medium text-content-heading">{a.title}</h3>
              <p className="mt-2 font-sans text-[15px] leading-relaxed text-muted">{a.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="border-t border-black/[0.06] bg-white/80 py-16 md:py-20">
        <div className={`${CONTAINER_CLASS} text-center`}>
          <h2 className="mx-auto max-w-2xl font-sans text-2xl font-light leading-snug text-content-heading sm:text-3xl">
            {t.ctaHeading}
          </h2>
          {onOpenAccountClick && (
            <button
              type="button"
              onClick={onOpenAccountClick}
              className="mt-8 inline-flex rounded-md bg-primary px-8 py-3.5 text-[15px] font-medium text-primary-foreground shadow-xs transition-colors hover:bg-primary-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {t.ctaButton}
            </button>
          )}
        </div>
      </section>
    </main>
  );
}
