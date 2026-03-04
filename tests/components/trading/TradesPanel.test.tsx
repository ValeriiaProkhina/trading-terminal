import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import React from 'react';
import { TradesPanel } from '../../../components/trading/TradesPanel';
import { useTradingContext } from '../../../contexts/TradingContext';
import { toast } from 'sonner';

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

vi.mock('../../../contexts/TradingContext', () => ({
  useTradingContext: vi.fn(),
}));

vi.mock('../../../config', () => ({ getServerUrl: () => '' }));

vi.mock('sonner', () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const createMockContext = (overrides: Record<string, unknown> = {}) => ({
  orders: [
    { id: 1, instrument_symbol: 'BTC/USD', quantity: 5, price: 44000, pl: 500, status: 'open' },
    { id: 2, instrument_symbol: 'ETH/USD', quantity: 10, price: 3200, pl: -100, status: 'open' },
    { id: 3, instrument_symbol: 'XRP/USD', quantity: 100, price: 0.5, pl: 0, status: 'pending', buy_when_price: 0.45 },
  ],
  loadingOrders: false,
  netAmount: 15,
  netPL: 400,
  netPLPct: 2.5,
  setBalance: vi.fn(),
  loadOrders: vi.fn().mockResolvedValue(undefined),
  loadClosedOrders: vi.fn().mockResolvedValue(undefined),
  ...overrides,
});

const onClose = vi.fn();

const renderPanel = (
  contextOverrides: Record<string, unknown> = {},
  language: 'en' | 'ru' | 'es' | 'pl' = 'en',
) => {
  const ctx = createMockContext(contextOverrides);
  (useTradingContext as ReturnType<typeof vi.fn>).mockReturnValue(ctx);
  const result = render(<TradesPanel language={language} onClose={onClose} />);
  return { ...result, ctx };
};

/**
 * Returns the close (X) buttons that sit inside the col-span-1 column
 * of each open order row.
 */
const getOrderCloseButtons = (): HTMLElement[] => {
  return screen.getAllByRole('button').filter((btn) => {
    const svg = btn.querySelector('svg.lucide-x');
    return svg !== null;
  });
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('TradesPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    vi.stubGlobal('fetch', vi.fn());
  });

  // 1
  it('shows loading state when loadingOrders is true', () => {
    renderPanel({ loadingOrders: true, orders: [] });
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  // 2
  it('shows "No open orders" when orders is empty and not loading', () => {
    renderPanel({ orders: [] });
    expect(screen.getByText('No open orders')).toBeInTheDocument();
  });

  // 3 -- positive net amount
  it('shows net amount with + sign when positive', () => {
    renderPanel({ netAmount: 15 });
    // The template renders "{netAmount >= 0 ? '+' : ''}{netAmount.toFixed(0)}"
    // which produces "+15" as textContent of a single <span>
    const amountSpan = screen.getByText((_, el) => {
      if (el?.tagName !== 'SPAN') return false;
      return el.classList.contains('font-semibold') && el.textContent === '+15';
    });
    expect(amountSpan).toBeInTheDocument();
  });

  // 3b -- negative net amount
  it('shows net amount with - sign when negative', () => {
    renderPanel({ netAmount: -7 });
    const amountSpan = screen.getByText((_, el) => {
      if (el?.tagName !== 'SPAN') return false;
      return el.classList.contains('font-semibold') && el.textContent === '-7';
    });
    expect(amountSpan).toBeInTheDocument();
  });

  // 4 -- positive P/L is blue
  it('shows net P/L with dollar sign and blue color when positive', () => {
    renderPanel({ netPL: 400, netPLPct: 2.5 });
    // The outer <span> has class "text-blue-600" and textContent includes "+$400.00"
    const plSpan = screen.getByText((_, el) => {
      if (el?.tagName !== 'SPAN') return false;
      if (!el.classList.contains('font-semibold')) return false;
      const text = el.textContent || '';
      return text.includes('+$400.00');
    });
    expect(plSpan).toHaveClass('text-blue-600');
  });

  // 4b -- negative P/L is red
  it('shows net P/L with dollar sign and red color when negative', () => {
    renderPanel({ netPL: -200, netPLPct: -1.5 });
    // Template: {netPL >= 0 ? '+' : ''}${netPL.toFixed(2)}  =>  "$-200.00"
    const plSpan = screen.getByText((_, el) => {
      if (el?.tagName !== 'SPAN') return false;
      if (!el.classList.contains('font-semibold')) return false;
      const text = el.textContent || '';
      return text.includes('$-200.00');
    });
    expect(plSpan).toHaveClass('text-red-600');
  });

  // 5
  it('shows net P/L percentage when netPLPct is provided', () => {
    renderPanel({ netPL: 400, netPLPct: 2.5 });
    // The percentage is rendered inside an inner <span> with class "opacity-90"
    const pctSpan = screen.getByText((_, el) => {
      if (el?.tagName !== 'SPAN') return false;
      if (!el.classList.contains('opacity-90')) return false;
      return (el.textContent || '').includes('+2.50%');
    });
    expect(pctSpan).toBeInTheDocument();
  });

  // 6
  it('hides P/L percentage when netPLPct is null', () => {
    renderPanel({ netPL: 400, netPLPct: null });
    // No element with opacity-90 class should exist (that is the % badge)
    const pctSpan = screen.queryByText((_, el) => {
      if (el?.tagName !== 'SPAN') return false;
      return el.classList.contains('opacity-90');
    });
    expect(pctSpan).not.toBeInTheDocument();
  });

  // 7
  it('renders open orders with quantity, price, P/L', () => {
    renderPanel();
    // open order #1: qty +5, price $44000.00, pl +$500.00
    expect(screen.getByText('+5')).toBeInTheDocument();
    expect(screen.getByText('$44000.00')).toBeInTheDocument();
    expect(screen.getByText('+$500.00')).toBeInTheDocument();

    // open order #2: qty +10, price $3200.00, pl $-100.00
    // Template: {pl >= 0 ? '+' : ''}${pl.toFixed(2)}  =>  "$-100.00"
    expect(screen.getByText('+10')).toBeInTheDocument();
    expect(screen.getByText('$3200.00')).toBeInTheDocument();
    expect(screen.getByText('$-100.00')).toBeInTheDocument();
  });

  // 8
  it('shows pending orders section when there are pending orders', () => {
    renderPanel();
    expect(screen.getByText('Pending Orders')).toBeInTheDocument();
  });

  // 9
  it('pending orders show instrument symbol and Pending status', () => {
    renderPanel();
    expect(screen.getByText('XRP/USD')).toBeInTheDocument();
    expect(screen.getByText('Pending')).toBeInTheDocument();
  });

  // 10
  it('close (X) button on order opens ConfirmDialog', () => {
    renderPanel();
    const closeButtons = getOrderCloseButtons();
    expect(closeButtons.length).toBe(2);

    fireEvent.click(closeButtons[0]);

    // ConfirmDialog renders title and message
    expect(screen.getByText('Close this order?')).toBeInTheDocument();
    expect(screen.getByText('Cancel this order?')).toBeInTheDocument();
  });

  // 11
  it('ConfirmDialog confirm calls fetch POST /api/orders/{id}/close', async () => {
    localStorage.setItem('auth_token', 'test-token');
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ new_balance: 10000 }),
    });
    vi.stubGlobal('fetch', mockFetch);

    renderPanel();

    const closeButtons = getOrderCloseButtons();
    fireEvent.click(closeButtons[0]);

    // Click Confirm in dialog
    fireEvent.click(screen.getByText('Confirm'));

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        '/api/orders/1/close',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            Authorization: 'Bearer test-token',
          }),
        }),
      );
    });
  });

  // 12
  it('ConfirmDialog cancel closes dialog without API call', () => {
    const mockFetch = vi.fn();
    vi.stubGlobal('fetch', mockFetch);

    renderPanel();

    const closeButtons = getOrderCloseButtons();
    fireEvent.click(closeButtons[0]);

    // Dialog is open
    expect(screen.getByText('Close this order?')).toBeInTheDocument();

    // Click Cancel
    fireEvent.click(screen.getByText('Cancel'));

    // Dialog should be closed (ConfirmDialog returns null when !open)
    expect(screen.queryByText('Cancel this order?')).not.toBeInTheDocument();
    expect(mockFetch).not.toHaveBeenCalled();
  });

  // 13
  it('successful close calls setBalance, loadOrders, loadClosedOrders', async () => {
    localStorage.setItem('auth_token', 'test-token');
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ new_balance: 9500 }),
    });
    vi.stubGlobal('fetch', mockFetch);

    const { ctx } = renderPanel();

    const closeButtons = getOrderCloseButtons();
    fireEvent.click(closeButtons[0]);
    fireEvent.click(screen.getByText('Confirm'));

    await waitFor(() => {
      expect(ctx.setBalance).toHaveBeenCalledWith(9500);
      expect(ctx.loadOrders).toHaveBeenCalledWith(true);
      expect(ctx.loadClosedOrders).toHaveBeenCalled();
    });
  });

  // 14
  it('failed close shows toast.error', async () => {
    localStorage.setItem('auth_token', 'test-token');
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      json: () => Promise.resolve({ error: 'Insufficient funds' }),
    });
    vi.stubGlobal('fetch', mockFetch);

    renderPanel();

    const closeButtons = getOrderCloseButtons();
    fireEvent.click(closeButtons[0]);
    fireEvent.click(screen.getByText('Confirm'));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ description: 'Insufficient funds' }),
      );
    });
  });

  // 15
  it('close without auth token shows toast.error', async () => {
    // No auth_token in localStorage
    renderPanel();

    const closeButtons = getOrderCloseButtons();
    fireEvent.click(closeButtons[0]);
    fireEvent.click(screen.getByText('Confirm'));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalled();
    });
  });

  // 16
  it('back button (ArrowLeft) calls onClose', () => {
    renderPanel();
    // The ArrowLeft button is the first button in the header bar, containing the arrow-left SVG
    const backButton = screen.getAllByRole('button').find((btn) =>
      btn.querySelector('svg.lucide-arrow-left'),
    );
    expect(backButton).toBeDefined();
    fireEvent.click(backButton!);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  // 17
  it('renders in Russian language', () => {
    renderPanel({}, 'ru');
    expect(screen.getByText('Сделки')).toBeInTheDocument();
    expect(screen.getByText('Чистая сумма:')).toBeInTheDocument();
    // The label span is the one with class "text-gray-600" (not "font-semibold")
    const plLabel = screen.getByText((_, el) => {
      if (el?.tagName !== 'SPAN') return false;
      return el.classList.contains('text-gray-600') && el.textContent === 'Чистая прибыль/убыток:';
    });
    expect(plLabel).toBeInTheDocument();
  });
});
