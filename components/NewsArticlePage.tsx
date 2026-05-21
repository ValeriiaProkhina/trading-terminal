import { useCallback } from 'react';
import { Link, useParams, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { Language } from '../App';
import { translations } from '../translations';
import { getArticleBySlug, NEWS_ARTICLES } from '../data/newsArticles';
import { CONTAINER_CLASS } from '../config/layout';
import { cn } from '../components/ui/utils';
import { Breadcrumb } from './Breadcrumb';
import {
  clearPulseArticleExpectBack,
  peekPulseArticleExpectBack,
} from '../utils/pulseArticleBack';

/** Same fractalNoise SVG as `.hero-banner-grain` (hitech-hero / Hero backups) */
const HERO_GRAIN_DATA_URL =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='256' height='256'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E";

interface NewsArticlePageProps {
  language: Language;
  onStartTradingClick?: () => void;
}

type NewsArticleCtaStrings = {
  ctaLabel: string;
  ctaTitle: string;
  ctaText: string;
  ctaButton: string;
};

function ArticleHeroGrain() {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-[1] mix-blend-soft-light opacity-[0.04]"
      style={{
        backgroundImage: `url("${HERO_GRAIN_DATA_URL}")`,
        backgroundRepeat: 'repeat',
      }}
      aria-hidden
    />
  );
}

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

function RelatedCard({ slug, image, title }: { slug: string; image: string; title: string }) {
  return (
    <Link
      to={`/news/${slug}`}
      state={{ pulseArticleBack: true }}
      className="group flex gap-3 rounded-xl border border-black/[0.04] bg-white/60 p-2.5 no-underline shadow-none transition-all duration-200 hover:border-primary/15 hover:bg-white/80 hover:shadow-sm"
    >
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
        <img
          src={image}
          alt=""
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          onError={(e) => {
            const img = e.currentTarget;
            if (img.dataset.relFallback === '1') return;
            img.dataset.relFallback = '1';
            img.src = '/images/fallback.jpg';
          }}
        />
      </div>
      <span className="min-w-0 flex-1 font-heading text-[13px] font-semibold leading-snug text-slate-800 transition-colors group-hover:text-primary line-clamp-2">
        {title}
      </span>
    </Link>
  );
}

const HERO_BANNER_GLASS_CHIP =
  'rounded-md border border-white/20 bg-white/[0.08] shadow-[0_4px_24px_rgba(0,0,0,0.14)] backdrop-blur-md';

function BackToHomeLink({ children }: { children: React.ReactNode }) {
  return (
    <Link
      to="/"
      className="hero-cta hero-cta-secondary hero-reveal btn-hero-secondary group -ml-1 mb-8 gap-2 !border-slate-900/15 !bg-white/[0.04] !text-slate-800 shadow-[0_6px_20px_rgba(0,0,0,0.06)] backdrop-blur-[2px] transition-[background-color,border-color,transform,box-shadow] duration-200 ease-out hover:-translate-y-px hover:!border-slate-900/25 hover:!bg-slate-900/[0.05] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] focus-visible:!ring-slate-400/40 focus-visible:!ring-offset-2 focus-visible:!ring-offset-white motion-reduce:!animate-none motion-reduce:!opacity-100 motion-reduce:!translate-y-0 sm:!w-auto no-underline"
    >
      <ArrowLeft
        className="h-4 w-4 shrink-0 transition-transform duration-200 ease-out group-hover:-translate-x-0.5"
        aria-hidden
      />
      {children}
    </Link>
  );
}

const SIDEBAR_GLASS_LIGHT =
  'rounded-xl border border-black/[0.04] bg-white/60 p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-lg';

