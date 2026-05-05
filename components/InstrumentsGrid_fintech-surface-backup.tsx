/**
 * BACKUP — варіант сітки з промпту «premium fintech surfaces» (до відкату).
 *
 * ЧОМУ НЕ ЗБЕРІГЛОСЬ У РОБОЧІЙ КОПІЇ:
 * 1. Окремого git-бекапу InstrumentsGrid не робили — лише HeroBanner / globals.
 * 2. Команда відкату `git checkout HEAD -- components/InstrumentsGrid.tsx` повернула
 *    файл до останнього КОМІТУ, перезаписавши зміни з тим промптом.
 * 3. Класи `shadow-surface` / `shadow-surface-dropdown` тоді ж прибрали з tailwind.config.js,
 *    тому навіть копія цього файлу без тих токенів не збере той самий вигляд.
 *
 * Відновити повністю: скопіювати цей файл у InstrumentsGrid.tsx + додати в tailwind:
 *   surface: '0 10px 30px rgba(0, 0, 0, 0.06)',
 *   'surface-dropdown': '0 10px 30px rgba(0, 0, 0, 0.08)',
 */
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
  items?: string[];
}

/** Не імпортувати в App — лише довідник / копія для відновлення. */
export function InstrumentsGridFintechSurfaceBackup({
  language = 'en',
  items = DEFAULT_ITEMS,
}: InstrumentsGridProps) {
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
      className="relative z-10 -mt-5 pb-20 lg:-mt-10 lg:pb-22 2xl:pb-30 overflow-x-visible bg-light-section lg:overflow-visible"
      aria-labelledby="instruments-grid-heading"
      data-sentry-component="Instruments"
    >
      <h2 id="instruments-grid-heading" className="sr-only">
        Client categories
      </h2>
      <div className={`${CONTAINER_CLASS} overflow-x-visible lg:overflow-visible`}>
        <div className="mobile-cards lg:hidden -mx-6 overflow-x-auto px-6 pb-2 snap-x snap-mandatory scroll-smooth [&::-webkit-scrollbar]:h-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-inputBorder">
          <div className="flex gap-1">
            {labels.map((label, i) => (
              <a
                key={i}
                href="#"
                className="Instrument_instrument group relative z-0 flex shrink-0 snap-start min-w-[180px] flex-col items-center justify-center overflow-hidden rounded-xl border border-black/[0.06] bg-white px-5 py-[38px] text-center font-medium text-foreground shadow-surface transition-all duration-200 ease-in-out active:scale-[0.985] after:absolute after:inset-0 after:z-20 after:rounded-xl after:bg-primary after:opacity-0 after:invisible after:transition-all after:duration-200 after:ease-in-out after:content-[''] hover:z-10 hover:scale-[1.04] hover:border-transparent hover:after:visible hover:after:opacity-100 focus:z-10 focus:scale-[1.04] focus:border-transparent focus:after:visible focus:after:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
                onClick={(e) => e.preventDefault()}
                data-sentry-component="Instrument"
              >
                <span className="relative z-30 inline-block text-base font-medium text-foreground transition-transform duration-200 ease-out group-hover:scale-[0.962] group-focus:scale-[0.962] group-hover:text-white group-focus:text-white">
                  {label}
                </span>
              </a>
            ))}
          </div>
        </div>

        <div className="instruments-grid-desktop hidden gap-3 lg:grid lg:grid-cols-3 xl:grid-cols-[repeat(auto-fit,minmax(0,1fr))] lg:auto-rows-fr">
          {labels.map((label, i) => (
            <a
              key={i}
              href="#"
              className="Instrument_instrument group relative z-0 flex min-h-[80px] flex-col items-center justify-center overflow-hidden rounded-xl border border-black/[0.06] bg-white py-[42px] px-6 text-center font-medium text-foreground shadow-surface transition-all duration-200 ease-out after:absolute after:inset-0 after:z-20 after:rounded-xl after:bg-primary after:opacity-0 after:invisible after:transition-all after:duration-200 after:ease-in-out after:content-[''] hover:z-10 hover:scale-[1.16] hover:after:visible hover:after:opacity-100 focus:z-10 focus:scale-[1.16] focus:after:visible focus:after:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
              onClick={(e) => e.preventDefault()}
              data-sentry-component="Instrument"
            >
              <span className="relative z-30 inline-block text-lg font-medium text-foreground transition-all duration-200 ease-out group-hover:scale-[0.862] group-focus:scale-[0.862] group-hover:text-white group-focus:text-white md:text-xl">
                {label}
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
