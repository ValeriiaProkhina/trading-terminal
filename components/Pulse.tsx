import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Language } from '../App';
import { translations } from '../translations';

import { CONTAINER_CLASS } from '../config/layout';
import { NEWS_ARTICLES } from '../data/newsArticles';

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

function PostCard({ post }: { post: (typeof NEWS_ARTICLES)[0] }) {
  return (
    <article className="group flex h-full w-[85vw] min-w-[280px] flex-shrink-0 snap-center overflow-visible transition-shadow duration-300 ease-out md:w-auto md:min-w-0">
      <Link
        to={`/news/${post.slug}`}
        className="flex h-full min-h-0 w-full flex-col overflow-hidden rounded-2xl border border-black/[0.06] bg-white text-left text-inherit no-underline shadow-[0_10px_30px_rgba(0,0,0,0.06)] outline-none ring-0 transition-[transform,box-shadow] duration-300 ease-out visited:text-inherit hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 md:hover:-translate-y-[4px]"
      >
        <div className="relative aspect-video shrink-0 overflow-hidden rounded-t-2xl bg-muted/20">
          <img
            src={post.image}
            alt=""
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>
        <div className="flex flex-1 flex-col bg-white px-4 pb-5 pt-3">
          <h3 className="font-heading text-[17px] font-medium leading-snug text-foreground mb-1.5 lg:text-[18px] transition-colors group-hover:text-primary line-clamp-2">
            {post.title}
          </h3>
          <p className="mb-2 flex-1 text-[15px] font-normal leading-body text-[#555] line-clamp-2">
            {post.description}
          </p>
          <div className="mt-0.5 flex items-center gap-3 text-[12px] text-muted-foreground">
            <span className="font-medium text-primary">{post.category}</span>
            <span aria-hidden>·</span>
            <time dateTime={post.dateIso}>{post.date}</time>
          </div>
        </div>
      </Link>
    </article>
  );
}

export function Pulse({ language }: PulseProps) {
  const t = translations[language].pulse;
  const [activeTab, setActiveTab] = useState('allPosts');

  return (
    <section className="py-20 lg:py-24 2xl:py-30 bg-light-section">
      <div className={CONTAINER_CLASS}>
        <h2
          id="pulse-heading"
          className="font-heading text-[2rem] font-light leading-heading-2 lg:leading-heading-desktop tracking-heading-2 text-foreground mb-8 lg:text-[2.5rem] 2xl:text-5xl"
        >
          {t.title}
        </h2>

        {/* Tabs — mobile only (desktop: single grid, no tab filtering) */}
        <div className="mb-12 overflow-x-auto md:hidden">
          <nav
            className="flex min-w-max gap-8 border-b border-gray-200 pb-px"
            aria-label="Pulse categories"
          >
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`-mb-px whitespace-nowrap border-b-2 pb-4 text-[15px] font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary text-foreground'
                    : 'border-transparent text-muted hover:text-foreground/80'
                }`}
              >
                {t.tabs[tab.labelKey]}
              </button>
            ))}
          </nav>
        </div>

        {/* Mobile: horizontal scroll */}
        <div className="-mx-6 flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-2 scroll-smooth md:hidden [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-300">
          {NEWS_ARTICLES.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>

        {/* Tablet + desktop: responsive grid */}
        <div className="hidden md:grid md:grid-cols-2 md:items-stretch md:gap-6 md:overflow-visible lg:grid-cols-3 lg:gap-8 xl:grid-cols-4">
          {NEWS_ARTICLES.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      </div>
    </section>
  );
}
