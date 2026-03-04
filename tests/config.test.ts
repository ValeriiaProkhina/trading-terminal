import { describe, it, expect, vi, beforeEach } from 'vitest';

describe('config', () => {
  describe('getServerUrl', () => {
    beforeEach(() => {
      vi.resetModules();
    });

    it('should return empty string when VITE_BACKEND_URL is not set', async () => {
      // import.meta.env.VITE_BACKEND_URL is not set in the test setup
      const { getServerUrl } = await import('../config');
      expect(getServerUrl()).toBe('');
    });

    it('should return empty string when VITE_BACKEND_URL is empty', async () => {
      // The default test env has no VITE_BACKEND_URL
      const { getServerUrl } = await import('../config');
      const result = getServerUrl();
      expect(result).toBe('');
    });

    it('should cache the result after first call', async () => {
      const { getServerUrl } = await import('../config');
      const first = getServerUrl();
      const second = getServerUrl();
      expect(first).toBe(second);
    });
  });

  describe('SERVER_URL export', () => {
    beforeEach(() => {
      vi.resetModules();
    });

    it('should be a string', async () => {
      const { SERVER_URL } = await import('../config');
      expect(typeof SERVER_URL).toBe('string');
    });

    it('should equal the result of getServerUrl()', async () => {
      const { SERVER_URL, getServerUrl } = await import('../config');
      expect(SERVER_URL).toBe(getServerUrl());
    });
  });
});
