import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { safeFetch } from '../../utils/safeFetch';

describe('safeFetch', () => {
  let mockFetch: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockFetch = vi.fn();
    vi.stubGlobal('fetch', mockFetch);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  describe('basic fetch functionality', () => {
    it('should make a standard fetch call with the given URL', async () => {
      const mockResponse = new Response('ok', { status: 200 });
      mockFetch.mockResolvedValue(mockResponse);

      const result = await safeFetch('https://example.com/api');

      expect(mockFetch).toHaveBeenCalledOnce();
      expect(mockFetch.mock.calls[0][0]).toBe('https://example.com/api');
      expect(result).toBe(mockResponse);
    });

    it('should forward request init options to fetch', async () => {
      const mockResponse = new Response('ok', { status: 200 });
      mockFetch.mockResolvedValue(mockResponse);

      await safeFetch('https://example.com/api', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{"key":"value"}',
      });

      expect(mockFetch).toHaveBeenCalledOnce();
      const [, init] = mockFetch.mock.calls[0];
      expect(init.method).toBe('POST');
      expect(init.headers).toEqual({ 'Content-Type': 'application/json' });
      expect(init.body).toBe('{"key":"value"}');
    });

    it('should pass an AbortSignal to fetch', async () => {
      const mockResponse = new Response('ok', { status: 200 });
      mockFetch.mockResolvedValue(mockResponse);

      await safeFetch('https://example.com/api');

      const [, init] = mockFetch.mock.calls[0];
      expect(init.signal).toBeInstanceOf(AbortSignal);
    });
  });

  describe('timeout behavior', () => {
    it('should abort after default timeout (15s)', async () => {
      vi.useFakeTimers();

      // fetch that never resolves
      mockFetch.mockImplementation((_url: string, init: RequestInit) => {
        return new Promise((_resolve, reject) => {
          init.signal?.addEventListener('abort', () => {
            reject(new DOMException('The operation was aborted.', 'AbortError'));
          });
        });
      });

      const fetchPromise = safeFetch('https://example.com/api');

      // Advance past the 15s default timeout
      vi.advanceTimersByTime(15_000);

      await expect(fetchPromise).rejects.toThrow('aborted');
    });

    it('should abort after custom timeout', async () => {
      vi.useFakeTimers();

      mockFetch.mockImplementation((_url: string, init: RequestInit) => {
        return new Promise((_resolve, reject) => {
          init.signal?.addEventListener('abort', () => {
            reject(new DOMException('The operation was aborted.', 'AbortError'));
          });
        });
      });

      const fetchPromise = safeFetch('https://example.com/api', { timeout: 5000 });

      // Should not abort at 4999ms
      vi.advanceTimersByTime(4999);
      // No assertion here -- the promise is still pending

      // Should abort at 5000ms
      vi.advanceTimersByTime(1);

      await expect(fetchPromise).rejects.toThrow('aborted');
    });

    it('should clear timeout on successful response', async () => {
      vi.useFakeTimers();
      const clearTimeoutSpy = vi.spyOn(globalThis, 'clearTimeout');

      const mockResponse = new Response('ok', { status: 200 });
      mockFetch.mockResolvedValue(mockResponse);

      await safeFetch('https://example.com/api');

      expect(clearTimeoutSpy).toHaveBeenCalled();
      clearTimeoutSpy.mockRestore();
    });

    it('should clear timeout on failed response', async () => {
      vi.useFakeTimers();
      const clearTimeoutSpy = vi.spyOn(globalThis, 'clearTimeout');

      mockFetch.mockRejectedValue(new Error('Network error'));

      await expect(safeFetch('https://example.com/api')).rejects.toThrow('Network error');

      expect(clearTimeoutSpy).toHaveBeenCalled();
      clearTimeoutSpy.mockRestore();
    });
  });

  describe('external AbortController signal', () => {
    it('should abort when external signal is fired', async () => {
      const externalController = new AbortController();

      mockFetch.mockImplementation((_url: string, init: RequestInit) => {
        return new Promise((_resolve, reject) => {
          init.signal?.addEventListener('abort', () => {
            reject(new DOMException('The operation was aborted.', 'AbortError'));
          });
        });
      });

      const fetchPromise = safeFetch('https://example.com/api', {
        signal: externalController.signal,
      });

      externalController.abort();

      await expect(fetchPromise).rejects.toThrow('aborted');
    });

    it('should abort immediately if external signal is already aborted', async () => {
      const externalController = new AbortController();
      externalController.abort();

      mockFetch.mockImplementation((_url: string, init: RequestInit) => {
        return new Promise((_resolve, reject) => {
          // Check if already aborted
          if (init.signal?.aborted) {
            reject(new DOMException('The operation was aborted.', 'AbortError'));
            return;
          }
          init.signal?.addEventListener('abort', () => {
            reject(new DOMException('The operation was aborted.', 'AbortError'));
          });
        });
      });

      await expect(
        safeFetch('https://example.com/api', {
          signal: externalController.signal,
        }),
      ).rejects.toThrow('aborted');
    });
  });

  describe('edge cases', () => {
    it('should work when no init is provided', async () => {
      const mockResponse = new Response('ok', { status: 200 });
      mockFetch.mockResolvedValue(mockResponse);

      const result = await safeFetch('https://example.com/api');
      expect(result).toBe(mockResponse);
    });

    it('should not include timeout in the forwarded init', async () => {
      const mockResponse = new Response('ok', { status: 200 });
      mockFetch.mockResolvedValue(mockResponse);

      await safeFetch('https://example.com/api', { timeout: 3000, method: 'GET' });

      const [, init] = mockFetch.mock.calls[0];
      expect(init).not.toHaveProperty('timeout');
      expect(init.method).toBe('GET');
    });
  });
});
