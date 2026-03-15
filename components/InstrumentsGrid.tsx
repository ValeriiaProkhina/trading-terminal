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
      className="relative z-10 -mt-5 pb-20 lg:-mt-10 lg:pb-22 2xl:pb-30 overflow-x-visible bg-gradient-to-b from-transparent from-[0%] via-transparent via-[140px] to-light-section to-[220px] lg:overflow-visible"
      aria-labelledby="instruments-grid-heading"
      data-sentry-component="Instruments"
    >
      <h2 id="instruments-grid-heading" className="sr-only">
        Client categories
      </h2>
      <div className={`${CONTAINER_CLASS} overflow-x-visible lg:overflow-visible`}>
        {/* MOBILE: scroll — -mx-6 extends into container padding for full scroll; pl-6 matches container left padding on first render */}
          <div className="mobile-cards lg:hidden -mx-6 overflow-x-auto px-6 pb-2 snap-x snap-mandatory scroll-smooth [&::-webkit-scrollbar]:h-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-inputBorder">
          <div className="flex gap-2">
            {labels.map((label, i) => (
            <a
              key={i}
              href="#"
              className="Instrument_instrument group relative z-0 flex shrink-0 snap-start min-w-[180px] flex-col items-center justify-center overflow-hidden rounded-md border border-gray-200/60 bg-gray-50 px-5 py-[38px] text-center font-medium text-foreground shadow-instrumentTileLight transition-all duration-200 ease-in-out active:scale-[0.97] after:absolute after:inset-0 after:z-20 after:rounded-md after:bg-primary after:opacity-0 after:invisible after:transition-all after:duration-200 after:ease-in-out after:content-[''] hover:z-10 hover:scale-[1.04] hover:border-transparent hover:after:visible hover:after:opacity-100 focus:z-10 focus:scale-[1.04] focus:border-transparent focus:after:visible focus:after:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
              onClick={(e) => e.preventDefault()}
              data-sentry-component="Instrument"
            >
              <span className="relative z-30 inline-block text-base font-medium text-foreground transition-transform duration-200 ease-in-out group-hover:scale-[0.962] group-focus:scale-[0.962] group-hover:text-white group-focus:text-white">
                {label}
              </span>
            </a>
          ))}
          </div>
        </div>

        {/* DESKTOP: grid */}
        <div className="instruments-grid-desktop hidden lg:grid lg:grid-cols-3 xl:grid-cols-[repeat(auto-fit,minmax(0,1fr))] lg:auto-rows-fr lg:gap-px lg:rounded-[6px]">
          {labels.map((label, i) => {
            const colsLg = 3;
            const colsXl = 6;
            const totalRowsLg = Math.ceil(labels.length / colsLg);
            const totalRowsXl = Math.ceil(labels.length / colsXl);
            const colLg = i % colsLg;
            const rowLg = Math.floor(i / colsLg);
            const isTopLeftLg = colLg === 0 && rowLg === 0;
            const isTopRightLg = colLg === colsLg - 1 && rowLg === 0;
            const isBottomLeftLg = colLg === 0 && rowLg === totalRowsLg - 1;
            const isBottomRightLg = colLg === colsLg - 1 && rowLg === totalRowsLg - 1;
            const isSingleRowXl = totalRowsXl === 1;
            let roundedClass =
              isTopLeftLg
                ? 'lg:rounded-tl-[6px]'
                : isTopRightLg
                  ? 'lg:rounded-tr-[6px]'
                  : isBottomLeftLg
                    ? 'lg:rounded-bl-[6px]'
                    : isBottomRightLg
                      ? 'lg:rounded-br-[6px]'
                      : '';
            if (isSingleRowXl) {
              roundedClass += i === 0 ? ' xl:rounded-l-[6px]' : i === labels.length - 1 ? ' xl:rounded-r-[6px]' : ' xl:rounded-none';
            }
            return (
            <a
              key={i}
              href="#"
              className={`Instrument_instrument group relative z-0 flex min-h-[80px] flex-col items-center justify-center overflow-hidden bg-gray-50 py-[38px] px-6 text-center font-medium text-foreground shadow-instrumentTileDesktop transition-all duration-200 ease-in-out after:absolute after:inset-0 after:z-20 after:rounded-[6px] after:bg-primary after:opacity-0 after:invisible after:transition-all after:duration-200 after:ease-in-out after:content-[''] hover:z-10 hover:scale-[1.16] hover:rounded-[6px] hover:after:visible hover:after:opacity-100 focus:z-10 focus:scale-[1.16] focus:rounded-[6px] focus:after:visible focus:after:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset ${roundedClass}`}
              onClick={(e) => e.preventDefault()}
              data-sentry-component="Instrument"
            >
              <span className="relative z-30 inline-block text-lg font-medium text-foreground transition-all duration-200 ease-in-out group-hover:scale-[0.862] group-focus:scale-[0.862] group-hover:text-white group-focus:text-white md:text-xl">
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
