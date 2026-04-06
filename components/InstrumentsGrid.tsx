import { Link } from 'react-router-dom';
import { Language } from '../App';
import { CONTAINER_CLASS } from '../config/layout';
import { getTradeMenuGridItems } from '../config/nav';

interface InstrumentsGridProps {
  language?: Language;
}

/** Homepage category tiles: About Us first, then infrastructure / tech / liquidity / terminal / instruments (`getTradeMenuGridItems`). */
export function InstrumentsGrid({ language = 'en' }: InstrumentsGridProps) {
  const tiles = getTradeMenuGridItems(language);

  return (
    <section
      className="relative z-20 max-lg:z-[45] -mt-5 pb-20 lg:-mt-10 lg:pb-22 2xl:pb-30 overflow-x-visible max-lg:overflow-visible bg-gradient-to-b from-transparent from-[0%] via-transparent via-[140px] to-light-section to-[220px] lg:overflow-visible"
      aria-labelledby="instruments-grid-heading"
      data-sentry-component="Instruments"
    >
      <h2 id="instruments-grid-heading" className="sr-only">
        Client categories
      </h2>
      <div className={`${CONTAINER_CLASS} overflow-x-visible lg:overflow-visible`}>
        {/* MOBILE: px on scroll area aligns first/last tile with container; outer only bleeds + overflow for hover scale */}
          <div className="mobile-cards lg:hidden -mx-6 overflow-visible pb-2">
          <div className="overflow-x-auto overscroll-x-contain py-3 snap-x snap-mandatory scroll-smooth [&::-webkit-scrollbar]:h-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-inputBorder">
          <div className="flex w-max gap-0.5 pl-6 pr-6">
            {tiles.map(({ labelKey, label, href }) => (
            <Link
              key={labelKey}
              to={href}
              className="Instrument_instrument group relative z-0 flex min-h-[80px] w-[min(200px,calc(100vw-5rem))] shrink-0 snap-start flex-col items-center justify-center overflow-hidden rounded-[6px] bg-gray-50 px-5 py-[32px] text-center font-medium text-foreground shadow-instrumentTile transition-all duration-200 ease-in-out after:absolute after:inset-0 after:z-20 after:rounded-[6px] after:bg-primary after:opacity-0 after:invisible after:transition-all after:duration-200 after:ease-in-out after:content-[''] hover:z-[49] hover:scale-[1.16] hover:rounded-[6px] hover:after:visible hover:after:opacity-100 focus:z-[49] focus:scale-[1.16] focus:rounded-[6px] focus:after:visible focus:after:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
              data-sentry-component="Instrument"
            >
              <span className="relative z-30 inline-block text-lg font-medium text-foreground transition-all duration-200 ease-in-out group-hover:scale-[0.862] group-focus:scale-[0.862] group-hover:text-white group-focus:text-white md:text-xl">
                {label}
              </span>
            </Link>
          ))}
          </div>
          </div>
        </div>

        {/* DESKTOP: grid */}
        <div className="instruments-grid-desktop hidden lg:grid lg:grid-cols-3 xl:grid-cols-[repeat(auto-fit,minmax(0,1fr))] lg:auto-rows-fr lg:rounded-[6px]">
          {tiles.map(({ labelKey, label, href }, i) => {
            const colsLg = 3;
            const colsXl = 6;
            const totalRowsLg = Math.ceil(tiles.length / colsLg);
            const totalRowsXl = Math.ceil(tiles.length / colsXl);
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
              roundedClass += i === 0 ? ' xl:rounded-l-[6px]' : i === tiles.length - 1 ? ' xl:rounded-r-[6px]' : ' xl:rounded-none';
            }
            return (
            <Link
              key={labelKey}
              to={href}
              className={`Instrument_instrument group relative z-0 flex min-h-[80px] flex-col items-center justify-center overflow-hidden bg-gray-50 py-[40px] px-6 text-center font-medium text-foreground shadow-instrumentTile transition-all duration-200 ease-in-out after:absolute after:inset-0 after:z-20 after:rounded-[6px] after:bg-primary after:opacity-0 after:invisible after:transition-all after:duration-200 after:ease-in-out after:content-[''] hover:z-10 hover:scale-[1.16] hover:rounded-[6px] hover:after:visible hover:after:opacity-100 focus:z-10 focus:scale-[1.16] focus:rounded-[6px] focus:after:visible focus:after:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset ${roundedClass}`}
              data-sentry-component="Instrument"
            >
              <span className="relative z-30 inline-block text-lg font-medium text-foreground transition-all duration-200 ease-in-out group-hover:scale-[0.862] group-focus:scale-[0.862] group-hover:text-white group-focus:text-white md:text-xl">
                {label}
              </span>
            </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
