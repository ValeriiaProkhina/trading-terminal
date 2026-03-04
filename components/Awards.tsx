import { Language } from '../App';
import { translations } from '../translations';
import { Award, ChevronRight } from 'lucide-react';

interface AwardsProps {
  language: Language;
}

export function Awards({ language }: AwardsProps) {
  const t = translations[language].awards;

  const awards = [
    {
      title: 'FT Leader in Diversity Awards',
      subtitle: 'Diversity in Finance Awards',
      year: '2024'
    },
    {
      title: 'BRM',
      subtitle: 'Best Trading Platform of the Year',
      year: '2024'
    },
    {
      title: 'IR MAGAZINE',
      subtitle: 'Fastest Growing Investment Company',
      year: '2024'
    },
    {
      title: 'incode',
      subtitle: 'Best Multi-Asset Broker',
      year: '2024'
    },
    {
      title: 'FinTech Awards',
      subtitle: 'FinTech Innovation Provider of the Year',
      year: '2024'
    }
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-800 text-white">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-4xl text-center mb-12">
          {t.title}
        </h2>

        <div className="flex overflow-x-auto gap-6 pb-4 snap-x snap-mandatory">
          {awards.map((award, index) => (
            <div
              key={index}
              className="flex-shrink-0 w-80 bg-gray-900 border-2 border-gray-700 hover:border-green-500 rounded-lg p-8 snap-center transition-all"
            >
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-500/20 rounded-full mb-6">
                <Award className="w-8 h-8 text-green-400" />
              </div>
              <h3 className="text-xl mb-2">
                {award.title}
              </h3>
              <p className="text-gray-400 text-sm mb-4">
                {award.subtitle}
              </p>
              <div className="text-green-400 text-lg">
                {award.year}
              </div>
            </div>
          ))}
          
          <div className="flex-shrink-0 w-80 bg-gray-900 border-2 border-gray-700 hover:border-green-500 rounded-lg p-8 snap-center flex items-center justify-center cursor-pointer transition-all">
            <div className="text-center">
              <ChevronRight className="w-12 h-12 mx-auto mb-4 text-green-400" />
              <p className="text-gray-400">View all awards</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}