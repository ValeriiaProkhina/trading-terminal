import { useOutletContext, useParams, Navigate, Link } from 'react-router-dom';
import { toast } from 'sonner';
import { translations } from '../../translations';
import { getFaqCategoryBySlug } from '../../data/faqHelpCenter';
import { PAGE_CONTENT_MAX_CLASS } from '../../config/layout';
import { Breadcrumb } from '../Breadcrumb';
import { FAQListItem } from './FAQListItem';
import { FAQHero } from './FAQHero';
import { formatFaqArticleCount } from './FAQCategories';
import type { FaqOutletContext } from './FaqLayout';
import { cn } from '../ui/utils';

export function FAQCategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const { language } = useOutletContext<FaqOutletContext>();
  const t = translations[language]?.faqPage ?? translations.en.faqPage;
  const menuHome = translations[language]?.nav?.menu?.home ?? 'Home';

  const category = slug ? getFaqCategoryBySlug(language, slug) : undefined;

  if (!slug || !category) {
    return <Navigate to="/faq" replace />;
  }

  const articleCountLabel = formatFaqArticleCount(category.articles.length, t);

  return (
    <div className="min-h-[50vh]">
      <FAQHero copy={t} compact />
      <section
        className={cn(
          'relative z-10 -mt-6 border-b border-black/[0.06] bg-white/95 px-4 py-10 shadow-sm sm:px-6 md:py-14 lg:-mt-8',
        )}
      >
        <div className={PAGE_CONTENT_MAX_CLASS}>
          <Breadcrumb
            embedded={false}
            ariaLabel={translations[language]?.breadcrumb?.ariaLabel}
            className="mb-6"
            items={[
              { label: menuHome, to: '/' },
              { label: t.breadcrumbAllCollections, to: '/faq' },
              { label: category.title },
            ]}
          />
          <h1 className="font-sans text-3xl font-light tracking-tight text-content-heading sm:text-4xl">
            {category.title}
          </h1>
          <p className="mt-3 max-w-2xl font-sans text-base leading-relaxed text-muted">{category.description}</p>
          <p className="mt-4 font-sans text-sm font-medium text-muted-foreground">{articleCountLabel}</p>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6 md:py-20">
        <div className={PAGE_CONTENT_MAX_CLASS}>
          <ul className="divide-y divide-black/[0.06] overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-sm">
            {category.articles.map((article) => (
              <li key={article.id} className="first:rounded-t-2xl last:rounded-b-2xl">
                <FAQListItem
                  title={article.title}
                  onSelect={() => toast.info(t.articleOpenHint, { description: article.title })}
                />
              </li>
            ))}
          </ul>
          <div className="mt-10 text-center">
            <Link
              to="/faq"
              className="inline-flex font-sans text-sm font-medium text-accent underline-offset-4 transition-colors hover:text-accent/90 hover:underline"
            >
              ← {t.breadcrumbAllCollections}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
