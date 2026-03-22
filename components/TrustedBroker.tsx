import { Language } from '../App';
import { Link } from 'react-router-dom';
import { CONTAINER_CLASS } from '../config/layout';
import { translations } from '../translations';
import { ChevronRight } from 'lucide-react';
import {
  TrustedIconCustody,
  TrustedIconFounded,
  TrustedIconMifid,
  TrustedIconPartners,
} from './TrustedBrokerIcons';

/** Mint + лёгкий glow (primary-outline из конфига) */
const ICON_CLASS =
  'mb-3 h-10 w-10 shrink-0 text-primary-outline [filter:drop-shadow(0_0_6px_rgba(100,241,187,0.4))]';

const FEATURE_ICONS = [
  TrustedIconFounded,
  TrustedIconPartners,
  TrustedIconCustody,
  TrustedIconMifid,
] as const;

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
      <img
        src="/images/broker-background-1920.webp"
        srcSet="/images/broker-background-640.webp 640w, /images/broker-background-1024.webp 1024w, /images/broker-background-1920.webp 1920w"
        sizes="100vw"
        alt=""
        className="absolute inset-0 h-full w-full rounded-md object-cover"
        aria-hidden
      />
      <div
        className="absolute inset-0 pointer-events-none bg-trusted-broker-overlay"
        aria-hidden
      />

      <div className={`relative z-10 ${CONTAINER_CLASS} py-20 lg:py-24`}>
        <div className="flex flex-wrap lg:-mx-8 xl:-mx-0">
          {/* Left column 1/4 — reference structure */}
          <div className="mb-8 w-full px-0 lg:mb-0 lg:w-1/4 lg:shrink-0 lg:px-8 xl:px-0">
            <h2 className="font-heading text-3xl font-semibold leading-heading-2 lg:leading-heading-desktop tracking-[-0.01em] text-on-dark-heading md:text-4xl lg:text-[2.5rem] mb-6 lg:max-w-[232px] 2xl:max-w-[258px]">
              {t.title}
            </h2>
            <p className="text-[15px] font-normal leading-body text-on-dark lg:text-[17px] mb-8 lg:max-w-[232px] 2xl:max-w-[248px]">
              Investment firms operating under the brand: LHCM Ltd – regulated by FCA (UK), XHK Ltd – licensed by SFC (Hong Kong), and EXT Ltd – licensed by CySEC (Cyprus).
            </p>
            <Link
              to="/about"
              className="group btn-base inline-flex h-[59px] items-center justify-center rounded border-[1.5px] border-primary-outline px-6 font-medium text-white hover:bg-primary-outline/15 focus-visible:bg-primary-outline/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-outline focus-visible:ring-offset-2 focus-visible:ring-offset-bg-dark"
            >
              <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">
                {t.aboutButton}
              </span>
              <span className="btn-chevron-wrap btn-chevron-wrap-5">
                <ChevronRight className="h-5 w-5 btn-chevron-reveal" />
              </span>
            </Link>
          </div>

          {/* Right column 1/2 — reference structure */}
          <div className="w-full px-0 lg:w-1/2 lg:shrink-0 lg:px-8 xl:px-0 2xl:w-1/2">
            <div className="grid grid-cols-2 gap-8 lg:gap-10">
            {features.map((feature, i) => {
              const Icon = FEATURE_ICONS[i];
              return (
              <div key={i}>
                <Icon className={ICON_CLASS} />
                <h3 className="text-[20px] font-semibold leading-heading-3 text-on-dark-heading mb-3 lg:text-[22px]">
                  {feature.title}
                </h3>
                <p className="text-[15px] font-normal leading-body text-on-dark-card-muted lg:text-[17px]">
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
