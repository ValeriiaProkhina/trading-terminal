import { useState } from 'react';
import { Language } from '../App';
import { translations } from '../translations';
import { Calendar } from 'lucide-react';

interface PulseProps {
  language: Language;
}

export function Pulse({ language }: PulseProps) {
  const t = translations[language].pulse;
  const [activeTab, setActiveTab] = useState('allPosts');

  const tabs = [
    { id: 'allPosts', label: t.tabs.allPosts },
    { id: 'insights', label: t.tabs.insights },
    { id: 'press', label: t.tabs.press },
    { id: 'events', label: t.tabs.events },
    { id: 'awards', label: t.tabs.awards },
    { id: 'blog', label: t.tabs.blog }
  ];

  const posts = [
    {
      category: 'Special Report',
      title: 'From the Abraham Accords to AI to FTAs: how to trade the new Middle East',
      description: 'The global economic and geopolitical landscape is shifting under the combined weight of uneven growth and geopolitical tensions.',
      date: 'Dec 11, 2025',
      image: 'https://images.unsplash.com/photo-1649003515353-c58a239cf662?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdG9jayUyMG1hcmtldCUyMGNoYXJ0c3xlbnwxfHx8fDE3Njc2MDIxNzN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      category: 'DAILY',
      title: 'Is divergence emerging as a dollar headwind?',
      description: 'Monetary policy divergence is likely to become a headwind for the dollar in 2026.',
      date: 'Dec 18, 2025',
      image: 'https://images.unsplash.com/photo-1557401622-cfc0aa5d146c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlYWdsZSUyMGZseWluZ3xlbnwxfHx8fDE3Njc2ODMyNTR8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      category: '2025 in Review',
      title: '2025 in Review',
      description: 'How markets performed under Trump 2.0\'s first year.',
      date: 'Dec 18, 2025',
      image: 'https://images.unsplash.com/photo-1758691736424-4b4273948341?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMGV4ZWN1dGl2ZSUyMG1lZXRpbmd8ZW58MXx8fHwxNzY3NjE0NTM5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      category: 'WEEKLY',
      title: 'Can AI stocks recover from investor unease?',
      description: 'Equities fall, gold consolidates, and global yields diverge.',
      date: 'Dec 18, 2025',
      image: 'https://images.unsplash.com/photo-1697577418970-95d99b5a55cf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhcnRpZmljaWFsJTIwaW50ZWxsaWdlbmNlJTIwdGVjaG5vbG9neXxlbnwxfHx8fDE3Njc2MTc4NjN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    }
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-900">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-4xl mb-8 dark:text-white">
          {t.title}
        </h2>

        {/* Tabs */}
        <div className="flex space-x-6 border-b border-gray-200 dark:border-gray-700 mb-12 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-4 px-2 whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'border-b-2 border-green-600 text-green-600'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Posts Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {posts.map((post, index) => (
            <div key={index} className="group cursor-pointer">
              <div className="relative overflow-hidden rounded-lg mb-4 aspect-video">
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-4 left-4 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm px-3 py-1 rounded text-xs uppercase tracking-wide dark:text-white">
                  {post.category}
                </div>
              </div>
              <h3 className="text-lg mb-2 dark:text-white group-hover:text-green-600 transition-colors">
                {post.title}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                {post.description}
              </p>
              <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                <Calendar className="w-3 h-3 mr-1" />
                {post.date}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}