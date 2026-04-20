/**
 * Dev-only portfolio panel mocks for styling (no backend).
 *
 * Enable: DevTools Console → localStorage.setItem('tt_portfolio_style_mock','1') → reload.
 * Disable: localStorage.removeItem('tt_portfolio_style_mock') → reload.
 *
 * Fields mirror what TradingTerminal.tsx reads for portfolio tabs (trades / closed / orders / alerts).
 */

export const PORTFOLIO_STYLE_MOCK_STORAGE_KEY = 'tt_portfolio_style_mock';

export function isPortfolioStyleMockEnabled(): boolean {
  return Boolean(
    import.meta.env.DEV &&
      typeof window !== 'undefined' &&
      window.localStorage?.getItem(PORTFOLIO_STYLE_MOCK_STORAGE_KEY) === '1'
  );
}

/** Minimal Instrument rows so category filter + InstrumentLogo resolve for mock symbols */
export function getPortfolioStyleMockInstruments(): Array<{
  name: string;
  icon: string;
  change: string;
  changePercent: string;
  sellPrice: string;
  buyPrice: string;
  chartPath: string;
  chartColor: string;
  category?: string;
}> {
  return [
    {
      name: 'BTC/USD',
      icon: '📊',
      change: '+1.20%',
      changePercent: '+1.20%',
      sellPrice: '98250.50',
      buyPrice: '98252.10',
      chartPath: '',
      chartColor: '#03594a',
      category: 'crypto',
    },
    {
      name: 'EUR/USD',
      icon: '📊',
      change: '-0.05%',
      changePercent: '-0.05%',
      sellPrice: '1.085',
      buyPrice: '1.0852',
      chartPath: '',
      chartColor: '#03594a',
      category: 'forex',
    },
    {
      name: 'AAPL',
      icon: '📊',
      change: '+0.42%',
      changePercent: '+0.42%',
      sellPrice: '228.40',
      buyPrice: '228.55',
      chartPath: '',
      chartColor: '#03594a',
      category: 'stock',
    },
  ];
}

export function getPortfolioStyleMockOrdersPayload(): {
  orders: any[];
  net_amount: number;
  net_pl: number;
  net_pl_pct: number | null;
  by_instrument: Record<string, { net_amount: number; net_pl: number; avg_entry_price: number }>;
} {
  const openedAt = '2026-03-01T14:30:00.000Z';

  const orders = [
    {
      id: 91001,
      instrument_symbol: 'BTC/USD',
      order_type: 'buy',
      quantity: 2,
      price: 96500,
      current_price: 98250,
      leverage: 5,
      status: 'open',
      opened_at: openedAt,
      stop_loss: 92000,
      take_profit: 105000,
      buy_when_price: null,
      pl: 1750,
    },
    {
      id: 91002,
      instrument_symbol: 'BTC/USD',
      order_type: 'sell',
      quantity: 1,
      price: 97200,
      current_price: 98250,
      leverage: 2,
      status: 'open',
      opened_at: '2026-03-05T09:15:00.000Z',
      stop_loss: null,
      take_profit: null,
      buy_when_price: null,
      pl: null,
    },
    {
      id: 91003,
      instrument_symbol: 'EUR/USD',
      order_type: 'buy',
      quantity: 5000,
      price: 1.084,
      current_price: 1.085,
      leverage: 1,
      status: 'open',
      opened_at: '2026-03-10T11:00:00.000Z',
      stop_loss: 1.07,
      take_profit: 1.1,
      buy_when_price: null,
      pl: 125.5,
    },
    {
      id: 92001,
      instrument_symbol: 'AAPL',
      order_type: 'buy',
      quantity: 10,
      price: 220,
      current_price: 228.4,
      leverage: 1,
      status: 'pending',
      opened_at: null,
      stop_loss: null,
      take_profit: null,
      buy_when_price: 215,
      pl: null,
    },
  ];

  const by_instrument = {
    'BTC/USD': { net_amount: 3, net_pl: 1425.75, avg_entry_price: 96733.33 },
    'EUR/USD': { net_amount: 5000, net_pl: 125.5, avg_entry_price: 1.084 },
  };

  return {
    orders,
    net_amount: 502500,
    net_pl: 1551.25,
    net_pl_pct: 1.85,
    by_instrument,
  };
}

export function getPortfolioStyleMockClosedOrders(): any[] {
  return [
    {
      id: 88001,
      instrument_symbol: 'EUR/USD',
      order_type: 'buy',
      quantity: 10000,
      qty: 10000,
      entry_price: 1.072,
      price: 1.078,
      close_price: 1.078,
      pl: 620,
      opened_at: '2026-02-01T08:00:00.000Z',
      closed_at: '2026-02-15T16:45:00.000Z',
      status: 'closed',
      trade_date: '2026-02-15',
      commission: 4.5,
      fees: 1.25,
      exec_id: 'EXEC-MOCK-001',
    },
    {
      id: 88002,
      instrument_symbol: 'BTC/USD',
      order_type: 'sell',
      quantity: 0.25,
      entry_price: 99000,
      price: 97500,
      close_price: 97500,
      pl: -375,
      opened_at: '2026-01-20T12:00:00.000Z',
      closed_at: '2026-01-22T10:30:00.000Z',
      status: 'closed',
    },
  ];
}

export function getPortfolioStyleMockAlerts(): {
  alerts: any[];
  active_count: number;
} {
  return {
    alerts: [
      {
        id: 1,
        alert_type: 'margin_call',
        order_id: 91001,
        instrument_symbol: 'BTC/USD',
        free_margin: 420.5,
        margin: 12000,
        message: 'Free margin below 10% (mock).',
        active: true,
        created_at: '2026-03-12T10:00:00',
        resolved_at: null,
      },
      {
        id: 2,
        alert_type: 'stop_loss_warning',
        order_id: 91003,
        instrument_symbol: 'EUR/USD',
        free_margin: 2100,
        margin: 8000,
        message: 'Price approaching stop loss (mock).',
        active: true,
        created_at: '2026-03-12T09:30:00',
        resolved_at: null,
      },
      {
        id: 3,
        alert_type: 'margin_call',
        order_id: null,
        instrument_symbol: null,
        free_margin: 50,
        margin: 500,
        message: 'Risk cleared (mock).',
        active: false,
        created_at: '2026-03-01T08:00:00',
        resolved_at: '2026-03-02T14:00:00',
      },
    ],
    active_count: 2,
  };
}
