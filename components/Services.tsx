import { Language } from '../App';
import { translations } from '../translations';
import { Globe, Cpu, DollarSign, Headphones } from 'lucide-react';

interface ServicesProps {
  language: Language;
}

export function Services({ language }: ServicesProps) {
  const t = translations[language].services;

  const services = [
    {
      icon: Globe,
      title: t.diversification.title,
      description: t.diversification.description
    },
    {
      icon: Cpu,
      title: t.technology.title,
      description: t.technology.description
    },
    {
      icon: DollarSign,
      title: t.pricing.title,
      description: t.pricing.description
    },
    {
      icon: Headphones,
      title: t.service.title,
      description: t.service.description
    }
  ];

  return (
    <section className="hidden py-20 bg-white dark:bg-gray-900">
      <div className="mx-auto w-full px-6 md:px-10 lg:px-12 2xl:max-w-[1440px] 3xl:max-w-[1520px]">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <div key={index} className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-800 text-white rounded-full mb-4">
                  <Icon className="w-8 h-8 text-green-400" />
                </div>
                <h3 className="text-xl mb-3 dark:text-white">
                  {service.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                  {service.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}