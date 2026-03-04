import { describe, it, expect } from 'vitest';
import { sanitizeText } from '../../utils/sanitize';

describe('sanitizeText', () => {
  describe('HTML tag stripping', () => {
    it('should strip script tags', () => {
      expect(sanitizeText('<script>alert(1)</script>')).toBe('alert(1)');
    });

    it('should strip simple HTML tags', () => {
      expect(sanitizeText('<b>bold</b>')).toBe('bold');
    });

    it('should strip nested HTML tags', () => {
      expect(sanitizeText('<div><b>bold</b></div>')).toBe('bold');
    });

    it('should strip tags with attributes', () => {
      expect(sanitizeText('<a href="http://evil.com">click</a>')).toBe('click');
    });

    it('should strip self-closing tags', () => {
      expect(sanitizeText('hello<br/>world')).toBe('helloworld');
      expect(sanitizeText('hello<br />world')).toBe('helloworld');
      expect(sanitizeText('hello<img src="x" />world')).toBe('helloworld');
    });

    it('should strip tags and leave only text', () => {
      expect(sanitizeText('<div class="x"><span>text</span></div>')).toBe('text');
    });

    it('should handle multiple tags in sequence', () => {
      expect(sanitizeText('<p>one</p><p>two</p>')).toBe('onetwo');
    });

    it('should handle deeply nested tags', () => {
      expect(sanitizeText('<div><ul><li><a href="#">link</a></li></ul></div>')).toBe('link');
    });

    it('should return empty string when input is only tags', () => {
      expect(sanitizeText('<div></div>')).toBe('');
      expect(sanitizeText('<br/>')).toBe('');
      expect(sanitizeText('<span class="x"></span>')).toBe('');
    });
  });

  describe('control character stripping', () => {
    it('should strip NULL character (0x00)', () => {
      expect(sanitizeText('hello\x00world')).toBe('helloworld');
    });

    it('should strip various control characters', () => {
      expect(sanitizeText('a\x01b\x02c\x03d')).toBe('abcd');
      expect(sanitizeText('a\x04b\x05c\x06d\x07e\x08f')).toBe('abcdef');
    });

    it('should strip 0x0B (vertical tab)', () => {
      expect(sanitizeText('hello\x0Bworld')).toBe('helloworld');
    });

    it('should strip 0x0C (form feed)', () => {
      expect(sanitizeText('hello\x0Cworld')).toBe('helloworld');
    });

    it('should strip 0x0E-0x1F range', () => {
      expect(sanitizeText('a\x0Eb\x0Fc\x10d\x1Fe')).toBe('abcde');
    });

    it('should strip DEL character (0x7F)', () => {
      expect(sanitizeText('hello\x7Fworld')).toBe('helloworld');
    });

    it('should preserve newline (\\n)', () => {
      expect(sanitizeText('hello\nworld')).toBe('hello\nworld');
    });

    it('should preserve tab (\\t)', () => {
      expect(sanitizeText('hello\tworld')).toBe('hello\tworld');
    });

    it('should preserve carriage return (\\r)', () => {
      expect(sanitizeText('hello\rworld')).toBe('hello\rworld');
    });
  });

  describe('whitespace trimming', () => {
    it('should trim leading whitespace', () => {
      expect(sanitizeText('   hello')).toBe('hello');
    });

    it('should trim trailing whitespace', () => {
      expect(sanitizeText('hello   ')).toBe('hello');
    });

    it('should trim both leading and trailing whitespace', () => {
      expect(sanitizeText('  hello  ')).toBe('hello');
    });

    it('should preserve internal whitespace', () => {
      expect(sanitizeText('  hello world  ')).toBe('hello world');
    });
  });

  describe('empty and edge cases', () => {
    it('should handle empty string', () => {
      expect(sanitizeText('')).toBe('');
    });

    it('should handle string with only whitespace', () => {
      expect(sanitizeText('   ')).toBe('');
    });

    it('should handle normal text without any special characters', () => {
      expect(sanitizeText('Hello World 123')).toBe('Hello World 123');
    });

    it('should handle Unicode text', () => {
      expect(sanitizeText('Привет мир')).toBe('Привет мир');
    });

    it('should handle mixed HTML, control chars, and whitespace', () => {
      expect(sanitizeText('  <b>hello\x00</b>  ')).toBe('hello');
    });

    it('should handle angle brackets that are not tags (incomplete tags)', () => {
      // The regex /<[^>]*>/g matches < up to the nearest >
      expect(sanitizeText('5 < 10 > 3')).toBe('5  3');
    });

    it('should handle HTML entities as plain text (not decoded)', () => {
      expect(sanitizeText('&amp; &lt; &gt;')).toBe('&amp; &lt; &gt;');
    });
  });
});
