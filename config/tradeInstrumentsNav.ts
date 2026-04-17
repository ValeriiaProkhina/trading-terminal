import type { LucideIcon } from 'lucide-react';
import { BarChart2, LineChart, Coins, TrendingUp, CircleDot, Gem, Landmark, Wallet } from 'lucide-react';

/** Left rail for Trading Instruments — order matches product spec. */
export const TRADE_INSTRUMENT_NAV: {
  slug: string;
  /** Key under `footer.trading` in translations */
  labelKey: keyof FooterTradingLabels;
  icon: LucideIcon;
}[] = [
  { slug: 'stocks-etf', labelKey: 'stocks', icon: LineChart },
  { slug: 'indices', labelKey: 'indices', icon: BarChart2 },
  { slug: 'currencies', labelKey: 'currencies', icon: Coins },
  { slug: 'futures', labelKey: 'futures', icon: TrendingUp },
  { slug: 'options', labelKey: 'options', icon: CircleDot },
  { slug: 'metals', labelKey: 'metals', icon: Gem },
  { slug: 'bonds', labelKey: 'bonds', icon: Landmark },
  { slug: 'crypto', labelKey: 'crypto', icon: Wallet },
];

/** For TypeScript: footer trading labels we use for sidebar titles */
export type FooterTradingLabels = {
  stocks: string;
  indices: string;
  currencies: string;
  futures: string;
  options: string;
  metals: string;
  bonds: string;
  crypto: string;
};

export const TRADE_INSTRUMENT_SLUGS = TRADE_INSTRUMENT_NAV.map((i) => i.slug);

export function isTradeInstrumentSlug(slug: string | undefined): boolean {
  return !!slug && TRADE_INSTRUMENT_SLUGS.includes(slug);
}
