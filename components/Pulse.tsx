import { useState } from 'react';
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
        <h2
          id="pulse-heading"
          className="font-heading text-[2rem] font-light leading-heading-2 lg:leading-heading-desktop tracking-heading-2 text-foreground mb-8 lg:text-[2.5rem] 2xl:text-5xl"
        >
          {t.title}
        </h2>

        {/* Mobile: horizontal scroll */}
        <div className="-mx-6 flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-2 scroll-smooth md:hidden [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-300">
          {NEWS_ARTICLES.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>

        {/* Tablet + desktop: responsive grid */}
        <div className="hidden md:grid md:grid-cols-2 md:items-stretch md:gap-6 md:overflow-visible lg:grid-cols-3 lg:gap-8 xl:grid-cols-4 [&>article]:h-full">
          {NEWS_ARTICLES.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      </div>
    </section>
  );
}
