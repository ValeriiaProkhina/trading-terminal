import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import React, { ReactNode } from 'react';
import { TradingProvider, useTradingContext } from '../../contexts/TradingContext';

/**
 * Wrapper component that renders children inside TradingProvider.
 * Used by renderHook to provide the context for useTradingContext.
 */
function createWrapper() {
  return ({ children }: { children: ReactNode }) => (
    <TradingProvider>{children}</TradingProvider>
  );
}

describe('TradingContext', () => {
  // ─────────────────────────────────────────────────
  // 1. Error when used outside TradingProvider
  // ─────────────────────────────────────────────────
  describe('useTradingContext outside provider', () => {
    it('should throw error when used outside TradingProvider', () => {
      // Suppress React error boundary console output during this test
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

      expect(() => {
        renderHook(() => useTradingContext());
      }).toThrow('useTradingContext must be used within TradingProvider');

      spy.mockRestore();
    });
  });

  // ─────────────────────────────────────────────────
  // 2. Returns context when used inside TradingProvider
  // ─────────────────────────────────────────────────
  describe('useTradingContext inside provider', () => {
    it('should return context value without throwing', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      expect(result.current).toBeDefined();
    });
  });

  // ─────────────────────────────────────────────────
  // 3. Default values
  // ─────────────────────────────────────────────────
  describe('default values', () => {
    it('should have instruments as empty array', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.instruments).toEqual([]);
    });

    it('should have selectedInstrument as null', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.selectedInstrument).toBeNull();
    });

    it('should have selectedCategory as null', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.selectedCategory).toBeNull();
    });

    it('should have balance as null', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.balance).toBeNull();
    });

    it('should have loadingBalance as true', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.loadingBalance).toBe(true);
    });

    it('should have loadingInstruments as true', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.loadingInstruments).toBe(true);
    });

    it('should have orders as empty array', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.orders).toEqual([]);
    });

    it('should have loadingOrders as false', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.loadingOrders).toBe(false);
    });

    it('should have netAmount as 0', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.netAmount).toBe(0);
    });

    it('should have netPL as 0', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.netPL).toBe(0);
    });

    it('should have netPLPct as null', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.netPLPct).toBeNull();
    });

    it('should have byInstrument as empty object', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.byInstrument).toEqual({});
    });

    it('should have quantity as "4"', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.quantity).toBe('4');
    });

    it('should have leverage as 1', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.leverage).toBe(1);
    });

    it('should have buyWhenPrice as false', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.buyWhenPrice).toBe(false);
    });

    it('should have buyWhenPriceValue as empty string', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.buyWhenPriceValue).toBe('');
    });

    it('should have stopLoss as false', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.stopLoss).toBe(false);
    });

    it('should have stopLossValue as empty string', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.stopLossValue).toBe('');
    });

    it('should have takeProfit as false', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.takeProfit).toBe(false);
    });

    it('should have takeProfitValue as empty string', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.takeProfitValue).toBe('');
    });

    it('should have showAdvancedOrders as false', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.showAdvancedOrders).toBe(false);
    });

    it('should have sellOrderId as null', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.sellOrderId).toBeNull();
    });

    it('should have sellQuantity as "1"', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.sellQuantity).toBe('1');
    });

    it('should have sellPreview as null', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.sellPreview).toBeNull();
    });

    it('should have loadingSellPreview as false', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.loadingSellPreview).toBe(false);
    });

    it('should have portfolioTab as "trades"', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.portfolioTab).toBe('trades');
    });

    it('should have expandedInstruments as empty Set', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.expandedInstruments).toBeInstanceOf(Set);
      expect(result.current.expandedInstruments.size).toBe(0);
    });

    it('should have expandAll as false', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.expandAll).toBe(false);
    });

    it('should have closedOrders as empty array', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.closedOrders).toEqual([]);
    });

    it('should have loadingClosedOrders as false', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.loadingClosedOrders).toBe(false);
    });

    it('should have totalClosedPL as null', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.totalClosedPL).toBeNull();
    });

    it('should have creditEnabled as false', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.creditEnabled).toBe(false);
    });

    it('should have leverageEnabled as false', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.leverageEnabled).toBe(false);
    });

    it('should have disabledMarkets as empty array', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.disabledMarkets).toEqual([]);
    });

    it('should have showOrderPanel as false', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.showOrderPanel).toBe(false);
    });

    it('should have showSellPanel as false', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.showSellPanel).toBe(false);
    });

    it('should have showTradesPanel as false', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.showTradesPanel).toBe(false);
    });

    it('should have showPortfolioPanel as false', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.showPortfolioPanel).toBe(false);
    });

    it('should have showProfilePanel as false', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.showProfilePanel).toBe(false);
    });

    it('should have creditAmount as null', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.creditAmount).toBeNull();
    });

    it('should have creditBalance as null', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.creditBalance).toBeNull();
    });

    it('should have creditAccount as null', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.creditAccount).toBeNull();
    });

    it('should have freeMargin as null', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.freeMargin).toBeNull();
    });

    it('should have margin as null', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.margin).toBeNull();
    });

    it('should have usedCredit as null', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });
      expect(result.current.usedCredit).toBeNull();
    });
  });

  // ─────────────────────────────────────────────────
  // 4. Setter functions — Instruments
  // ─────────────────────────────────────────────────
  describe('instrument setters', () => {
    it('should update instruments via setInstruments', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      const mockInstruments = [
        {
          name: 'BTC/USD',
          icon: 'btc.png',
          change: '+100',
          changePercent: '+2%',
          sellPrice: '49000',
          buyPrice: '49100',
          chartPath: '/chart/btc',
          chartColor: '#f7931a',
          category: 'crypto',
        },
      ];

      act(() => {
        result.current.setInstruments(mockInstruments);
      });

      expect(result.current.instruments).toEqual(mockInstruments);
      expect(result.current.instruments).toHaveLength(1);
      expect(result.current.instruments[0].name).toBe('BTC/USD');
    });

    it('should update selectedInstrument via setSelectedInstrument', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setSelectedInstrument('ETH/USD');
      });

      expect(result.current.selectedInstrument).toBe('ETH/USD');
    });

    it('should set selectedInstrument back to null', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setSelectedInstrument('ETH/USD');
      });
      act(() => {
        result.current.setSelectedInstrument(null);
      });

      expect(result.current.selectedInstrument).toBeNull();
    });

    it('should update selectedCategory via setSelectedCategory', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setSelectedCategory('crypto');
      });

      expect(result.current.selectedCategory).toBe('crypto');
    });

    it('should update loadingInstruments via setLoadingInstruments', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setLoadingInstruments(false);
      });

      expect(result.current.loadingInstruments).toBe(false);
    });
  });

  // ─────────────────────────────────────────────────
  // 5. Setter functions — Balance
  // ─────────────────────────────────────────────────
  describe('balance setters', () => {
    it('should update balance via setBalance', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setBalance(10000);
      });

      expect(result.current.balance).toBe(10000);
    });

    it('should update loadingBalance via setLoadingBalance', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setLoadingBalance(false);
      });

      expect(result.current.loadingBalance).toBe(false);
    });
  });

  // ─────────────────────────────────────────────────
  // 6. Setter functions — Orders
  // ─────────────────────────────────────────────────
  describe('order setters', () => {
    it('should update orders via setOrders', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      const mockOrders = [
        { id: 1, symbol: 'BTC/USD', amount: 0.5 },
        { id: 2, symbol: 'ETH/USD', amount: 2.0 },
      ];

      act(() => {
        result.current.setOrders(mockOrders);
      });

      expect(result.current.orders).toEqual(mockOrders);
      expect(result.current.orders).toHaveLength(2);
    });

    it('should update loadingOrders via setLoadingOrders', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setLoadingOrders(true);
      });

      expect(result.current.loadingOrders).toBe(true);
    });

    it('should update netAmount via setNetAmount', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setNetAmount(5000);
      });

      expect(result.current.netAmount).toBe(5000);
    });

    it('should update netPL via setNetPL', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setNetPL(-250.5);
      });

      expect(result.current.netPL).toBe(-250.5);
    });

    it('should update netPLPct via setNetPLPct', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setNetPLPct(3.75);
      });

      expect(result.current.netPLPct).toBe(3.75);
    });

    it('should update byInstrument via setByInstrument', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      const data = {
        'BTC/USD': { net_amount: 1.5, net_pl: 200, avg_entry_price: 48000 },
      };

      act(() => {
        result.current.setByInstrument(data);
      });

      expect(result.current.byInstrument).toEqual(data);
      expect(result.current.byInstrument['BTC/USD'].net_pl).toBe(200);
    });
  });

  // ─────────────────────────────────────────────────
  // 7. Setter functions — Order Form State
  // ─────────────────────────────────────────────────
  describe('order form setters', () => {
    it('should update quantity via setQuantity', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setQuantity('10');
      });

      expect(result.current.quantity).toBe('10');
    });

    it('should update leverage via setLeverage', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setLeverage(50);
      });

      expect(result.current.leverage).toBe(50);
    });

    it('should update buyWhenPrice via setBuyWhenPrice', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setBuyWhenPrice(true);
      });

      expect(result.current.buyWhenPrice).toBe(true);
    });

    it('should update buyWhenPriceValue via setBuyWhenPriceValue', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setBuyWhenPriceValue('50000');
      });

      expect(result.current.buyWhenPriceValue).toBe('50000');
    });

    it('should update stopLoss via setStopLoss', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setStopLoss(true);
      });

      expect(result.current.stopLoss).toBe(true);
    });

    it('should update stopLossValue via setStopLossValue', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setStopLossValue('45000');
      });

      expect(result.current.stopLossValue).toBe('45000');
    });

    it('should update takeProfit via setTakeProfit', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setTakeProfit(true);
      });

      expect(result.current.takeProfit).toBe(true);
    });

    it('should update takeProfitValue via setTakeProfitValue', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setTakeProfitValue('55000');
      });

      expect(result.current.takeProfitValue).toBe('55000');
    });

    it('should update showAdvancedOrders via setShowAdvancedOrders', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setShowAdvancedOrders(true);
      });

      expect(result.current.showAdvancedOrders).toBe(true);
    });
  });

  // ─────────────────────────────────────────────────
  // 8. Setter functions — Sell Panel State
  // ─────────────────────────────────────────────────
  describe('sell panel setters', () => {
    it('should update sellOrderId via setSellOrderId', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setSellOrderId(42);
      });

      expect(result.current.sellOrderId).toBe(42);
    });

    it('should set sellOrderId back to null', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setSellOrderId(42);
      });
      act(() => {
        result.current.setSellOrderId(null);
      });

      expect(result.current.sellOrderId).toBeNull();
    });

    it('should update sellQuantity via setSellQuantity', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setSellQuantity('5');
      });

      expect(result.current.sellQuantity).toBe('5');
    });

    it('should update sellPreview via setSellPreview', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      const preview = { estimated_pl: 150.25, estimated_pl_pct: 3.5 };

      act(() => {
        result.current.setSellPreview(preview);
      });

      expect(result.current.sellPreview).toEqual(preview);
    });

    it('should update loadingSellPreview via setLoadingSellPreview', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setLoadingSellPreview(true);
      });

      expect(result.current.loadingSellPreview).toBe(true);
    });
  });

  // ─────────────────────────────────────────────────
  // 9. Setter functions — Portfolio State
  // ─────────────────────────────────────────────────
  describe('portfolio setters', () => {
    it('should update portfolioTab via setPortfolioTab', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setPortfolioTab('closed');
      });

      expect(result.current.portfolioTab).toBe('closed');
    });

    it.each(['trades', 'orders', 'alerts', 'closed'] as const)(
      'should accept portfolioTab value "%s"',
      (tab) => {
        const { result } = renderHook(() => useTradingContext(), {
          wrapper: createWrapper(),
        });

        act(() => {
          result.current.setPortfolioTab(tab);
        });

        expect(result.current.portfolioTab).toBe(tab);
      }
    );

    it('should update expandAll via setExpandAll', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setExpandAll(true);
      });

      expect(result.current.expandAll).toBe(true);
    });

    it('should update expandedInstruments via setExpandedInstruments', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      const instruments = new Set(['BTC/USD', 'ETH/USD']);

      act(() => {
        result.current.setExpandedInstruments(instruments);
      });

      expect(result.current.expandedInstruments).toEqual(instruments);
      expect(result.current.expandedInstruments.has('BTC/USD')).toBe(true);
      expect(result.current.expandedInstruments.has('ETH/USD')).toBe(true);
      expect(result.current.expandedInstruments.size).toBe(2);
    });
  });

  // ─────────────────────────────────────────────────
  // 10. Setter functions — Closed Orders
  // ─────────────────────────────────────────────────
  describe('closed orders setters', () => {
    it('should update closedOrders via setClosedOrders', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      const mockClosed = [
        { id: 10, symbol: 'XAU/USD', pl: 100 },
        { id: 11, symbol: 'BTC/USD', pl: -50 },
      ];

      act(() => {
        result.current.setClosedOrders(mockClosed);
      });

      expect(result.current.closedOrders).toEqual(mockClosed);
      expect(result.current.closedOrders).toHaveLength(2);
    });

    it('should update loadingClosedOrders via setLoadingClosedOrders', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setLoadingClosedOrders(true);
      });

      expect(result.current.loadingClosedOrders).toBe(true);
    });

    it('should update totalClosedPL via setTotalClosedPL', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setTotalClosedPL(1234.56);
      });

      expect(result.current.totalClosedPL).toBe(1234.56);
    });
  });

  // ─────────────────────────────────────────────────
  // 11. Panel toggles
  // ─────────────────────────────────────────────────
  describe('panel toggle setters', () => {
    it('should update showOrderPanel via setShowOrderPanel', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setShowOrderPanel(true);
      });

      expect(result.current.showOrderPanel).toBe(true);
    });

    it('should update showSellPanel via setShowSellPanel', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setShowSellPanel(true);
      });

      expect(result.current.showSellPanel).toBe(true);
    });

    it('should update showTradesPanel via setShowTradesPanel', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setShowTradesPanel(true);
      });

      expect(result.current.showTradesPanel).toBe(true);
    });

    it('should update showPortfolioPanel via setShowPortfolioPanel', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setShowPortfolioPanel(true);
      });

      expect(result.current.showPortfolioPanel).toBe(true);
    });

    it('should update showProfilePanel via setShowProfilePanel', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setShowProfilePanel(true);
      });

      expect(result.current.showProfilePanel).toBe(true);
    });

    it('should toggle panel from true back to false', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setShowOrderPanel(true);
      });
      expect(result.current.showOrderPanel).toBe(true);

      act(() => {
        result.current.setShowOrderPanel(false);
      });
      expect(result.current.showOrderPanel).toBe(false);
    });
  });

  // ─────────────────────────────────────────────────
  // 12. Credit fields
  // ─────────────────────────────────────────────────
  describe('credit field setters', () => {
    it('should update creditAmount via setCreditAmount', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setCreditAmount(5000);
      });

      expect(result.current.creditAmount).toBe(5000);
    });

    it('should update creditBalance via setCreditBalance', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setCreditBalance(3000);
      });

      expect(result.current.creditBalance).toBe(3000);
    });

    it('should update creditAccount via setCreditAccount', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setCreditAccount(12345);
      });

      expect(result.current.creditAccount).toBe(12345);
    });

    it('should update creditEnabled via setCreditEnabled', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setCreditEnabled(true);
      });

      expect(result.current.creditEnabled).toBe(true);
    });
  });

  // ─────────────────────────────────────────────────
  // 13. Margin fields
  // ─────────────────────────────────────────────────
  describe('margin field setters', () => {
    it('should update freeMargin via setFreeMargin', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setFreeMargin(7500);
      });

      expect(result.current.freeMargin).toBe(7500);
    });

    it('should update margin via setMargin', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setMargin(2500);
      });

      expect(result.current.margin).toBe(2500);
    });

    it('should update usedCredit via setUsedCredit', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setUsedCredit(1000);
      });

      expect(result.current.usedCredit).toBe(1000);
    });
  });

  // ─────────────────────────────────────────────────
  // 14. Feature flags
  // ─────────────────────────────────────────────────
  describe('feature flag setters', () => {
    it('should update leverageEnabled via setLeverageEnabled', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setLeverageEnabled(true);
      });

      expect(result.current.leverageEnabled).toBe(true);
    });

    it('should update disabledMarkets via setDisabledMarkets', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setDisabledMarkets(['bonds', 'etfs']);
      });

      expect(result.current.disabledMarkets).toEqual(['bonds', 'etfs']);
    });

    it('should allow setting disabledMarkets to empty array', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setDisabledMarkets(['crypto']);
      });
      act(() => {
        result.current.setDisabledMarkets([]);
      });

      expect(result.current.disabledMarkets).toEqual([]);
    });
  });

  // ─────────────────────────────────────────────────
  // 15. Callable functions — loadOrders, loadClosedOrders
  // ─────────────────────────────────────────────────
  describe('callable functions', () => {
    it('should have loadOrders as a callable function', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      expect(typeof result.current.loadOrders).toBe('function');
    });

    it('should call loadOrders without throwing', async () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        await expect(result.current.loadOrders()).resolves.toBeUndefined();
      });
    });

    it('should call loadOrders with showLoading parameter without throwing', async () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        await expect(result.current.loadOrders(true)).resolves.toBeUndefined();
      });
    });

    it('should have loadClosedOrders as a callable function', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      expect(typeof result.current.loadClosedOrders).toBe('function');
    });

    it('should call loadClosedOrders without throwing', async () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        await expect(result.current.loadClosedOrders()).resolves.toBeUndefined();
      });
    });
  });

  // ─────────────────────────────────────────────────
  // 16. Multiple state updates in sequence
  // ─────────────────────────────────────────────────
  describe('multiple state updates', () => {
    it('should handle multiple setters in a single act', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setBalance(10000);
        result.current.setQuantity('5');
        result.current.setLeverage(10);
        result.current.setSelectedInstrument('XAU/USD');
        result.current.setShowOrderPanel(true);
      });

      expect(result.current.balance).toBe(10000);
      expect(result.current.quantity).toBe('5');
      expect(result.current.leverage).toBe(10);
      expect(result.current.selectedInstrument).toBe('XAU/USD');
      expect(result.current.showOrderPanel).toBe(true);
    });

    it('should maintain independent state updates', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.setBalance(5000);
      });

      act(() => {
        result.current.setQuantity('10');
      });

      // Earlier state should be preserved
      expect(result.current.balance).toBe(5000);
      expect(result.current.quantity).toBe('10');
    });
  });

  // ─────────────────────────────────────────────────
  // 17. Window refs cleanup
  // ─────────────────────────────────────────────────
  describe('window refs lifecycle', () => {
    it('should expose __tradingProviderRefs on window when mounted', () => {
      const { result } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      // After mount, refs should be available on window
      expect((window as any).__tradingProviderRefs).toBeDefined();
      expect((window as any).__tradingProviderRefs.loadOrdersRef).toBeDefined();
      expect((window as any).__tradingProviderRefs.loadClosedOrdersRef).toBeDefined();
    });

    it('should clean up __tradingProviderRefs on unmount', () => {
      const { unmount } = renderHook(() => useTradingContext(), {
        wrapper: createWrapper(),
      });

      unmount();

      expect((window as any).__tradingProviderRefs).toBeUndefined();
    });
  });
});
