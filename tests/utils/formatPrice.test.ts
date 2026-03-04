import { describe, it, expect } from 'vitest';
import { formatPrice } from '../../utils/formatPrice';

describe('formatPrice', () => {
  describe('invalid numbers', () => {
    it.each([
      [NaN, undefined, '—'],
      [Infinity, undefined, '—'],
      [-Infinity, undefined, '—'],
    ])('should return "—" for %s', (price, category, expected) => {
      expect(formatPrice(price, category)).toBe(expected);
    });
  });

  describe('price >= 10000 (2 decimal places)', () => {
    it.each([
      [10000, undefined, '10000'],
      [65432.1, undefined, '65432.1'],
      [99999.99, undefined, '99999.99'],
    ])('formatPrice(%s) should return "%s"', (price, category, expected) => {
      expect(formatPrice(price, category)).toBe(expected);
    });
  });

  describe('price >= 1000 and < 10000 (2 decimal places)', () => {
    it.each([
      [1234.56, undefined, '1234.56'],
      [1234.5, undefined, '1234.5'],
      [1234.0, undefined, '1234'],
      [9999.99, undefined, '9999.99'],
    ])('formatPrice(%s) should return "%s"', (price, category, expected) => {
      expect(formatPrice(price, category)).toBe(expected);
    });
  });

  describe('price >= 100 and < 1000 (3 decimal places)', () => {
    it.each([
      [100.0, undefined, '100'],
      [100.01, undefined, '100.01'],
      [100.123, undefined, '100.123'],
      [500.12, 'crypto', '500.12'],
      [999.999, undefined, '999.999'],
      [123.456, undefined, '123.456'],
    ])('formatPrice(%s) should return "%s"', (price, category, expected) => {
      expect(formatPrice(price, category)).toBe(expected);
    });
  });

  describe('price >= 10 and < 100 (4 decimal places)', () => {
    it.each([
      [10.0, undefined, '10'],
      [12.3456, undefined, '12.3456'],
      [99.9999, undefined, '99.9999'],
      [50.5, undefined, '50.5'],
    ])('formatPrice(%s) should return "%s"', (price, category, expected) => {
      expect(formatPrice(price, category)).toBe(expected);
    });
  });

  describe('price >= 1 and < 10 (4 decimal places)', () => {
    it.each([
      [1.0, undefined, '1'],
      [1.234, undefined, '1.234'],
      [1.2345, undefined, '1.2345'],
      [1.23456, undefined, '1.2346'], // toFixed(4) rounds
      [5.6789, 'crypto', '5.6789'],
      [1.001, undefined, '1.001'],
      [1.0001, undefined, '1.0001'],
      [1.2, undefined, '1.2'],
      [1.23, undefined, '1.23'],
    ])('formatPrice(%s) should return "%s"', (price, category, expected) => {
      expect(formatPrice(price, category)).toBe(expected);
    });
  });

  describe('price >= 0.01 and < 1 (6 decimal places)', () => {
    it.each([
      [0.5, undefined, '0.5'],
      [0.01, undefined, '0.01'],
      [0.12, undefined, '0.12'],
      [0.123, undefined, '0.123'],
      [0.1234, undefined, '0.1234'],
      [0.7043, undefined, '0.7043'],
      [0.704300, undefined, '0.7043'],
      [0.123456, undefined, '0.123456'],
      [0.1, undefined, '0.1'],
      [0.99, undefined, '0.99'],
      [0.05, undefined, '0.05'],
      [0.05, 'crypto', '0.05'],
      [0.05, 'forex', '0.05'],
    ])('formatPrice(%s, %s) should return "%s"', (price, category, expected) => {
      expect(formatPrice(price, category)).toBe(expected);
    });
  });

  describe('price >= 0.0001 and < 0.01 (8 decimal places)', () => {
    it.each([
      [0.0001, undefined, '0.0001'],
      [0.001, undefined, '0.001'],
      [0.001234, undefined, '0.001234'],
      [0.005, undefined, '0.005'],
      [0.0099, undefined, '0.0099'],
      [0.00001, undefined, '0.00001'],
      [0.00005, undefined, '0.00005'],
      [0.000099, undefined, '0.000099'],
      [0.000001, undefined, '0.000001'],
      [0.0001, 'crypto', '0.0001'],
      [0.00009999, 'crypto', '0.00009999'],
    ])('formatPrice(%s, %s) should return "%s"', (price, category, expected) => {
      expect(formatPrice(price, category)).toBe(expected);
    });
  });

  describe('price > 0 and < 0.0001 (8 decimal places)', () => {
    it.each([
      [0.0000001, undefined, '0.0000001'],
      [0.00000001, undefined, '0.00000001'],
      [0.0000005, undefined, '0.0000005'],
      [0.0000001, 'crypto', '0.0000001'],
    ])('formatPrice(%s, %s) should return "%s"', (price, category, expected) => {
      expect(formatPrice(price, category)).toBe(expected);
    });
  });

  describe('price = 0', () => {
    it('should return "0" for zero price', () => {
      expect(formatPrice(0)).toBe('0');
    });

    it('should return "0" for zero price with crypto category', () => {
      expect(formatPrice(0, 'crypto')).toBe('0');
    });
  });

  describe('trailing zeros trimming', () => {
    it('should strip trailing zeros from decimal portion', () => {
      expect(formatPrice(1.2)).toBe('1.2');       // 1.2000 -> 1.2
      expect(formatPrice(100.1)).toBe('100.1');    // 100.100 -> 100.1
      expect(formatPrice(100.0)).toBe('100');      // 100.000 -> 100
    });

    it('should strip the decimal point if only zeros follow', () => {
      expect(formatPrice(5.0)).toBe('5');
      expect(formatPrice(200.0)).toBe('200');
    });
  });

  describe('negative prices', () => {
    it('should format negative prices the same way', () => {
      expect(formatPrice(-1)).toBe('-1');
      expect(formatPrice(-100.5)).toBe('-100.5');
    });
  });

  describe('category parameter does not affect precision', () => {
    it('should format the same regardless of category', () => {
      expect(formatPrice(0.7043, undefined)).toBe('0.7043');
      expect(formatPrice(0.7043, 'crypto')).toBe('0.7043');
      expect(formatPrice(0.7043, 'forex')).toBe('0.7043');
      expect(formatPrice(0.7043, 'commodity')).toBe('0.7043');
    });
  });
});
