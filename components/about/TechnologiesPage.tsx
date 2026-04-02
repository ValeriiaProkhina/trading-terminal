import { Activity, GitBranch, Globe2, Zap } from 'lucide-react';
import type { Language } from '../../App';
import { translations } from '../../translations';
import { CONTAINER_CLASS } from '../../config/layout';
import { Breadcrumb } from '../Breadcrumb';
import { AboutValidatedImage } from './AboutValidatedImage';
import { ABOUT_LOCAL_HERO, ABOUT_UNSPLASH_SLIDES } from './aboutMedia';

export type TechnologiesPageProps = {
  language: Language;
  onContactClick?: () => void;
  onOpenAccountClick?: () => void;
};

const PILLAR_ICONS = [Zap, Activity, Globe2, GitBranch] as const;

export function TechnologiesPage({ language, onOpenAccountClick }: TechnologiesPageProps) {
  const t = translations[language]?.technologiesPage ?? translations.en.technologiesPage;
  const menuHome = translations[language]?.nav?.menu?.home ?? 'Home';

  const pillars = [
    { title: t.pillar1Title, body: t.pillar1Body },
    { title: t.pillar2Title, body: t.pillar2Body },
    { title: t.pillar3Title, body: t.pillar3Body },
    { title: t.pillar4Title, body: t.pillar4Body },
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
              src={ABOUT_UNSPLASH_SLIDES[3]!.src}
              alt={ABOUT_UNSPLASH_SLIDES[3]!.alt}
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
            src={ABOUT_UNSPLASH_SLIDES[1]!.src}
            alt={ABOUT_UNSPLASH_SLIDES[1]!.alt}
            aspectClassName="aspect-[4/3] w-full rounded-2xl"
            className="shadow-sm ring-1 ring-black/[0.06]"
          />
        </div>
      </section>

      {/* ── Block 3: 4 Pillars ── */}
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

      {/* ── Block 4: Detail 1 — text left, image right ── */}
      <section className={`${CONTAINER_CLASS} py-16 md:py-20`}>
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div>
            <h2 className="font-sans text-2xl font-light text-content-heading sm:text-3xl">{t.detail1Heading}</h2>
            <p className="mt-5 font-sans text-base leading-relaxed text-muted sm:text-[17px]">{t.detail1P1}</p>
            <p className="mt-4 font-sans text-base leading-relaxed text-muted sm:text-[17px]">{t.detail1P2}</p>
          </div>
          <AboutValidatedImage
            src={ABOUT_UNSPLASH_SLIDES[4]!.src}
            alt={ABOUT_UNSPLASH_SLIDES[4]!.alt}
            aspectClassName="aspect-[4/3] w-full rounded-2xl"
            className="shadow-sm ring-1 ring-black/[0.06]"
          />
        </div>
      </section>

      {/* ── Block 5: Detail 2 — image left, text right ── */}
      <section className="border-y border-black/[0.06] bg-white/60 py-16 md:py-20">
        <div className={`${CONTAINER_CLASS} grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16`}>
          <AboutValidatedImage
            src={ABOUT_LOCAL_HERO}
            alt=""
            aspectClassName="aspect-[4/3] w-full rounded-2xl"
            className="shadow-sm ring-1 ring-black/[0.06]"
          />
          <div>
            <h2 className="font-sans text-2xl font-light text-content-heading sm:text-3xl">{t.detail2Heading}</h2>
            <p className="mt-5 font-sans text-base leading-relaxed text-muted sm:text-[17px]">{t.detail2P1}</p>
            <p className="mt-4 font-sans text-base leading-relaxed text-muted sm:text-[17px]">{t.detail2P2}</p>
          </div>
        </div>
      </section>

      {/* ── Block 6: Key Principles ── */}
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

      {/* ── Block 7: Vision ── */}
      <section className="border-y border-black/[0.06] bg-gray-50/80 py-16 md:py-20">
        <div className={`${CONTAINER_CLASS} max-w-3xl`}>
          <h2 className="font-sans text-2xl font-light text-content-heading sm:text-3xl">{t.visionHeading}</h2>
          <p className="mt-5 font-sans text-base leading-relaxed text-muted sm:text-[17px]">{t.visionP1}</p>
          <p className="mt-4 font-sans text-base leading-relaxed text-muted sm:text-[17px]">{t.visionP2}</p>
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
