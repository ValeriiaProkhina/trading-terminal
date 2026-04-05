import type { LucideIcon } from 'lucide-react';
import { Layout, Monitor, ShieldCheck, Zap } from 'lucide-react';
import type { Language } from '../../App';
import { translations } from '../../translations';
import { CONTAINER_CLASS, PAGE_CONTENT_MAX_CLASS } from '../../config/layout';
import { cn } from '../ui/utils';
import { ContentBanner } from '../ContentBanner';
import { Breadcrumb } from '../Breadcrumb';
import { AboutValidatedImage } from '../about/AboutValidatedImage';
import { ABOUT_LOCAL_HERO } from '../about/aboutMedia';

const PLATFORM_HERO_BG = {
  webp: ABOUT_LOCAL_HERO,
  fallback: '/images/background1.JPG',
} as const;

/** Bold only the segment before the first ` — ` (inclusive of the dash in copy). */
function renderIntroLead(text: string) {
  const sep = ' — ';
  const i = text.indexOf(sep);
  if (i === -1) return text;
  const lead = text.slice(0, i);
  const rest = text.slice(i + sep.length);
  return (
    <>
      <span className="font-medium text-[#1f2933]">{lead}</span>
      {sep}
      {rest}
    </>
  );
}

export type TradingPlatformPageT = {
  heroTitle: string;
  heroSubtitle: string;
  introP1: string;
  introP2: string;
  heroButton: string;
  block2Heading: string;
  block2P1: string;
  block2P2: string;
  feature1Title: string;
  feature1Body: string;
  feature2Title: string;
  feature2Body: string;
  feature3Title: string;
  feature3Body: string;
  feature4Title: string;
  feature4Body: string;
  visualHeading: string;
  visualBody: string;
  block5Heading: string;
  block5P1: string;
  ctaHeading: string;
  ctaButton: string;
};

const PLATFORM_VISUAL_IMAGE = '/images/trading/currencies-block5-global-finance-flow.webp';
const PLATFORM_BLOCK5_BG = '/images/trading/currencies-block5-global-finance-flow.webp';

/** Section eyebrow labels stay in English across locales (UI chrome). */
const PLATFORM_BLOCK2_LABEL = 'Market insight';
const PLATFORM_VISUAL_LABEL = 'Workspace';
const PLATFORM_BLOCK5_LABEL = 'Global access';

const FEATURE_ICONS: LucideIcon[] = [Monitor, Zap, ShieldCheck, Layout];

function getTradingPlatformPage(language: Language): TradingPlatformPageT {
  const t = translations[language] as unknown as { tradingPlatformPage?: TradingPlatformPageT };
  return (
    t.tradingPlatformPage ??
    (translations.en as unknown as { tradingPlatformPage: TradingPlatformPageT }).tradingPlatformPage
  );
}

