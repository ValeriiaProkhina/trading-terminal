import { useState } from 'react';
import { Language } from '../App';
import { translations } from '../translations';

const CONTAINER_CLASS =
  'mx-auto w-full px-6 md:px-10 lg:px-12 2xl:max-w-[1440px] 3xl:max-w-[1520px]';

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
      'The global economic and geopolitical landscape is shifting under the combined weight of uneven global growth.',
    date: 'Mar 5, 2025',
    image: 'https://picsum.photos/800/450?random=1',
  },
  {
    tag: 'Daily',
    title: 'How vulnerable is Europe to energy shocks?',
    description: 'Evaluating the economic fallout of supply disruptions.',
    date: 'Mar 4, 2025',
    image: 'https://picsum.photos/800/450?random=2',
  },
  {
    tag: 'Events',
    title: 'MK x EXANTE – Private Event in Mexico City',
    description:
      'On 17 March at 7:00 PM, we will host MK x EXANTE in Mexico City.',
    date: 'Mar 3, 2025',
    image: 'https://picsum.photos/800/450?random=3',
  },
  {
    tag: 'Weekly',
    title: 'Will the oil price surge pull economies off course?',
    description:
      'Oil jumps on further supply pressures as the dollar rises.',
    date: 'Mar 2, 2025',
    image: 'https://picsum.photos/800/450?random=4',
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

        {/* News Grid — 4 desktop, 2 tablet, 1 mobile */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {POSTS.map((post, index) => (
            <article
              key={index}
              className="group flex flex-col rounded-lg border border-gray-200 bg-white overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <a href="#" className="flex flex-col h-full" onClick={(e) => e.preventDefault()}>
                <div className="relative aspect-video overflow-hidden">
                  <img
                    src={post.image}
                    alt=""
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-col flex-1 p-5">
                  <h3 className="font-heading text-[17px] font-medium leading-snug text-foreground mb-2 lg:text-[18px] group-hover:text-primary transition-colors line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="text-[15px] font-normal leading-body text-muted flex-1 line-clamp-2 mb-4">
                    {post.description}
                  </p>
                  <div className="flex items-center gap-3 text-[13px] text-muted">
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
