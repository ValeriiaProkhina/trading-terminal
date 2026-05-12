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

// Lucide icons: render simple spans so tests can query by text/role
vi.mock('lucide-react', () => ({
  X: (props: any) => <span data-testid="icon-x" {...props} />,
  ChevronUp: (props: any) => <span data-testid="icon-chevron-up" {...props} />,
  ChevronDown: (props: any) => <span data-testid="icon-chevron-down" {...props} />,
  Minus: (props: any) => <span data-testid="icon-minus" {...props} />,
  Plus: (props: any) => <span data-testid="icon-plus" {...props} />,
}));

import { OrderPanel } from '../../../components/trading/OrderPanel';
import { useTradingContext } from '../../../contexts/TradingContext';
import { toast } from 'sonner';

// ---------- Helpers ----------

/** Base instrument fixture matching the shape used in TradingContext */
const makeInstrument = (overrides: Record<string, any> = {}) => ({
  name: 'BTC/USD',
  icon: '',
  change: '+1.50%',
  changePercent: '1.50',
  sellPrice: '45000.00',
  buyPrice: '45100.00',
  chartPath: '',
  chartColor: 'green',
  category: 'crypto',
  ...overrides,
});

/** Default mock context values */
const createMockContext = (overrides: Record<string, any> = {}) => ({
  instruments: [makeInstrument()],
  selectedInstrument: 'BTC/USD',
  quantity: '4',
  setQuantity: vi.fn(),
  buyWhenPrice: false,
  setBuyWhenPrice: vi.fn(),
  buyWhenPriceValue: '',
  setBuyWhenPriceValue: vi.fn(),
  stopLoss: false,
  setStopLoss: vi.fn(),
  stopLossValue: '',
  setStopLossValue: vi.fn(),
  takeProfit: false,
  setTakeProfit: vi.fn(),
  takeProfitValue: '',
  setTakeProfitValue: vi.fn(),
  leverage: 1,
  setLeverage: vi.fn(),
  showAdvancedOrders: false,
  setShowAdvancedOrders: vi.fn(),
  setBalance: vi.fn(),
  setShowOrderPanel: vi.fn(),
  loadOrders: vi.fn().mockResolvedValue(undefined),
  ...overrides,
});

// ---------- Test suite ----------

