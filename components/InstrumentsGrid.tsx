import { Language } from '../App';
import { CONTAINER_CLASS } from '../config/layout';
import { translations } from '../translations';

const DEFAULT_ITEMS = [
  'Banks',
  'Brokerages',
  'Asset Managers',
  'Family Offices',
  'Professional Traders',
  'Individual Investors',
];

interface InstrumentsGridProps {
  language?: Language;
  /** Optional: override labels per item (key = index or title) */
  items?: string[];
}

export function InstrumentsGrid({ language = 'en', items = DEFAULT_ITEMS }: InstrumentsGridProps) {
  const t = translations[language];
  const labels = items.map((item, i) => {
    const key = item.toLowerCase().replace(/\s+/g, '_');
    const hero = t?.hero as Record<string, string> | undefined;
    const instrumentsGrid = (t as Record<string, unknown>)?.instrumentsGrid as Record<string, string> | undefined;
    const fromT = hero?.[`grid_${key}`] ?? instrumentsGrid?.[key];
    return fromT ?? item;
  });

  return (
    <section
      className="relative z-10 -mt-10 pb-20 lg:pb-22 2xl:pb-30 bg-light-section"
      aria-labelledby="instruments-grid-heading"
      data-sentry-component="Instruments"
    >
      <h2 id="instruments-grid-heading" className="sr-only">
        Client categories
      </h2>
      <div className={CONTAINER_CLASS}>
        <div className="grid auto-rows-fr grid-cols-2 overflow-visible rounded-[6px] border border-border bg-white lg:grid-cols-3 xl:grid-cols-[repeat(auto-fit,minmax(0,1fr))] divide-x divide-y divide-border hover:divide-transparent">
          {labels.map((label, i) => {
            const isFirst = i === 0;
            const isLast = i === labels.length - 1;
            const roundedClass = isFirst ? 'rounded-l-[6px]' : isLast ? 'rounded-r-[6px]' : 'rounded-[6px]';
            return (
              <a
                key={i}
                href="#"
                className={`Instrument_instrument group relative z-0 flex min-h-[80px] flex-col items-center justify-center overflow-hidden bg-white py-[40px] px-[43px] text-center font-medium text-foreground shadow-instrumentCard transition-all duration-200 ease-in-out after:absolute after:-inset-px after:z-20 after:rounded-[7px] after:bg-primary after:opacity-0 after:invisible after:transition-all after:duration-200 after:ease-in-out after:content-[''] hover:z-10 hover:scale-[1.16] hover:rounded-[6px] hover:bg-primary hover:shadow-instrumentCardHover hover:after:visible hover:after:opacity-100 focus:z-10 focus:scale-[1.16] focus:rounded-[6px] hover:border-transparent focus:bg-primary focus:shadow-instrumentCardHover focus:after:visible focus:after:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset ${roundedClass}`}
                onClick={(e) => e.preventDefault()}
                data-sentry-component="Instrument"
              >
                <span className="relative z-30 inline-block text-lg font-medium text-foreground transition-transform duration-200 ease-in-out group-hover:scale-[0.862] group-hover:text-white group-focus:scale-[0.862] group-focus:text-white md:text-xl">
                  {label}
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
