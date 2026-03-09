import { useState } from 'react';
import { Language } from '../App';
import { translations } from '../translations';

import { CONTAINER_CLASS } from '../config/layout';

const TABS = [
  { id: 'allPosts', labelKey: 'allPosts' as const },
  { id: 'insights', labelKey: 'insights' as const },
  { id: 'press', labelKey: 'press' as const },
  { id: 'events', labelKey: 'events' as const },
  { id: 'awards', labelKey: 'awards' as const },
  { id: 'blog', labelKey: 'blog' as const },
];

const POSTS = [
  {
    tag: 'Insights',
    title: 'From the Abraham Accords to AI to FTAs: how to trade the new Middle East',
    description:
      'The global economic and geopolitical landscape is shifting under the combined weight of uneven mone...',
    date: 'Dec 11, 2025',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&h=450&fit=crop',
  },
  {
    tag: 'Daily',
    title: 'What are the tail-risks beneath the surface?',
    description: 'Gulf disruptions reveal fragile foundations.',
    date: 'Mar 9, 2026',
    image: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&h=450&fit=crop',
  },
  {
    tag: 'Daily',
    title: 'How vulnerable is Europe to energy shocks?',
    description: 'Evaluating the economic fallout of supply disruptions.',
    date: 'Mar 6, 2026',
    image: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800&h=450&fit=crop',
  },
  {
    tag: 'Events',
    title: 'MK x EXANTE - Private Event in Mexico City',
    description:
      'On 17 March at 7:00 PM, we will host MK x EXANTE at Call Me Lola in Mexico City, Mexico.',
    date: 'Mar 5, 2026',
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=450&fit=crop',
  },
];

interface PulseProps {
  language: Language;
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

        {/* Tabs — fintech style */}
        <div className="mb-12 overflow-x-auto">
          <nav
            className="flex gap-8 border-b border-gray-200 min-w-max pb-px"
            aria-label="Pulse categories"
          >
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap pb-4 text-[15px] font-medium transition-colors border-b-2 -mb-px ${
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

        {/* News: horizontal slider on mobile, grid on tablet+ */}
        <div className="-mx-6 flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-2 scroll-smooth md:mx-0 md:grid md:grid-cols-2 md:snap-none md:overflow-visible md:px-0 lg:grid-cols-4 lg:gap-3 [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-300">
          {POSTS.map((post, index) => (
            <article
              key={index}
              className="group flex w-[85vw] min-w-[280px] flex-shrink-0 flex-col snap-center rounded-lg overflow-visible transition-shadow duration-300 ease-out md:w-auto md:min-w-0"
            >
              <a href="#" className="flex h-full flex-col outline-none overflow-hidden rounded-lg" onClick={(e) => e.preventDefault()}>
                <div className="relative aspect-video overflow-hidden rounded-md">
                  <img
                    src={post.image}
                    alt=""
                    className="h-full w-full object-cover  transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-col flex-1 mt-3">
                  <h3 className="font-heading text-[17px] font-medium leading-snug text-foreground mb-1.5 lg:text-[18px] group-hover:text-primary transition-colors line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="text-[15px] font-normal leading-body text-muted flex-1 line-clamp-2 mb-2">
                    {post.description}
                  </p>
                  <div className="flex items-center gap-3 text-[13px] text-muted mt-0.5">
                    <span className="font-medium text-primary">{post.tag}</span>
                    <span aria-hidden>·</span>
                    <time dateTime={post.date}>{post.date}</time>
                  </div>
                </div>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
