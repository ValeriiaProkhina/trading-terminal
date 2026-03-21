import type { LucideIcon } from 'lucide-react';
import {
  BookOpen,
  Layers,
  Shield,
  LineChart,
  Coins,
  TrendingUp,
  CircleDot,
  Briefcase,
  Landmark,
  Wallet,
} from 'lucide-react';

/** Keys under `nav.menu.tradeChildren` — must match `TRADE_CHILD_HREFS` in nav.ts */
export type TradeSidebarLabelKey =
  | 'abook'
  | 'aggregation'
  | 'riskManagement'
  | 'stocksEtf'
  | 'currenciesMetals'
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
  { labelKey: 'currenciesMetals', href: '/trade/instruments/currencies', icon: Coins },
  { labelKey: 'futures', href: '/trade/instruments/futures', icon: TrendingUp },
  { labelKey: 'options', href: '/trade/instruments/options', icon: CircleDot },
  { labelKey: 'funds', href: '/trade/funds', icon: Briefcase },
  { labelKey: 'bonds', href: '/trade/instruments/bonds', icon: Landmark },
  { labelKey: 'crypto', href: '/trade/crypto', icon: Wallet },
];
