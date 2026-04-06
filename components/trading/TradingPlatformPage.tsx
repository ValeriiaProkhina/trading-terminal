import type { LucideIcon } from 'lucide-react';
import { Layout, Monitor, ShieldCheck, Zap } from 'lucide-react';
import type { Language } from '../../App';
import { translations } from '../../translations';
import { CONTAINER_CLASS, PAGE_CONTENT_MAX_CLASS } from '../../config/layout';
import { cn } from '../ui/utils';
import { ContentBanner } from '../ContentBanner';
import { Breadcrumb } from '../Breadcrumb';
import { AboutValidatedImage } from '../about/AboutValidatedImage';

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
  visualGlassLabel: string;
  visualHeading: string;
  visualBody: string;
  block5Heading: string;
  block5P1: string;
  ctaHeading: string;
  ctaButton: string;
};

const PLATFORM_VISUAL_IMAGE = '/images/trading/trading-platform-workspace-visual.webp';
const PLATFORM_BLOCK5_BG = '/images/trading/trading-platform-global-access-bg.webp';

/** Section eyebrow labels stay in English across locales (UI chrome). */
const PLATFORM_BLOCK2_LABEL = 'Market insight';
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
        visualTheme="platform"
        breadcrumbs={
          <Breadcrumb
            embedded
            ariaLabel={breadcrumbAria}
            items={[{ label: menuHome, to: '/' }, { label: menuPlatform }]}
          />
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

           {/* Visual — Workspace (Refined, structured) */}
           {/* Visual — Workspace (Glass-aligned) */}
<div className="grid gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center">
  
  {/* TEXT */}
  <div className="space-y-5">
    <div className="flex items-center gap-2">
      <span className="h-px w-8 bg-primary/40" />
      <span className="text-[10px] uppercase tracking-[0.3em] text-primary/60">
        {t.visualGlassLabel}
      </span>
    </div>

    <h2 className="font-heading text-[30px] md:text-[34px] font-light leading-tight text-[#1f2933]">
      {t.visualHeading}
    </h2>

    <p className="max-w-[480px] text-[15.5px] font-light leading-[1.7] text-[#1f2933]/70">
      {t.visualBody}
    </p>

    <div className="h-px w-14 bg-gradient-to-r from-primary/50 to-transparent" />
  </div>

  {/* VISUAL */}
  <div
    className={cn(
      "relative overflow-hidden rounded-2xl",
      "ring-1 ring-black/[0.05]",
      "shadow-[0_30px_80px_rgba(0,0,0,0.10)]"
    )}
  >
    <AboutValidatedImage
      src={PLATFORM_VISUAL_IMAGE}
      alt=""
      className="w-full aspect-[5/3]"
      imgClassName="
        h-full w-full object-cover object-center
        contrast-[1.05] saturate-[0.98]
      "
    />

  
    <div className="pointer-events-none absolute inset-0 
      bg-[radial-gradient(circle_at_60%_40%,rgba(255,255,255,0.10),transparent_60%)]" 
    />
    <div className="absolute bottom-5 left-5 right-5 rounded-xl px-5 py-4
      backdrop-blur-[18px]
      bg-white/30 border border-white/40
    ">
      <div className="text-[13px] text-[#1f2933]/70">
        Real-time execution. Multi-device access.
      </div>
    </div>
  </div>

</div>
        </div>
      </section>

      {/* Block 5 — mobile: extra space before dark CTA (Start Trading) */}
      <section className="bg-white max-md:pb-10 overflow-hidden">
        <div className={`${PAGE_CONTENT_MAX_CLASS} py-12 lg:py-20`}>
    
    <div className="relative">
      
      {/* BACKGROUND IMAGE — aspect on wrapper so img fills height; tall ratio on small screens */}
      <div className="relative overflow-hidden rounded-2xl">
        <AboutValidatedImage
          src={PLATFORM_BLOCK5_BG}
          alt=""
          aspectClassName={cn(
            'w-full',
            'aspect-square',
            'md:aspect-[16/6] lg:aspect-[16/5]',
          )}
          className="!bg-transparent"
          imgClassName="h-full w-full object-cover object-center"
        />

       
        <div className="pointer-events-none absolute inset-0 
          bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.06),transparent_70%)]" 
        />
      </div>

      {/* GLASS PANEL */}
      <div className="absolute inset-0 flex items-center justify-center px-4">
        <div
          className={cn(
            'w-full max-w-xl text-center',
            'rounded-2xl px-8 py-10 md:px-12 md:py-12',

      
            'bg-white/20 backdrop-blur-[24px]',
            'border border-white/40',

            'shadow-[0_20px_60px_rgba(0,0,0,0.08)]'
          )}
        >
        
          <div className="absolute inset-0 rounded-2xl 
            bg-gradient-to-br from-white/30 via-transparent to-white/10 pointer-events-none" 
          />

          <div className="relative z-10">
            <div className="mb-4 flex items-center justify-center gap-2">
              <span className="h-[3px] w-[3px] rounded-full bg-primary/70" />
              <span className="text-[10px] font-medium uppercase tracking-[0.32em] text-[#1f2933]/50">
                {PLATFORM_BLOCK5_LABEL}
              </span>
            </div>

            <h2 className="font-heading mb-4 text-[28px] md:text-[34px] font-light leading-tight tracking-tight text-[#1f2933]">
              {t.block5Heading}
            </h2>

            <p className="mx-auto max-w-md text-[15.5px] font-light leading-relaxed text-[#1f2933]/70">
              {t.block5P1}
            </p>

            <div className="mt-6 flex justify-center">
              <div className="h-px w-16 bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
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
