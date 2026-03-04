import React, { useState } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { translations } from '../../translations';
import { Language } from '../../App';
import { useTradingContext } from '../../contexts/TradingContext';
import { getServerUrl } from '../../config';
import { toast } from 'sonner';
import { ConfirmDialog } from './ConfirmDialog';

interface TradesPanelProps {
  language: Language;
  onClose: () => void;
}

export const TradesPanel: React.FC<TradesPanelProps> = ({ language, onClose }) => {
  const t = translations[language]?.trading || translations['en'].trading;
  const {
    orders,
    loadingOrders,
    netAmount,
    netPL,
    netPLPct,
    setBalance,
    loadOrders,
    loadClosedOrders
  } = useTradingContext();

  const [confirmDialog, setConfirmDialog] = useState<{ onConfirm: () => void } | null>(null);

  const doCloseOrder = async (orderId: number) => {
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
      
      const response = await fetch(`${serverUrl}/api/orders/${orderId}/close`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        const errorMsg = result.error || 'Unknown error';
        toast.error(t.orderError, {
          description: errorMsg,
          duration: 5000,
        });
        return;
      }
      
      if (result.new_balance !== undefined) {
        setBalance(result.new_balance);
      }
      
      // Уведомление создается на бэкенде
      // Отправляем событие для обновления уведомлений в главном компоненте
      window.dispatchEvent(new CustomEvent('reloadNotifications'));
      
      loadOrders(true);
      loadClosedOrders();
      window.dispatchEvent(new CustomEvent('reloadAlerts'));
      
    } catch (error: any) {
      if (import.meta.env.DEV) console.error('Error closing order:', error);
      toast.error(t.orderError, {
        description: error.message || t.unknownError,
        duration: 5000,
      });
    }
  };

  const handleCloseOrder = (orderId: number) => {
    setConfirmDialog({
      onConfirm: () => { setConfirmDialog(null); doCloseOrder(orderId); },
    });
  };

  return (
    <div className="w-96 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 flex flex-col h-screen overflow-y-auto">
      <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <button
            onClick={onClose}
            className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 mr-2"
            aria-label="Go back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="font-bold text-lg text-gray-900 dark:text-white">{t.sidebar.trades}</h2>
        </div>
      </div>

      <div className="px-4 py-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">{t.netAmount}</span>
          <span className={`text-sm font-semibold ${netAmount >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
            {netAmount >= 0 ? '+' : ''}{netAmount.toFixed(0)}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600 dark:text-gray-400">{t.netPL}</span>
          <span className={`text-sm font-semibold ${netPL >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
            {netPL >= 0 ? '+' : ''}${netPL.toFixed(2)}
            {netPLPct != null && (
              <span className="ml-1 text-xs font-medium opacity-90">
                ({netPLPct >= 0 ? '+' : ''}{netPLPct.toFixed(2)}%)
              </span>
            )}
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loadingOrders ? (
          <div className="px-4 py-8 text-center text-gray-400 dark:text-gray-500">
            <p>{t.loading}</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="px-4 py-8 text-center text-gray-400 dark:text-gray-500">
            <p>{t.noOpenOrders}</p>
          </div>
        ) : (
          <div className="px-4 py-2">
            <div className="grid grid-cols-12 gap-2 text-xs text-gray-500 dark:text-gray-400 font-medium mb-2 pb-2 border-b border-gray-200 dark:border-gray-700">
              <div className="col-span-3">{t.tableHeaders?.amount || 'Amount'}</div>
              <div className="col-span-4">{t.price}</div>
              <div className="col-span-4">{t.netPL}</div>
              <div className="col-span-1"></div>
            </div>
            
            {orders.filter((o: any) => o.status === 'pending').length > 0 && (
              <div className="mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
                <div className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-2">{t.pendingOrdersTitle}</div>
                {orders.filter((o: any) => o.status === 'pending').map((order: any) => (
                  <div key={order.id} className="mb-2 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded text-xs">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold">{order.instrument_symbol}</span>
                      <span className="text-yellow-600 dark:text-yellow-400">{t.pendingStatus}</span>
                    </div>
                    <div className="text-gray-600 dark:text-gray-400 mt-1">
                      {t.qty} {order.quantity.toFixed(0)} | {t.buyWhenPrice}: ${order.buy_when_price?.toFixed(2) || 'N/A'}
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {orders.filter((o: any) => o.status === 'open').map((order) => (
              <div key={order.id} className="grid grid-cols-12 gap-2 items-center py-2 border-b border-gray-100 dark:border-gray-800">
                <div className="col-span-3">
                  <button className="px-2 py-1 bg-blue-500 text-white text-xs rounded font-semibold">
                    +{(order.quantity ?? 0).toFixed(0)}
                  </button>
                </div>
                <div className="col-span-4 text-sm text-gray-700 dark:text-gray-300">
                  ${(order.price ?? 0).toFixed(2)}
                </div>
                <div className={`col-span-4 text-sm font-semibold ${order.pl >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                  {(order.pl ?? 0) >= 0 ? '+' : ''}${(order.pl ?? 0).toFixed(2)}
                </div>
                <div className="col-span-1 flex justify-end">
                  <button
                    onClick={() => handleCloseOrder(order.id)}
                    className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 flex items-center justify-center text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                    aria-label="Close order"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <ConfirmDialog
        open={!!confirmDialog}
        title={t.closeOrder || 'Close order'}
        message={t.cancelPendingConfirm || 'Are you sure you want to close this order?'}
        danger
        confirmLabel={t.confirm || 'Confirm'}
        cancelLabel={t.cancel || 'Cancel'}
        onConfirm={() => confirmDialog?.onConfirm()}
        onCancel={() => setConfirmDialog(null)}
      />
    </div>
  );
};
