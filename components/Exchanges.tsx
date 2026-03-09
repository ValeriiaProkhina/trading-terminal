import { Language } from '../App';
import { translations } from '../translations';

interface ExchangesProps {
  language: Language;
}

export function Exchanges({ language }: ExchangesProps) {
  const t = translations[language].exchanges;

  const exchanges = [
    { name: 'NYSE', country: 'USA', change: '+0.45%' },
    { name: 'LSE', country: 'UK', change: '+0.32%' },
    { name: 'TSE', country: 'Japan', change: '-0.18%' },
    { name: 'HKEX', country: 'Hong Kong', change: '+0.67%' },
    { name: 'Euronext', country: 'Europe', change: '+0.23%' },
    { name: 'SSE', country: 'China', change: '+0.55%' }
  ];

  return (
    <section className="py-20 bg-gray-50 dark:bg-gray-800">
      <div className="mx-auto w-full px-6 md:px-10 lg:px-12 2xl:max-w-[1440px] 3xl:max-w-[1520px]">
        <div className="text-center mb-12">
          <h2 className="text-4xl mb-4 dark:text-white">
            {t.title}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            {t.description}
          </p>
        </div>

        <div className="relative bg-white dark:bg-gray-900 rounded-lg shadow-lg p-8">
          {/* World Map Visualization */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            {exchanges.map((exchange, index) => (
              <div
                key={index}
                className="bg-gray-800 text-white p-6 rounded-lg hover:scale-105 transition-transform border-l-4 border-green-500"
              >
                <div className="text-2xl mb-2">{exchange.name}</div>
                <div className="text-sm text-gray-400 mb-3">{exchange.country}</div>
                <div className={`text-lg ${exchange.change.startsWith('+') ? 'text-green-400' : 'text-red-400'}`}>
                  {exchange.change}
                </div>
              </div>
            ))}
          </div>

          {/* Decorative lines connecting exchanges */}
          <div className="absolute inset-0 pointer-events-none opacity-10">
            <svg className="w-full h-full">
              <line x1="20%" y1="30%" x2="80%" y2="70%" stroke="currentColor" strokeWidth="1" />
              <line x1="30%" y1="60%" x2="70%" y2="40%" stroke="currentColor" strokeWidth="1" />
              <line x1="40%" y1="20%" x2="60%" y2="80%" stroke="currentColor" strokeWidth="1" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}