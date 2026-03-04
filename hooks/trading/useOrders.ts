import { useEffect, useRef } from 'react';
import { useTradingContext } from '../../contexts/TradingContext';
import { authFetch } from '../../utils/authFetch';

// Глобальный ref для хранения функций (временное решение)
let loadOrdersRef: React.MutableRefObject<((showLoading?: boolean) => Promise<void>) | null> | null = null;
let loadClosedOrdersRef: React.MutableRefObject<(() => Promise<void>) | null> | null = null;

export const setOrdersRefs = (
  ordersRef: React.MutableRefObject<((showLoading?: boolean) => Promise<void>) | null>,
  closedOrdersRef: React.MutableRefObject<(() => Promise<void>) | null>
) => {
  loadOrdersRef = ordersRef;
  loadClosedOrdersRef = closedOrdersRef;
};

export const useOrders = () => {
  const {
    setOrders,
    setLoadingOrders,
    setNetAmount,
    setNetPL,
    setNetPLPct,
    setByInstrument,
    setClosedOrders,
    setLoadingClosedOrders,
    setTotalClosedPL,
    closedOrders,
    setClosedOrdersTotal,
    setFreeMargin,
    setMargin,
    setUsedCredit
  } = useTradingContext();

  const loadOrders = async (showLoading: boolean = false) => {
    try {
      if (showLoading) {
        setLoadingOrders(true);
      }

      const response = await authFetch('/api/orders');
      if (!response) {
        if (import.meta.env.DEV) console.warn('⚠️ No token found, skipping orders load');
        return;
      }

      if (!response.ok) {
        if (response.status === 401) {
          if (import.meta.env.DEV) console.error('❌ Unauthorized - token may be invalid or expired');
          return;
        }
        throw new Error(`Failed to load orders: ${response.statusText}`);
      }

      const data = await response.json();
      setOrders(data.orders || []);
      setNetAmount(data.net_amount || 0);
      setNetPL(data.net_pl || 0);
      if (data.net_pl_pct !== null && data.net_pl_pct !== undefined) {
        const pct = parseFloat(String(data.net_pl_pct));
        setNetPLPct(!Number.isNaN(pct) ? pct : null);
      } else {
        setNetPLPct(null);
      }
      setByInstrument(data.by_instrument || {});
      
      // Обновляем рассчитанные значения с бекенда
      if (data.free_margin !== null && data.free_margin !== undefined) {
        const parsed = parseFloat(String(data.free_margin));
        if (!isNaN(parsed)) {
          setFreeMargin(parsed);
        }
      }
      
      if (data.margin !== null && data.margin !== undefined) {
        const parsed = parseFloat(String(data.margin));
        if (!isNaN(parsed)) {
          setMargin(parsed);
        }
      }
      
      const usedCreditRaw = data.used_credit ?? data.credit_used;
      if (usedCreditRaw !== null && usedCreditRaw !== undefined) {
        const parsed = parseFloat(String(usedCreditRaw));
        if (!isNaN(parsed)) {
          setUsedCredit(parsed);
        }
      }
    } catch (error: any) {
      if (import.meta.env.DEV) console.error('❌ Error loading orders:', error);
    } finally {
      if (showLoading) {
        setLoadingOrders(false);
      }
    }
  };

  const loadClosedOrders = async (append = false) => {
    try {
      setLoadingClosedOrders(true);
      const offset = append ? closedOrders.length : 0;

      const response = await authFetch(`/api/orders/history?limit=100&offset=${offset}`);
      if (!response) {
        if (import.meta.env.DEV) console.warn('⚠️ No token found, skipping closed orders load');
        return;
      }

      if (!response.ok) {
        if (response.status === 401) {
          if (import.meta.env.DEV) console.error('❌ Unauthorized - token may be invalid or expired');
          return;
        }
        throw new Error(`Failed to load closed orders: ${response.statusText}`);
      }

      const data = await response.json();
      const newOrders = data.orders || [];
      setClosedOrders(append ? [...closedOrders, ...newOrders] : newOrders);
      setClosedOrdersTotal(data.total || newOrders.length);
      const pl = data.total_closed_pl;
      setTotalClosedPL(pl !== null && pl !== undefined && !Number.isNaN(Number(pl)) ? Number(pl) : null);
    } catch (error: any) {
      if (import.meta.env.DEV) console.error('❌ Error loading closed orders:', error);
    } finally {
      setLoadingClosedOrders(false);
    }
  };

  // Обновляем refs в провайдере
  useEffect(() => {
    const provider = (window as any).__tradingProviderRefs;
    if (provider) {
      provider.loadOrdersRef.current = loadOrders;
      provider.loadClosedOrdersRef.current = loadClosedOrders;
    }
  }, [loadOrders, loadClosedOrders]);

  // Первая загрузка при монтировании. Дальше ордера приходят по WS (orders_update) при /ws?user_id=...
  useEffect(() => {
    loadOrders(true);
  }, []);

  return { loadOrders, loadClosedOrders };
};
