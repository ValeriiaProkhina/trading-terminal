import type { LucideIcon } from 'lucide-react';
import {
  BarChart2,
  BookOpen,
  LineChart,
  Coins,
  Gem,
  Wallet,
} from 'lucide-react';

export type TradeSidebarLabelKey =
  | 'abook'
  | 'aggregation'
  | 'riskManagement'
  | 'stocksEtf'
  | 'indices'
  | 'currencies'
  | 'metals'
  | 'futures'
  | 'options'
  | 'funds'
  | 'bonds'
  | 'crypto';

export type TradeSidebarNavItem = {
  labelKey: TradeSidebarLabelKey;
  href: string;
  icon: LucideIcon;
  showInstrumentsHeading?: true;
};

export const TRADE_SIDEBAR_NAV: TradeSidebarNavItem[] = [
  { labelKey: 'abook', href: '/trade/abook', icon: BookOpen },
  {
    labelKey: 'stocksEtf',
    href: '/trade/instruments/stocks-etf',
    icon: LineChart,
    showInstrumentsHeading: true,
  },
  { labelKey: 'indices', href: '/trade/instruments/indices', icon: BarChart2 },
  { labelKey: 'currencies', href: '/trade/instruments/currencies', icon: Coins },
  { labelKey: 'metals', href: '/trade/instruments/metals', icon: Gem },
  { labelKey: 'crypto', href: '/trade/instruments/crypto', icon: Wallet },
];
