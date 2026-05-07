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
  const root = (translations[language] ?? translations.en) as {
    nav?: { menu?: { trade?: string } };
  };
  return root.nav?.menu?.trade ?? 'Trade';
}

export function TradeInstrumentsSidebar({ language }: { language: Language }) {
  const labels = tradeChildLabels(language);
  const sectionTitle = instrumentsSectionTitle(language);
  const tradeLabel = tradeMenuLabel(language);

  return (
    <>
      {/* Mobile — compact icon rail */}
      <nav
        className="
          md:hidden
          flex items-center gap-2
          overflow-x-auto
          px-3 py-3
          border-b border-black/[0.04]
          bg-surface-frost
        "
        aria-label={tradeLabel}
      >
        {TRADE_SIDEBAR_NAV.map((item) => {
          const label = labels?.[item.labelKey] ?? item.labelKey;
          const Icon = item.icon;

          return (
            <Fragment key={item.href}>
              {item.showInstrumentsHeading && (
                <div className="mx-1 h-6 w-px shrink-0 bg-border/70" />
              )}

              <NavLink to={item.href} end title={label}>
                {({ isActive }) => (
                  <div
                    className={cn(
                      `
                      flex h-10 w-10 shrink-0 items-center justify-center
                      rounded-lg
                      cursor-pointer
                      transition-all duration-200
                      active:scale-[0.96]
                      `,
                      isActive
                        ? 'bg-primary/10 scale-[1.02] ring-1 ring-primary/20'
                        : 'bg-black/[0.02]'
                    )}
                  >
                    <Icon
                      className={cn(
                        `
                        size-5 stroke-[1.6]
                        transition-colors duration-200
                        `,
                        isActive ? 'text-primary' : 'text-muted-foreground'
                      )}
                    />
                  </div>
                )}
              </NavLink>
            </Fragment>
          );
        })}
      </nav>

      {/* Desktop — column fills row height (same bg as nav); inner shell stays sticky + scrollable */}
      <aside
        className="
          hidden md:flex md:w-[220px] md:shrink-0 md:self-stretch
          md:flex-col
          md:border-r md:border-black/[0.05] bg-white dark:bg-surface
        "
        aria-label={tradeLabel}
      >
        <div
          className="
            flex flex-col pt-6 pb-6
            md:sticky md:top-[4.5rem] md:z-30
            md:max-h-[calc(100dvh-4.5rem)] md:overflow-y-auto md:overscroll-y-contain
          "
        >
          <nav className="flex flex-col gap-1 px-4">
          {TRADE_SIDEBAR_NAV.map((item) => {
            const label = labels?.[item.labelKey] ?? item.labelKey;
            const Icon = item.icon;

            return (
              <Fragment key={item.href}>
                {item.showInstrumentsHeading && (
                  <div className="mt-6 mb-2 px-2">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground/60">
                      {sectionTitle}
                    </p>
                  </div>
                )}

                <NavLink to={item.href} end title={label}>
                  {({ isActive }) => (
                    <div
                      className={cn(
                        `
                        group relative flex items-center gap-3
                        rounded-lg px-3 py-2.5
                        transition-all duration-200
                        `,
                        isActive
                          ? 'bg-primary/[0.06] scale-[1.02]'
                          : 'hover:bg-black/[0.03] hover:scale-[1.015]'
                      )}
                    >
                      {/* left indicator — hover line like header nav (scale reveal) */}
                      <div
                        className={cn(
                          'pointer-events-none absolute left-0 top-1/2 h-[60%] w-[2px] -translate-y-1/2 rounded-full bg-primary transition-transform duration-300 ease-out origin-center',
                          isActive ? 'scale-y-100' : 'scale-y-0 group-hover:scale-y-100',
                        )}
                      />

                      {/* icon */}
                      <div
                        className={cn(
                          `
                          flex h-8 w-8 items-center justify-center
                          rounded-md
                          transition-all duration-200
                          `,
                          isActive
                            ? 'text-primary'
                            : 'text-muted-foreground group-hover:text-foreground'
                        )}
                      >
                        <Icon className="size-4.5 stroke-[1.6]" />
                      </div>

                      {/* label */}
                      <span
                        className={cn(
                          `
                          text-[13px] leading-tight
                          transition-colors duration-200
                          `,
                          isActive
                            ? 'text-foreground font-medium'
                            : 'text-muted-foreground group-hover:text-foreground'
                        )}
                      >
                        {label}
                      </span>
                    </div>
                  )}
                </NavLink>
              </Fragment>
            );
          })}
          </nav>
        </div>
      </aside>
    </>
  );
}