import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';

// --- Module mocks (must be before component import) ---

vi.mock('../../../contexts/TradingContext', () => ({
  useTradingContext: vi.fn(),
}));

vi.mock('../../../config', () => ({
  getServerUrl: () => '',
}));

vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}));

vi.mock('lucide-react', () => ({
  X: (props: any) => <span data-testid="icon-x" {...props} />,
  Minus: (props: any) => <span data-testid="icon-minus" {...props} />,
  Plus: (props: any) => <span data-testid="icon-plus" {...props} />,
}));

import { SellPanel } from '../../../components/trading/SellPanel';
import { useTradingContext } from '../../../contexts/TradingContext';
import { toast } from 'sonner';

// ---------- Helpers ----------

/** Instrument fixture matching the shape from TradingContext */
const makeInstrument = (overrides: Record<string, any> = {}) => ({
  name: 'BTC/USD',
  icon: '',
  change: '+1.50%',
  changePercent: '1.50',
  sellPrice: '44900.00',
  buyPrice: '45100.00',
  chartPath: '',
  chartColor: 'green',
  category: 'crypto',
  ...overrides,
});

/** Order fixture matching the shape from TradingContext */
const makeOrder = (overrides: Record<string, any> = {}) => ({
  id: 1,
  instrument_symbol: 'BTC/USD',
  quantity: 10,
  price: 44000,
  status: 'open',
  current_price: 44900,
  ...overrides,
});

/** Default mock context values */
const createMockContext = (overrides: Record<string, any> = {}) => ({
  instruments: [makeInstrument()],
  orders: [makeOrder()],
  sellOrderId: 1,
  sellQuantity: '5',
  setSellQuantity: vi.fn(),
  setSellOrderId: vi.fn(),
  setShowSellPanel: vi.fn(),
  setBalance: vi.fn(),
  loadOrders: vi.fn().mockResolvedValue(undefined),
  loadClosedOrders: vi.fn().mockResolvedValue(undefined),
  sellPreview: null,
  loadingSellPreview: false,
  ...overrides,
});

// ---------- Test suite ----------

