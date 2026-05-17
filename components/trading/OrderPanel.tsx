import React from 'react';
import { X, ChevronUp, ChevronDown } from 'lucide-react';
import { translations } from '../../translations';
import { Language } from '../../App';
import { useTradingContext } from '../../contexts/TradingContext';
import { getServerUrl } from '../../config';
import { toast } from 'sonner';
import { InstrumentLogo } from './InstrumentLogo';
import { TradingQuantityStepRow } from './TradingQuantityStepRow';
import {
  quantityStep,
  quantityStringToFloat,
  quantityStringToFloatForCalc,
} from '../../utils/trading/quantityInput';

interface OrderPanelProps {
  language: Language;
  onClose: () => void;
}

const BUY_QUANTITY_MAX = 999_999;

export const OrderPanel: React.FC<OrderPanelProps> = ({ language, onClose }) => {
  const t = translations[language]?.trading || translations['en'].trading;
  const {
    instruments,
    selectedInstrument,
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
    setBalance,
    setShowOrderPanel,
    loadOrders
  } = useTradingContext();

  const selectedData = selectedInstrument
    ? instruments.find(i => i.name === selectedInstrument) || instruments[0] || null
    : instruments[0] || null;

  if (!selectedData) return null;

  const minQty = quantityStep(selectedData.minQuantity ?? 1);
  const qtyCalc = quantityStringToFloatForCalc(quantity);

  const handlePlaceOrder = async () => {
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

      const orderPrice = buyWhenPrice && buyWhenPriceValue
        ? parseFloat(buyWhenPriceValue)
        : parseFloat(selectedData.buyPrice);
      if (!Number.isFinite(orderPrice)) {
        toast.error(t.waitForPrice);
        return;
      }

      const qtyNum = quantityStringToFloat(quantity);
      if (!Number.isFinite(qtyNum)) {
        toast.error(t.waitForPrice);
        return;
      }

      const orderData = {
        instrument: selectedData.name,
        quantity: qtyNum,
        price: orderPrice,
        leverage: leverage,
        buy_when_price: buyWhenPrice && buyWhenPriceValue ? buyWhenPriceValue : null,
        stop_loss: stopLoss && stopLossValue ? stopLossValue : null,
        take_profit: takeProfit && takeProfitValue ? takeProfitValue : null,
      };

      const response = await fetch(`${serverUrl}/api/orders`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      const result = await response.json();

      if (!response.ok) {
        const errorMsg = result.error || t.unknownError;
        if (errorMsg.includes('Insufficient') || errorMsg.includes('Недостаточно') || errorMsg.includes('Niewystarczaj') || errorMsg.includes('insuficiente')) {
          const match = errorMsg.match(/[\$€]?([\d,.]+).*[\$€]?([\d,.]+)/);
          if (match) {
            toast.error(t.insufficientFreeMargin, {
              description: `${t.requiredLabel} $${match[1]}\n${t.availableLabel} $${match[2]}`,
              duration: 5000,
            });
          } else {
            toast.error(t.insufficientBalance, {
              description: errorMsg,
              duration: 5000,
            });
          }
        } else {
          toast.error(t.orderError, {
            description: errorMsg,
            duration: 5000,
          });
        }
        return;
      }

      if (result.balance !== undefined) {
        setBalance(result.balance);
      }

      loadOrders(false);

      const orderValue = result.order.price * result.order.quantity;
      let message = `${t.orderPlaced}\n${t.instrument} ${result.order.instrument_symbol}\n${t.quantity} ${result.order.quantity}\n${t.price} $${result.order.price.toFixed(2)}\n${t.value} $${orderValue.toFixed(2)}`;
      if (result.order.buy_when_price) {
        message += `\n${t.buyWhenPrice}: $${result.order.buy_when_price.toFixed(2)}`;
      }
      if (result.order.stop_loss) {
        message += `\n${t.stopLoss}: $${result.order.stop_loss.toFixed(2)}`;
      }
      window.dispatchEvent(new CustomEvent('reloadNotifications'));

      setShowOrderPanel(false);
      setQuantity('4');
      setLeverage(1);
      setBuyWhenPrice(false);
      setBuyWhenPriceValue('');
      setStopLoss(false);
      setStopLossValue('');
      setTakeProfit(false);
      setTakeProfitValue('');

    } catch (error: any) {
      if (import.meta.env.DEV) console.error('Error placing order:', error);
      toast.error(t.orderError, {
        description: error.message || t.unknownError,
        duration: 5000,
      });
    }
  };

  return (
    <div className="w-96 bg-white dark:bg-base border-l border-gray-200 dark:border-gray-700 flex flex-col h-dvh overflow-y-auto">
      <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <InstrumentLogo
            symbol={selectedData.name}
            category={selectedData.category}
            letterBadgeVariant="marketList"
            className="h-8 w-8"
            imgClassName="h-8 w-8 object-cover rounded-full"
          />
          <div>
            <div className="font-semibold text-gray-900 dark:text-white">{selectedData.name}</div>
            <div className="text-sm text-red-600">{selectedData.change}</div>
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
          className="w-full py-3 px-4 rounded-lg font-semibold transition-colors bg-blue-50 text-blue-600 border-2 border-blue-500"
        >
          {t.buy}
          <div className="text-lg mt-1 text-blue-600">{selectedData.buyPrice}</div>
        </button>
      </div>

      <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            {t.quantity}
          </label>
          {Math.abs(minQty - 1) > 1e-9 && (
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {t.minQuantityLabel || 'Min:'} {minQty}
            </span>
          )}
        </div>
        <TradingQuantityStepRow
          value={quantity}
          onChange={setQuantity}
          minQuantity={minQty}
          maxQuantity={BUY_QUANTITY_MAX}
          minusButtonClassName="w-8 h-8 flex items-center justify-center border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
          plusButtonClassName="w-8 h-8 flex items-center justify-center border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
          inputClassName="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded text-center bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
        />
      </div>

      <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700 transition-none">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {t.leverage || 'Leverage'}
        </label>
        <select
          value={leverage}
          onChange={(e) => setLeverage(Number(e.target.value))}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 transition-none bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
        >
          {[1, 2, 5, 10, 20, 50].map((x) => (
            <option key={x} value={x}>{x}x</option>
          ))}
        </select>
      </div>

      <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700 space-y-3 transition-[opacity,height] duration-75 ease-out">
        <div className="flex justify-between">
          <span className="text-sm text-gray-600 dark:text-gray-400">{t.value}</span>
          <span className="text-sm font-semibold text-gray-900 dark:text-white tabular-nums">
            {Number.isFinite(parseFloat(selectedData.buyPrice))
              ? `$${(parseFloat(selectedData.buyPrice) * qtyCalc).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
              : '—'}
          </span>
        </div>
        {leverage > 1 && (
          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 tabular-nums">
            <span>{t.marginWithLeverage} ({leverage}x)</span>
            <span>{Number.isFinite(parseFloat(selectedData.buyPrice)) ? `$${((parseFloat(selectedData.buyPrice) * qtyCalc) / leverage).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '—'}</span>
          </div>
        )}
      </div>

      <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={() => setShowAdvancedOrders(!showAdvancedOrders)}
          className="w-full flex items-center justify-between text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
        >
          <span>{t.advancedOrders}</span>
          {showAdvancedOrders ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        {showAdvancedOrders && (
          <div className="mt-3 space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">{t.buyWhenPrice}</span>
                <button
                  onClick={() => setBuyWhenPrice(!buyWhenPrice)}
                  className={`w-11 h-6 rounded-full transition-colors ${
                    buyWhenPrice ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <span className={`block w-4 h-4 bg-white rounded-full transform transition-transform ${buyWhenPrice ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
              {buyWhenPrice && (
                <div className="pl-2">
                  <input
                    type="number"
                    value={buyWhenPriceValue}
                    onChange={(e) => setBuyWhenPriceValue(e.target.value)}
                    placeholder={t.enterPrice}
                    step="any"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  />
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">{t.stopLoss}</span>
                <button
                  onClick={() => setStopLoss(!stopLoss)}
                  className={`w-11 h-6 rounded-full transition-colors ${
                    stopLoss ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <span className={`block w-4 h-4 bg-white rounded-full transform transition-transform ${stopLoss ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
              {stopLoss && (
                <div className="pl-2">
                  <input
                    type="number"
                    value={stopLossValue}
                    onChange={(e) => setStopLossValue(e.target.value)}
                    placeholder={t.enterStopLossPrice}
                    step="any"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  />
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">{t.takeProfit}</span>
                <button
                  onClick={() => setTakeProfit(!takeProfit)}
                  className={`w-11 h-6 rounded-full transition-colors ${
                    takeProfit ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <span className={`block w-4 h-4 bg-white rounded-full transform transition-transform ${takeProfit ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
              {takeProfit && (
                <div className="pl-2">
                  <input
                    type="number"
                    value={takeProfitValue}
                    onChange={(e) => setTakeProfitValue(e.target.value)}
                    placeholder={t.enterTakeProfitPrice}
                    step="any"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="px-4 py-4 border-t border-gray-200 dark:border-gray-700 mt-auto">
        <button
          onClick={handlePlaceOrder}
          className="w-full py-3 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 transition-colors"
        >
          {t.placeNewOrder}
        </button>
      </div>
    </div>
  );
};
