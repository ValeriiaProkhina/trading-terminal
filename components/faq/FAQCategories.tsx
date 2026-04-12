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
    <section className="bg-light-section px-4 py-16 sm:px-6 md:py-20">
  <div className={cn(PAGE_CONTENT_MAX_CLASS)}>
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:gap-7">
      {categories.map((cat) => {
        const Icon = ICONS[cat.slug] ?? HelpCircle;
        const count = cat.articles.length;

        return (
          <Link
            key={cat.slug}
            to={`/faq/c/${cat.slug}`}
            className={cn(
              'group relative flex flex-col rounded-2xl',
              'border border-black/[0.04] bg-white',
              'px-6 py-6',
              'shadow-[0_8px_30px_rgba(0,0,0,0.04)]',
              'transition-all duration-300',


              'before:pointer-events-none before:absolute before:inset-0 before:rounded-2xl',
              'before:bg-[radial-gradient(circle_at_20%_0%,rgba(3,89,74,0.05),transparent_60%)]',
              'before:opacity-0 before:transition-opacity',

        
              'hover:-translate-y-1 hover:shadow-[0_18px_50px_rgba(0,0,0,0.08)] hover:border-primary/20',
              'hover:before:opacity-100',


              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 focus-visible:ring-offset-light-section',
            )}
          >

            <div className="absolute left-0 top-5 bottom-5 w-[2px] bg-primary/50 rounded-full opacity-0 transition-opacity group-hover:opacity-100" />


            <div className="relative z-10 pl-4 flex flex-col h-full">
              

              <div
                className="
                  flex size-11 items-center justify-center rounded-lg
                  bg-primary/10 text-primary
                  ring-1 ring-inset ring-primary/10
                  transition-all duration-300
                  group-hover:bg-primary/15
                "
              >
                <Icon className="size-5" strokeWidth={1.75} aria-hidden />
              </div>


              <h2
                className="
                  mt-4 font-sans text-[16px] font-medium
                  tracking-[-0.01em]
                  text-[#1f2933]
                  transition-colors
                  group-hover:text-primary
                "
              >
                {cat.title}
              </h2>


              <p className="mt-2 flex-1 text-[14px] leading-[1.65] text-[#1f2933]/60">
                {cat.description}
              </p>

       
              <p
                className="
                  mt-5 text-[11px] uppercase tracking-[0.2em]
                  text-[#1f2933]/40
                "
              >
                {formatFaqArticleCount(count, articleCountCopy)}
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  </div>
</section>
  );
}
