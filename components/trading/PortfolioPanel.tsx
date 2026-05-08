import React, { useState, useRef, useCallback } from 'react';
import { ChevronRight, Plus, X, Pencil, FileDown, Share2 } from 'lucide-react';
import { toPng } from 'html-to-image';
import { translations, TradingTranslations } from '../../translations';
import { Language } from '../../App';
import { useTradingContext } from '../../contexts/TradingContext';
import { getServerUrl } from '../../config';
import { toast } from 'sonner';
import { ShareTradeCard } from './ShareTradeCard';
import { ConfirmDialog } from './ConfirmDialog';
import { Skeleton } from '../ui/skeleton';
import { InstrumentLogo } from './InstrumentLogo';

interface PortfolioPanelProps {
  language: Language;
  onNewTrade: (instrument: string) => void;
  onSellClick: (orderId: number, quantity: number, instrumentSymbol?: string) => void;
}

export const PortfolioPanel: React.FC<PortfolioPanelProps> = ({
  language,
  onNewTrade,
  onSellClick
}) => {
  const t: TradingTranslations = translations[language]?.trading || translations['en'].trading;
  const {
    orders,
    loadingOrders,
    closedOrders,
    loadingClosedOrders,
    instruments,
    portfolioTab,
    setPortfolioTab,
    expandedInstruments,
    setExpandedInstruments,
    expandAll,
    setExpandAll,
    netPL,
    netPLPct,
    byInstrument,
    setBalance,
    loadOrders,
    loadClosedOrders,
    leverageEnabled,
    closedOrdersTotal
  } = useTradingContext();

  const [editSlTpOrderId, setEditSlTpOrderId] = useState<number | null>(null);
  const [editSlTpSl, setEditSlTpSl] = useState('');
  const [editSlTpTp, setEditSlTpTp] = useState('');
  const [portfolioCategoryFilter, setPortfolioCategoryFilter] = useState<string | null>(null);
  const [liquidationAlerts, setLiquidationAlerts] = useState<any[]>([]);
  const [activeAlertsCount, setActiveAlertsCount] = useState(0);
  const [shareOrder, setShareOrder] = useState<any | null>(null);
  const [shareOrderClosed, setShareOrderClosed] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<{ title: string; message: string; danger?: boolean; onConfirm: () => void } | null>(null);
  const shareCardRef = useRef<HTMLDivElement>(null);

  const getCategoryForSymbol = (symbol: string): string | undefined =>
    instruments.find((i) => i.name === symbol)?.category;

  const categoryLabelMap: Record<string, string> = {
    crypto: t.categories?.crypto || 'Crypto',
    cryptocurrency: t.categories?.crypto || 'Crypto',
    forex: t.categories?.currencies || 'Forex',
    stock: t.categories?.shares || 'Shares',
    stocks: t.categories?.shares || 'Shares',
    etf: t.categories?.etfs || 'ETFs',
    commodity: t.categories?.commodity || 'Commodities',
    indices: t.categories?.indices || 'Indices',
    bonds: t.categories?.bonds || 'Bonds',
  };

  const portfolioCategories = React.useMemo(() => {
    const symbols = new Set<string>();
    orders.forEach((o: any) => symbols.add(o.instrument_symbol));
    closedOrders.forEach((o: any) => symbols.add(o.instrument_symbol));
    const cats = new Set<string>();
    symbols.forEach((sym) => {
      const cat = getCategoryForSymbol(sym);
      if (cat) cats.add(cat);
    });
    return Array.from(cats).sort();
  }, [orders, closedOrders, instruments]);

  const loadAlerts = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      if (!token) return;
      const res = await fetch(`${getServerUrl()}/api/alerts`, { headers: { 'Authorization': `Bearer ${token}` } });
      if (!res.ok) return;
      const data = await res.json();
      setLiquidationAlerts(data.alerts || []);
      setActiveAlertsCount(data.active_count ?? 0);
    } catch (_) {}
  };

  React.useEffect(() => {
    if (portfolioTab === 'alerts') loadAlerts();
  }, [portfolioTab]);

  React.useEffect(() => {
    const onReloadAlerts = () => loadAlerts();
    window.addEventListener('reloadAlerts', onReloadAlerts);
    return () => window.removeEventListener('reloadAlerts', onReloadAlerts);
  }, []);

  const doCloseAll = async (instrument: string) => {
    try {
      const serverUrl = getServerUrl();
      const token = localStorage.getItem('auth_token');

      if (!token) {
        toast.error(t.authError, {
          description: t.notAuthorized,
          duration: 4000,
        });
        return;
      }

      const response = await fetch(`${serverUrl}/api/orders/close-all`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      if (!response.ok) {
        const errorMsg = result.error || t.unknownError;
        toast.error(t.orderError, {
          description: errorMsg,
          duration: 5000,
        });
        return;
      }

      if (result.new_balance !== undefined) {
        setBalance(result.new_balance);
      }

      // Уведомления создаются на бэкенде для каждого закрытого ордера
      // Отправляем событие для обновления уведомлений в главном компоненте
      window.dispatchEvent(new CustomEvent('reloadNotifications'));

      loadOrders(true);
      loadClosedOrders();
      loadAlerts();

    } catch (error: any) {
      if (import.meta.env.DEV) console.error('Error closing orders:', error);
      toast.error(t.orderError, {
        description: error.message || t.unknownError,
        duration: 5000,
      });
    }
  };

  const handleCloseAll = (instrument: string) => {
    setConfirmDialog({
      title: t.orders?.closeAllConfirm || 'Close all open orders',
      message: `${instrument}?`,
      danger: true,
      onConfirm: () => { setConfirmDialog(null); doCloseAll(instrument); },
    });
  };

  const doCancelPending = async (orderId: number) => {
    try {
      const serverUrl = getServerUrl();
      const token = localStorage.getItem('auth_token');
      if (!token) {
        toast.error(t.authError, { description: t.notAuthorized, duration: 4000 });
        return;
      }
      const response = await fetch(`${serverUrl}/api/orders/cancel`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_id: orderId }),
      });
      const result = await response.json();
      if (!response.ok) {
        toast.error(t.orderError, { description: result.error || t.unknownError, duration: 5000 });
        return;
      }
      toast.success(t.cancelPendingOrder || 'Order cancelled');
      loadOrders(true);
    } catch (error: any) {
      toast.error(t.orderError, { description: error.message || t.unknownError, duration: 5000 });
    }
  };

  const handleCancelPending = (orderId: number) => {
    setConfirmDialog({
      title: t.closeOrder || 'Cancel this order?',
      message: t.cancelPendingConfirm || 'Are you sure you want to cancel this order?',
      danger: true,
      onConfirm: () => { setConfirmDialog(null); doCancelPending(orderId); },
    });
  };

  const openOrdersAll = orders.filter((o: any) => o.status === 'open');
  const pendingOrdersAll = orders.filter((o: any) => o.status === 'pending');

  const matchesCategory = (symbol: string) =>
    !portfolioCategoryFilter || getCategoryForSymbol(symbol) === portfolioCategoryFilter;

  const openOrders = openOrdersAll.filter((o: any) => matchesCategory(o.instrument_symbol));
  const pendingOrders = pendingOrdersAll.filter((o: any) => matchesCategory(o.instrument_symbol));

  const groupedOrders = openOrders.reduce((acc: any, order: any) => {
    if (!acc[order.instrument_symbol]) {
      acc[order.instrument_symbol] = [];
    }
    acc[order.instrument_symbol].push(order);
    return acc;
  }, {});

  const closedOrdersFiltered =
    !portfolioCategoryFilter
      ? closedOrders
      : closedOrders.filter((o: any) => matchesCategory(o.instrument_symbol));

  return (
    <div className="flex-1 min-h-0 bg-white dark:bg-base border-l border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden">
      <div className="flex border-b border-gray-200 dark:border-gray-700">
        {([
          { id: 'trades' as const, label: t.portfolioTabs.trades, count: orders.length },
          { id: 'orders' as const, label: t.portfolioTabs.orders, count: 0 },
          { id: 'alerts' as const, label: t.portfolioTabs.alerts, count: activeAlertsCount },
          { id: 'closed' as const, label: t.portfolioTabs.closedTrades, count: closedOrders.length }
        ]).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setPortfolioTab(tab.id)}
            className={`relative flex-1 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              portfolioTab === tab.id
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
            {tab.count > 0 && (
              <span className="ml-2 px-1.5 py-0.5 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 text-xs rounded">
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between bg-gray-50 dark:bg-elevated">
        <div className="flex items-center space-x-2">
          <label className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400 cursor-pointer">
            <input
              type="checkbox"
              checked={expandAll}
              onChange={(e) => {
                setExpandAll(e.target.checked);
                if (e.target.checked) {
                  const allInstruments = new Set(orders.map((o: any) => o.instrument_symbol));
                  setExpandedInstruments(allInstruments);
                } else {
                  setExpandedInstruments(new Set());
                }
              }}
              className="w-4 h-4 text-blue-600 rounded"
            />
            <span>{t.expandAll}</span>
          </label>
        </div>
        <div className="flex items-center space-x-4">
          <span className={`text-sm font-semibold ${netPL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {t.netPL} {netPL >= 0 ? '+' : ''}${netPL.toFixed(2)}
            {netPLPct != null && (
              <span className="ml-1 text-xs font-medium opacity-90">
                ({netPLPct >= 0 ? '+' : ''}{netPLPct.toFixed(2)}%)
              </span>
            )}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap">
              {t.categoryInstrumentFilter ?? t.categoryFilter}:
            </span>
            <select
              value={portfolioCategoryFilter ?? ''}
              onChange={(e) => setPortfolioCategoryFilter(e.target.value || null)}
              className="text-sm border border-gray-300 dark:border-gray-600 rounded px-3 py-1.5 bg-white dark:bg-gray-800 text-gray-900 dark:text-white min-w-[140px]"
              title={t.categoryInstrumentFilter ?? t.categoryFilter}
            >
              <option value="">{t.allCategories}</option>
              {portfolioCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {categoryLabelMap[cat] ?? cat}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={async () => {
              const token = localStorage.getItem('auth_token');
              if (!token) {
                toast.error(t.authError, { description: t.notAuthorized, duration: 4000 });
                return;
              }
              try {
                const res = await fetch(`${getServerUrl()}/api/user/trades-statistics/pdf?lang=${language || 'en'}`, {
                  headers: { 'Authorization': `Bearer ${token}` },
                });
                if (!res.ok) {
                  toast.error(t.orderError, { duration: 4000 });
                  return;
                }
                const blob = await res.blob();
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `trades_statistics_${new Date().toISOString().slice(0, 10)}.pdf`;
                a.click();
                URL.revokeObjectURL(url);
                toast.success(t.downloadPdf);
              } catch (e: any) {
                toast.error(e?.message || t.error, { duration: 4000 });
              }
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700"
            title={t.downloadTradesPdf}
          >
            <FileDown className="w-4 h-4" />
            <span className="hidden sm:inline">{t.downloadTradesPdf}</span>
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto">
        {portfolioTab === 'trades' && (
          <div>
            {loadingOrders ? (
              <div className="px-4 py-3 space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3 py-2">
                    <Skeleton className="w-8 h-8 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-1/3" />
                      <Skeleton className="h-3 w-2/3" />
                    </div>
                    <Skeleton className="h-4 w-16" />
                  </div>
                ))}
              </div>
            ) : orders.length === 0 ? (
              <div className="px-4 py-8 text-center text-gray-400 dark:text-gray-500">
                <p>{t.noOpenOrders}</p>
              </div>
            ) : (
              <>
                {pendingOrders.length > 0 && (
                  <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-yellow-50 dark:bg-yellow-900/20">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                        {t.pendingOrdersTitle} ({pendingOrders.length})
                      </span>
                    </div>
                    <div className="space-y-2">
                      {pendingOrders.map((order: any) => (
                        <div key={order.id} className="text-xs text-gray-600 dark:text-gray-400 bg-white dark:bg-surface p-2 rounded border border-yellow-200 dark:border-yellow-700 flex justify-between items-center gap-2">
                          <div className="min-w-0">
                            <div className="flex justify-between items-center">
                              <span className="font-semibold flex items-center gap-1">
                                <InstrumentLogo
                                  symbol={order.instrument_symbol}
                                  category={instruments.find((i) => i.name === order.instrument_symbol)?.category}
                                  className="h-4 w-4"
                                  imgClassName="h-4 w-4 object-cover rounded-full"
                                />
                                {order.instrument_symbol}
                              </span>
                              <span className="text-yellow-600 dark:text-yellow-500">{t.pendingStatus}</span>
                            </div>
                            <div className="mt-1 text-gray-500 dark:text-gray-400">
                              {t.qty}: {order.quantity.toFixed(0)} | {t.buyWhenPrice}: ${order.buy_when_price?.toFixed(2) || 'N/A'}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); handleCancelPending(order.id); }}
                            className="flex-shrink-0 px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded border border-red-200 dark:border-red-700"
                            title={t.cancelPendingOrder || 'Cancel'}
                          >
                            <X className="w-3.5 h-3.5 inline mr-1" />
                            {t.cancelPendingOrder || 'Cancel'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {Object.entries(groupedOrders).map(([instrument, instrumentOrders]: [string, any]) => {
                  const isExpanded = expandedInstruments.has(instrument);
                  const stats = byInstrument[instrument];
                  const instrumentNetAmount = stats ? stats.net_amount : instrumentOrders.reduce((sum: number, o: any) => sum + (Number(o.quantity) || 0), 0);
                  const instrumentNetPL = stats ? stats.net_pl : instrumentOrders.reduce((sum: number, o: any) => sum + (Number(o.pl) || 0), 0);
                  const avgEntryPrice = stats ? stats.avg_entry_price : (instrumentOrders.length ? instrumentOrders.reduce((sum: number, o: any) => sum + parseFloat(String(o.price)), 0) / instrumentOrders.length : 0);
                  const instrumentData = instruments.find(i => i.name === instrument);
                  const dayChange = instrumentData?.changePercent || '0.00%';

                  return (
                    <div key={instrument} className="border-b border-gray-200 dark:border-gray-700">
                      <div
                        className="px-4 py-3 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer flex items-center justify-between"
                        onClick={() => {
                          const newExpanded = new Set(expandedInstruments);
                          if (isExpanded) {
                            newExpanded.delete(instrument);
                          } else {
                            newExpanded.add(instrument);
                          }
                          setExpandedInstruments(newExpanded);
                        }}
                      >
                        <div className="flex items-center space-x-2">
                          <ChevronRight className={`w-4 h-4 text-gray-400 dark:text-gray-500 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                          <InstrumentLogo
                            symbol={instrument}
                            category={instrumentData?.category}
                            className="h-5 w-5"
                            imgClassName="h-5 w-5 object-cover rounded-full"
                          />
                          <span className="font-semibold text-gray-900 dark:text-white">{instrument}</span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onNewTrade(instrument);
                          }}
                          className="px-3 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600 flex items-center space-x-1"
                        >
                          <Plus className="w-3 h-3" />
                          <span>{t.newTrade}</span>
                        </button>
                      </div>

                      <div className="px-4 py-2 bg-gray-50 dark:bg-elevated border-t border-gray-100 dark:border-gray-800 text-sm">
                        <div className="flex items-center space-x-6">
                          <div>
                            <span className="text-gray-600 dark:text-gray-400">{t.netAmount} </span>
                            <span className="font-semibold text-gray-900 dark:text-white">{instrumentNetAmount.toFixed(0)}</span>
                          </div>
                          <div>
                            <span className="text-gray-600 dark:text-gray-400">{t.totalNetPL} </span>
                            <span className={`font-semibold ${instrumentNetPL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {instrumentNetPL >= 0 ? '+' : ''}${instrumentNetPL.toFixed(2)}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-600 dark:text-gray-400">{t.avgEntryPrice} </span>
                            <span className="font-semibold text-gray-900 dark:text-white">${avgEntryPrice.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="px-4 py-2">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 text-xs">
                                <th className="text-left py-2">{t.tableHeaders.amount}</th>
                                {leverageEnabled && <th className="text-left py-2">{t.tableHeaders.leverage || 'Leverage'}</th>}
                                <th className="text-left py-2">{t.tableHeaders.direction}</th>
                                <th className="text-left py-2">{t.tableHeaders.openTime}</th>
                                <th className="text-left py-2">{t.tableHeaders.openPrice}</th>
                                <th className="text-left py-2">{t.tableHeaders.currentPrice}</th>
                                <th className="text-left py-2">{t.tableHeaders.dayChg}</th>
                                <th className="text-left py-2">{t.tableHeaders.pl}</th>
                                <th className="text-left py-2">{t.tableHeaders.stopLoss}</th>
                                <th className="text-left py-2">{t.tableHeaders.takeProfit}</th>
                                <th className="text-right py-2"></th>
                              </tr>
                            </thead>
                            <tbody>
                              {instrumentOrders.map((order: any) => {
                                const orderDate = order.opened_at ? new Date(order.opened_at) : new Date();
                                const formattedDate = `${String(orderDate.getDate()).padStart(2, '0')}/${String(orderDate.getMonth() + 1).padStart(2, '0')}/${orderDate.getFullYear()} ${String(orderDate.getHours()).padStart(2, '0')}:${String(orderDate.getMinutes()).padStart(2, '0')}`;

                                return (
                                  <tr key={order.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800">
                                    <td className="py-2">
                                      <button className="px-2 py-1 bg-blue-500 text-white text-xs rounded font-semibold">
                                        +{(order.quantity ?? 0).toFixed(0)}
                                      </button>
                                    </td>
                                    {leverageEnabled && <td className="py-2 text-gray-700 dark:text-gray-300">{(order.leverage ?? 1)}x</td>}
                                    <td className="py-2 text-gray-700 dark:text-gray-300">{t.bought}</td>
                                    <td className="py-2 text-gray-600 dark:text-gray-400 text-xs">{formattedDate}</td>
                                    <td className="py-2 text-gray-700 dark:text-gray-300">${(order.price ?? 0).toFixed(2)}</td>
                                    <td className="py-2 text-gray-700 dark:text-gray-300">${(order.current_price != null ? parseFloat(String(order.current_price)) : (order.price ?? 0)).toFixed(2)}</td>
                                    <td className={`py-2 ${dayChange.startsWith('-') ? 'text-red-600' : 'text-green-600'}`}>
                                      {dayChange}
                                    </td>
                                    <td className={`py-2 font-semibold ${order.pl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                      {(order.pl ?? 0) >= 0 ? '+' : ''}${(order.pl ?? 0).toFixed(2)}
                                    </td>
                                    <td className="py-2 text-gray-700 dark:text-gray-300 text-xs">
                                      {order.stop_loss != null ? `$${Number(order.stop_loss).toFixed(2)}` : '-'}
                                    </td>
                                    <td className="py-2 text-gray-700 dark:text-gray-300 text-xs">
                                      {order.take_profit != null ? `$${Number(order.take_profit).toFixed(2)}` : '-'}
                                    </td>
                                    <td className="py-2">
                                      <div className="flex items-center justify-end gap-1">
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setShareOrder(order);
                                            setShareOrderClosed(false);
                                          }}
                                          className="p-1 text-gray-500 dark:text-gray-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/30 rounded"
                                          title={t.shareTrade}
                                          aria-label={t.shareTrade}
                                        >
                                          <Share2 className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setEditSlTpOrderId(order.id);
                                            setEditSlTpSl(order.stop_loss != null ? String(order.stop_loss) : '');
                                            setEditSlTpTp(order.take_profit != null ? String(order.take_profit) : '');
                                          }}
                                          className="p-1 text-gray-500 dark:text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded"
                                          title={t.editSlTp}
                                          aria-label={t.editSlTp}
                                        >
                                          <Pencil className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            onSellClick(order.id, Math.min(order.quantity, 1), order.instrument_symbol);
                                          }}
                                          className="px-3 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600 font-medium"
                                        >
                                          {t.sell}
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">{t.plNote}</p>
                          <div className="mt-2 flex justify-end">
                            <button
                              onClick={() => handleCloseAll(instrument)}
                              className="px-3 py-1 text-xs text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
                            >
                              {t.closeAll}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </>
            )}
          </div>
        )}

        {portfolioTab === 'closed' && (
          <div className="px-4 py-2">
            {loadingClosedOrders && closedOrders.length === 0 ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="py-3 px-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <div className="space-y-1.5">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-3 w-32" />
                      </div>
                      <Skeleton className="h-5 w-16" />
                    </div>
                    <div className="flex gap-4">
                      <Skeleton className="h-3 w-20" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </div>
                ))}
              </div>
            ) : closedOrdersFiltered.length === 0 ? (
              <div className="px-4 py-8 text-center text-gray-400 dark:text-gray-500">
                <p>{t.noClosedTrades}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {closedOrdersFiltered.map((order) => {
                  const closedDate = order.closed_at ? new Date(order.closed_at) : null;
                  const openedDate = order.opened_at ? new Date(order.opened_at) : null;
                  const typeLabel = (order.order_type || '').toLowerCase() === 'sell' ? (t.sell || 'Sell') : (t.bought || t.buy || 'Buy');
                  const qty = Number(order.quantity ?? order.qty) || 1;
                  const entryPrice = Number(order.entry_price ?? order.price) || 0;
                  const pl = order.pl != null ? Number(order.pl) : 0;
                  const closePrice = order.close_price != null ? Number(order.close_price) : (order.price != null ? Number(order.price) : (qty ? entryPrice + pl / qty : entryPrice));
                  return (
                    <div key={order.id} className="py-3 px-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50/50 dark:bg-elevated/50">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <div className="font-semibold text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
                            <InstrumentLogo
                              symbol={order.instrument_symbol}
                              category={instruments.find((i) => i.name === order.instrument_symbol)?.category}
                              className="h-5 w-5"
                              imgClassName="h-5 w-5 object-cover rounded-full"
                            />
                            {order.instrument_symbol}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {t.orderId ?? 'ID'}: {order.id}
                            {closedDate && ` · ${closedDate.toLocaleDateString()} ${closedDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setShareOrder(order);
                              setShareOrderClosed(true);
                            }}
                            className="p-1.5 text-gray-500 dark:text-gray-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/30 rounded border border-transparent hover:border-green-200 dark:hover:border-green-700"
                            title={t.shareTrade}
                          >
                            <Share2 className="w-4 h-4" />
                          </button>
                          <div className={`text-sm font-semibold ${order.pl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {order.pl >= 0 ? '+' : ''}${order.pl != null ? Number(order.pl).toFixed(2) : '0.00'}
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-1 text-xs text-gray-600 dark:text-gray-400">
                        <span><span className="text-gray-500 dark:text-gray-400">{t.orderType ?? 'Type'}:</span> {typeLabel}</span>
                        {openedDate && (
                          <span><span className="text-gray-500 dark:text-gray-400">{t.openedAt ?? 'Opened'}:</span> {openedDate.toLocaleDateString()} {openedDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        )}
                        <span><span className="text-gray-500 dark:text-gray-400">{t.entryPrice ?? 'Entry'}:</span> ${entryPrice.toFixed(2)}</span>
                        <span><span className="text-gray-500 dark:text-gray-400">{t.closePrice}:</span> ${closePrice.toFixed(2)}</span>
                        <span><span className="text-gray-500 dark:text-gray-400">{t.qty}:</span> {qty.toFixed(0)}</span>
                        <span><span className="text-gray-500 dark:text-gray-400">{t.statusLabel}:</span> {order.status === 'cancelled' ? (t.orders?.cancel || t.cancelPendingOrder) : (t.closedAt || t.orders?.closedAt)}</span>
                      </div>
                      {(order.trade_date != null || order.settle_date != null || order.exchange != null || order.commission != null || order.fees != null || order.exec_id != null) && (
                        <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700 grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
                          {order.trade_date != null && <span><span className="text-gray-400 dark:text-gray-500">{t.tradeDate}:</span> {String(order.trade_date)}</span>}
                          {order.settle_date != null && <span><span className="text-gray-400 dark:text-gray-500">{t.settleDate}:</span> {String(order.settle_date)}</span>}
                          {order.exchange != null && <span><span className="text-gray-400 dark:text-gray-500">{t.exchangeLabel}:</span> {String(order.exchange)}</span>}
                          {order.commission != null && <span><span className="text-gray-400 dark:text-gray-500">{t.commissionLabel}:</span> ${Number(order.commission).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>}
                          {order.fees != null && <span><span className="text-gray-400 dark:text-gray-500">{t.feesLabel}:</span> ${Number(order.fees).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>}
                          {order.exec_id != null && <span><span className="text-gray-400 dark:text-gray-500">{t.execId}:</span> {String(order.exec_id)}</span>}
                        </div>
                      )}
                    </div>
                  );
                })}
                {closedOrders.length < closedOrdersTotal && (
                  <button
                    onClick={() => loadClosedOrders(true)}
                    disabled={loadingClosedOrders}
                    className="w-full py-2 text-sm text-blue-600 dark:text-blue-400 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50"
                  >
                    {loadingClosedOrders ? t.loading : `↓ ${closedOrders.length} / ${closedOrdersTotal}`}
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {portfolioTab === 'orders' && (
          <div className="px-4 py-8 text-center text-gray-400 dark:text-gray-500">
            <p>{t.comingSoon}</p>
          </div>
        )}

        {portfolioTab === 'alerts' && (
          <div className="px-4 py-4">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">{t.liquidationAlertsDesc ?? 'Trades close to liquidation are displayed here.'}</p>
            {liquidationAlerts.length === 0 ? (
              <div className="py-8 text-center text-gray-400 dark:text-gray-500">
                <p>{t.noAlerts ?? 'No alerts'}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {liquidationAlerts.map((alert: any) => (
                  <div
                    key={alert.id}
                    className={`rounded-lg border p-3 text-sm ${
                      alert.active ? 'border-amber-400 bg-amber-50 dark:border-amber-600 dark:bg-amber-900/20' : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-elevated'
                    }`}
                  >
                    <div className={`font-medium ${alert.active ? 'text-amber-800 dark:text-amber-400' : 'text-gray-600 dark:text-gray-400'}`}>
                      {alert.active ? (t.liquidationRisk ?? 'Liquidation risk') : (t.liquidationRiskResolved ?? 'Risk resolved')}
                    </div>
                    {alert.message && <p className="mt-1 text-gray-600 dark:text-gray-400">{alert.message}</p>}
                    <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                      {t.freeMargin ?? 'Free Margin'}: ${Number(alert.free_margin).toFixed(2)} · {t.margin ?? 'Margin'}: ${Number(alert.margin).toFixed(2)}
                    </div>
                    {alert.resolved_at && (
                      <div className="mt-1 text-xs text-gray-400 dark:text-gray-500">{t.resolvedAt ?? 'Resolved'}: {new Date(alert.resolved_at).toLocaleString()}</div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {shareOrder != null && (
        <div className="tt-modal-backdrop tt-modal-backdrop--bottom-sheet" onClick={() => setShareOrder(null)} role="dialog" aria-modal="true" aria-labelledby="share-trade-title">
          <div className="tt-modal-panel tt-modal-panel--bottom-sheet tt-modal-panel--md tt-modal-panel--share flex flex-col gap-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between w-full gap-2">
              <h3 id="share-trade-title" className="tt-order-dialog-title mb-0">{t.shareTrade}</h3>
              <button type="button" onClick={() => setShareOrder(null)} className="tt-order-panel-close shrink-0" aria-label="Close">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex justify-center w-full" ref={shareCardRef}>
              <ShareTradeCard order={shareOrder} isClosed={shareOrderClosed} />
            </div>
            <div className="w-full">
              <button
                type="button"
                onClick={async () => {
                  const node = shareCardRef.current;
                  if (!node) {
                    toast.error(t.preparingCard);
                    return;
                  }
                  try {
                    await new Promise(r => requestAnimationFrame(r));
                    const dataUrl = await toPng(node, { pixelRatio: 2, cacheBust: true });
                    const a = document.createElement('a');
                    a.href = dataUrl;
                    a.download = `trade_${shareOrder.instrument_symbol}_${shareOrderClosed ? 'closed' : 'open'}_${Date.now()}.png`;
                    a.click();
                    toast.success(t.imageDownloaded);
                  } catch (e: any) {
                    toast.error(e?.message || t.error);
                  }
                }}
                className="tt-order-dialog-confirm w-full flex items-center justify-center gap-2 !flex-none"
              >
                <FileDown className="w-4 h-4 shrink-0" />
                {t.downloadImage}
              </button>
            </div>
          </div>
        </div>
      )}

      {editSlTpOrderId != null && (
        <div className="tt-modal-backdrop tt-modal-backdrop--bottom-sheet" onClick={() => setEditSlTpOrderId(null)} role="dialog" aria-modal="true" aria-labelledby="edit-sltp-title">
          <div className="tt-modal-panel tt-modal-panel--bottom-sheet" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between w-full gap-2 mb-4">
              <h3 id="edit-sltp-title" className="tt-order-dialog-title mb-0">{t.editSlTp}</h3>
              <button type="button" onClick={() => setEditSlTpOrderId(null)} className="tt-order-panel-close shrink-0" aria-label="Close">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="tt-order-panel-label mb-1.5" htmlFor="portfolio-edit-sl">{t.tableHeaders?.stopLoss ?? t.stopLoss}</label>
                <input
                  id="portfolio-edit-sl"
                  type="number"
                  step="0.01"
                  value={editSlTpSl}
                  onChange={e => setEditSlTpSl(e.target.value)}
                  placeholder="—"
                  className="tt-order-panel-field w-full"
                />
              </div>
              <div>
                <label className="tt-order-panel-label mb-1.5" htmlFor="portfolio-edit-tp">{t.tableHeaders?.takeProfit ?? t.takeProfit}</label>
                <input
                  id="portfolio-edit-tp"
                  type="number"
                  step="0.01"
                  value={editSlTpTp}
                  onChange={e => setEditSlTpTp(e.target.value)}
                  placeholder="—"
                  className="tt-order-panel-field w-full"
                />
              </div>
            </div>
            <div className="tt-order-dialog-actions">
              <button
                type="button"
                onClick={() => setEditSlTpOrderId(null)}
                className="tt-order-dialog-cancel"
              >
                {t.orders?.cancel || t.cancelPendingOrder}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const token = localStorage.getItem('auth_token');
                  if (!token) {
                    toast.error(t.authError, { duration: 4000 });
                    return;
                  }
                  const body: { stop_loss?: number | null; take_profit?: number | null } = {};
                  if (editSlTpSl.trim() !== '') {
                    const v = parseFloat(editSlTpSl.replace(',', '.'));
                    if (!isNaN(v)) body.stop_loss = v;
                  } else {
                    body.stop_loss = null;
                  }
                  if (editSlTpTp.trim() !== '') {
                    const v = parseFloat(editSlTpTp.replace(',', '.'));
                    if (!isNaN(v)) body.take_profit = v;
                  } else {
                    body.take_profit = null;
                  }
                  if (Object.keys(body).length === 0) {
                    toast.error(t.specifyAtLeastOne, { duration: 3000 });
                    return;
                  }
                  try {
                    const res = await fetch(`${getServerUrl()}/api/orders/${editSlTpOrderId}/update-sl-tp`, {
                      method: 'POST',
                      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                      body: JSON.stringify(body),
                    });
                    const result = await res.json();
                    if (!res.ok) {
                      toast.error(result.error || t.saveError, { duration: 5000 });
                      return;
                    }
                    toast.success(t.slTpUpdated);
                    setEditSlTpOrderId(null);
                    if (typeof loadOrders === 'function') loadOrders(true);
                  } catch (e: any) {
                    toast.error(e?.message || t.error, { duration: 5000 });
                  }
                }}
                className="tt-order-dialog-confirm"
              >
                {t.save}
              </button>
            </div>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={!!confirmDialog}
        title={confirmDialog?.title || ''}
        message={confirmDialog?.message || ''}
        danger={confirmDialog?.danger}
        confirmLabel={t.confirm || 'Confirm'}
        cancelLabel={t.cancel || 'Cancel'}
        onConfirm={() => confirmDialog?.onConfirm()}
        onCancel={() => setConfirmDialog(null)}
      />
    </div>
  );
};
