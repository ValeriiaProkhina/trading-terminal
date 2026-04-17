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
        <div className="flex flex-col gap-10 lg:flex-row lg:flex-nowrap lg:items-start lg:gap-12 lg:-mx-8 xl:-mx-0 xl:gap-14">
          {/* Left column — ширше за 1/4, щоб довгі слова (напр. ru) не вилазили на грід */}
          <div className="mb-0 w-full min-w-0 shrink-0 px-0 lg:w-[min(100%,22rem)] xl:w-[min(100%,26rem)] 2xl:w-[min(100%,28rem)] lg:px-8 xl:px-0">
            <h2 className="w-full max-w-full hyphens-auto font-heading text-3xl font-semibold leading-[1.12] lg:leading-[1.1] tracking-[-0.01em] text-on-dark-heading md:text-4xl lg:text-[2.5rem] mb-6 [overflow-wrap:anywhere]">
              {t.title}
            </h2>
            <p className="w-full max-w-full hyphens-auto text-[15px] font-normal leading-body text-on-dark lg:text-[17px] mb-8 [overflow-wrap:anywhere]">
              {t.description}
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

        
          <div className="min-w-0 w-full flex-1 px-0 lg:px-8 xl:px-0">
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:gap-10">
              {features.map((feature, i) => {
                const Icon = FEATURE_ICONS[i];
                return (
                  <div key={i} className="min-w-0">
                    <Icon className={ICON_CLASS} />
                    <h3 className="hyphens-auto text-[20px] font-semibold leading-snug text-on-dark-heading mb-3 lg:text-[22px] lg:leading-tight [overflow-wrap:anywhere]">
                      {feature.title}
                    </h3>
                    <p className="hyphens-auto text-[15px] font-normal leading-body text-on-dark-card-muted lg:text-[17px] [overflow-wrap:anywhere]">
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
