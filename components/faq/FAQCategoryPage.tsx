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
    <div className="min-h-[50vh] overflow-x-hidden bg-light-section">

      {/* HERO */}
      <FAQHero copy={t} compact />

      {/* HEADER BLOCK — weaker overlap on small screens so card sits lower */}
      <section className="relative z-10 -mt-4 px-4 sm:-mt-6 sm:px-6 md:-mt-8 lg:-mt-10">
        <div
          className={cn(
            PAGE_CONTENT_MAX_CLASS,
            "rounded-2xl border border-black/[0.04] bg-white/90 backdrop-blur-md shadow-[0_10px_40px_rgba(0,0,0,0.06)]",
            "px-6 py-8 md:px-10 md:py-10"
          )}
        >
          {/* subtle gradient */}
          <div className="pointer-events-none absolute inset-0 rounded-2xl bg-[radial-gradient(circle_at_20%_0%,rgba(3,89,74,0.05),transparent_60%)]" />

          <div className="relative">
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

            <h1 className="font-sans text-[28px] sm:text-[34px] font-medium tracking-[-0.01em] text-[#1f2933]">
              {category.title}
            </h1>

            <p className="mt-4 max-w-2xl text-[16px] leading-[1.7] text-muted-foreground">
              {category.description}
            </p>

            <div className="mt-5 flex items-center gap-3">
              <div className="h-px w-12 bg-gradient-to-r from-primary/50 to-transparent" />
              <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground/70">
                {articleCountLabel}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* LIST */}
      <section className="px-4 py-14 sm:px-6 md:py-16">
        <div className={PAGE_CONTENT_MAX_CLASS}>

          <div
            className="
              relative
              rounded-2xl
              border border-black/[0.04]
              bg-white
              shadow-[0_10px_40px_rgba(0,0,0,0.05)]
              overflow-hidden
            "
          >
            {/* glow */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_0%_0%,rgba(3,89,74,0.05),transparent_55%)]" />

            <ul className="relative divide-y divide-black/[0.04]">
              {category.articles.map((article) => (
                <li key={article.id}>
                  <button
                    onClick={() =>
                      toast.info(t.articleOpenHint, {
                        description: article.title,
                      })
                    }
                    className="
                      group
                      w-full
                      text-left
                      px-6 py-5
                      flex items-center justify-between
                      transition-all duration-300
                      hover:bg-primary/[0.03]
                    "
                  >
                    <span className="text-[15px] sm:text-[16px] text-[#1f2933]/90 group-hover:text-[#1f2933] transition-colors">
                      {article.title}
                    </span>

                    <span
                      className="
                        ml-4
                        text-muted-foreground
                        transition-all duration-300
                        group-hover:translate-x-1 group-hover:text-primary
                      "
                    >
                      →
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

       
          <div className="mt-10 flex justify-center">
            <Link
              to="/faq"
              className="
                inline-flex items-center gap-2
                text-sm font-medium text-primary
                transition-all duration-200
                hover:gap-3 hover:opacity-80
              "
            >
              <span>←</span>
              {t.breadcrumbAllCollections}
            </Link>
          </div>

        </div>
      </section>
    </div>
  );
}
