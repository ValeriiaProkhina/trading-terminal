import { Language } from '../App';
import { translations } from '../translations';
import { Building, Shield, Users, FileCheck } from 'lucide-react';

interface TrustedBrokerProps {
  language: Language;
}

export function TrustedBroker({ language }: TrustedBrokerProps) {
  const t = translations[language].trusted;

  const features = [
    {
      icon: Building,
      title: t.founded.title,
      description: t.founded.description
    },
    {
      icon: Users,
      title: t.partners.title,
      description: t.partners.description
    },
    {
      icon: Shield,
      title: t.custody.title,
      description: t.custody.description
    },
    {
      icon: FileCheck,
      title: t.mifid.title,
      description: t.mifid.description
    }
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-4xl mb-6">
              {t.title}
            </h2>
            <p className="text-gray-400 mb-4">
              {t.subtitle}
            </p>
            <p className="text-gray-300 mb-8 leading-relaxed">
              {t.description}
            </p>
            <button className="border-2 border-green-500 text-green-500 px-6 py-3 rounded-md hover:bg-green-500 hover:text-white transition-colors">
              {t.aboutButton}
            </button>

            <div className="grid grid-cols-2 gap-6 mt-12">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div key={index}>
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-green-500/20 rounded-lg mb-3">
                      <Icon className="w-6 h-6 text-green-400" />
                    </div>
                    <h3 className="text-lg mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-gray-400 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1676517243531-69e3b27276e9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxuZW9jbGFzc2ljYWwlMjBjb2x1bW4lMjBhcmNoaXRlY3R1cmV8ZW58MXx8fHwxNzY3NjgzMjUzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
              alt="Architecture"
              className="rounded-lg shadow-2xl"
            />
          </div>
        </div>
      </div>
    </section>
  );
}