export function TradingPlatformPage({
  language,
  onStartTradingClick,
}: {
  language: Language;
  onStartTradingClick?: () => void;
}) {
  const t = getTradingPlatformPage(language);
  const tNav = (translations[language] as { nav?: { startTrading?: string } }).nav;
  const menuHome = translations[language]?.nav?.menu?.home ?? 'Home';
  const menuPlatform = 'Trading platform';
  const breadcrumbAria =
    (translations[language] as { breadcrumb?: { ariaLabel?: string } }).breadcrumb?.ariaLabel ?? 'Breadcrumb';

  const features = [
    { title: t.feature1Title, body: t.feature1Body, Icon: FEATURE_ICONS[0] },
    { title: t.feature2Title, body: t.feature2Body, Icon: FEATURE_ICONS[1] },
    { title: t.feature3Title, body: t.feature3Body, Icon: FEATURE_ICONS[2] },
    { title: t.feature4Title, body: t.feature4Body, Icon: FEATURE_ICONS[3] },
  ];

  const showIntroP2 = Boolean(t.introP2?.trim());
  const showBlock2P2 = Boolean(t.block2P2?.trim());

  return (
    <main className="min-h-screen bg-white text-foreground">
      <ContentBanner
        language={language}
        background={PLATFORM_HERO_BG}
        breadcrumbs={
          <div className="[&_*]:!text-black/50 [&_a:hover]:!text-primary">
            <Breadcrumb
              embedded
              ariaLabel={breadcrumbAria}
              items={[{ label: menuHome, to: '/' }, { label: menuPlatform }]}
            />
          </div>
        }
        title={t.heroTitle}
        description={t.heroSubtitle}
        ctaText={t.heroButton}
      />

      <section className="bg-gray-50">
        <div className={`${PAGE_CONTENT_MAX_CLASS} space-y-12 pb-10 pt-10 lg:pb-14 lg:pt-12`}>
          {/* Block 1 — intro */}
          <div className="relative max-w-[760px]">
            <div className="pointer-events-none absolute inset-0 left-0 rounded-xl bg-gradient-to-r from-primary/[0.035] via-primary/[0.02] to-transparent" />
            <div className="relative space-y-7 px-2 py-2 md:px-4">
              <p
                className={cn(
                  'text-[19px] font-light leading-[1.65] tracking-tight text-[#1f2933]/70 sm:text-[20px]',
                  'tracking-[-0.01em]',
                )}
              >
                {renderIntroLead(t.introP1)}
              </p>
              {showIntroP2 && (
                <p className="max-w-[620px] text-[15.5px] font-light leading-[1.7] tracking-tight text-muted-foreground sm:text-[16.5px]">
                  {t.introP2}
                </p>
              )}
              <div className="pt-2">
                <div className="h-px w-20 bg-gradient-to-r from-primary/40 to-transparent" />
              </div>
            </div>
          </div>

          {/* Block 2 — editorial (Indices-style) */}
          <section className="relative overflow-hidden bg-white py-16 md:py-20">
            <div
              className="pointer-events-none absolute inset-0 z-0 opacity-[0.03]"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h40v1H0zM0 0v40h1V0z' fill='%2303594A' fill-rule='evenodd'/%3E%3C/svg%3E")`,
              }}
            />
            <div
              className={`${PAGE_CONTENT_MAX_CLASS} relative z-10 grid grid-cols-1 items-start gap-16 lg:grid-cols-[300px_1fr]`}
            >
              <div className="space-y-6 lg:sticky lg:top-32">
                <div className="flex items-center gap-2">
                  <span className="h-px w-8 bg-primary/40" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-primary/60">
                    {PLATFORM_BLOCK2_LABEL}
                  </span>
                </div>
                <h2 className="font-heading text-[24px] font-light leading-tight tracking-tight text-[#1f2933] md:text-[28px]">
                  {t.block2Heading}
                </h2>
              </div>
              <div className="max-w-[600px] space-y-8 border-l border-black/[0.03] pl-10">
                <p className="text-[17px] font-medium italic leading-relaxed text-[#1f2933]/90">
                  {t.block2P1}
                </p>
                {showBlock2P2 && (
                  <p className="text-[15.5px] font-light leading-relaxed text-muted-foreground">{t.block2P2}</p>
                )}
              </div>
            </div>
          </section>
        </div>
      </section>

      {/* Block 3 — features + visual (FAFAF9 rhythm) */}
      <section className="bg-[#FAFAF9]">
        <div className={`${PAGE_CONTENT_MAX_CLASS} space-y-16 py-16 md:py-20`}>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {features.map((f) => {
              const Icon = f.Icon;
              return (
                <div
                  key={f.title}
                  className="group relative rounded-xl border border-black/[0.04] bg-white px-5 py-5 shadow-[0_6px_20px_rgba(0,0,0,0.04)]"
                >
                  <div className="pointer-events-none absolute inset-0 rounded-xl bg-[radial-gradient(circle_at_20%_0%,rgba(3,89,74,0.04),transparent_60%)]" />
                  <div
                    className={cn(
                      'absolute bottom-4 left-0 top-4 w-[2px] origin-center rounded-full bg-primary/60',
                      'transition-all duration-300 ease-out',
                      'group-hover:bottom-3 group-hover:top-3 group-hover:w-[3px] group-hover:bg-primary',
                    )}
                  />
                  <div className="relative z-10 pl-4">
                    <div className="flex items-start gap-3">
                      <Icon
                        className="mt-[2px] size-5 shrink-0 stroke-[1.6] text-[#1f2933]/70 opacity-85 transition-colors duration-200 group-hover:text-primary"
                        aria-hidden
                      />
                      <h3 className="font-heading text-[14.5px] font-light leading-snug tracking-tight text-[#1f2933]">
                        {f.title}
                      </h3>
                    </div>
                    <div className="mt-3 h-px w-10 bg-gradient-to-r from-primary/30 to-transparent" />
                    <p className="mt-3 text-[13px] font-light leading-[1.6] tracking-tight text-[#1f2933]/60">
                      {f.body}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Visual — single frame */}
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-center">
            <div className="space-y-5">
              <div className="flex items-center gap-2">
                <span className="h-[3px] w-[3px] rounded-full bg-primary/70" />
                <span className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground/60">
                  {PLATFORM_VISUAL_LABEL}
                </span>
              </div>
              <h2 className="font-heading text-[26px] font-light leading-tight tracking-tight text-[#1f2933] md:text-[30px]">
                {t.visualHeading}
              </h2>
              <p className="max-w-[520px] text-[15.5px] font-light leading-[1.75] tracking-tight text-muted-foreground">
                {t.visualBody}
              </p>
              <div className="h-px w-14 bg-gradient-to-r from-primary/45 to-transparent" />
            </div>
            <div className="about-image-rounded relative overflow-hidden shadow-[0_24px_60px_rgba(15,23,42,0.08)] ring-1 ring-black/[0.05]">
              <AboutValidatedImage
                src={PLATFORM_VISUAL_IMAGE}
                alt=""
                className="aspect-[16/10] w-full sm:aspect-[5/3]"
                imgClassName="h-full w-full object-cover object-center"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Block 5 — single glass panel over image */}
      <section className="bg-gray-50">
        <div className={`${PAGE_CONTENT_MAX_CLASS} py-20 lg:py-24`}>
          <div className="relative py-20 lg:py-24">
            <div className="absolute inset-0">
              <div className="relative h-full w-full overflow-hidden rounded-2xl ring-1 ring-black/[0.04]">
                <AboutValidatedImage
                  src={PLATFORM_BLOCK5_BG}
                  alt=""
                  className="h-full w-full"
                  imgClassName="h-full w-full object-cover brightness-[1.02] contrast-[1.02] saturate-[0.92]"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-r from-white/[0.88] via-white/45 to-white/18"
                  aria-hidden
                />
                <div
                  className="absolute inset-0 bg-gradient-to-br from-stone-100/35 via-transparent to-stone-200/25"
                  aria-hidden
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-stone-100/40 via-transparent to-white/25"
                  aria-hidden
                />
              </div>
            </div>
            <div className={`relative z-10 flex justify-center px-4 ${CONTAINER_CLASS}`}>
              <div
                className={cn(
                  'about-glass-panel-photo w-full max-w-2xl',
                  '!backdrop-blur-[20px]',
                )}
              >
                <div className="about-glass-inner-flex">
                  <div className="w-full">
                    <div className="mb-5 flex items-center gap-2">
                      <span className="h-[3px] w-[3px] rounded-full bg-primary" />
                      <span className="text-[10px] font-medium uppercase tracking-[0.32em] text-[#1f2933]/45">
                        {PLATFORM_BLOCK5_LABEL}
                      </span>
                    </div>
                    <h2 className="font-heading mb-6 text-[28px] font-light leading-[1.3] tracking-tight text-[#1f2933] sm:text-[32px]">
                      {t.block5Heading}
                    </h2>
                    <p className="text-[16px] font-light leading-[1.7] tracking-tight text-[#1f2933]/78">
                      {t.block5P1}
                    </p>
                    <div className="mt-8 h-px w-12 bg-gradient-to-r from-primary/45 to-primary/10" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="about-section-py-md relative overflow-hidden bg-[#061c18]">
        <div className="about-bg-cta-glow-wrap">
          <div className="about-bg-cta-glow-blob" />
        </div>
        <div className={`${CONTAINER_CLASS} relative z-10`}>
          <div className="about-glass-cta-shell">
            <div className="about-glass-cta-highlight" />
            <div className="relative z-10 text-center">
              <h2 className="about-cta-heading whitespace-pre-line">{t.ctaHeading}</h2>
              <div className="mt-6 flex justify-center md:mt-8">
                <button
                  type="button"
                  onClick={onStartTradingClick}
                  className={cn(
                    'hero-cta hero-cta-primary hero-reveal group btn-hero-primary',
                    '!shadow-none hover:!bg-primary-active hover:!shadow-[0_14px_32px_rgba(0,0,0,0.34)]',
                    'motion-reduce:!animate-none motion-reduce:!opacity-100 motion-reduce:!translate-y-0',
                  )}
                >
                  <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">
                    {t.ctaButton ?? tNav?.startTrading ?? 'Start Trading'}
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
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