export function NewsArticlePage({ language, onStartTradingClick }: NewsArticlePageProps) {
  const { slug } = useParams<{ slug: string }>();
  const article = getArticleBySlug(slug);
  const t = translations[language].pulse.article;
  const tNav = translations[language].nav;
  const menuHome = translations[language]?.nav?.menu?.home ?? 'Home';
  const breadcrumbAria =
    (translations[language] as { breadcrumb?: { ariaLabel?: string } }).breadcrumb?.ariaLabel ?? 'Breadcrumb';
  const breadcrumbPulse =
    (translations[language] as { newsPage?: { breadcrumbNews: string } }).newsPage?.breadcrumbNews ?? 'Pulse';

  const tNewsArticleCta = (
    (translations[language] as { newsPage?: NewsArticleCtaStrings }).newsPage ??
    (translations.en as { newsPage: NewsArticleCtaStrings }).newsPage
  );

  const related = NEWS_ARTICLES.filter((a) => a.slug !== article?.slug).slice(0, 4);

  const navigate = useNavigate();
  const location = useLocation();

  const handleMobileArticleBack = useCallback(() => {
    const fromAssign = peekPulseArticleExpectBack();
    const fromLink = (location.state as { pulseArticleBack?: boolean } | null)?.pulseArticleBack === true;
    const histLen = globalThis.window?.history.length ?? 0;

    if ((fromAssign || fromLink) && histLen > 1) {
      if (fromAssign) clearPulseArticleExpectBack();
      navigate(-1);
      return;
    }
    if (fromAssign) clearPulseArticleExpectBack();
    navigate('/news');
  }, [navigate, location.state]);

  const articleBodyTypography =
    'max-w-none text-[16px] leading-[1.75] text-[#1f2933]/80 [&_a]:font-medium [&_a]:text-primary [&_a]:underline-offset-4 [&_a]:hover:underline';

  if (!article) {
    return (
      <main className="relative min-h-[50vh] bg-gradient-to-b from-white to-gray-50 px-6 py-24 text-center text-foreground antialiased">
        <p className="font-heading text-lg text-slate-600 mb-6">{t.notFound}</p>
        <BackToHomeLink>{t.backHome}</BackToHomeLink>
      </main>
    );
  }

  return (
    <article className="relative bg-gray-50 text-foreground antialiased">

      <header className="relative w-full overflow-hidden">
        <div className="relative h-[340px] w-full md:h-[440px]">
  
          <img
            src={article.image}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
  
          <ArticleHeroGrain />
  
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent" />
  
          <div className={`relative z-10 flex h-full items-end ${CONTAINER_CLASS} pb-12`}>
  
            <div className="max-w-3xl space-y-4">
  
              <p className="text-[11px] uppercase tracking-[0.28em] text-white/60">
                {article.category}
              </p>
  
              <h1 className="
                font-heading
                text-[32px] md:text-[40px]
                font-medium
                leading-[1.12]
                tracking-[-0.025em]
                text-white
              ">
                {article.title}
              </h1>
  
              <div className="flex items-center gap-3 text-[13px] text-white/70">
                <time>{article.date}</time>
                <span className="h-[3px] w-[3px] rounded-full bg-white/40" />
                <span>{article.author}</span>
                <span className="h-[3px] w-[3px] rounded-full bg-white/40" />
                <span>{article.readingTime}</span>
              </div>
  
            </div>
          </div>
        </div>
      </header>

      <div className={`${CONTAINER_CLASS} md:hidden border-b border-black/[0.06] bg-gray-50 py-3`}>
        <button
          type="button"
          onClick={handleMobileArticleBack}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-md px-1 py-1 text-[13px] font-medium leading-none',
            'text-muted-foreground tracking-tight transition-colors hover:text-foreground/80',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-50',
          )}
        >
          <ArrowLeft className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden />
          {t.mobileBack}
        </button>
      </div>

      <div className={`${CONTAINER_CLASS} pt-12 pb-24`}>
  
        <div className="grid lg:grid-cols-[1fr_320px] gap-16">
  
          {/* MAIN */}
          <div className="max-w-[760px]">
  
            <Breadcrumb
              className="mb-8"
              ariaLabel={breadcrumbAria}
              items={[
                { label: menuHome, to: '/' },
                { label: breadcrumbPulse, to: '/news' },
                { label: article.title },
              ]}
            />
  
            <div className="relative mt-8">
  
              <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary/[0.04] to-transparent" />
  
              <div className="relative px-4 py-4 space-y-6">
  
                <p className="
                  text-[20px]
                  leading-[1.65]
                  text-[#1f2933]/75
                  font-light
                  tracking-[-0.01em]
                ">
                  {renderIntroLead(article.lead)}
                </p>
  
                <div className="h-px w-16 bg-gradient-to-r from-primary/50 to-transparent" />
  
              </div>
            </div>

            <div className="mt-10 space-y-7 text-[16px] leading-[1.8] text-[#1f2933]/85">
  
              <p>{article.content}</p>
  
              {(() => {
                let seenH2 = false;
  
                return article.blocks.map((block, i) => {
  
                  if (block.type === 'p') {
                    return <p key={i}>{block.text}</p>;
                  }
  
                  if (block.type === 'h2') {
                    const withDivider = seenH2;
                    seenH2 = true;
  
                    return (
                      <div key={i} className="pt-8">
  
                        {withDivider && (
                          <div className="mb-6 h-px w-14 bg-gradient-to-r from-primary/40 to-transparent" />
                        )}
  
                        <h2 className="
                          text-[24px]
                          font-medium
                          leading-tight
                          tracking-[-0.015em]
                          text-[#1f2933]
                        ">
                          {block.text}
                        </h2>
  
                      </div>
                    );
                  }
  
                  return (
                    <ul key={i} className="pl-6 space-y-3 list-disc marker:text-primary">
                      {block.items.map((item, j) => (
                        <li key={j}>{item}</li>
                      ))}
                    </ul>
                  );
                });
              })()}
  
            </div>

{/* CTA */}
<section className="relative mt-20">

  <div className="absolute inset-0 -inset-y-6 rounded-2xl bg-gradient-to-br from-primary/[0.05] via-primary/[0.03] to-transparent" />

  <div className="relative px-6 py-10 md:px-10 md:py-12">

    <div className="mb-5 flex items-center gap-2">
      <span className="h-[4px] w-[4px] rounded-full bg-primary" />
      <span className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground/60">
        {tNewsArticleCta.ctaLabel}
      </span>
    </div>

    <h3
      className="
      max-w-[500px]
      text-[24px] font-medium leading-[1.25] tracking-[-0.01em] text-[#1f2933]
      sm:text-[28px]
    "
    >
      {tNewsArticleCta.ctaTitle}
    </h3>

    <p
      className="
      mt-4 max-w-[440px] text-[16px] leading-[1.7] text-muted-foreground
    "
    >
      {tNewsArticleCta.ctaText}
    </p>

    <div className="mt-8">
      <button
        type="button"
        onClick={onStartTradingClick}
        className={cn(
          'hero-cta hero-cta-primary hero-reveal group btn-hero-primary',
          '!shadow-none',
          'hover:!bg-primary-active hover:!shadow-[0_12px_24px_rgba(22,78,67,0.2)]',
        )}
      >
        <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">
          {tNewsArticleCta.ctaButton}
        </span>

        <span className="btn-chevron-wrap btn-chevron-wrap-5">
          <ChevronRight className="h-5 w-5 btn-chevron-reveal" />
        </span>
      </button>
    </div>

  </div>
</section>
  
          </div>
  
          {/* SIDEBAR */}
          <aside className="space-y-12 lg:sticky lg:top-24 h-fit">
            <section>
  
              <div className="flex items-center gap-2 mb-4">
                <span className="h-[4px] w-[4px] rounded-full bg-primary" />
                <span className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground/60">
                  {t.relatedArticles}
                </span>
              </div>
  
              <div className="space-y-3">
                {related.map((post) => (
                  <div className="group relative">

                    <div className="absolute inset-0 rounded-xl bg-primary/[0.04] opacity-0 transition group-hover:opacity-100" />
  
                    <div className="relative">
                      <RelatedCard
                        slug={post.slug}
                        image={post.image}
                        title={post.title}
                      />
                    </div>
  
                  </div>
                ))}
              </div>
  
            </section>
  
            <section className="space-y-4">

  {/* LABEL */}
  <div className="flex items-center gap-2">
    <span className="h-[4px] w-[4px] rounded-full bg-primary" />
    <span className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground/60">
      {t.articleInfoTitle}
    </span>
  </div>

  {/* INLINE META */}
  <div className="
    flex flex-wrap items-center gap-x-4 gap-y-2
    text-[13px]
    text-[#1f2933]/75
  ">

    <div className="flex items-center gap-1.5">
      <span className="text-muted-foreground">{t.categoryLabel}:</span>
      <span className="font-medium text-[#1f2933]">
        {article.category}
      </span>
    </div>

    <span className="h-[3px] w-[3px] rounded-full bg-black/20" />

    <div className="flex items-center gap-1.5">
      <span className="text-muted-foreground">{t.authorLabel}:</span>
      <span>{article.author}</span>
    </div>

    <span className="h-[3px] w-[3px] rounded-full bg-black/20" />

    <div className="flex items-center gap-1.5">
      <span className="text-muted-foreground">{t.publishedLabel}:</span>
      <span className="font-medium">
        {article.date}
      </span>
    </div>

  </div>

</section>
            <section className={SIDEBAR_GLASS_LIGHT}>
  <button
    onClick={onStartTradingClick}
    className="hero-cta hero-cta-primary hero-reveal group btn-hero-primary !w-full"
  >
    <span className="transition-transform duration-200 group-hover:-translate-x-0.5">
      {tNav.startTrading}
    </span>

    <span className="btn-chevron-wrap btn-chevron-wrap-5">
      <ChevronRight className="h-5 w-5 btn-chevron-reveal" />
    </span>
  </button>
</section>
  
          </aside>
  
        </div>
      </div>
    </article>
  );
}
