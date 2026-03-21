import { Fragment } from 'react';
import { NavLink } from 'react-router-dom';
import type { Language } from '../../App';
import { translations } from '../../translations';
import { TRADE_SIDEBAR_NAV } from '../../config/tradeSidebarNav';
import { cn } from '../ui/utils';

function tradeChildLabels(language: Language): Record<string, string> | undefined {
  const root = (translations[language] ?? translations.en) as {
    nav?: { menu?: { tradeChildren?: Record<string, string> } };
  };
  return root.nav?.menu?.tradeChildren;
}

function instrumentsSectionTitle(language: Language): string {
  const t = (translations[language] ?? translations.en) as { trading?: { instruments?: string } };
  return t.trading?.instruments ?? 'Trading instruments';
}

function tradeMenuLabel(language: Language): string {
  const root = (translations[language] ?? translations.en) as { nav?: { menu?: { trade?: string } } };
  return root.nav?.menu?.trade ?? 'Trade';
}

export function TradeInstrumentsSidebar({ language }: { language: Language }) {
  const labels = tradeChildLabels(language);
  const sectionTitle = instrumentsSectionTitle(language);
  const tradeLabel = tradeMenuLabel(language);

  const linkClassDesktop = ({ isActive }: { isActive: boolean }) =>
    cn(
      'flex flex-col items-center justify-center gap-1.5 rounded-lg px-1.5 py-2.5 text-[10px] font-medium leading-tight transition-colors duration-200',
      'text-muted-foreground hover:bg-primary/5 hover:text-primary',
      isActive && 'bg-primary/10 text-primary',
    );

  const iconClassDesktop = (isActive: boolean) =>
    cn('size-6 shrink-0 stroke-[1.5]', isActive ? 'text-primary' : 'text-muted-foreground');

  const linkClassMobile = ({ isActive }: { isActive: boolean }) =>
    cn(
      'flex w-[4.85rem] shrink-0 flex-col items-center gap-1 rounded-md px-2 py-2 text-center text-[9px] font-medium leading-tight',
      isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground',
    );

  return (
    <>
      {/* Mobile: horizontal scroll, section divider before markets */}
      <nav
        className="flex shrink-0 gap-1 overflow-x-auto border-b border-border bg-surface-frost px-2 py-2 md:hidden"
        aria-label={tradeLabel}
      >
        {TRADE_SIDEBAR_NAV.map((item) => {
          const label = labels?.[item.labelKey] ?? item.labelKey;
          const Icon = item.icon;
          return (
            <Fragment key={item.href}>
              {item.showInstrumentsHeading && (
                <div
                  className="flex shrink-0 flex-col justify-center border-l border-border/70 pl-2 pr-1"
                  aria-hidden
                >
                  <span className="max-w-[3.25rem] text-[8px] font-semibold uppercase leading-tight tracking-wide text-muted-foreground">
                    {sectionTitle}
                  </span>
                </div>
              )}
              <NavLink to={item.href} end title={label} className={linkClassMobile}>
                {({ isActive }) => (
                  <>
                    <Icon className="size-5 shrink-0" aria-hidden />
                    <span className="line-clamp-3">{label}</span>
                  </>
                )}
              </NavLink>
            </Fragment>
          );
        })}
      </nav>

      {/* Desktop: vertical rail */}
      <aside
        className="hidden w-[92px] shrink-0 flex-col border-b border-border bg-surface-frost py-3 md:flex lg:w-[100px] lg:py-4"
        aria-label={tradeLabel}
      >
        <nav className="flex max-h-[calc(100vh-8rem)] flex-col gap-0.5 overflow-y-auto overflow-x-hidden px-2">
          {TRADE_SIDEBAR_NAV.map((item) => {
            const label = labels?.[item.labelKey] ?? item.labelKey;
            const Icon = item.icon;
            return (
              <Fragment key={item.href}>
                {item.showInstrumentsHeading && (
                  <p className="mb-1 mt-2 border-t border-border/60 pt-3 text-center text-[7px] font-semibold uppercase leading-snug tracking-wide text-muted-foreground">
                    {sectionTitle}
                  </p>
                )}
                <NavLink to={item.href} end title={label} className={linkClassDesktop}>
                  {({ isActive }) => (
                    <>
                      <Icon className={iconClassDesktop(isActive)} aria-hidden />
                      <span className="line-clamp-4 max-w-[4.85rem] text-center text-[8.5px] leading-tight">
                        {label}
                      </span>
                    </>
                  )}
                </NavLink>
              </Fragment>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
