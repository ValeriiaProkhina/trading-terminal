import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import type { Language } from '../../App';
import { translations } from '../../translations';
import { getNavItems } from '../../config/nav';
import { Breadcrumb, type BreadcrumbItem } from '../Breadcrumb';
import {
  isTradeInstrumentSlug,
  TRADE_INSTRUMENT_NAV,
  type FooterTradingLabels,
} from '../../config/tradeInstrumentsNav';
import { cn } from '../ui/utils';
import { CONTAINER_CLASS } from '../../config/layout';

function footerTrading(language: Language): FooterTradingLabels | undefined {
  const t = (translations[language] ?? translations.en) as { footer?: { trading?: FooterTradingLabels } };
  return t.footer?.trading;
}

function buildTradeBreadcrumbItems(pathname: string, language: Language): BreadcrumbItem[] {
  const t = translations[language] ?? translations.en;
  const navMenu = (t as unknown as { nav?: { menu?: { home?: string; trade?: string } } }).nav?.menu;
  const homeLabel = navMenu?.home ?? 'Home';
  const tradeLabel = navMenu?.trade ?? 'Trade';
  const instrumentsLabel =
    (t as unknown as { trading?: { instruments?: string } }).trading?.instruments ?? 'Trading instruments';

  const normalized = pathname.replace(/\/$/, '') || '/';

  const items: BreadcrumbItem[] = [
    { label: homeLabel, to: '/' },
    { label: tradeLabel, to: '/trade' },
  ];

  if (normalized === '/trade') {
    return items;
  }

  const instMatch = normalized.match(/^\/trade\/instruments\/([^/]+)$/);
  if (instMatch) {
    const slug = instMatch[1];
    if (isTradeInstrumentSlug(slug)) {
      const navItem = TRADE_INSTRUMENT_NAV.find((i) => i.slug === slug)!;
      const ft = footerTrading(language);
      const title = ft?.[navItem.labelKey] ?? slug.replace(/-/g, ' ');
      items.push({ label: title });
    } else {
      items.push({ label: slug.replace(/-/g, ' ') });
    }
    return items;
  }

  if (normalized === '/trade/instruments') {
    items.push({ label: instrumentsLabel });
    return items;
  }

  const segMatch = normalized.match(/^\/trade\/([^/]+)$/);
  if (segMatch) {
    const segment = segMatch[1];
    const navItems = getNavItems(language);
    const trade = navItems.find((n) => n.id === 'trade');
    const child = trade?.children?.find((c) => {
      const hrefPath = (c.href ?? '').replace(/^\//, '');
      return hrefPath === `trade/${segment}` || c.href === `/trade/${segment}`;
    });
    const topMatch = navItems.find((n) => {
      const h = (n.href ?? '').replace(/^\//, '');
      return h === `trade/${segment}` || n.href === `/trade/${segment}`;
    });
    const title = child?.label ?? topMatch?.label ?? segment.replace(/-/g, ' ');
    items.push({ label: title });
  }

  return items;
}

/** Крошки для встраивания в hero (`ContentBanner`) — без внешнего контейнера. */
export function TradeBreadcrumbNav({
  language,
  className,
  embedded = true,
}: {
  language: Language;
  className?: string;
  /** `true` — стиль под hero (по умолчанию). */
  embedded?: boolean;
}) {
  const { pathname } = useLocation();
  const items = useMemo(() => buildTradeBreadcrumbItems(pathname, language), [pathname, language]);
  const ariaLabel =
    (translations[language] as unknown as { breadcrumb?: { ariaLabel?: string } }).breadcrumb?.ariaLabel ??
    'Breadcrumb';

  return (
    <Breadcrumb items={items} ariaLabel={ariaLabel} embedded={embedded} className={cn(className)} />
  );
}

/** Старый вариант: отдельная полоса над контентом (если понадобится вне hero). */
export function TradeBreadcrumbs({ language }: { language: Language }) {
  return (
    <div className={`${CONTAINER_CLASS} pt-6 pb-2`}>
      <TradeBreadcrumbNav language={language} embedded={false} />
    </div>
  );
}
