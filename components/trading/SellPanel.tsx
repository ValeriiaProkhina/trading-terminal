import React from 'react';
import { X } from 'lucide-react';
import { translations } from '../../translations';
import { Language } from '../../App';
import { useTradingContext } from '../../contexts/TradingContext';
import { getServerUrl } from '../../config';
import { toast } from 'sonner';
import { InstrumentLogo } from './InstrumentLogo';
import { TradingQuantityStepRow } from './TradingQuantityStepRow';
import {
  clampQuantityOnBlur,
  decimalPlacesFromMinQuantity,
  formatQuantityStringFromNumber,
  quantityStep,
  quantityStringToFloat,
  quantityStringToFloatForCalc,
  roundToQuantityDecimals,
} from '../../utils/trading/quantityInput';

interface SellPanelProps {
  language: Language;
  onClose: () => void;
}

export const SellPanel: React.FC<SellPanelProps> = ({ language, onClose }) => {
  const t = translations[language]?.trading || translations['en'].trading;
  const {
    instruments,
    orders,
    sellOrderId,
    sellQuantity,
    setSellQuantity,
    setSellOrderId,
    setShowSellPanel,
    setBalance,
    loadOrders,
    loadClosedOrders,
    sellPreview,
    loadingSellPreview,
  } = useTradingContext();

  if (!sellOrderId) return null;

  const orderToSell = orders.find((o: any) => o.id === sellOrderId);
  if (!orderToSell) return null;
  const sellCategory = instruments.find((i) => i.name === orderToSell.instrument_symbol)?.category;

  const instrumentData = instruments.find(i => i.name === orderToSell.instrument_symbol);
  const priceFromInstrument = instrumentData ? parseFloat(instrumentData.sellPrice) : NaN;
  const currentPrice = Number.isFinite(priceFromInstrument) ? priceFromInstrument : (orderToSell.current_price ?? orderToSell.price ?? NaN);
  const hasPrice = Number.isFinite(currentPrice);
  const currentPriceStr = hasPrice ? `$${currentPrice.toFixed(2)}` : '—';
  const maxQuantity = Number(orderToSell.quantity) || 0;
  const sellMinQty = quantityStep(instrumentData?.minQuantity ?? 1);
  const decimals = decimalPlacesFromMinQuantity(sellMinQty);
  const qtyCalc = quantityStringToFloatForCalc(sellQuantity);

  const entryPriceNum = typeof orderToSell.price === 'number' ? orderToSell.price : parseFloat(String(orderToSell.price || 0));
  const estimatedPlLocal = Number.isFinite(currentPrice) && Number.isFinite(entryPriceNum)
    ? (currentPrice - entryPriceNum) * qtyCalc
    : null;
  const estimatedPlPctLocal = Number.isFinite(entryPriceNum) && entryPriceNum !== 0 && estimatedPlLocal != null && qtyCalc > 0
    ? (estimatedPlLocal / (entryPriceNum * qtyCalc)) * 100
    : null;
  const displayPl = estimatedPlLocal != null ? estimatedPlLocal : (sellPreview?.estimated_pl ?? null);
  const displayPlPct = estimatedPlPctLocal != null ? estimatedPlPctLocal : (sellPreview?.estimated_pl_pct ?? null);

  const handleSell = async () => {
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

      const qtyNum = quantityStringToFloat(sellQuantity);
      if (!Number.isFinite(qtyNum)) {
        toast.error(t.orderError, {
          description: t.unknownError,
          duration: 5000,
        });
        return;
      }

      const response = await fetch(`${serverUrl}/api/orders/${sellOrderId}/sell`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          quantity: qtyNum
        }),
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

      window.dispatchEvent(new CustomEvent('reloadNotifications'));

      setShowSellPanel(false);
      setSellOrderId(null);
      setSellQuantity('1');

      loadOrders(true);
      loadClosedOrders();
      window.dispatchEvent(new CustomEvent('reloadAlerts'));

    } catch (error: any) {
      if (import.meta.env.DEV) console.error('Error selling order:', error);
      toast.error(t.orderError, {
        description: error.message || t.unknownError,
        duration: 5000,
      });
    }
  };

  const maxQtyStr = formatQuantityStringFromNumber(maxQuantity, decimals);

  return (
    <div className="w-96 bg-white dark:bg-base border-l border-gray-200 dark:border-gray-700 flex flex-col h-dvh overflow-y-auto">
      <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <InstrumentLogo
            symbol={orderToSell.instrument_symbol}
            category={sellCategory}
            letterBadgeVariant="marketList"
            className="h-8 w-8"
            imgClassName="h-8 w-8 object-cover rounded-full"
          />
          <div>
            <div className="font-semibold text-gray-900 dark:text-white">{orderToSell.instrument_symbol}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">{t.sell}</div>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-4">
        <button
          className="w-full py-3 px-4 rounded-lg font-semibold transition-colors bg-red-50 dark:bg-red-900/20 text-red-600 border-2 border-red-500"
        >
          {t.sell}
          <div className="text-lg mt-1 text-red-600">{currentPriceStr}</div>
        </button>
      </div>

      <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            {t.quantity}
          </label>
          {Math.abs(sellMinQty - 1) > 1e-9 && (
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {t.minQuantityLabel || 'Min:'} {sellMinQty}
            </span>
          )}
        </div>
        <TradingQuantityStepRow
          value={sellQuantity}
          onChange={setSellQuantity}
          minQuantity={sellMinQty}
          maxQuantity={maxQuantity}
          minusButtonClassName="w-8 h-8 flex items-center justify-center border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
          plusButtonClassName="w-8 h-8 flex items-center justify-center border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
          inputClassName="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded text-center bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
        />
        <div className="flex flex-wrap gap-2 mt-2">
          {maxQuantity > sellMinQty && [0.25, 0.5, 0.75].map((pct) => {
            const raw = Math.max(sellMinQty, Math.min(maxQuantity, maxQuantity * pct));
            const q = roundToQuantityDecimals(raw, decimals);
            const str = formatQuantityStringFromNumber(Math.min(maxQuantity, Math.max(sellMinQty, q)), decimals);
            return (
              <button
                key={pct}
                type="button"
                onClick={() => setSellQuantity(str)}
                className="flex-1 min-w-[4rem] py-1.5 px-2 text-xs rounded border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
              >
                {Math.round(pct * 100)}%
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setSellQuantity(maxQtyStr)}
            className="flex-1 min-w-[4rem] py-1.5 px-2 text-xs rounded border border-gray-300 dark:border-gray-600 font-medium hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
          >
            {t.quickQtyMax || 'Max'}
          </button>
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          Max: {maxQtyStr}
        </div>
      </div>

      <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700 space-y-3">
        <div className="flex justify-between">
          <span className="text-sm text-gray-600 dark:text-gray-400">{t.value}</span>
          <span className="text-sm font-semibold text-gray-900 dark:text-white">
            {hasPrice ? `$${(currentPrice * qtyCalc).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '—'}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-sm text-gray-600 dark:text-gray-400">{t.tableHeaders.openPrice}:</span>
          <span className="text-sm font-semibold text-gray-900 dark:text-white">
            ${(orderToSell.price ?? 0).toFixed(2)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-sm text-gray-600 dark:text-gray-400">{t.tableHeaders.estimatedPL}:</span>
          <span className={`text-sm font-semibold ${displayPl != null ? (displayPl >= 0 ? 'text-green-600' : 'text-red-600') : 'text-gray-500 dark:text-gray-400'}`}>
            {displayPl != null
              ? `${displayPl >= 0 ? '+' : ''}$${displayPl.toFixed(2)}`
              + (displayPlPct != null ? ` (${displayPlPct >= 0 ? '+' : ''}${displayPlPct.toFixed(2)}%)` : '')
              : (loadingSellPreview ? '…' : '—')}
          </span>
        </div>
      </div>

      <div className="px-4 py-4 border-t border-gray-200 dark:border-gray-700 mt-auto">
        <button
          onClick={handleSell}
          className="w-full py-3 px-4 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition-colors"
        >
          {t.sell} {clampQuantityOnBlur(sellQuantity, sellMinQty, maxQuantity, decimals)}
        </button>
      </div>
    </div>
  );
};
