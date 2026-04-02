import { Activity, Calendar, Database, Shield } from 'lucide-react';
import type { Language } from '../../App';
import { translations } from '../../translations';
import { CONTAINER_CLASS } from '../../config/layout';
import { Breadcrumb } from '../Breadcrumb';
import { AboutValidatedImage } from './AboutValidatedImage';
import { ABOUT_UNSPLASH_SLIDES } from './aboutMedia';

export type FundsProtectionPageProps = {
  language: Language;
  onContactClick?: () => void;
  onOpenAccountClick?: () => void;
};

const ACCENT_ICONS = [Calendar, Activity, Shield, Database] as const;

export function FundsProtectionPage({ language, onOpenAccountClick }: FundsProtectionPageProps) {
  const t = translations[language]?.fundsProtectionPage ?? translations.en.fundsProtectionPage;
  const menuHome = translations[language]?.nav?.menu?.home ?? 'Home';

  const accents = [
    { title: t.accent1Title, body: t.accent1Body },
    { title: t.accent2Title, body: t.accent2Body },
    { title: t.accent3Title, body: t.accent3Body },
    { title: t.accent4Title, body: t.accent4Body },
  ] as const;

  const principles = [
    { title: t.principle1Title, body: t.principle1Body },
    { title: t.principle2Title, body: t.principle2Body },
    { title: t.principle3Title, body: t.principle3Body },
    { title: t.principle4Title, body: t.principle4Body },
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
              <p className="text-lg font-medium text-content-heading sm:text-xl">{t.heroSubtitle}</p>
              <p className="text-base text-muted sm:text-[17px]">{t.heroP1}</p>
              <p className="text-base text-muted sm:text-[17px]">{t.heroP2}</p>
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
              src={ABOUT_UNSPLASH_SLIDES[1]!.src}
              alt={ABOUT_UNSPLASH_SLIDES[1]!.alt}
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

      {/* ── Block 2: Coverage ── */}
      <section className="border-b border-black/[0.06] bg-white/60 py-16 md:py-20">
        <div className={`${CONTAINER_CLASS} grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16`}>
          <div>
            <h2 className="font-sans text-2xl font-light text-content-heading sm:text-3xl">{t.coverageHeading}</h2>
            <p className="mt-5 font-sans text-base leading-relaxed text-muted sm:text-[17px]">{t.coverageP1}</p>
          </div>
          <AboutValidatedImage
            src={ABOUT_UNSPLASH_SLIDES[0]!.src}
            alt={ABOUT_UNSPLASH_SLIDES[0]!.alt}
            aspectClassName="aspect-[4/3] w-full rounded-2xl"
            className="shadow-sm ring-1 ring-black/[0.06]"
          />
        </div>
      </section>

      {/* ── Block 3: 4 Accents ── */}
      <section className={`${CONTAINER_CLASS} py-16 md:py-20`}>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          {accents.map((item, i) => {
            const Icon = ACCENT_ICONS[i] ?? Shield;
            return (
              <article
                key={item.title}
                className="rounded-2xl border border-black/[0.06] bg-white/60 p-6 shadow-sm transition-shadow hover:shadow-md"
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
      </section>

      {/* ── Block 4: Why it matters — text left, image right ── */}
      <section className="border-y border-black/[0.06] bg-white/60 py-16 md:py-20">
        <div className={`${CONTAINER_CLASS} grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16`}>
          <div>
            <h2 className="font-sans text-2xl font-light text-content-heading sm:text-3xl">{t.whyHeading}</h2>
            <p className="mt-5 font-sans text-base leading-relaxed text-muted sm:text-[17px]">{t.whyP1}</p>
            <p className="mt-4 font-sans text-base leading-relaxed text-muted sm:text-[17px]">{t.whyP2}</p>
          </div>
          <AboutValidatedImage
            src={ABOUT_UNSPLASH_SLIDES[3]!.src}
            alt={ABOUT_UNSPLASH_SLIDES[3]!.alt}
            aspectClassName="aspect-[4/3] w-full rounded-2xl"
            className="shadow-sm ring-1 ring-black/[0.06]"
          />
        </div>
      </section>

      {/* ── Block 5: Principles ── */}
      <section className={`${CONTAINER_CLASS} py-16 md:py-20`}>
        <h2 className="font-sans text-2xl font-light text-content-heading sm:text-3xl">{t.principlesHeading}</h2>
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          {principles.map((p) => (
            <article
              key={p.title}
              className="rounded-2xl border border-black/[0.06] bg-white/60 p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <h3 className="font-sans text-lg font-medium text-content-heading">{p.title}</h3>
              <p className="mt-2 font-sans text-[15px] leading-relaxed text-muted">{p.body}</p>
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
