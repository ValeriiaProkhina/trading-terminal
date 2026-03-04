import React, { forwardRef } from 'react';

export interface ShareTradeCardProps {
  order: {
    id: number;
    instrument_symbol: string;
    order_type?: string;
    quantity: number;
    price?: number;
    entry_price?: number | null;
    current_price?: number | null;
    close_price?: number | null;
    pl?: number | null;
    opened_at?: string | null;
    closed_at?: string | null;
    stop_loss?: number | null;
    take_profit?: number | null;
    leverage?: number | null;
  };
  isClosed: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/** Card designed to be captured as image (fixed size, self-contained styles) */
export const ShareTradeCard = forwardRef<HTMLDivElement, ShareTradeCardProps>(({ order, isClosed, className = '', style = {} }, _ref) => {
  const qty = Number(order.quantity) || 1;
  const entry = Number(order.entry_price ?? order.price) || 0;
  const pl = order.pl != null ? Number(order.pl) : 0;
  const closePrice = order.close_price != null ? Number(order.close_price) : (order.price != null ? Number(order.price) : (qty ? entry + pl / qty : entry));
  const currentPrice = order.current_price != null ? Number(order.current_price) : closePrice;
  const typeLabel = (order.order_type || '').toLowerCase() === 'sell' ? 'Sell' : 'Buy';
  const date = isClosed && order.closed_at
    ? new Date(order.closed_at)
    : order.opened_at ? new Date(order.opened_at) : new Date();
  const dateStr = date.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  return (
    <div
      className={className}
      style={{
        width: 420,
        minHeight: 240,
        background: 'linear-gradient(145deg, #1a1d29 0%, #252936 100%)',
        borderRadius: 16,
        padding: 24,
        boxSizing: 'border-box',
        color: '#e2e8f0',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
        ...style
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: '#94a3b8', letterSpacing: '0.05em' }}>BIRGA</span>
        <span style={{
          fontSize: 11,
          padding: '4px 10px',
          borderRadius: 8,
          background: isClosed ? 'rgba(34,197,94,0.2)' : 'rgba(59,130,246,0.2)',
          color: isClosed ? '#4ade80' : '#60a5fa',
          fontWeight: 600
        }}>
          {isClosed ? 'CLOSED' : 'OPEN'}
        </span>
      </div>
      <div style={{ fontSize: 22, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>
        {order.instrument_symbol}
      </div>
      <div style={{ fontSize: 12, color: '#64748b', marginBottom: 18 }}>
        {typeLabel} · Qty {qty.toFixed(0)} {order.leverage && order.leverage !== 1 ? `· ${order.leverage}x` : ''}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 24px', fontSize: 13, color: '#94a3b8', marginBottom: 20 }}>
        <div>
          <span style={{ color: '#64748b' }}>Entry</span>
          <div style={{ color: '#e2e8f0', fontWeight: 600 }}>${entry.toFixed(2)}</div>
        </div>
        <div>
          <span style={{ color: '#64748b' }}>{isClosed ? 'Close' : 'Current'}</span>
          <div style={{ color: '#e2e8f0', fontWeight: 600 }}>${(isClosed ? closePrice : currentPrice).toFixed(2)}</div>
        </div>
      </div>
      <div style={{
        fontSize: 28,
        fontWeight: 800,
        color: pl >= 0 ? '#22c55e' : '#ef4444',
        marginBottom: 8
      }}>
        {pl >= 0 ? '+' : ''}${pl.toFixed(2)}
      </div>
      <div style={{ fontSize: 11, color: '#64748b' }}>
        {dateStr}
      </div>
    </div>
  );
});
ShareTradeCard.displayName = 'ShareTradeCard';
