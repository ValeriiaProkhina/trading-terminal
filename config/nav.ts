import type { Language } from '../App';
import { translations } from '../translations';

export type NavItemConfig = {
  id: string;
  labelKey: string;
  children?: { labelKey: string }[];
  href?: string;
};

/** Trade dropdown → in-app routes (instruments use sidebar layout). */
const TRADE_CHILD_HREFS: Record<string, string> = {
  abook: '/trade/abook',
  aggregation: '/trade/aggregation',
  riskManagement: '/trade/risk-management',
  stocksEtf: '/trade/instruments/stocks-etf',
  currenciesMetals: '/trade/instruments/currencies',
  futures: '/trade/instruments/futures',
  options: '/trade/instruments/options',
  funds: '/trade/funds',
  bonds: '/trade/instruments/bonds',
  crypto: '/trade/crypto',
};

const NAV_STRUCTURE: NavItemConfig[] = [
  {
    id: 'aboutUs',
    labelKey: 'aboutUs',
    children: [
      { labelKey: 'whyEbh' },
      { labelKey: 'whoWeAre' },
      { labelKey: 'legalDocs' },
      { labelKey: 'protectionOfFunds' },
      { labelKey: 'liquidityProviders' },
    ],
  },
  {
    id: 'trade',
    labelKey: 'trade',
    children: [
      { labelKey: 'abook' },
      { labelKey: 'aggregation' },
      { labelKey: 'riskManagement' },
      { labelKey: 'stocksEtf' },
      { labelKey: 'currenciesMetals' },
      { labelKey: 'futures' },
      { labelKey: 'options' },
      { labelKey: 'funds' },
      { labelKey: 'bonds' },
      { labelKey: 'crypto' },
    ],
  },
  {
    id: 'tradingPlatform',
    labelKey: 'tradingPlatform',
    href: '#',
  },
  {
    id: 'news',
    labelKey: 'news',
    children: [
      { labelKey: 'marketNews' },
      { labelKey: 'latestEvents' },
      { labelKey: 'economicCalendar' },
    ],
  },
  {
    id: 'faq',
    labelKey: 'faq',
    href: '#',
  },
];

const CHILD_SECTIONS: Record<string, string> = {
  aboutUs: 'aboutUsChildren',
  trade: 'tradeChildren',
  news: 'newsChildren',
};

export type NavItemResolved = { id: string; label: string; href?: string; children?: { label: string; href: string }[] }

export function getNavItems(language: Language): NavItemResolved[] {
  const t = ((translations[language] ?? translations.en) as { nav?: { menu?: Record<string, unknown> } }).nav?.menu
    ?? (translations.en as { nav: { menu: Record<string, unknown> } }).nav.menu;
  const m = t as Record<string, string | Record<string, string>>;
  return NAV_STRUCTURE.map((item) => {
    const label = m[item.labelKey] as string ?? item.labelKey;
    let children: { label: string; href: string }[] | undefined;
    if (item.children?.length) {
      const sectionKey = CHILD_SECTIONS[item.id];
      const section = m[sectionKey] as Record<string, string> | undefined;
      children = item.children.map((c) => ({
        label: section?.[c.labelKey] ?? c.labelKey,
        href: item.id === 'trade' ? TRADE_CHILD_HREFS[c.labelKey] ?? '#' : '#',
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
