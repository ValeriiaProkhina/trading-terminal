import { Link, useParams } from 'react-router-dom';
import { Language } from '../App';
import { translations } from '../translations';
import { getArticleBySlug } from '../data/newsArticles';

interface NewsArticlePageProps {
  language: Language;
}

export function NewsArticlePage({ language }: NewsArticlePageProps) {
  const { slug } = useParams<{ slug: string }>();
  const article = getArticleBySlug(slug);
  const t = translations[language].pulse.article;

  if (!article) {
    return (
      <main className="min-h-[50vh] bg-[#FAFAF9] px-6 py-24 text-center text-[#1A1A1A]">
        <p className="font-heading text-lg text-muted-foreground mb-6">{t.notFound}</p>
        <Link
          to="/"
          className="text-[15px] font-medium text-primary hover:underline underline-offset-4"
        >
          {t.backHome}
        </Link>
      </main>
    );
  }

  return (
    <article className="bg-[#FAFAF9] text-[#1A1A1A]">
      {/* Hero */}
      <div className="relative w-full h-[min(50vh,500px)] min-h-[400px] overflow-hidden">
        <img
          src={article.image}
          alt=""
          className="h-full w-full object-cover"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-black/10 to-transparent"
          aria-hidden
        />
      </div>

      <div className="mx-auto max-w-[800px] px-6 py-12 md:py-14">
        <Link
          to="/#pulse-heading"
          className="mb-10 inline-flex text-[13px] font-medium tracking-wide text-primary hover:underline underline-offset-4 transition-colors"
        >
          ← {t.backToPulse}
        </Link>

        <p className="text-[13px] font-semibold uppercase tracking-wider text-primary mb-3">
          {article.category}
        </p>
        <h1 className="font-heading text-[1.75rem] font-light leading-tight tracking-tight text-[#1A1A1A] md:text-[2.25rem] lg:text-[2.5rem] mb-4">
          {article.title}
        </h1>
        <time
          dateTime={article.dateIso}
          className="block text-[14px] text-muted-foreground mb-10"
        >
          {article.date}
        </time>

        <p className="text-[1.125rem] leading-[1.7] text-[#1A1A1A]/90 font-medium mb-10">
          {article.lead}
        </p>

        <div className="space-y-8 text-[1rem] leading-[1.75] text-[#1A1A1A]/95">
          {article.blocks.map((block, i) => {
            if (block.type === 'p') {
              return <p key={i}>{block.text}</p>;
            }
            if (block.type === 'h2') {
              return (
                <h2
                  key={i}
                  className="font-heading text-xl font-medium text-[#1A1A1A] pt-2"
                >
                  {block.text}
                </h2>
              );
            }
            return (
              <ul key={i} className="list-disc space-y-2 pl-5 marker:text-primary/70">
                {block.items.map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ul>
            );
          })}
        </div>
      </div>
    </article>
  );
}
