const CONTAINER_CLASS =
  'mx-auto w-full px-6 md:px-10 lg:px-12 2xl:max-w-[1440px] 3xl:max-w-[1520px]';

const FEATURES = [
  {
    title: 'Asset Diversification',
    description:
      'Expand your portfolio with access to over 2 million financial instruments across 50+ markets.',
    icon: '/icons/core-asset-diviersification.svg',
  },
  {
    title: 'Proprietary Technology',
    description:
      'A customisable trading platform available on desktop, web, and mobile, with API access.',
    icon: '/icons/core-proprietary-tech.svg',
  },
  {
    title: 'Transparent Pricing',
    description:
      'Customisable rates. Zero custody fees on stocks and ETFs. Flat trading, withdrawal and data feed charges.',
    icon: '/icons/core-transparent.svg',
  },
  {
    title: 'Personalised Service',
    description:
      'A dedicated relationship manager, supported by our back office, trade desk, and technology teams.',
    icon: '/icons/core-service.svg',
  },
];

export function CoreFeatures() {
  return (
    <section className="pb-20 lg:pb-22 2xl:pb-30 bg-light-section" aria-labelledby="core-features-heading">
      <h2 id="core-features-heading" className="sr-only">
        Core features
      </h2>
      <div className={CONTAINER_CLASS}>
        <div className="grid grid-cols-6 gap-8 sm:grid-cols-12 lg:gap-10 group">
          {FEATURES.map((item) => (
            <article
              key={item.title}
              className="col-span-6 flex flex-col lg:col-span-3 opacity-100 transition-opacity duration-300 group-hover:opacity-50 hover:!opacity-100"
            >
              <img
                src={item.icon}
                alt=""
                aria-hidden
                className="h-16 w-16 2xl:h-20 2xl:w-20 shrink-0"
                width={80}
                height={80}
              />
              <h3 className="mt-4 font-sans font-light text-xl 2xl:text-2xl text-[#242B2D] leading-heading-3">
                {item.title}
              </h3>
              <p className="mt-2 font-sans font-normal text-[15px] 2xl:text-[17px] text-[#242B2D] leading-body 2xl:pl-25">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
