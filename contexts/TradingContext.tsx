import React, { createContext, useContext, useState, useRef, useMemo, useCallback, ReactNode } from 'react';

interface Instrument {
  name: string;
  icon: string;
  change: string;
  changePercent: string;
  sellPrice: string;
  buyPrice: string;
  chartPath: string;
  chartColor: string;
  category?: string;
  exchange?: string;
  /** TradingView-style session from API (e.g. "24x7") — for 24/7 badge / deriveIs247. */
  session?: string;
  /** From API `min_quantity` — lot step / minimum size */
  minQuantity?: number;
}

interface TradingContextType {
  // Instruments
  instruments: Instrument[];
  setInstruments: React.Dispatch<React.SetStateAction<Instrument[]>>;
  loadingInstruments: boolean;
  setLoadingInstruments: (loading: boolean) => void;
  selectedInstrument: string | null;
  setSelectedInstrument: (instrument: string | null) => void;
  selectedCategory: string | null;
  setSelectedCategory: (category: string | null) => void;
  
  // Balance
  balance: number | null;
  setBalance: (balance: number | null) => void;
  loadingBalance: boolean;
  setLoadingBalance: (loading: boolean) => void;
  // Credit
  creditAmount: number | null;
  setCreditAmount: (amount: number | null) => void;
  creditBalance: number | null;
  setCreditBalance: (balance: number | null) => void;
  creditAccount: number | null;
  setCreditAccount: (account: number | null) => void;
  
  // Margin calculations (calculated on backend)
  freeMargin: number | null;
  setFreeMargin: (margin: number | null) => void;
  margin: number | null;
  setMargin: (margin: number | null) => void;
  usedCredit: number | null;
  setUsedCredit: (credit: number | null) => void;
  /** Кредит включён для пользователя (из /api/auth/me) — скрывать блок «Кредитный счёт» если false */
  creditEnabled: boolean;
  setCreditEnabled: (v: boolean) => void;
  /** Кредитное плечо включено для пользователя — скрывать выбор плеча и колонку «Плечо» если false */
  leverageEnabled: boolean;
  setLeverageEnabled: (v: boolean) => void;
  /** Отключённые рынки (категории) для пользователя — скрывать вкладки и инструменты этих категорий */
  disabledMarkets: string[];
  setDisabledMarkets: (v: string[]) => void;

  // Orders
  orders: any[];
  setOrders: (orders: any[]) => void;
  loadingOrders: boolean;
  setLoadingOrders: (loading: boolean) => void;
  netAmount: number;
  setNetAmount: (amount: number) => void;
  netPL: number;
  setNetPL: (pl: number) => void;
  /** P/L в процентах (из /api/auth/me или /api/orders → net_pl_pct) */
  netPLPct: number | null;
  setNetPLPct: (v: number | null) => void;
  /** Per-instrument stats from backend: { [symbol]: { net_amount, net_pl, avg_entry_price } } */
  byInstrument: Record<string, { net_amount: number; net_pl: number; avg_entry_price: number }>;
  setByInstrument: (v: Record<string, { net_amount: number; net_pl: number; avg_entry_price: number }>) => void;
  
  // Closed Orders
  closedOrders: any[];
  setClosedOrders: (orders: any[]) => void;
  loadingClosedOrders: boolean;
  setLoadingClosedOrders: (loading: boolean) => void;
  /** Общий P/L по закрытым сделкам — только с бэкенда (GET /api/orders/history → total_closed_pl) */
  totalClosedPL: number | null;
  setTotalClosedPL: (v: number | null) => void;
  closedOrdersTotal: number;
  setClosedOrdersTotal: (n: number) => void;

  // UI State
  showOrderPanel: boolean;
  setShowOrderPanel: (show: boolean) => void;
  showSellPanel: boolean;
  setShowSellPanel: (show: boolean) => void;
  showTradesPanel: boolean;
  setShowTradesPanel: (show: boolean) => void;
  showPortfolioPanel: boolean;
  setShowPortfolioPanel: (show: boolean) => void;
  showProfilePanel: boolean;
  setShowProfilePanel: (show: boolean) => void;
  
  // Order Form State (string so users can type "0." / trailing decimals without coercion)
  quantity: string;
  setQuantity: (qty: string) => void;
  buyWhenPrice: boolean;
  setBuyWhenPrice: (enabled: boolean) => void;
  buyWhenPriceValue: string;
  setBuyWhenPriceValue: (value: string) => void;
  stopLoss: boolean;
  setStopLoss: (enabled: boolean) => void;
  stopLossValue: string;
  setStopLossValue: (value: string) => void;
  takeProfit: boolean;
  setTakeProfit: (enabled: boolean) => void;
  takeProfitValue: string;
  setTakeProfitValue: (value: string) => void;
  leverage: number;
  setLeverage: (value: number) => void;
  showAdvancedOrders: boolean;
  setShowAdvancedOrders: (show: boolean) => void;
  
