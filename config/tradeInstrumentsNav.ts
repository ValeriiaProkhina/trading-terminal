import type { LucideIcon } from 'lucide-react';
import { BarChart2, LineChart, Coins, TrendingUp, CircleDot, Gem, Landmark, Wallet } from 'lucide-react';

export const TRADE_INSTRUMENT_NAV: {
  slug: string;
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
