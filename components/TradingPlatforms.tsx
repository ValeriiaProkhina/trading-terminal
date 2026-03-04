import { Language } from '../App';
import { translations } from '../translations';

interface TradingPlatformsProps {
  language: Language;
}

export function TradingPlatforms({ language }: TradingPlatformsProps) {
  const t = translations[language].platforms;

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl mb-4">
            {t.title}
          </h2>
          <p className="text-gray-300 text-lg">
            {t.description}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="relative rounded-lg overflow-hidden shadow-2xl group">
            <img
              src="https://images.unsplash.com/photo-1746045087140-9b02da35952a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmaW5hbmNpYWwlMjB0cmFkaW5nJTIwZGVza3RvcHxlbnwxfHx8fDE3Njc2ODMyNTN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
              alt="Trading Platform Desktop"
              className="w-full h-80 object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
              <div>
                <h3 className="text-2xl mb-2">Desktop Platform</h3>
                <p className="text-gray-200">Advanced charting and analysis tools</p>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-1 h-full bg-green-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </div>

          <div className="relative rounded-lg overflow-hidden shadow-2xl group">
            <img
              src="https://images.unsplash.com/photo-1649003515353-c58a239cf662?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdG9jayUyMG1hcmtldCUyMGNoYXJ0c3xlbnwxfHx8fDE3Njc2MDIxNzN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
              alt="Trading Platform Mobile"
              className="w-full h-80 object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
              <div>
                <h3 className="text-2xl mb-2">Mobile Trading</h3>
                <p className="text-gray-200">Trade on the go with our mobile apps</p>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-1 h-full bg-green-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </div>
        </div>
      </div>
    </section>
  );
}