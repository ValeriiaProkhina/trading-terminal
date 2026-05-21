import type { Language } from '../App';
import { FAQ_NAV_ENABLED } from './siteFeatures';
import { translations } from '../translations';

export type NavItemConfig = {
  id: string;
  labelKey: string;
  children?: { labelKey: string }[];
  href?: string;
};

/** About Us dropdown → single page for all items (for now). */
const ABOUT_CHILD_HREFS: Record<string, string> = {
  whyFrontegra: '/about',
  ourInfrastructure: '/infrastructure',
  technologyExecution: '/technologies',
  liquidityAggregation: '/liquidity',
  legalDocs: '/licenses',
  protectionOfFunds: '/funds-protection',
};

/** News dropdown → single `/news` page with `tab` query. */
const NEWS_CHILD_HREFS: Record<string, string> = {
  marketNews: '/news?tab=market',
  economicCalendar: '/news?tab=calendar',
};

/** Trade dropdown → in-app routes (instruments use sidebar layout). */
const TRADE_CHILD_HREFS: Record<string, string> = {
  abook: '/trade/abook',
  aggregation: '/trade/aggregation',
  riskManagement: '/trade/risk-management',
  stocksEtf: '/trade/instruments/stocks-etf',
  indices: '/trade/instruments/indices',
  currencies: '/trade/instruments/currencies',
  metals: '/trade/instruments/metals',
  futures: '/trade/instruments/futures',
  options: '/trade/instruments/options',
  funds: '/trade/funds',
  bonds: '/trade/instruments/bonds',
  crypto: '/trade/instruments/crypto',
};

const NAV_STRUCTURE: NavItemConfig[] = [
  {
    id: 'aboutUs',
    labelKey: 'aboutUs',
    children: [
      { labelKey: 'whyFrontegra' },
      { labelKey: 'ourInfrastructure' },
      { labelKey: 'technologyExecution' },
      { labelKey: 'liquidityAggregation' },
      { labelKey: 'protectionOfFunds' },
      { labelKey: 'legalDocs' },
    ],
  },
  {
    id: 'trade',
    labelKey: 'trade',
    children: [
      { labelKey: 'abook' },
      // { labelKey: 'aggregation' },
      // { labelKey: 'riskManagement' },
      { labelKey: 'stocksEtf' },
      { labelKey: 'indices' },
      { labelKey: 'currencies' },
      { labelKey: 'metals' },
      // { labelKey: 'futures' },
      // { labelKey: 'options' },
      // { labelKey: 'funds' },
      // { labelKey: 'bonds' },
      { labelKey: 'crypto' },
    ],
  },
  {
    id: 'tradingPlatform',
    labelKey: 'tradingPlatform',
    href: '/trading-platform',
  },
  {
    id: 'news',
    labelKey: 'news',
    children: [
      { labelKey: 'marketNews' },
      { labelKey: 'economicCalendar' },
    ],
  },
  /** Gated by `FAQ_NAV_ENABLED` in `config/siteFeatures.ts`. */
  {
    id: 'faq',
    labelKey: 'faq',
    href: '/faq',
  },
  {
    id: 'contacts',
    labelKey: 'contacts',
    href: '/contacts',
  },
];

/** Homepage tile hrefs (InstrumentsGrid). */
const HOMEPAGE_TILE_HREFS: Record<string, string> = {
  about: '/about',
  infrastructure: '/infrastructure',
  technologies: '/technologies',
  liquidity: '/liquidity',
  terminal: '/trading-platform',
  instruments: '/trade/instruments/stocks-etf',
};

/** Homepage tile label keys — drives InstrumentsGrid tiles. */
export const TRADE_MENU_GRID_LABEL_KEYS: string[] = [
  'about',
  'infrastructure',
  'technologies',
  'liquidity',
  'terminal',
  'instruments',
];

export function getTradeMenuGridItems(language: Language): { labelKey: string; label: string; href: string }[] {
  const t = ((translations[language] ?? translations.en) as { nav?: { menu?: Record<string, unknown> } }).nav?.menu
    ?? (translations.en as { nav: { menu: Record<string, unknown> } }).nav.menu;
  const m = t as Record<string, string | Record<string, string>>;
  const section = m.homepageTiles as Record<string, string> | undefined;
  return TRADE_MENU_GRID_LABEL_KEYS.map((labelKey) => ({
    labelKey,
    label: section?.[labelKey] ?? labelKey,
    href: HOMEPAGE_TILE_HREFS[labelKey] ?? '#',
  }));
}

const CHILD_SECTIONS: Record<string, string> = {
  aboutUs: 'aboutUsChildren',
  trade: 'tradeChildren',
  news: 'newsChildren',
};

export type NavItemResolved = { id: string; label: string; href?: string; children?: { label: string; href: string }[] }

const ABOUT_SECTION_PATHS = [
  '/about',
  '/infrastructure',
  '/technologies',
  '/liquidity',
  '/funds-protection',
  '/licenses',
] as const;

/** Desktop header: current route belongs under this nav item. */
export function isDesktopNavItemActive(item: NavItemResolved, pathname: string): boolean {
  if (item.children?.length) {
    if (item.id === 'aboutUs') {
      return ABOUT_SECTION_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
    }
    if (item.id === 'trade') {
      return pathname.startsWith('/trade');
    }
    if (item.id === 'news') {
      return pathname === '/news' || pathname.startsWith('/news/');
    }
    return false;
  }
  const href = item.href;
  if (!href?.startsWith('/')) return false;
  if (href === '/trading-platform' || href === '/contacts') {
    return pathname === href;
  }
  if (href === '/faq') {
    return pathname === '/faq' || pathname.startsWith('/faq/');
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function getNavItems(language: Language): NavItemResolved[] {
  const t = ((translations[language] ?? translations.en) as { nav?: { menu?: Record<string, unknown> } }).nav?.menu
    ?? (translations.en as { nav: { menu: Record<string, unknown> } }).nav.menu;
  const m = t as Record<string, string | Record<string, string>>;
  return NAV_STRUCTURE.filter((item) => item.id !== 'faq' || FAQ_NAV_ENABLED).map((item) => {
    const label = m[item.labelKey] as string ?? item.labelKey;
    let children: { label: string; href: string }[] | undefined;
    if (item.children?.length) {
      const sectionKey = CHILD_SECTIONS[item.id];
      const section = m[sectionKey] as Record<string, string> | undefined;
      children = item.children.map((c) => ({
        label: section?.[c.labelKey] ?? c.labelKey,
        href:
          item.id === 'trade'
            ? TRADE_CHILD_HREFS[c.labelKey] ?? '#'
            : item.id === 'aboutUs'
              ? ABOUT_CHILD_HREFS[c.labelKey] ?? '/about'
              : item.id === 'news'
                ? NEWS_CHILD_HREFS[c.labelKey] ?? '/news'
                : '#',
      }));
    }
    return {
      id: item.id,
      label,
      href: item.href,
      children,
    };
  });
}
