import { CONTAINER_CLASS } from '../config/layout';
import { translations } from '../translations';
import type { Language } from '../App';

const FEATURE_ICONS = [
  '/icons/core-asset-diviersification.svg',
  '/icons/core-proprietary-tech.svg',
  '/icons/core-transparent.svg',
  '/icons/core-service.svg',
];

interface CoreFeaturesProps {
  language: Language;
}

export function CoreFeatures({ language }: CoreFeaturesProps) {
  const t = translations[language]?.coreFeatures ?? translations.en.coreFeatures;
  const features = [
    { ...t.diversification, icon: FEATURE_ICONS[0] },
    { ...t.technology,      icon: FEATURE_ICONS[1] },
    { ...t.pricing,         icon: FEATURE_ICONS[2] },
    { ...t.service,         icon: FEATURE_ICONS[3] },
  ];

  return (
    <section className="pb-20 lg:pb-22 2xl:pb-30 bg-light-section" aria-labelledby="core-features-heading">
      <h2 id="core-features-heading" className="sr-only">
        {t.heading}
      </h2>
      <div className={CONTAINER_CLASS}>
        <div className="grid grid-cols-6 gap-10 sm:grid-cols-12 lg:gap-12 group">
          {features.map((item) => (
            <article
              key={item.title}
              className="col-span-6 flex flex-col lg:col-span-3 opacity-100 transition-opacity duration-300 group-hover:opacity-50 hover:!opacity-100 hover:[&_h3]:underline hover:[&_h3]:underline-offset-2"
            >
              <img
                src={item.icon}
                alt=""
                aria-hidden
                className="h-16 w-16 2xl:h-20 2xl:w-20 shrink-0"
                width={80}
                height={80}
              />
              <h3 className="mt-4 font-sans font-light text-xl 2xl:text-2xl text-content-heading leading-heading-3">
                {item.title}
              </h3>
              <p className="mt-2 font-sans font-normal text-[15px] 2xl:text-[17px] text-muted leading-body">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

      <div className={CONTAINER_CLASS}>
        <div className="grid grid-cols-6 gap-10 sm:grid-cols-12 lg:gap-12 group">
          {FEATURES.map((item) => (
            <article
              key={item.title}
              className="col-span-6 flex flex-col lg:col-span-3 opacity-100 transition-opacity duration-300 group-hover:opacity-50 hover:!opacity-100 hover:[&_h3]:underline hover:[&_h3]:underline-offset-2"
            >
              <img
                src={item.icon}
                alt=""
                aria-hidden
                className="h-16 w-16 2xl:h-20 2xl:w-20 shrink-0"
                width={80}
                height={80}
              />
              <h3 className="mt-4 font-sans font-light text-xl 2xl:text-2xl text-content-heading leading-heading-3">
                {item.title}
              </h3>
              <p className="mt-2 font-sans font-normal text-[15px] 2xl:text-[17px] text-muted leading-body">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
