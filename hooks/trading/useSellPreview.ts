import { useEffect } from 'react';
import { useTradingContext } from '../../contexts/TradingContext';
import { authFetch } from '../../utils/authFetch';
import { quantityStringToFloat } from '../../utils/trading/quantityInput';

/** Loads sell preview from GET /api/orders/:id/sell-preview?quantity=N when sellOrderId/sellQuantity change. */
export const useSellPreview = () => {
  const {
    sellOrderId,
    sellQuantity,
    setSellPreview,
    setLoadingSellPreview,
  } = useTradingContext();

  useEffect(() => {
    if (sellOrderId == null) {
      setSellPreview(null);
      setLoadingSellPreview(false);
      return;
    }
    let cancelled = false;
    setLoadingSellPreview(true);
    setSellPreview(null);
    (async () => {
      try {
        const qtyNum = quantityStringToFloat(sellQuantity);
        const res = await authFetch(
          `/api/orders/${sellOrderId}/sell-preview?quantity=${encodeURIComponent(Number.isFinite(qtyNum) ? String(qtyNum) : '0')}`,
          { headers: { Accept: 'application/json' } }
        );
        if (!res) {
          setLoadingSellPreview(false);
          return;
        }
        if (cancelled) return;
        setLoadingSellPreview(false);
        if (!res.ok) {
          setSellPreview(null);
          return;
        }
        const data = await res.json().catch(() => null);
        if (cancelled || !data) {
          setSellPreview(null);
          return;
        }
        const pl = data.estimated_pl != null ? Number(data.estimated_pl) : null;
        const pct = data.estimated_pl_pct != null ? Number(data.estimated_pl_pct) : null;
        if (pl != null && pct != null) setSellPreview({ estimated_pl: pl, estimated_pl_pct: pct });
        else setSellPreview(null);
      } catch {
        if (!cancelled) {
          setLoadingSellPreview(false);
          setSellPreview(null);
        }
      }
    })();
    return () => { cancelled = true; };
  }, [sellOrderId, sellQuantity, setSellPreview, setLoadingSellPreview]);
};
