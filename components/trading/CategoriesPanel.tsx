import React, { useMemo } from 'react';
import { translations } from '../../translations';
import { Language } from '../../App';
import { useTradingContext } from '../../contexts/TradingContext';

interface CategoriesPanelProps {
  language: Language;
}

export const CategoriesPanel: React.FC<CategoriesPanelProps> = ({ language }) => {
  const t = translations[language]?.trading || translations['en'].trading;
  const { selectedCategory, setSelectedCategory, instruments } = useTradingContext();
  
  // Динамически определяем доступные категории на основе загруженных инструментов
  const availableCategories = useMemo(() => {
    const categorySet = new Set<string>();
    instruments.forEach(inst => {
      if (inst.category) {
        categorySet.add(inst.category);
      }
    });
    return categorySet;
  }, [instruments]);

  const categories = useMemo(() => {
    const allCategories = [
      { id: 'favorites', icon: '⭐', label: t.categories.favorites },
      { id: 'forex', icon: '💱', label: t.categories.currencies },
      { id: 'crypto', icon: '₿', label: t.categories.crypto },
      { id: 'stock', icon: '📈', label: t.categories.shares || 'Shares' },
      { id: 'etf', icon: '📊', label: t.categoryEtf || 'ETF' },
      { id: 'ipo', icon: '📈', label: 'IPO' },
      { id: 'indices', icon: '📊', label: t.categories.indices },
    ];

    return allCategories.filter((cat) => {
      if (cat.id === 'favorites') return true;
      if (cat.id === 'stock') {
        return availableCategories.has('stock') || availableCategories.has('stocks');
      }
      if (cat.id === 'etf') {
        return availableCategories.has('etf');
      }
      return availableCategories.has(cat.id);
    });
  }, [availableCategories, t.categories, t.categoryEtf]);
  
  return (
    <div className="w-[280px] bg-white border-r border-gray-200 flex flex-col">
      <div className="flex-1 overflow-y-auto">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(selectedCategory === category.id ? null : category.id)}
            className={`w-full flex items-center space-x-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left text-sm border-b border-gray-100 ${
              selectedCategory === category.id
                ? 'bg-blue-50 text-blue-700 font-medium'
                : 'text-gray-700'
            }`}
          >
            <span className="text-base">{category.icon}</span>
            <span>{category.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
