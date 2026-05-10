import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { Language } from '../App';
import { translations } from '../translations';

import { CONTAINER_CLASS } from '../config/layout';
import { NEWS_ARTICLES } from '../data/newsArticles';
import { PostCard } from './news/PostCard';

const TABS = [
  { id: 'allPosts', labelKey: 'allPosts' as const },
  { id: 'insights', labelKey: 'insights' as const },
  { id: 'press', labelKey: 'press' as const },
  { id: 'events', labelKey: 'events' as const },
  { id: 'awards', labelKey: 'awards' as const },
  { id: 'blog', labelKey: 'blog' as const },
];

interface PulseProps {
  language: Language;
}

export function Pulse({ language }: PulseProps) {
  const t = translations[language].pulse;
  const [activeTab, setActiveTab] = useState('allPosts');

  return (
    <section className="bg-pulse-gradient py-20 lg:py-24 2xl:py-30">
      <div className={CONTAINER_CLASS}>
        <div className="mb-8 flex flex-col gap-3 sm:gap-4 md:mb-10 md:flex-row md:items-end md:justify-between md:gap-6 lg:mb-10">
          <h2
            id="pulse-heading"
            className="min-w-0 font-heading text-[1.75rem] font-light leading-heading-2 tracking-heading-2 text-foreground sm:text-[2rem] md:flex-1 md:leading-heading-desktop lg:text-[2.5rem] 2xl:text-5xl"
          >
            {t.title}
          </h2>
          <Link
            to="/news"
            className="group inline-flex w-fit max-w-full items-center gap-1.5 rounded-md py-1.5 pl-1 pr-0 text-sm font-medium text-foreground/70 outline-none transition-colors duration-200 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[#f6f7f8] sm:text-[0.9375rem] md:shrink-0 md:py-1 md:text-base md:pl-0"
          >
            <span className="relative inline-block pb-0.5">
              <span className="relative z-[1]">{t.viewAll}</span>
              <span
                className="absolute bottom-0 left-0 h-[2px] w-full origin-left scale-x-0 rounded-full bg-primary/50 transition-transform duration-300 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100"
                aria-hidden
              />
            </span>
            <ChevronRight
              className="size-4 shrink-0 text-primary/60 transition-[transform,color] duration-200 ease-out group-hover:translate-x-0.5 group-hover:text-primary group-focus-visible:translate-x-0.5 sm:size-[1.125rem]"
              aria-hidden
            />
          </Link>
        </div>

        {/* Mobile: horizontal scroll */}
        <div className="-mx-6 flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-2 scroll-smooth md:hidden [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-300">
          {NEWS_ARTICLES.map((post) => (
            <PostCard key={post.slug} post={post} lang={language} />
          ))}
        </div>

        {/* Tablet + desktop: responsive grid */}
        <div className="hidden md:grid md:grid-cols-2 md:items-stretch md:gap-6 md:overflow-visible lg:grid-cols-3 lg:gap-8 xl:grid-cols-4 [&>article]:h-full">
          {NEWS_ARTICLES.map((post) => (
            <PostCard key={post.slug} post={post} lang={language} />
          ))}
        </div>
      </div>
    </section>
  );
}