describe('OrderPanel', () => {
  let mockContext: ReturnType<typeof createMockContext>;
  const onClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockContext = createMockContext();
    (useTradingContext as Mock).mockReturnValue(mockContext);
    localStorage.clear();
  });

  // ---- Rendering ----

  it('should return null when instruments array is empty', () => {
    (useTradingContext as Mock).mockReturnValue(
      createMockContext({ instruments: [], selectedInstrument: null }),
    );
    const { container } = render(<OrderPanel language="en" onClose={onClose} />);
    expect(container.innerHTML).toBe('');
  });

  it('should render instrument name and buy price', () => {
    render(<OrderPanel language="en" onClose={onClose} />);
    expect(screen.getByText('BTC/USD')).toBeInTheDocument();
    expect(screen.getByText('45100.00')).toBeInTheDocument();
  });

  it('should render instrument change percentage', () => {
    render(<OrderPanel language="en" onClose={onClose} />);
    expect(screen.getByText('+1.50%')).toBeInTheDocument();
  });

  // ---- Close button ----

  it('should call onClose when close button is clicked', () => {
    render(<OrderPanel language="en" onClose={onClose} />);
    const closeBtn = screen.getByTestId('icon-x').closest('button')!;
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledOnce();
  });

  // ---- Quantity controls ----

  it('should call setQuantity with decremented value when minus button is clicked', () => {
    render(<OrderPanel language="en" onClose={onClose} />);
    const minusBtn = screen.getByTestId('icon-minus').closest('button')!;
    fireEvent.click(minusBtn);
    // quantity is 4, Math.max(1, 4 - 1) = 3
    expect(mockContext.setQuantity).toHaveBeenCalledWith('3');
  });

  it('should not go below 1 when minus button is clicked at quantity 1', () => {
    const ctx = createMockContext({ quantity: '1' });
    (useTradingContext as Mock).mockReturnValue(ctx);
    render(<OrderPanel language="en" onClose={onClose} />);
    const minusBtn = screen.getByTestId('icon-minus').closest('button')!;
    fireEvent.click(minusBtn);
    expect(ctx.setQuantity).toHaveBeenCalledWith('1');
  });

  it('should call setQuantity with incremented value when plus button is clicked', () => {
    render(<OrderPanel language="en" onClose={onClose} />);
    const plusBtn = screen.getByTestId('icon-plus').closest('button')!;
    fireEvent.click(plusBtn);
    expect(mockContext.setQuantity).toHaveBeenCalledWith('5');
  });

  it('should call setQuantity when quantity input value changes', () => {
    render(<OrderPanel language="en" onClose={onClose} />);
    const input = screen.getByDisplayValue('4');
    fireEvent.change(input, { target: { value: '10' } });
    expect(mockContext.setQuantity).toHaveBeenCalledWith('10');
  });

  // ---- Leverage ----

  it('should render all leverage options', () => {
    render(<OrderPanel language="en" onClose={onClose} />);
    const select = screen.getByRole('combobox');
    const options = select.querySelectorAll('option');
    const values = Array.from(options).map((o) => o.textContent);
    expect(values).toEqual(['1x', '2x', '5x', '10x', '20x', '50x']);
  });

  it('should call setLeverage when leverage select changes', () => {
    render(<OrderPanel language="en" onClose={onClose} />);
    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: '10' } });
    expect(mockContext.setLeverage).toHaveBeenCalledWith(10);
  });

  // ---- Value & Margin ----

  it('should display calculated value (price * quantity)', () => {
    render(<OrderPanel language="en" onClose={onClose} />);
    // 45100.00 * 4 = 180400.00
    expect(screen.getByText('$180,400.00')).toBeInTheDocument();
  });

  it('should not show margin row when leverage is 1', () => {
    render(<OrderPanel language="en" onClose={onClose} />);
    expect(screen.queryByText(/Margin/)).toBeNull();
  });

  it('should show margin row with calculated value when leverage > 1', () => {
    (useTradingContext as Mock).mockReturnValue(createMockContext({ leverage: 10 }));
    render(<OrderPanel language="en" onClose={onClose} />);
    // 45100 * 4 / 10 = 18040.00
    expect(screen.getByText('$18,040.00')).toBeInTheDocument();
    expect(screen.getByText(/Margin.*\(10x\)/)).toBeInTheDocument();
  });

  // ---- Advanced orders ----

  it('should call setShowAdvancedOrders when toggle is clicked', () => {
    render(<OrderPanel language="en" onClose={onClose} />);
    const toggle = screen.getByText('Advanced orders');
    fireEvent.click(toggle);
    expect(mockContext.setShowAdvancedOrders).toHaveBeenCalledWith(true);
  });

  it('should show Buy When Price, Stop Loss, Take Profit toggles when advanced orders is open', () => {
    (useTradingContext as Mock).mockReturnValue(createMockContext({ showAdvancedOrders: true }));
    render(<OrderPanel language="en" onClose={onClose} />);
    expect(screen.getByText('Buy when price is')).toBeInTheDocument();
    expect(screen.getByText('Stop Loss')).toBeInTheDocument();
    expect(screen.getByText('Take Profit')).toBeInTheDocument();
  });

  it('should show price input when buyWhenPrice toggle is enabled', () => {
    (useTradingContext as Mock).mockReturnValue(
      createMockContext({ showAdvancedOrders: true, buyWhenPrice: true }),
    );
    render(<OrderPanel language="en" onClose={onClose} />);
    expect(screen.getByPlaceholderText('Enter price')).toBeInTheDocument();
  });

  it('should show stop loss input when stopLoss toggle is enabled', () => {
    (useTradingContext as Mock).mockReturnValue(
      createMockContext({ showAdvancedOrders: true, stopLoss: true }),
    );
    render(<OrderPanel language="en" onClose={onClose} />);
    expect(screen.getByPlaceholderText('Enter stop loss price')).toBeInTheDocument();
  });

  it('should show take profit input when takeProfit toggle is enabled', () => {
    (useTradingContext as Mock).mockReturnValue(
      createMockContext({ showAdvancedOrders: true, takeProfit: true }),
    );
    render(<OrderPanel language="en" onClose={onClose} />);
    expect(screen.getByPlaceholderText('Enter take profit price')).toBeInTheDocument();
  });

  // ---- Place Order: auth errors ----

  it('should show auth error toast when placing order without auth token', async () => {
    render(<OrderPanel language="en" onClose={onClose} />);
    const placeBtn = screen.getByText('Place New Order');
    fireEvent.click(placeBtn);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        'Authorization error',
        expect.objectContaining({ description: 'You are not authorized' }),
      );
    });
  });

  // ---- Place Order: success ----

  it('should place order successfully and reset form state', async () => {
    localStorage.setItem('auth_token', 'test-token');

    const mockResponse = {
      balance: 50000,
      order: {
        instrument_symbol: 'BTC/USD',
        quantity: 4,
        price: 45100,
        buy_when_price: null,
        stop_loss: null,
      },
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockResponse),
    });

    render(<OrderPanel language="en" onClose={onClose} />);
    const placeBtn = screen.getByText('Place New Order');
    fireEvent.click(placeBtn);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/orders',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            Authorization: 'Bearer test-token',
            'Content-Type': 'application/json',
          }),
        }),
      );
    });

    await waitFor(() => {
      expect(mockContext.setBalance).toHaveBeenCalledWith(50000);
      expect(mockContext.loadOrders).toHaveBeenCalledWith(false);
      expect(mockContext.setShowOrderPanel).toHaveBeenCalledWith(false);
      // Form state reset
      expect(mockContext.setQuantity).toHaveBeenCalledWith('4');
      expect(mockContext.setLeverage).toHaveBeenCalledWith(1);
      expect(mockContext.setBuyWhenPrice).toHaveBeenCalledWith(false);
      expect(mockContext.setBuyWhenPriceValue).toHaveBeenCalledWith('');
      expect(mockContext.setStopLoss).toHaveBeenCalledWith(false);
      expect(mockContext.setStopLossValue).toHaveBeenCalledWith('');
      expect(mockContext.setTakeProfit).toHaveBeenCalledWith(false);
      expect(mockContext.setTakeProfitValue).toHaveBeenCalledWith('');
    });
  });

  // ---- Place Order: HTTP errors ----

  it('should show error toast on non-ok HTTP response', async () => {
    localStorage.setItem('auth_token', 'test-token');

    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: () => Promise.resolve({ error: 'Server is busy' }),
    });

    render(<OrderPanel language="en" onClose={onClose} />);
    fireEvent.click(screen.getByText('Place New Order'));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        'Order placement error',
        expect.objectContaining({ description: 'Server is busy' }),
      );
    });
  });

  it('should show insufficient balance toast when error contains "Insufficient"', async () => {
    localStorage.setItem('auth_token', 'test-token');

    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: () =>
        Promise.resolve({
          error: 'Insufficient balance: required $180,400.00 available $50,000.00',
        }),
    });

    render(<OrderPanel language="en" onClose={onClose} />);
    fireEvent.click(screen.getByText('Place New Order'));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        'Insufficient free margin',
        expect.objectContaining({
          description: expect.stringContaining('180,400.00'),
        }),
      );
    });
  });

  it('should show generic insufficient balance toast when error has no dollar amounts', async () => {
    localStorage.setItem('auth_token', 'test-token');

    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: () => Promise.resolve({ error: 'Insufficient funds' }),
    });

    render(<OrderPanel language="en" onClose={onClose} />);
    fireEvent.click(screen.getByText('Place New Order'));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        'Insufficient balance',
        expect.objectContaining({ description: 'Insufficient funds' }),
      );
    });
  });

  // ---- Place Order: network error ----

  it('should show error toast on network failure', async () => {
    localStorage.setItem('auth_token', 'test-token');

    global.fetch = vi.fn().mockRejectedValue(new Error('Network failure'));

    render(<OrderPanel language="en" onClose={onClose} />);
    fireEvent.click(screen.getByText('Place New Order'));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        'Order placement error',
        expect.objectContaining({ description: 'Network failure' }),
      );
    });
  });

  // ---- Place Order: non-finite price ----

  it('should show wait-for-price toast when buyPrice is not a number', async () => {
    localStorage.setItem('auth_token', 'test-token');

    (useTradingContext as Mock).mockReturnValue(
      createMockContext({
        instruments: [makeInstrument({ buyPrice: '—' })],
      }),
    );

    render(<OrderPanel language="en" onClose={onClose} />);
    fireEvent.click(screen.getByText('Place New Order'));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Wait for price to load');
    });
  });

  // ---- i18n: Russian ----

  it('should render correctly in Russian language', () => {
    render(<OrderPanel language="ru" onClose={onClose} />);
    expect(screen.getByText('Разместить новый ордер')).toBeInTheDocument();
    expect(screen.getByText('Купить')).toBeInTheDocument();
  });
});
