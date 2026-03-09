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
    <section className="relative py-20 bg-dark-section text-white dark-noise section-divider">
      <div className="mx-auto w-full px-6 md:px-10 lg:px-12 2xl:max-w-[1440px] 3xl:max-w-[1520px]">
        <h2 className="font-heading text-4xl font-light leading-heading-2 lg:leading-heading-desktop tracking-heading-2 text-center mb-12">
          {t.title}
        </h2>

        <div className="flex overflow-x-auto gap-6 pb-4 snap-x snap-mandatory">
          {awards.map((award, index) => (
            <div
              key={index}
              className="flex-shrink-0 w-80 bg-dark-accent border-2 border-dark-accent hover:border-primary rounded-lg p-8 snap-center transition-all"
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
          
          <div className="flex-shrink-0 w-80 bg-dark-accent border-2 border-dark-accent hover:border-primary rounded-lg p-8 snap-center flex items-center justify-center cursor-pointer transition-all">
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