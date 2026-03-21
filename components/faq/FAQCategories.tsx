import { Link } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import { Banknote, HelpCircle, Monitor, Rocket, Scale, Shield } from 'lucide-react';
import type { FaqCategoryData } from '../../data/faqHelpCenter';
import { PAGE_CONTENT_MAX_CLASS } from '../../config/layout';
import { cn } from '../ui/utils';

export function formatFaqArticleCount(
  count: number,
  t: { articleOne: string; articlesCountTemplate: string },
): string {
  if (count === 1) return t.articleOne;
  return t.articlesCountTemplate.replace('{{count}}', String(count));
}

const ICONS: Record<string, LucideIcon> = {
  general: HelpCircle,
  'getting-started': Rocket,
  funding: Banknote,
  platform: Monitor,
  security: Shield,
  compliance: Scale,
};

type FAQCategoriesProps = {
  categories: FaqCategoryData[];
  articleCountCopy: { articleOne: string; articlesCountTemplate: string };
};

export function FAQCategories({ categories, articleCountCopy }: FAQCategoriesProps) {
  return (
    <section className="px-4 py-16 sm:px-6 md:py-20">
      <div className={cn(PAGE_CONTENT_MAX_CLASS)}>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {categories.map((cat) => {
            const Icon = ICONS[cat.slug] ?? HelpCircle;
            const count = cat.articles.length;
            return (
              <Link
                key={cat.slug}
                to={`/faq/c/${cat.slug}`}
                className={cn(
                  'group flex flex-col rounded-xl border border-black/[0.08] bg-white p-6 shadow-sm transition-all duration-300',
                  'hover:-translate-y-1 hover:border-primary/20 hover:shadow-lg',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAF9]',
                )}
              >
                <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" strokeWidth={1.75} aria-hidden />
                </div>
                <h2 className="mt-4 font-sans text-lg font-semibold tracking-tight text-content-heading group-hover:text-accent">
                  {cat.title}
                </h2>
                <p className="mt-2 flex-1 font-sans text-sm leading-relaxed text-muted">{cat.description}</p>
                <p className="mt-4 font-sans text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {formatFaqArticleCount(count, articleCountCopy)}
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