  // Sell Panel State
  sellOrderId: number | null;
  setSellOrderId: (id: number | null) => void;
  sellQuantity: string;
  setSellQuantity: (qty: string) => void;
  /** Estimated P/L for sell preview — only from GET /api/orders/:id/sell-preview */
  sellPreview: { estimated_pl: number; estimated_pl_pct: number } | null;
  setSellPreview: (v: { estimated_pl: number; estimated_pl_pct: number } | null) => void;
  loadingSellPreview: boolean;
  setLoadingSellPreview: (v: boolean) => void;

  // Portfolio State
  portfolioTab: 'trades' | 'orders' | 'alerts' | 'closed';
  setPortfolioTab: (tab: 'trades' | 'orders' | 'alerts' | 'closed') => void;
  expandedInstruments: Set<string>;
  setExpandedInstruments: (instruments: Set<string>) => void;
  expandAll: boolean;
  setExpandAll: (expand: boolean) => void;
  
  // Functions
  loadOrders: (showLoading?: boolean) => Promise<void>;
  loadClosedOrders: (append?: boolean) => Promise<void>;
}

const TradingContext = createContext<TradingContextType | undefined>(undefined);

export const useTradingContext = () => {
  const context = useContext(TradingContext);
  if (!context) {
    throw new Error('useTradingContext must be used within TradingProvider');
  }
  return context;
};

interface TradingProviderProps {
  children: ReactNode;
}

