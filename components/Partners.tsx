import { Language } from '../App';
import { translations } from '../translations';

interface PartnersProps {
  language: Language;
}

export function Partners({ language }: PartnersProps) {
  const t = translations[language].partners;

  const partners = [
    { name: 'HSBC', logo: 'HSBC' },
    { name: 'DBS', logo: 'DBS' },
    { name: 'Barclays', logo: 'Barclays' },
    { name: 'BMO', logo: 'BMO' },
    { name: 'Santander', logo: 'Santander' }
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-900">
      <div className="max-w-7xl mx-auto text-center">
        <h2 className="text-4xl mb-4 dark:text-white">
          {t.title}
        </h2>
        <p className="text-gray-600 dark:text-gray-400 text-lg mb-12">
          {t.description}
        </p>

        <div className="flex flex-wrap justify-center items-center gap-12">
          {partners.map((partner, index) => (
            <div
              key={index}
              className="text-2xl font-light text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              {partner.logo}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
