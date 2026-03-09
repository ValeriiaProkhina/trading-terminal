import { Language } from '../App';
import { translations } from '../translations';
import { useState } from 'react';

interface ClientCategoriesProps {
  language: Language;
}

export function ClientCategories({ language }: ClientCategoriesProps) {
  const t = translations[language].footer.clients;
  const [activeCategory, setActiveCategory] = useState<string>('banks');

  const categories = [
    { label: t.banks, id: 'banks' },
    { label: t.brokerages, id: 'brokerages' },
    { label: t.assetManagers, id: 'asset-managers' },
    { label: t.familyOffices, id: 'family-offices' },
    { label: t.professionalTraders, id: 'professional-traders' },
    { label: t.individualInvestors, id: 'individual-investors' }
  ];

  const handleCategoryClick = (categoryId: string) => {
    setActiveCategory(categoryId);
    // Заглушка для перехода
  };

  return (
    <section className="relative hidden">
      {/* Background Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMGF1ZGllbmNlfGVufDF8fHx8MTc2NzY4MzI1Mnww&ixlib=rb-4.1.0&q=80&w=1080"
          alt="Audience"
          className="w-full h-full object-cover"
          onError={(e) => {
            // Fallback на градиент, если изображение не загрузится
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
        <div className="hidden absolute inset-0 bg-gradient-to-b from-transparent via-white/50 to-white dark:via-gray-900/50 dark:to-gray-900"></div>
      </div>

      {/* Categories */}
      <div className="hidden relative bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-700">
        <div className="mx-auto w-full px-6 md:px-10 lg:px-12 2xl:max-w-[1440px] 3xl:max-w-[1520px]">
          <div className="flex flex-wrap justify-center items-center gap-4 py-8">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => handleCategoryClick(category.id)}
                className={`px-6 py-2 border rounded-md transition-colors text-sm ${
                  activeCategory === category.id
                    ? 'border-green-600 text-green-600 bg-green-50 dark:bg-green-900/20'
                    : 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-green-600 hover:text-green-600'
                }`}
              >
                {category.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}