describe('SellPanel', () => {
  let mockContext: ReturnType<typeof createMockContext>;
  const onClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockContext = createMockContext();
    (useTradingContext as Mock).mockReturnValue(mockContext);
    localStorage.clear();
  });

  // ---- Null rendering guards ----

  it('should return null when sellOrderId is null', () => {
    (useTradingContext as Mock).mockReturnValue(
      createMockContext({ sellOrderId: null }),
    );
    const { container } = render(<SellPanel language="en" onClose={onClose} />);
    expect(container.innerHTML).toBe('');
  });

  it('should return null when order is not found in orders array', () => {
    (useTradingContext as Mock).mockReturnValue(
      createMockContext({ sellOrderId: 999 }),
    );
    const { container } = render(<SellPanel language="en" onClose={onClose} />);
    expect(container.innerHTML).toBe('');
  });

  // ---- Basic rendering ----

  it('should render instrument symbol from the order', () => {
    render(<SellPanel language="en" onClose={onClose} />);
    expect(screen.getByText('BTC/USD')).toBeInTheDocument();
  });

  it('should display "Sell" label', () => {
    render(<SellPanel language="en" onClose={onClose} />);
    // The component renders "Sell" in the header and in buttons
    const sellElements = screen.getAllByText('Sell');
    expect(sellElements.length).toBeGreaterThanOrEqual(1);
  });

  it('should show current price from instrument data', () => {
    render(<SellPanel language="en" onClose={onClose} />);
    // sellPrice is 44900.00, displayed as $44900.00
    expect(screen.getByText('$44900.00')).toBeInTheDocument();
  });

  it('should fall back to order current_price when instrument is not found', () => {
    (useTradingContext as Mock).mockReturnValue(
      createMockContext({ instruments: [] }),
    );
    render(<SellPanel language="en" onClose={onClose} />);
    // Fallback to order.current_price = 44900
    expect(screen.getByText('$44900.00')).toBeInTheDocument();
  });

  // ---- Close button ----

  it('should call onClose when close button is clicked', () => {
    render(<SellPanel language="en" onClose={onClose} />);
    const closeBtn = screen.getByTestId('icon-x').closest('button')!;
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledOnce();
  });

  // ---- Quantity controls ----

  it('should call setSellQuantity with decremented value on minus click', () => {
    render(<SellPanel language="en" onClose={onClose} />);
    const minusBtn = screen.getByTestId('icon-minus').closest('button')!;
    fireEvent.click(minusBtn);
    // sellQuantity = 5, Math.max(1, 5-1) = 4
    expect(mockContext.setSellQuantity).toHaveBeenCalledWith('4');
  });

  it('should not go below 1 when minus button is clicked at quantity 1', () => {
    const ctx = createMockContext({ sellQuantity: '1' });
    (useTradingContext as Mock).mockReturnValue(ctx);
    render(<SellPanel language="en" onClose={onClose} />);
    const minusBtn = screen.getByTestId('icon-minus').closest('button')!;
    fireEvent.click(minusBtn);
    expect(ctx.setSellQuantity).toHaveBeenCalledWith('1');
  });

  it('should call setSellQuantity with incremented value on plus click, respecting max', () => {
    render(<SellPanel language="en" onClose={onClose} />);
    const plusBtn = screen.getByTestId('icon-plus').closest('button')!;
    fireEvent.click(plusBtn);
    // sellQuantity = 5, maxQuantity = 10, Math.min(10, 5+1) = 6
    expect(mockContext.setSellQuantity).toHaveBeenCalledWith('6');
  });

  it('should not exceed maxQuantity when plus button is clicked at max', () => {
    const ctx = createMockContext({ sellQuantity: '10' });
    (useTradingContext as Mock).mockReturnValue(ctx);
    render(<SellPanel language="en" onClose={onClose} />);
    const plusBtn = screen.getByTestId('icon-plus').closest('button')!;
    fireEvent.click(plusBtn);
    // sellQuantity = 10, maxQuantity = 10, Math.min(10, 11) = 10
    expect(ctx.setSellQuantity).toHaveBeenCalledWith('10');
  });

  // ---- Max quantity display ----

  it('should display Max: {maxQuantity}', () => {
    render(<SellPanel language="en" onClose={onClose} />);
    expect(screen.getByText('Max: 10')).toBeInTheDocument();
  });

  // ---- Financial data display ----

  it('should display entry price from the order', () => {
    render(<SellPanel language="en" onClose={onClose} />);
    // orderToSell.price = 44000, displayed as $44000.00
    expect(screen.getByText('$44000.00')).toBeInTheDocument();
  });

  it('should display calculated value (currentPrice * sellQuantity)', () => {
    render(<SellPanel language="en" onClose={onClose} />);
    // 44900 * 5 = 224500.00
    expect(screen.getByText('$224,500.00')).toBeInTheDocument();
  });

  it('should display estimated P/L', () => {
    render(<SellPanel language="en" onClose={onClose} />);
    // (44900 - 44000) * 5 = 4500.00
    // percentage: (4500 / (44000 * 5)) * 100 = 2.045454...%
    expect(screen.getByText(/\+\$4500\.00/)).toBeInTheDocument();
    expect(screen.getByText(/\+2\.05%/)).toBeInTheDocument();
  });

  it('should display negative P/L when price has dropped', () => {
    (useTradingContext as Mock).mockReturnValue(
      createMockContext({
        instruments: [makeInstrument({ sellPrice: '43000.00' })],
        orders: [makeOrder({ price: 44000, current_price: 43000 })],
      }),
    );
    render(<SellPanel language="en" onClose={onClose} />);
    // (43000 - 44000) * 5 = -5000.00
    // Rendered as "$-5000.00 (-2.27%)"
    expect(screen.getByText(/\$-5000\.00/)).toBeInTheDocument();
  });

  // ---- Sell button: no auth ----

  it('should show auth error toast when selling without auth token', async () => {
    render(<SellPanel language="en" onClose={onClose} />);
    // The sell button text is "Sell 5" (sell + quantity)
    const sellBtn = screen.getByText(/^Sell\s+5$/);
    fireEvent.click(sellBtn);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        'Authorization error',
        expect.objectContaining({ description: 'You are not authorized' }),
      );
    });
  });

  // ---- Sell button: success ----

  it('should sell successfully and update state', async () => {
    localStorage.setItem('auth_token', 'test-token');

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ new_balance: 55000 }),
    });

    render(<SellPanel language="en" onClose={onClose} />);
    const sellBtn = screen.getByText(/^Sell\s+5$/);
    fireEvent.click(sellBtn);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/orders/1/sell',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            Authorization: 'Bearer test-token',
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify({ quantity: 5 }),
        }),
      );
    });

    await waitFor(() => {
      expect(mockContext.setBalance).toHaveBeenCalledWith(55000);
      expect(mockContext.setShowSellPanel).toHaveBeenCalledWith(false);
      expect(mockContext.setSellOrderId).toHaveBeenCalledWith(null);
      expect(mockContext.setSellQuantity).toHaveBeenCalledWith('1');
      expect(mockContext.loadOrders).toHaveBeenCalledWith(true);
      expect(mockContext.loadClosedOrders).toHaveBeenCalled();
    });
  });

  // ---- Sell button: HTTP error ----

  it('should show error toast on non-ok HTTP response', async () => {
    localStorage.setItem('auth_token', 'test-token');

    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: () => Promise.resolve({ error: 'Order already closed' }),
    });

    render(<SellPanel language="en" onClose={onClose} />);
    fireEvent.click(screen.getByText(/^Sell\s+5$/));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        'Order placement error',
        expect.objectContaining({ description: 'Order already closed' }),
      );
    });
  });

  // ---- Sell button: network error ----

  it('should show error toast on network failure', async () => {
    localStorage.setItem('auth_token', 'test-token');

    global.fetch = vi.fn().mockRejectedValue(new Error('Connection refused'));

    render(<SellPanel language="en" onClose={onClose} />);
    fireEvent.click(screen.getByText(/^Sell\s+5$/));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        'Order placement error',
        expect.objectContaining({ description: 'Connection refused' }),
      );
    });
  });

  // ---- i18n: Russian ----

  it('should render correctly in Russian language', () => {
    render(<SellPanel language="ru" onClose={onClose} />);
    // "Sell" in Russian is "Продать"
    const sellElements = screen.getAllByText('Продать');
    expect(sellElements.length).toBeGreaterThanOrEqual(1);
  });

  // ---- Sell preview fallback ----

  it('should display loading indicator when sellPreview is loading and no local P/L', () => {
    (useTradingContext as Mock).mockReturnValue(
      createMockContext({
        instruments: [makeInstrument({ sellPrice: '—' })],
        orders: [makeOrder({ current_price: undefined, price: undefined })],
        loadingSellPreview: true,
      }),
    );
    render(<SellPanel language="en" onClose={onClose} />);
    // When price is NaN and loading, shows Unicode ellipsis character
    expect(screen.getByText('\u2026')).toBeInTheDocument();
  });
});
