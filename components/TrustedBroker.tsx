import { Language } from '../App';
import { CONTAINER_CLASS } from '../config/layout';
import { translations } from '../translations';
import { Building2, ChevronRight, FileCheck, Shield, Users } from 'lucide-react';

const ICON_CLASS = 'mb-3 h-10 w-10 text-[#00A651] opacity-90';
const FEATURE_ICONS = [Building2, Users, Shield, FileCheck];

interface TrustedBrokerProps {
  language: Language;
}

export function TrustedBroker({ language }: TrustedBrokerProps) {
  const t = translations[language].trusted;

  const features = [
    { title: t.founded.title, description: t.founded.description },
    { title: t.partners.title, description: t.partners.description },
    { title: t.custody.title, description: t.custody.description },
    { title: t.mifid.title, description: t.mifid.description },
  ];

  return (
    <section className="relative overflow-hidden bg-bg-dark dark-noise section-divider">
      {/* Background image — optimized responsive WebP */}
      <img
        src="/images/broker-background-1920.webp"
        srcSet="/images/broker-background-640.webp 640w, /images/broker-background-1024.webp 1024w, /images/broker-background-1920.webp 1920w"
        sizes="100vw"
        alt=""
        className="absolute inset-0 h-full w-full rounded-md object-cover"
        aria-hidden
      />
      {/* Left gradient + right darkening */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'linear-gradient(to right, #0b1117 0%, rgba(11,17,23,0.98) 15%, rgba(11,17,23,0.9) 35%, rgba(11,17,23,0.65) 55%, rgba(11,17,23,0.45) 100%)',
        }}
        aria-hidden
      />

      <div className={`relative z-10 ${CONTAINER_CLASS} py-20 lg:py-24`}>
        <div className="flex flex-wrap lg:-mx-8 xl:-mx-0">
          {/* Left column 1/4 — reference structure */}
          <div className="mb-8 w-full px-0 lg:mb-0 lg:w-1/4 lg:shrink-0 lg:px-8 xl:px-0">
            <h2 className="font-heading text-3xl font-light leading-heading-2 lg:leading-heading-desktop tracking-heading-2 text-white md:text-4xl lg:text-[2.5rem] mb-6 lg:max-w-[232px] 2xl:max-w-[248px]">
              {t.title}
            </h2>
            <p className="text-[15px] font-normal leading-body text-white/70 lg:text-[17px] mb-8 lg:max-w-[232px] 2xl:max-w-[248px]">
              Investment firms operating under the brand: LHCM Ltd – regulated by FCA (UK), XHK Ltd – licensed by SFC (Hong Kong), and EXT Ltd – licensed by CySEC (Cyprus).
            </p>
            <a
              href="#"
              className="group btn-base inline-flex h-[59px] items-center justify-center rounded border border-primary hover:bg-primary/15 px-6 font-medium text-white hover:border-primary hover:bg-primary/5 hover:shadow-md focus-visible:border-primary focus-visible:shadow-md focus-visible:bg-primary/5"
            >
              <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">
                {t.aboutButton}
              </span>
              <span className="btn-chevron-wrap btn-chevron-wrap-5">
                <ChevronRight className="h-5 w-5 btn-chevron-reveal" />
              </span>
            </a>
          </div>

          {/* Right column 1/2 — reference structure */}
          <div className="w-full px-0 lg:w-1/2 lg:shrink-0 lg:px-8 xl:px-0 2xl:w-1/2">
            <div className="grid grid-cols-2 gap-8 lg:gap-10">
            {features.map((feature, i) => {
              const Icon = FEATURE_ICONS[i];
              return (
              <div key={i}>
                <Icon className={ICON_CLASS} strokeWidth={1.5} />
                <h3 className="text-[20px] font-normal leading-heading-3 text-white mb-3 lg:text-[22px]">
                  {feature.title}
                </h3>
                <p className="text-[15px] font-normal leading-body text-white/70 lg:text-[17px]">
                  {feature.description}
                </p>
              </div>
            );
            })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
