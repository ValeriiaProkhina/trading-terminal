import type { LucideIcon } from 'lucide-react';
import {
  BarChart2,
  BookOpen,
  Layers,
  Shield,
  LineChart,
  Coins,
  TrendingUp,
  CircleDot,
  Briefcase,
  Gem,
  Landmark,
  Wallet,
} from 'lucide-react';

/** Keys under `nav.menu.tradeChildren` — must match `TRADE_CHILD_HREFS` in nav.ts */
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
  /** Render `trading.instruments` heading immediately before this row */
  showInstrumentsHeading?: true;
};

/**
 * Trade area sidebar: same order & routes as header Trade menu, with icons.
 * "Trading instruments" label is shown before the first markets row (stocks…).
 */
export const TRADE_SIDEBAR_NAV: TradeSidebarNavItem[] = [
  { labelKey: 'abook', href: '/trade/abook', icon: BookOpen },
  { labelKey: 'aggregation', href: '/trade/aggregation', icon: Layers },
  { labelKey: 'riskManagement', href: '/trade/risk-management', icon: Shield },
  {
    labelKey: 'stocksEtf',
    href: '/trade/instruments/stocks-etf',
    icon: LineChart,
    showInstrumentsHeading: true,
  },
  { labelKey: 'indices', href: '/trade/instruments/indices', icon: BarChart2 },
  { labelKey: 'currencies', href: '/trade/instruments/currencies', icon: Coins },
  { labelKey: 'metals', href: '/trade/instruments/metals', icon: Gem },
  { labelKey: 'futures', href: '/trade/instruments/futures', icon: TrendingUp },
  { labelKey: 'options', href: '/trade/instruments/options', icon: CircleDot },
  { labelKey: 'funds', href: '/trade/funds', icon: Briefcase },
  { labelKey: 'bonds', href: '/trade/instruments/bonds', icon: Landmark },
  { labelKey: 'crypto', href: '/trade/instruments/crypto', icon: Wallet },
];