export const TradingProvider: React.FC<TradingProviderProps> = ({ 
  children
}) => {
  const loadOrdersRef = useRef<(showLoading?: boolean) => Promise<void>>(async () => {});
  const loadClosedOrdersRef = useRef<(append?: boolean) => Promise<void>>(async () => {});
  // Expose refs on window so hooks (useOrders) can wire them up
  React.useEffect(() => {
    (window as any).__tradingProviderRefs = { loadOrdersRef, loadClosedOrdersRef };
    return () => { delete (window as any).__tradingProviderRefs; };
  }, []);
  // Instruments
  const [instruments, setInstruments] = useState<Instrument[]>([]);
  const [loadingInstruments, setLoadingInstruments] = useState(true);
  const [selectedInstrument, setSelectedInstrument] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  
  // Balance
  const [balance, setBalance] = useState<number | null>(null);
  const [loadingBalance, setLoadingBalance] = useState(true);
  
  // Credit
  const [creditAmount, setCreditAmount] = useState<number | null>(null);
  const [creditBalance, setCreditBalance] = useState<number | null>(null);
  const [creditAccount, setCreditAccount] = useState<number | null>(null);
  
  // Margin calculations (calculated on backend)
  const [freeMargin, setFreeMargin] = useState<number | null>(null);
  const [margin, setMargin] = useState<number | null>(null);
  const [usedCredit, setUsedCredit] = useState<number | null>(null);
  const [creditEnabled, setCreditEnabled] = useState<boolean>(false);
  const [leverageEnabled, setLeverageEnabled] = useState<boolean>(false);
  const [disabledMarkets, setDisabledMarkets] = useState<string[]>([]);

  // Orders
  const [orders, setOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [netAmount, setNetAmount] = useState<number>(0);
  const [netPL, setNetPL] = useState<number>(0);
  const [netPLPct, setNetPLPct] = useState<number | null>(null);
  const [byInstrument, setByInstrument] = useState<Record<string, { net_amount: number; net_pl: number; avg_entry_price: number }>>({});
  
  // Closed Orders
  const [closedOrders, setClosedOrders] = useState<any[]>([]);
  const [loadingClosedOrders, setLoadingClosedOrders] = useState(false);
  const [totalClosedPL, setTotalClosedPL] = useState<number | null>(null);
  const [closedOrdersTotal, setClosedOrdersTotal] = useState(0);

  // UI State
  const [showOrderPanel, setShowOrderPanel] = useState(false);
  const [showSellPanel, setShowSellPanel] = useState(false);
  const [showTradesPanel, setShowTradesPanel] = useState(false);
  const [showPortfolioPanel, setShowPortfolioPanel] = useState(false);
  const [showProfilePanel, setShowProfilePanel] = useState(false);
  
  // Order Form State
  const [quantity, setQuantity] = useState<string>('4');
  const [buyWhenPrice, setBuyWhenPrice] = useState(false);
  const [buyWhenPriceValue, setBuyWhenPriceValue] = useState<string>('');
  const [stopLoss, setStopLoss] = useState(false);
  const [stopLossValue, setStopLossValue] = useState<string>('');
  const [takeProfit, setTakeProfit] = useState(false);
  const [takeProfitValue, setTakeProfitValue] = useState<string>('');
  const [leverage, setLeverage] = useState<number>(1);
  const [showAdvancedOrders, setShowAdvancedOrders] = useState(false);
  
  // Sell Panel State
  const [sellOrderId, setSellOrderId] = useState<number | null>(null);
  const [sellQuantity, setSellQuantity] = useState<string>('1');
  const [sellPreview, setSellPreview] = useState<{ estimated_pl: number; estimated_pl_pct: number } | null>(null);
  const [loadingSellPreview, setLoadingSellPreview] = useState(false);

  // Portfolio State
  const [portfolioTab, setPortfolioTab] = useState<'trades' | 'orders' | 'alerts' | 'closed'>('trades');
  const [expandedInstruments, setExpandedInstruments] = useState<Set<string>>(new Set());
  const [expandAll, setExpandAll] = useState(false);
  
  // Stable callbacks that delegate to refs (don't change on every render)
  const loadOrders = useCallback(async (showLoading?: boolean) => {
    await loadOrdersRef.current(showLoading);
  }, []);
  const loadClosedOrders = useCallback(async (append?: boolean) => {
    await loadClosedOrdersRef.current(append);
  }, []);

  const value: TradingContextType = useMemo(() => ({
    // Instruments
    instruments,
    setInstruments,
    loadingInstruments,
    setLoadingInstruments,
    selectedInstrument,
    setSelectedInstrument,
    selectedCategory,
    setSelectedCategory,

    // Balance
    balance,
    setBalance,
    loadingBalance,
    setLoadingBalance,

    // Credit
    creditAmount,
    setCreditAmount,
    creditBalance,
    setCreditBalance,
    creditAccount,
    setCreditAccount,

    // Margin calculations (calculated on backend)
    freeMargin,
    setFreeMargin,
    margin,
    setMargin,
    usedCredit,
    setUsedCredit,
    creditEnabled,
    setCreditEnabled,
    leverageEnabled,
    setLeverageEnabled,
    disabledMarkets,
    setDisabledMarkets,

    // Orders
    orders,
    setOrders,
    loadingOrders,
    setLoadingOrders,
    netAmount,
    setNetAmount,
    netPL,
    setNetPL,
    netPLPct,
    setNetPLPct,
    byInstrument,
    setByInstrument,

    // Closed Orders
    closedOrders,
    setClosedOrders,
    loadingClosedOrders,
    setLoadingClosedOrders,
    totalClosedPL,
    setTotalClosedPL,
    closedOrdersTotal,
    setClosedOrdersTotal,

    // UI State
    showOrderPanel,
    setShowOrderPanel,
    showSellPanel,
    setShowSellPanel,
    showTradesPanel,
    setShowTradesPanel,
    showPortfolioPanel,
    setShowPortfolioPanel,
    showProfilePanel,
    setShowProfilePanel,

    // Order Form State
    quantity,
    setQuantity,
    buyWhenPrice,
    setBuyWhenPrice,
    buyWhenPriceValue,
    setBuyWhenPriceValue,
    stopLoss,
    setStopLoss,
    stopLossValue,
    setStopLossValue,
    takeProfit,
    setTakeProfit,
    takeProfitValue,
    setTakeProfitValue,
    leverage,
    setLeverage,
    showAdvancedOrders,
    setShowAdvancedOrders,

    // Sell Panel State
    sellOrderId,
    setSellOrderId,
    sellQuantity,
    setSellQuantity,
    sellPreview,
    setSellPreview,
    loadingSellPreview,
    setLoadingSellPreview,

    // Portfolio State
    portfolioTab,
    setPortfolioTab,
    expandedInstruments,
    setExpandedInstruments,
    expandAll,
    setExpandAll,

    // Functions
    loadOrders,
    loadClosedOrders,
  }), [
    instruments, loadingInstruments, selectedInstrument, selectedCategory,
    balance, loadingBalance,
    creditAmount, creditBalance, creditAccount,
    freeMargin, margin, usedCredit, creditEnabled, leverageEnabled, disabledMarkets,
    orders, loadingOrders, netAmount, netPL, netPLPct, byInstrument,
    closedOrders, loadingClosedOrders, totalClosedPL, closedOrdersTotal,
    showOrderPanel, showSellPanel, showTradesPanel, showPortfolioPanel, showProfilePanel,
    quantity, buyWhenPrice, buyWhenPriceValue, stopLoss, stopLossValue,
    takeProfit, takeProfitValue, leverage, showAdvancedOrders,
    sellOrderId, sellQuantity, sellPreview, loadingSellPreview,
    portfolioTab, expandedInstruments, expandAll,
    loadOrders, loadClosedOrders,
  ]);
  
  return (
    <TradingContext.Provider value={value}>
      {children}
    </TradingContext.Provider>
  );
};
