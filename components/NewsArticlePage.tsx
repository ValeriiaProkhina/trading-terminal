import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { Language } from '../App';
import { translations } from '../translations';
import { getArticleBySlug, NEWS_ARTICLES } from '../data/newsArticles';
import { CONTAINER_CLASS } from '../config/layout';
import { ARTICLE_PAGE } from '../config/articlePage';

/** Same fractalNoise SVG as `.hero-banner-grain` (hitech-hero / Hero backups) */
const HERO_GRAIN_DATA_URL =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='256' height='256'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E";

interface NewsArticlePageProps {
  language: Language;
}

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

function RelatedCard({ slug, image, title }: { slug: string; image: string; title: string }) {
  return (
    <Link
      to={`/news/${slug}`}
      className="group flex gap-3 rounded-xl border border-black/[0.06] bg-white/80 p-2.5 no-underline shadow-sm transition-all duration-200 hover:border-primary/20 hover:bg-white hover:shadow-md"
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

function ReadingProgressBar() {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const update = () => {
      const el = document.documentElement;
      const scrollable = el.scrollHeight - el.clientHeight;
      if (scrollable <= 0) {
        setPct(0);
        return;
      }
      setPct(Math.min(100, Math.max(0, (el.scrollTop / scrollable) * 100)));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed left-0 right-0 top-0 z-[60] h-0.5 bg-slate-200/90"
      aria-hidden
    >
      <div
        className="h-full bg-primary transition-[width] duration-150 ease-out"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

/** Лёгкое стекло в духе вторичной hero-кнопки — для чипов на баннере */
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
  'rounded-xl border border-black/[0.05] bg-white/70 p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-md';

export function NewsArticlePage({ language }: NewsArticlePageProps) {
  const { slug } = useParams<{ slug: string }>();
  const article = getArticleBySlug(slug);
  const t = translations[language].pulse.article;
  const tNav = translations[language].nav;

  const related = NEWS_ARTICLES.filter((a) => a.slug !== article?.slug).slice(0, 4);

  const articleBodyTypography =
    'max-w-none text-lg leading-[1.8] text-slate-600 [&_a]:font-medium [&_a]:text-primary [&_a]:underline-offset-4 [&_a]:hover:underline';

  if (!article) {
    return (
      <main className="relative min-h-[50vh] bg-slate-50/50 px-6 py-24 text-center text-foreground antialiased">
        <p className="font-heading text-lg text-slate-600 mb-6">{t.notFound}</p>
        <BackToHomeLink>{t.backHome}</BackToHomeLink>
      </main>
    );
  }

  return (
    <article className="relative bg-slate-50/50 text-foreground antialiased">
      <ReadingProgressBar />

      <header className="relative w-full overflow-hidden">
        <div className="relative h-[320px] w-full md:h-[420px]">
          <img
            src={article.image}
            alt=""
            className="absolute inset-0 z-0 h-full w-full object-cover"
            onError={(e) => {
              const img = e.currentTarget;
              if (img.dataset.articleImgFallback === '1') return;
              img.dataset.articleImgFallback = '1';
              img.src = '/images/fallback.jpg';
            }}
          />
          <ArticleHeroGrain />
          <div
            className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-black/80 via-black/40 to-transparent"
            aria-hidden
          />
          <div
            className={`relative z-10 flex h-full flex-col justify-end ${CONTAINER_CLASS} pb-8 pt-20 md:pb-10 md:pt-24`}
          >
            <div className="max-w-4xl">
              <p
                className={`${HERO_BANNER_GLASS_CHIP} mb-2 inline-flex max-w-full px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-white/80`}
              >
                {article.category}
              </p>
              <h1 className="font-heading text-3xl font-medium leading-[1.15] tracking-[-0.03em] text-white lg:text-4xl">
                {article.title}
              </h1>
              <div
                className={`${HERO_BANNER_GLASS_CHIP} mt-4 flex max-w-fit flex-wrap items-center gap-x-2 gap-y-1 px-3 py-2 text-sm leading-relaxed text-white/80`}
              >
                <time dateTime={article.dateIso}>{article.date}</time>
                <span aria-hidden className="text-white/40">
                  ·
                </span>
                <span>{article.author}</span>
                <span aria-hidden className="text-white/40">
                  ·
                </span>
                <span>{article.readingTime}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className={`${CONTAINER_CLASS} pb-16 pt-8 md:pb-24 md:pt-10`}>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-12">
          <div className="min-w-0 w-full">
            <div className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] md:p-10 opacity-0 motion-safe:animate-article-enter motion-reduce:animate-none motion-reduce:opacity-100">
              <BackToHomeLink>{t.backToHomeNav}</BackToHomeLink>

              <p className="mb-8 border-l-4 border-primary/30 pl-6 text-xl font-medium leading-[1.8] text-slate-700 md:text-[1.35rem]">
                {article.lead}
              </p>

              <div className={articleBodyTypography}>
                <p className="mb-6">{article.content}</p>

                {article.blocks.map((block, i) => {
                  if (block.type === 'p') {
                    return (
                      <p key={i} className="mb-6 last:mb-0">
                        {block.text}
                      </p>
                    );
                  }
                  if (block.type === 'h2') {
                    return (
                      <h2
                        key={i}
                        className={`font-heading text-2xl font-semibold leading-snug tracking-tight text-slate-900 mb-4 ${i === 0 ? 'mt-0' : 'mt-10'}`}
                      >
                        {block.text}
                      </h2>
                    );
                  }
                  return (
                    <ul
                      key={i}
                      className="mb-6 list-disc space-y-3 pl-6 text-slate-600 marker:text-primary marker:font-semibold last:mb-0"
                    >
                      {block.items.map((item, j) => (
                        <li key={j} className="pl-1 leading-[1.8]">
                          {item}
                        </li>
                      ))}
                    </ul>
                  );
                })}
              </div>
            </div>
          </div>

          <aside
            className={`min-w-0 space-y-5 lg:sticky lg:self-start ${ARTICLE_PAGE.sidebarStickyTop}`}
          >
            <section className={SIDEBAR_GLASS_LIGHT}>
              <h2 className="mb-4 font-heading text-[10px] font-bold uppercase tracking-widest text-black/40">
                {t.relatedArticles}
              </h2>
              <div className="flex flex-col gap-2.5">
                {related.map((post) => (
                  <RelatedCard
                    key={post.slug}
                    slug={post.slug}
                    image={post.image}
                    title={post.title}
                  />
                ))}
              </div>
            </section>

            <section className={SIDEBAR_GLASS_LIGHT}>
              <h2 className="mb-4 font-heading text-[10px] font-bold uppercase tracking-widest text-black/40">
                {t.articleInfoTitle}
              </h2>
              <dl className="space-y-3.5 text-sm">
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    {t.categoryLabel}
                  </dt>
                  <dd className="mt-1 font-medium text-slate-800">{article.category}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    {t.authorLabel}
                  </dt>
                  <dd className="mt-1 font-medium text-slate-800">{article.author}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    {t.publishedLabel}
                  </dt>
                  <dd className="mt-1 font-medium text-slate-800">
                    <time dateTime={article.dateIso}>{article.date}</time>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    {t.readingTimeLabel}
                  </dt>
                  <dd className="mt-1 font-medium text-slate-800">{article.readingTime}</dd>
                </div>
              </dl>
            </section>

            <section className={SIDEBAR_GLASS_LIGHT}>
              <Link
                to="/trade"
                className="hero-cta hero-cta-primary hero-reveal group btn-hero-primary !w-full !shadow-none text-center no-underline hover:!bg-primary-active hover:!shadow-[0_14px_32px_rgba(0,0,0,0.34)] sm:!w-full motion-reduce:!animate-none motion-reduce:!opacity-100 motion-reduce:!translate-y-0"
              >
                <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">
                  {tNav.startTrading}
                </span>
                <span className="btn-chevron-wrap btn-chevron-wrap-5">
                  <ChevronRight className="h-5 w-5 btn-chevron-reveal" aria-hidden />
                </span>
              </Link>
            </section>
          </aside>
        </div>
      </div>
    </article>
  );
}
