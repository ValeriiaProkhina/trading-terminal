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
    <article className="group flex h-full w-[85vw] min-w-[280px] flex-shrink-0 snap-center overflow-visible md:min-h-0 md:w-auto md:min-w-0">
      <Link
        to={`/news/${post.slug}`}
        className="flex h-full min-h-[100%] w-full flex-col overflow-hidden rounded-3xl border border-gray-200 bg-white text-left text-inherit no-underline shadow-sm outline-none ring-0 transition-all duration-300 visited:text-inherit hover:-translate-y-1 hover:shadow-md motion-reduce:transition-colors motion-reduce:hover:translate-y-0 motion-reduce:hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2"
      >
        <div className="relative aspect-video shrink-0 overflow-hidden rounded-t-3xl bg-muted/20 after:pointer-events-none after:absolute after:inset-0 after:bg-gradient-to-t after:from-black/10 after:to-transparent">
          <img
            src={post.image}
            alt=""
            className="h-full w-full object-cover brightness-[0.92] transition-transform duration-300 ease-out group-hover:scale-[1.02]"
            onError={(e) => {
              const img = e.currentTarget;
              if (img.dataset.pulseImgFallback === '1') return;
              img.dataset.pulseImgFallback = '1';
              img.src = '/images/fallback.jpg';
            }}
          />
        </div>
        <div className="flex min-h-0 flex-1 flex-col bg-white px-4 pb-5 pt-3">
          <h3 className="mb-2 line-clamp-2 font-heading text-[17px] font-semibold leading-snug text-foreground lg:text-[18px]">
            {post.title}
          </h3>
          <p className="mb-2 min-h-0 flex-1 text-[15px] font-normal leading-body text-gray-500 line-clamp-2">
            {post.description}
          </p>
          <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 text-[12px] text-gray-500">
            <span className="inline-flex rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
              {post.category}
            </span>
            <span aria-hidden className="text-gray-300">
              ·
            </span>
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
