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
    <section className="hidden py-20 bg-white dark:bg-gray-900">
      <div className="mx-auto w-full px-6 md:px-10 lg:px-12 text-center 2xl:max-w-[1440px] 3xl:max-w-[1520px]">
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
