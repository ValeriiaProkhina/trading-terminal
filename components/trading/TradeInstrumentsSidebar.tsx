import { Fragment, useLayoutEffect, useRef } from 'react';
import { matchPath, NavLink, useLocation } from 'react-router-dom';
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
  const location = useLocation();
  const mobileScrollRef = useRef<HTMLElement>(null);
  const mobileLinkRefs = useRef<Map<string, HTMLAnchorElement>>(new Map());

  useLayoutEffect(() => {
    const pathname = location.pathname;
    const activeItem = TRADE_SIDEBAR_NAV.find((item) =>
      matchPath({ path: item.href, end: true }, pathname),
    );
    if (!activeItem) return;

    const el = mobileLinkRefs.current.get(activeItem.href);
    const container = mobileScrollRef.current;
    if (!el || !container) return;

    const pad = 6;
    const er = el.getBoundingClientRect();
    const cr = container.getBoundingClientRect();
    const overflowLeft = er.left < cr.left + pad;
    const overflowRight = er.right > cr.right - pad;
    if (overflowLeft || overflowRight) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [location.pathname]);

  const registerMobileLinkRef =
    (href: string) => (node: HTMLAnchorElement | null) => {
      if (node) mobileLinkRefs.current.set(href, node);
      else mobileLinkRefs.current.delete(href);
    };

  return (
    <>
      {/* Mobile — icon + compact label */}
      <nav
        ref={mobileScrollRef}
        className={cn(
          'md:hidden',
          'flex flex-nowrap items-stretch gap-2',
          'overflow-x-auto overscroll-x-contain scroll-smooth scrollbar-hide',
          'px-3 py-2.5',
          'border-b border-black/[0.04]',
          'bg-surface-frost',
        )}
        aria-label={tradeLabel}
      >
        {TRADE_SIDEBAR_NAV.map((item) => {
          const label = labels?.[item.labelKey] ?? item.labelKey;
          const Icon = item.icon;

          return (
            <Fragment key={item.href}>
              {item.showInstrumentsHeading && (
                <div className="mx-0.5 w-px shrink-0 self-center bg-border/60" aria-hidden style={{ height: '2.5rem' }} />
              )}

              <NavLink
                ref={registerMobileLinkRef(item.href)}
                to={item.href}
                end
                title={label}
                className={({ isActive }) =>
                  cn(
                    'flex min-w-[72px] flex-[1_1_0] flex-col items-center justify-start gap-1.5 rounded-2xl py-2',
                    'px-1 outline-none transition-colors duration-200 ease-out',
                    'touch-manipulation select-none',
                    'focus-visible:ring-1 focus-visible:ring-foreground/12 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-frost',
                    isActive ? 'bg-primary/[0.045]' : 'active:bg-black/[0.025]',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <div
                      className={cn(
                        'flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-2xl',
                        'transition-colors duration-200',
                        isActive ? 'bg-primary/[0.08]' : 'bg-black/[0.035] dark:bg-white/[0.06]',
                      )}
                    >
                      <Icon
                        className={cn(
                          `
                        size-5 stroke-[1.6]
                        transition-colors duration-200
                        `,
                          isActive ? 'text-primary' : 'text-muted-foreground',
                        )}
                      />
                    </div>

                    <span
                      className={cn(
                        'block w-full min-w-0 text-center font-medium leading-[1.2]',
                        'truncate text-[10px]',
                        'transition-colors duration-200',
                        isActive ? 'text-primary' : 'text-muted-foreground/85',
                      )}
                    >
                      {label}
                    </span>
                  </>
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