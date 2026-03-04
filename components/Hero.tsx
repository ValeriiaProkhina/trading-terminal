import { Language } from '../App';
import { translations } from '../translations';

interface HeroProps {
  language: Language;
  onRegisterClick?: () => void;
}

export function Hero({ language, onRegisterClick }: HeroProps) {
  const t = translations[language].hero;

  return (
    <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            {/* 15 Years Badge */}
            <div className="inline-flex items-center space-x-3 bg-white/10 backdrop-blur-sm rounded-full px-6 py-3 mb-8">
              <div className="relative">
                <div className="text-5xl font-light">15</div>
                <div className="absolute -top-1 -right-6 text-xs">{t.years}</div>
              </div>
              <div className="h-12 w-px bg-white/30"></div>
              <div className="text-xl">🎉</div>
            </div>

            <h1 className="text-5xl md:text-6xl mb-6 leading-tight">
              {t.title}
            </h1>
            <p className="text-xl text-gray-300 mb-8">
              {t.description}
            </p>
            <button 
              onClick={onRegisterClick}
              className="bg-green-600 text-white px-8 py-3 rounded-md hover:bg-green-700 transition-colors"
            >
              {translations[language].nav.getStarted}
            </button>
          </div>

          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1761178334145-76c3d8ac30dd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjZWxlYnJhdGlvbiUyMGFubml2ZXJzYXJ5JTIwYnVzaW5lc3N8ZW58MXx8fHwxNzY3NjgzMjUyfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
              alt="Celebration"
              className="rounded-lg shadow-2xl"
            />
          </div>
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="absolute top-20 right-10 w-72 h-72 bg-green-500/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 left-10 w-96 h-96 bg-green-600/10 rounded-full blur-3xl"></div>
    </section>
  );
}