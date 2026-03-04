import { describe, it, expect } from 'vitest';
import { getTradingSession, getTradingTimezone } from '../../utils/trading/sessionUtils';

describe('getTradingSession', () => {
  describe('crypto category', () => {
    it('should return "24x7" for crypto', () => {
      expect(getTradingSession('crypto')).toBe('24x7');
    });

    it('should return "24x7" for crypto regardless of exchange', () => {
      expect(getTradingSession('crypto', 'BINANCE')).toBe('24x7');
      expect(getTradingSession('crypto', 'COINBASE')).toBe('24x7');
    });
  });

  describe('forex category', () => {
    it('should return "0000-2359:12345" for forex', () => {
      expect(getTradingSession('forex')).toBe('0000-2359:12345');
    });

    it('should return "0000-2359:12345" for forex regardless of exchange', () => {
      expect(getTradingSession('forex', 'OANDA')).toBe('0000-2359:12345');
    });
  });

  describe('commodity category', () => {
    it('should return "0000-2359:12345" for commodity', () => {
      expect(getTradingSession('commodity')).toBe('0000-2359:12345');
    });

    it('should return "0000-2359:12345" for commodity regardless of exchange', () => {
      expect(getTradingSession('commodity', 'CME')).toBe('0000-2359:12345');
    });
  });

  describe('indices category with US exchanges', () => {
    it.each([
      ['NASDAQ'],
      ['NYSE'],
      ['AMEX'],
      ['US'],
    ])('should return "1430-2100:12345" for indices + %s', (exchange) => {
      expect(getTradingSession('indices', exchange)).toBe('1430-2100:12345');
    });
  });

  describe('etf category with US exchanges', () => {
    it.each([
      ['NASDAQ'],
      ['NYSE'],
      ['AMEX'],
      ['US'],
    ])('should return "1430-2100:12345" for etf + %s', (exchange) => {
      expect(getTradingSession('etf', exchange)).toBe('1430-2100:12345');
    });
  });

  describe('indices/etf category with European exchanges', () => {
    it.each([
      ['LSE'],
      ['XETR'],
      ['EURONEXT'],
      ['LONDON'],
      ['FRANKFURT'],
      ['EUROPE'],
    ])('should return "0800-1630:12345" for indices + %s', (exchange) => {
      expect(getTradingSession('indices', exchange)).toBe('0800-1630:12345');
    });

    it('should return "0800-1630:12345" for etf + LSE', () => {
      expect(getTradingSession('etf', 'LSE')).toBe('0800-1630:12345');
    });
  });

  describe('indices/etf category with Asian exchanges', () => {
    it.each([
      ['TSE'],
      ['HKEX'],
      ['SSE'],
      ['TOKYO'],
      ['HONG'],
      ['SHANGHAI'],
      ['ASIA'],
    ])('should return "0100-0700:12345" for indices + %s', (exchange) => {
      expect(getTradingSession('indices', exchange)).toBe('0100-0700:12345');
    });

    it('should return "0100-0700:12345" for etf + TSE', () => {
      expect(getTradingSession('etf', 'TSE')).toBe('0100-0700:12345');
    });
  });

  describe('indices/etf default (unrecognized exchange)', () => {
    it('should default to US hours for indices with unknown exchange', () => {
      expect(getTradingSession('indices', 'UNKNOWN')).toBe('1430-2100:12345');
    });

    it('should default to US hours for etf with unknown exchange', () => {
      expect(getTradingSession('etf', 'UNKNOWN')).toBe('1430-2100:12345');
    });

    it('should default to US hours for indices with no exchange', () => {
      expect(getTradingSession('indices')).toBe('1430-2100:12345');
    });
  });

  describe('exchange case insensitivity', () => {
    it('should handle lowercase exchange names', () => {
      expect(getTradingSession('indices', 'nasdaq')).toBe('1430-2100:12345');
      expect(getTradingSession('indices', 'lse')).toBe('0800-1630:12345');
      expect(getTradingSession('indices', 'tse')).toBe('0100-0700:12345');
    });

    it('should handle mixed case exchange names', () => {
      expect(getTradingSession('indices', 'Nasdaq')).toBe('1430-2100:12345');
    });
  });

  describe('default category (unknown or undefined)', () => {
    it('should return "24x7" for undefined category', () => {
      expect(getTradingSession()).toBe('24x7');
    });

    it('should return "24x7" for unknown category', () => {
      expect(getTradingSession('bonds')).toBe('24x7');
    });

    it('should return "24x7" for empty string category', () => {
      expect(getTradingSession('')).toBe('24x7');
    });
  });
});

describe('getTradingTimezone', () => {
  describe('US exchanges', () => {
    it.each([
      ['NASDAQ', 'America/New_York'],
      ['NYSE', 'America/New_York'],
      ['AMEX', 'America/New_York'],
      ['US', 'America/New_York'],
    ])('should return "%s" timezone for %s exchange', (exchange, timezone) => {
      expect(getTradingTimezone(exchange)).toBe(timezone);
    });
  });

  describe('European exchanges', () => {
    it.each([
      ['LSE', 'Europe/London'],
      ['LONDON', 'Europe/London'],
      ['XETR', 'Europe/Berlin'],
      ['FRANKFURT', 'Europe/Berlin'],
      ['EURONEXT', 'Europe/Paris'],
      ['EUROPE', 'Europe/Paris'],
    ])('should return correct timezone for %s', (exchange, timezone) => {
      expect(getTradingTimezone(exchange)).toBe(timezone);
    });
  });

  describe('Asian exchanges', () => {
    it.each([
      ['TSE', 'Asia/Tokyo'],
      ['TOKYO', 'Asia/Tokyo'],
      ['HKEX', 'Asia/Hong_Kong'],
      ['HONG', 'Asia/Hong_Kong'],
      ['SSE', 'Asia/Shanghai'],
      ['SHANGHAI', 'Asia/Shanghai'],
      ['ASIA', 'Asia/Tokyo'],
    ])('should return correct timezone for %s', (exchange, timezone) => {
      expect(getTradingTimezone(exchange)).toBe(timezone);
    });
  });

  describe('default timezone', () => {
    it('should return "Etc/UTC" for unknown exchange', () => {
      expect(getTradingTimezone('UNKNOWN')).toBe('Etc/UTC');
    });

    it('should return "Etc/UTC" when no exchange provided', () => {
      expect(getTradingTimezone()).toBe('Etc/UTC');
    });

    it('should return "Etc/UTC" for empty string', () => {
      expect(getTradingTimezone('')).toBe('Etc/UTC');
    });

    it('should return "Etc/UTC" for undefined', () => {
      expect(getTradingTimezone(undefined)).toBe('Etc/UTC');
    });
  });

  describe('case insensitivity', () => {
    it('should handle lowercase exchange names', () => {
      expect(getTradingTimezone('nasdaq')).toBe('America/New_York');
      expect(getTradingTimezone('lse')).toBe('Europe/London');
      expect(getTradingTimezone('tse')).toBe('Asia/Tokyo');
    });

    it('should handle mixed case exchange names', () => {
      expect(getTradingTimezone('Nasdaq')).toBe('America/New_York');
      expect(getTradingTimezone('Lse')).toBe('Europe/London');
    });
  });

  describe('exchange substring matching', () => {
    it('should match when exchange contains keyword (e.g. "MY_NASDAQ_EX")', () => {
      expect(getTradingTimezone('MY_NASDAQ_EX')).toBe('America/New_York');
    });

    it('should match HONG KONG as it contains HONG', () => {
      expect(getTradingTimezone('HONG KONG')).toBe('Asia/Hong_Kong');
    });
  });
});
