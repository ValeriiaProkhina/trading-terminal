import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

describe('savePreferencesToServer', () => {
  let mockFetch: ReturnType<typeof vi.fn>;
  let savePreferencesToServer: typeof import('../../utils/savePreferences').savePreferencesToServer;

  beforeEach(async () => {
    mockFetch = vi.fn().mockResolvedValue(new Response('ok', { status: 200 }));
    vi.stubGlobal('fetch', mockFetch);

    // Reset module cache so each test starts clean
    vi.resetModules();
    const mod = await import('../../utils/savePreferences');
    savePreferencesToServer = mod.savePreferencesToServer;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  describe('when no auth_token in localStorage', () => {
    it('should NOT call fetch', () => {
      // Ensure no token
      localStorage.removeItem('auth_token');

      savePreferencesToServer({ preferred_language: 'en' });

      expect(mockFetch).not.toHaveBeenCalled();
    });

    it('should not throw', () => {
      localStorage.removeItem('auth_token');

      expect(() => {
        savePreferencesToServer({ preferred_theme: 'dark' });
      }).not.toThrow();
    });
  });

  describe('when auth_token exists in localStorage', () => {
    beforeEach(() => {
      localStorage.setItem('auth_token', 'my-jwt-token-123');
    });

    it('should call fetch with POST method', () => {
      savePreferencesToServer({ preferred_language: 'ru' });

      expect(mockFetch).toHaveBeenCalledOnce();
      const [, init] = mockFetch.mock.calls[0];
      expect(init.method).toBe('POST');
    });

    it('should call fetch to /api/auth/me endpoint', () => {
      savePreferencesToServer({ preferred_language: 'en' });

      expect(mockFetch).toHaveBeenCalledOnce();
      const [url] = mockFetch.mock.calls[0];
      expect(url).toContain('/api/auth/me');
    });

    it('should include Authorization header with Bearer token', () => {
      savePreferencesToServer({ preferred_language: 'es' });

      const [, init] = mockFetch.mock.calls[0];
      expect(init.headers.Authorization).toBe('Bearer my-jwt-token-123');
    });

    it('should include Content-Type header as application/json', () => {
      savePreferencesToServer({ preferred_language: 'pl' });

      const [, init] = mockFetch.mock.calls[0];
      expect(init.headers['Content-Type']).toBe('application/json');
    });

    it('should send preferences as JSON body', () => {
      const prefs = { preferred_language: 'ru', preferred_theme: 'dark' };
      savePreferencesToServer(prefs);

      const [, init] = mockFetch.mock.calls[0];
      expect(JSON.parse(init.body)).toEqual(prefs);
    });

    it('should send only language preference when no theme provided', () => {
      savePreferencesToServer({ preferred_language: 'en' });

      const [, init] = mockFetch.mock.calls[0];
      expect(JSON.parse(init.body)).toEqual({ preferred_language: 'en' });
    });

    it('should send only theme preference when no language provided', () => {
      savePreferencesToServer({ preferred_theme: 'light' });

      const [, init] = mockFetch.mock.calls[0];
      expect(JSON.parse(init.body)).toEqual({ preferred_theme: 'light' });
    });
  });

  describe('error handling', () => {
    it('should silently catch fetch errors (no throw)', () => {
      localStorage.setItem('auth_token', 'token');
      mockFetch.mockRejectedValue(new Error('Network error'));

      // savePreferencesToServer is fire-and-forget; it uses .catch(() => {})
      expect(() => {
        savePreferencesToServer({ preferred_language: 'en' });
      }).not.toThrow();
    });

    it('should silently handle non-OK responses', () => {
      localStorage.setItem('auth_token', 'token');
      mockFetch.mockResolvedValue(new Response('Unauthorized', { status: 401 }));

      expect(() => {
        savePreferencesToServer({ preferred_language: 'en' });
      }).not.toThrow();
    });
  });
});
