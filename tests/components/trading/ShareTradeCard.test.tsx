import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ShareTradeCard, ShareTradeCardProps } from '../../../components/trading/ShareTradeCard';

/**
 * Unit tests for the ShareTradeCard component.
 *
 * ShareTradeCard renders a styled card with trade details, designed
 * to be captured as an image for social sharing. The root shell uses
 * utility classes (dark gradient, fixed width); inner rows still use
 * inline styles for export fidelity. It shows order information:
 * instrument, type, quantity, leverage, prices, P/L, and date.
 */

/** Factory function for creating order data with sensible defaults. */
function makeOrder(overrides: Partial<ShareTradeCardProps['order']> = {}): ShareTradeCardProps['order'] {
  return {
    id: 1,
    instrument_symbol: 'BTC/USD',
    order_type: 'buy',
    quantity: 10,
    price: 50000,
    entry_price: 49500,
    current_price: 51000,
    close_price: 52000,
    pl: 250.50,
    opened_at: '2025-06-15T10:30:00Z',
    closed_at: '2025-06-16T14:45:00Z',
    stop_loss: 48000,
    take_profit: 55000,
    leverage: 5,
    ...overrides,
  };
}

/** Helper to render ShareTradeCard with defaults. */
function renderCard(overrides: Partial<ShareTradeCardProps> = {}) {
  const order = overrides.order
    ? makeOrder(overrides.order as Partial<ShareTradeCardProps['order']>)
    : makeOrder();
  const props: ShareTradeCardProps = {
    isClosed: false,
    ...overrides,
    order,
  };
  return render(<ShareTradeCard {...props} />);
}

describe('ShareTradeCard', () => {
  describe('Branding and badge', () => {
    it('renders BIRGA branding text', () => {
      renderCard();
      expect(screen.getByText('BIRGA')).toBeInTheDocument();
    });

    it('shows "OPEN" badge when isClosed=false', () => {
      renderCard({ isClosed: false });
      expect(screen.getByText('OPEN')).toBeInTheDocument();
      expect(screen.queryByText('CLOSED')).not.toBeInTheDocument();
    });

    it('shows "CLOSED" badge when isClosed=true', () => {
      renderCard({ isClosed: true });
      expect(screen.getByText('CLOSED')).toBeInTheDocument();
      expect(screen.queryByText('OPEN')).not.toBeInTheDocument();
    });
  });

  describe('Order details', () => {
    it('displays instrument symbol', () => {
      renderCard({ order: { instrument_symbol: 'ETH/USD' } });
      expect(screen.getByText('ETH/USD')).toBeInTheDocument();
    });

    it('displays "Buy" type label by default', () => {
      renderCard({ order: { order_type: 'buy' } });
      expect(screen.getByText(/Buy/)).toBeInTheDocument();
    });

    it('displays "Sell" type label when order_type="sell"', () => {
      renderCard({ order: { order_type: 'sell' } });
      expect(screen.getByText(/Sell/)).toBeInTheDocument();
    });

    it('shows quantity', () => {
      renderCard({ order: { quantity: 25 } });
      expect(screen.getByText(/Qty 25/)).toBeInTheDocument();
    });

    it('shows leverage when it is not 1', () => {
      renderCard({ order: { leverage: 10 } });
      expect(screen.getByText(/10x/)).toBeInTheDocument();
    });

    it('hides leverage display when leverage=1', () => {
      renderCard({ order: { leverage: 1 } });
      expect(screen.queryByText(/1x/)).not.toBeInTheDocument();
    });
  });

  describe('Prices', () => {
    it('shows entry price from entry_price', () => {
      renderCard({ order: { entry_price: 49500 } });
      expect(screen.getByText('$49500.00')).toBeInTheDocument();
    });

    it('falls back to price when entry_price is null', () => {
      renderCard({ order: { entry_price: null, price: 50000 } });
      expect(screen.getByText('$50000.00')).toBeInTheDocument();
    });

    it('shows current price for open orders', () => {
      renderCard({ isClosed: false, order: { current_price: 51000 } });
      // The label should say "Current" for open orders
      expect(screen.getByText('Current')).toBeInTheDocument();
      expect(screen.getByText('$51000.00')).toBeInTheDocument();
    });

    it('shows close price for closed orders', () => {
      renderCard({ isClosed: true, order: { close_price: 52000 } });
      // The label should say "Close" for closed orders
      expect(screen.getByText('Close')).toBeInTheDocument();
      expect(screen.getByText('$52000.00')).toBeInTheDocument();
    });
  });

  describe('Profit / Loss display', () => {
    it('displays P/L with green color when pl >= 0', () => {
      renderCard({ order: { pl: 250.50 } });
      const plElement = screen.getByText('+$250.50');
      // JSDOM normalizes hex colors to rgb() format
      expect(plElement.style.color).toBe('rgb(34, 197, 94)');
    });

    it('displays P/L with red color when pl < 0', () => {
      renderCard({ order: { pl: -120.75 } });
      // Negative P/L renders as: {empty string}${pl.toFixed(2)} = "$-120.75"
      const plElement = screen.getByText('$-120.75');
      expect(plElement.style.color).toBe('rgb(239, 68, 68)');
    });

    it('has + prefix when P/L is positive', () => {
      renderCard({ order: { pl: 100 } });
      expect(screen.getByText('+$100.00')).toBeInTheDocument();
    });

    it('has + prefix when P/L is exactly zero', () => {
      renderCard({ order: { pl: 0 } });
      const plElement = screen.getByText('+$0.00');
      expect(plElement.style.color).toBe('rgb(34, 197, 94)');
    });
  });

  describe('Date display', () => {
    it('shows formatted date from closed_at when isClosed=true', () => {
      renderCard({
        isClosed: true,
        order: { closed_at: '2025-06-16T14:45:00Z', opened_at: '2025-06-15T10:30:00Z' },
      });
      // The exact formatting depends on locale, but the date container should exist
      // and contain a recognizable part of the date (Jun or 16)
      const dateStr = new Date('2025-06-16T14:45:00Z').toLocaleDateString(undefined, {
        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
      });
      expect(screen.getByText(dateStr)).toBeInTheDocument();
    });

    it('shows formatted date from opened_at when isClosed=false', () => {
      renderCard({
        isClosed: false,
        order: { opened_at: '2025-06-15T10:30:00Z' },
      });
      const dateStr = new Date('2025-06-15T10:30:00Z').toLocaleDateString(undefined, {
        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
      });
      expect(screen.getByText(dateStr)).toBeInTheDocument();
    });
  });

  describe('Custom className and style', () => {
    it('applies custom className to root element', () => {
      const { container } = renderCard({ className: 'my-custom-class' });
      expect(container.firstElementChild!.classList.contains('my-custom-class')).toBe(true);
    });

    it('applies custom style merged with defaults', () => {
      const { container } = renderCard({ style: { opacity: 0.5 } });
      const root = container.firstElementChild as HTMLElement;
      expect(root.style.opacity).toBe('0.5');
      expect(root.className).toContain('w-[420px]');
    });
  });

  describe('Component metadata', () => {
    it('has displayName "ShareTradeCard"', () => {
      expect(ShareTradeCard.displayName).toBe('ShareTradeCard');
    });
  });
});
