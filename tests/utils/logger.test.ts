import { describe, it, expect, vi, beforeEach } from 'vitest';

// We need fresh module imports for each test since logger uses module-level state.
// The setup.ts mocks import.meta.env.DEV = true, so all log levels are enabled.

describe('logger', () => {
  let logger: typeof import('../../utils/logger').logger;

  beforeEach(async () => {
    // Clear sessionStorage before each test (setup.ts afterEach also does this)
    sessionStorage.clear();
    // Reset module cache to get a fresh logger instance
    vi.resetModules();
    const mod = await import('../../utils/logger');
    logger = mod.logger;
  });

  describe('log level methods call correct console methods', () => {
    it('logger.debug calls console.debug', () => {
      const spy = vi.spyOn(console, 'debug').mockImplementation(() => {});
      logger.debug('test message');
      expect(spy).toHaveBeenCalledOnce();
      expect(spy.mock.calls[0][0]).toContain('[Birga]');
      expect(spy.mock.calls[0][0]).toContain('test message');
    });

    it('logger.info calls console.info', () => {
      const spy = vi.spyOn(console, 'info').mockImplementation(() => {});
      logger.info('info message');
      expect(spy).toHaveBeenCalledOnce();
      expect(spy.mock.calls[0][0]).toContain('[Birga]');
      expect(spy.mock.calls[0][0]).toContain('info message');
    });

    it('logger.warn calls console.warn', () => {
      const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      logger.warn('warn message');
      expect(spy).toHaveBeenCalledOnce();
      expect(spy.mock.calls[0][0]).toContain('[Birga]');
      expect(spy.mock.calls[0][0]).toContain('warn message');
    });

    it('logger.error calls console.error', () => {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      logger.error('error message');
      expect(spy).toHaveBeenCalledOnce();
      expect(spy.mock.calls[0][0]).toContain('[Birga]');
      expect(spy.mock.calls[0][0]).toContain('error message');
    });
  });

  describe('logger.tag() prepends [Birga][tagName] prefix', () => {
    it('should prepend tag to debug messages', () => {
      const spy = vi.spyOn(console, 'debug').mockImplementation(() => {});
      const tagged = logger.tag('datafeed');
      tagged.debug('connected');
      expect(spy).toHaveBeenCalledOnce();
      expect(spy.mock.calls[0][0]).toContain('[Birga][datafeed]');
      expect(spy.mock.calls[0][0]).toContain('connected');
    });

    it('should prepend tag to info messages', () => {
      const spy = vi.spyOn(console, 'info').mockImplementation(() => {});
      const tagged = logger.tag('ws');
      tagged.info('open');
      expect(spy).toHaveBeenCalledOnce();
      expect(spy.mock.calls[0][0]).toContain('[Birga][ws]');
    });

    it('should prepend tag to warn messages', () => {
      const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const tagged = logger.tag('auth');
      tagged.warn('token expired');
      expect(spy).toHaveBeenCalledOnce();
      expect(spy.mock.calls[0][0]).toContain('[Birga][auth]');
    });

    it('should prepend tag to error messages', () => {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const tagged = logger.tag('trading');
      tagged.error('order failed');
      expect(spy).toHaveBeenCalledOnce();
      expect(spy.mock.calls[0][0]).toContain('[Birga][trading]');
    });
  });

  describe('logger.error stores errors in sessionStorage', () => {
    it('should store error in sessionStorage when logger.error is called', () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      logger.error('something broke');

      const errors = logger.getRecentErrors();
      expect(errors).toHaveLength(1);
      expect(errors[0].msg).toBe('something broke');
      expect(errors[0].t).toBeTypeOf('number');
    });

    it('should store error from tagged logger in sessionStorage', () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      logger.tag('ws').error('connection lost');

      const errors = logger.getRecentErrors();
      expect(errors).toHaveLength(1);
      expect(errors[0].msg).toBe('connection lost');
    });

    it('should serialize object arguments in stored errors', () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      logger.error('failed', { code: 500, reason: 'server error' });

      const errors = logger.getRecentErrors();
      expect(errors).toHaveLength(1);
      expect(errors[0].msg).toContain('failed');
      expect(errors[0].msg).toContain('500');
      expect(errors[0].msg).toContain('server error');
    });

    it('should accumulate multiple errors', () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      logger.error('error 1');
      logger.error('error 2');
      logger.error('error 3');

      const errors = logger.getRecentErrors();
      expect(errors).toHaveLength(3);
      expect(errors[0].msg).toBe('error 1');
      expect(errors[1].msg).toBe('error 2');
      expect(errors[2].msg).toBe('error 3');
    });
  });

  describe('logger.getRecentErrors', () => {
    it('should return empty array when no errors stored', () => {
      expect(logger.getRecentErrors()).toEqual([]);
    });

    it('should return stored errors', () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      logger.error('test error');
      const errors = logger.getRecentErrors();
      expect(errors).toHaveLength(1);
      expect(errors[0]).toHaveProperty('t');
      expect(errors[0]).toHaveProperty('msg');
    });
  });

  describe('logger.clearRecentErrors', () => {
    it('should clear stored errors', () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      logger.error('error 1');
      logger.error('error 2');
      expect(logger.getRecentErrors()).toHaveLength(2);

      logger.clearRecentErrors();
      expect(logger.getRecentErrors()).toEqual([]);
    });

    it('should not throw when called with no errors', () => {
      expect(() => logger.clearRecentErrors()).not.toThrow();
    });
  });

  describe('max 20 recent errors (oldest removed first)', () => {
    it('should keep at most 20 errors, removing oldest first', () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});

      for (let i = 1; i <= 25; i++) {
        logger.error(`error ${i}`);
      }

      const errors = logger.getRecentErrors();
      expect(errors).toHaveLength(20);
      // The first 5 errors should have been removed
      expect(errors[0].msg).toBe('error 6');
      expect(errors[19].msg).toBe('error 25');
    });
  });

  describe('message formatting', () => {
    it('should handle non-string first argument', () => {
      const spy = vi.spyOn(console, 'debug').mockImplementation(() => {});
      logger.debug({ key: 'value' });
      expect(spy).toHaveBeenCalledOnce();
      // When first arg is not a string, prefix is separate
      expect(spy.mock.calls[0][0]).toBe('[Birga]');
      expect(spy.mock.calls[0][1]).toEqual({ key: 'value' });
    });

    it('should handle no arguments', () => {
      const spy = vi.spyOn(console, 'debug').mockImplementation(() => {});
      logger.debug();
      expect(spy).toHaveBeenCalledOnce();
      expect(spy.mock.calls[0][0]).toBe('[Birga]');
      expect(spy.mock.calls[0]).toHaveLength(1);
    });

    it('should handle multiple arguments with string first', () => {
      const spy = vi.spyOn(console, 'info').mockImplementation(() => {});
      logger.info('message', 42, { data: true });
      expect(spy).toHaveBeenCalledOnce();
      expect(spy.mock.calls[0][0]).toContain('[Birga] message');
      expect(spy.mock.calls[0][1]).toBe(42);
      expect(spy.mock.calls[0][2]).toEqual({ data: true });
    });
  });
});
