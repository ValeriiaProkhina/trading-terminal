import { useTradingContext } from '../contexts/TradingContext';

/** Shared account summary for mobile Home / Asset screens (single source of formulas). */
export function useMobileAccountSummary() {
  const {
    balance,
    loadingBalance,
    freeMargin,
    margin,
    netPL,
    netPLPct,
    orders,
  } = useTradingContext();

  const equity = balance != null ? balance + (netPL ?? 0) : null;
  const marginLevel =
    equity != null && margin != null && margin > 0 ? (equity / margin) * 100 : null;

  const openCount = orders?.length ?? 0;
  const hasOpenPositions = openCount > 0;
  const plPositive = (netPL ?? 0) >= 0;

  const fmt = (v: number | null | undefined, decimals = 2) =>
    v == null ? '—' : `$${v.toFixed(decimals)}`;

  const fmtPct = (v: number | null | undefined) =>
    v == null ? null : `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`;

  return {
    balance,
    loadingBalance,
    freeMargin,
    margin,
    netPL,
    netPLPct,
    equity,
    marginLevel,
    openCount,
    hasOpenPositions,
    plPositive,
    fmt,
    fmtPct,
  };
}
