import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Language } from '../App';
import { translations } from '../translations';
import { getArticleBySlug, NEWS_ARTICLES } from '../data/newsArticles';
import { CONTAINER_CLASS } from '../config/layout';
import { ARTICLE_PAGE } from '../config/articlePage';
import { Button } from './ui/button';

interface NewsArticlePageProps {
  language: Language;
}

function RelatedCard({ slug, image, title }: { slug: string; image: string; title: string }) {
  return (
    <Link
      to={`/news/${slug}`}
      className="group flex gap-3 rounded-xl border border-border/70 bg-background p-2.5 no-underline transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-sm"
    >
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-muted/40">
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
      <span className="min-w-0 flex-1 font-heading text-[13px] font-semibold leading-snug text-article-heading transition-colors group-hover:text-primary line-clamp-2">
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
      className="pointer-events-none fixed left-0 right-0 top-0 z-[60] h-0.5 bg-black/[0.06]"
      aria-hidden
    >
      <div
        className="h-full bg-primary transition-[width] duration-150 ease-out"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function NewsArticlePage({ language }: NewsArticlePageProps) {
  const { slug } = useParams<{ slug: string }>();
  const article = getArticleBySlug(slug);
  const t = translations[language].pulse.article;
  const tNav = translations[language].nav;

  const related = NEWS_ARTICLES.filter((a) => a.slug !== article?.slug).slice(0, 4);

  if (!article) {
    return (
      <main
        className={`min-h-[50vh] px-6 py-24 text-center ${ARTICLE_PAGE.canvas} ${ARTICLE_PAGE.headingText}`}
      >
        <p className="font-heading text-lg text-muted-foreground mb-6">{t.notFound}</p>
        <Link
          to="/"
          className={`inline-flex items-center gap-2 text-[15px] font-medium text-primary underline-offset-4 transition-opacity hover:underline ${ARTICLE_PAGE.accentHover}`}
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden />
          {t.backHome}
        </Link>
      </main>
    );
  }

  return (
    <article className={`${ARTICLE_PAGE.canvas} ${ARTICLE_PAGE.bodyText}`}>
      <ReadingProgressBar />

      {/* Hero — title on image */}
      <header className="relative w-full overflow-hidden">
        <div className="relative h-[320px] w-full md:h-[420px]">
          <img
            src={article.image}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            onError={(e) => {
              const img = e.currentTarget;
              if (img.dataset.articleImgFallback === '1') return;
              img.dataset.articleImgFallback = '1';
              img.src = '/images/fallback.jpg';
            }}
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-black/20 to-transparent"
            aria-hidden
          />
          <div
            className={`relative z-10 flex h-full flex-col justify-end ${CONTAINER_CLASS} pb-8 pt-20 md:pb-10 md:pt-24`}
          >
            <div className="max-w-4xl">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-primary/70">
                {article.category}
              </p>
              <h1 className="font-heading text-3xl font-semibold leading-[1.15] tracking-tight text-white lg:text-4xl">
                {article.title}
              </h1>
              <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm leading-relaxed text-white/85">
                <time dateTime={article.dateIso}>{article.date}</time>
                <span aria-hidden className="text-white/35">
                  ·
                </span>
                <span>{article.author}</span>
                <span aria-hidden className="text-white/35">
                  ·
                </span>
                <span>{article.readingTime}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className={`${CONTAINER_CLASS} border-b border-border/40 py-6 md:py-8`}>
        <Link
          to="/"
          className={`inline-flex items-center gap-2 text-sm font-medium text-primary underline-offset-4 transition-opacity hover:underline ${ARTICLE_PAGE.accentHover}`}
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden />
          {t.backToHomeNav}
        </Link>
      </div>

      <div className={`${CONTAINER_CLASS} pb-16 pt-2 md:pb-24`}>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-12">
          {/* Main column — ~720px centered in first grid track */}
          <div className="min-w-0">
            <div
              className={`mx-auto w-full ${ARTICLE_PAGE.articleColumnMax} opacity-0 motion-safe:animate-article-enter motion-reduce:animate-none motion-reduce:opacity-100`}
            >
              <p className="mb-8 text-xl font-medium leading-relaxed text-article-body md:text-[1.35rem]">
                {article.lead}
              </p>

              <div className="max-w-none text-lg leading-relaxed text-article-body">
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
                        className={`font-heading text-2xl font-semibold leading-snug text-article-heading mb-4 ${i === 0 ? 'mt-0' : 'mt-10'}`}
                      >
                        {block.text}
                      </h2>
                    );
                  }
                  return (
                    <ul
                      key={i}
                      className="mb-6 list-disc space-y-3 pl-6 marker:text-primary last:mb-0"
                    >
                      {block.items.map((item, j) => (
                        <li key={j} className="pl-1 leading-relaxed">
                          {item}
                        </li>
                      ))}
                    </ul>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <aside
            className={`min-w-0 space-y-5 lg:sticky lg:self-start ${ARTICLE_PAGE.sidebarStickyTop}`}
          >
            <section className="rounded-xl border border-border/80 bg-background p-5 shadow-xs">
              <h2 className="mb-4 font-heading text-xs font-semibold uppercase tracking-[0.12em] text-article-heading">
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

            <section className="rounded-xl border border-border/80 bg-background p-5 shadow-xs">
              <h2 className="mb-4 font-heading text-xs font-semibold uppercase tracking-[0.12em] text-article-heading">
                {t.articleInfoTitle}
              </h2>
              <dl className="space-y-3.5 text-sm">
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {t.categoryLabel}
                  </dt>
                  <dd className="mt-1 text-article-heading">{article.category}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {t.authorLabel}
                  </dt>
                  <dd className="mt-1 text-article-heading">{article.author}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {t.publishedLabel}
                  </dt>
                  <dd className="mt-1 text-article-heading">
                    <time dateTime={article.dateIso}>{article.date}</time>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {t.readingTimeLabel}
                  </dt>
                  <dd className="mt-1 text-article-heading">{article.readingTime}</dd>
                </div>
              </dl>
            </section>

            <section className="rounded-xl border border-border/80 bg-background p-5 shadow-xs">
              <Button className="w-full rounded-xl" variant="default" size="lg" asChild>
                <Link to="/trade">{tNav.startTrading}</Link>
              </Button>
            </section>
          </aside>
        </div>
      </div>
    </article>
  );
}
