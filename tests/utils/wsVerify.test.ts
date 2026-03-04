import { describe, it, expect, vi, beforeEach } from 'vitest';

describe('wsVerify', () => {
  let hasSessionKey: typeof import('../../utils/wsVerify').hasSessionKey;
  let setSessionKey: typeof import('../../utils/wsVerify').setSessionKey;
  let clearSessionKey: typeof import('../../utils/wsVerify').clearSessionKey;
  let verifyMessage: typeof import('../../utils/wsVerify').verifyMessage;

  beforeEach(async () => {
    // Reset module state for each test (sessionKey is module-level)
    vi.resetModules();
    const mod = await import('../../utils/wsVerify');
    hasSessionKey = mod.hasSessionKey;
    setSessionKey = mod.setSessionKey;
    clearSessionKey = mod.clearSessionKey;
    verifyMessage = mod.verifyMessage;
  });

  describe('hasSessionKey', () => {
    it('should return false initially (no key set)', () => {
      expect(hasSessionKey()).toBe(false);
    });

    it('should return true after setSessionKey is called', async () => {
      // Use a valid 32-byte hex key (64 hex chars)
      const keyHex = 'a'.repeat(64);
      await setSessionKey(keyHex);
      expect(hasSessionKey()).toBe(true);
    });
  });

  describe('setSessionKey', () => {
    it('should import a hex key and set session key', async () => {
      const keyHex = '0123456789abcdef'.repeat(4); // 64 hex chars = 32 bytes
      await setSessionKey(keyHex);
      expect(hasSessionKey()).toBe(true);
    });

    it('should work with various valid hex strings', async () => {
      const keyHex = 'ff'.repeat(32); // 64 hex chars
      await setSessionKey(keyHex);
      expect(hasSessionKey()).toBe(true);
    });
  });

  describe('clearSessionKey', () => {
    it('should clear the session key', async () => {
      const keyHex = 'a'.repeat(64);
      await setSessionKey(keyHex);
      expect(hasSessionKey()).toBe(true);

      clearSessionKey();
      expect(hasSessionKey()).toBe(false);
    });

    it('should not throw when called without a key set', () => {
      expect(() => clearSessionKey()).not.toThrow();
      expect(hasSessionKey()).toBe(false);
    });
  });

  describe('verifyMessage', () => {
    describe('session_init type', () => {
      it('should always return valid for session_init messages', async () => {
        const data = { type: 'session_init', key: 'abc123' };
        const result = await verifyMessage(data);
        expect(result.valid).toBe(true);
        expect(result.payload).toEqual(data);
      });

      it('should return valid for session_init even with extra fields', async () => {
        const data = { type: 'session_init', key: 'abc', extra: 'field' };
        const result = await verifyMessage(data);
        expect(result.valid).toBe(true);
      });

      it('should return valid for session_init even when session key is set', async () => {
        await setSessionKey('a'.repeat(64));
        const data = { type: 'session_init', key: 'newkey' };
        const result = await verifyMessage(data);
        expect(result.valid).toBe(true);
      });
    });

    describe('without session key (graceful degradation)', () => {
      it('should pass through unsigned messages when no key is set', async () => {
        expect(hasSessionKey()).toBe(false);

        const data = { type: 'price_update', symbol: 'BTC/USD', price: 50000 };
        const result = await verifyMessage(data);
        expect(result.valid).toBe(true);
        expect(result.payload).toEqual(data);
      });

      it('should pass through any message shape when no key is set', async () => {
        const data = { foo: 'bar', nested: { a: 1 } };
        const result = await verifyMessage(data);
        expect(result.valid).toBe(true);
        expect(result.payload).toEqual(data);
      });
    });

    describe('with session key set', () => {
      const testKeyHex = '0123456789abcdef'.repeat(4); // 64 hex chars

      beforeEach(async () => {
        await setSessionKey(testKeyHex);
      });

      it('should reject messages missing _sig field', async () => {
        const data = { _ts: Date.now(), payload: { price: 100 } };
        const result = await verifyMessage(data);
        expect(result.valid).toBe(false);
        expect(result.payload).toBeNull();
      });

      it('should reject messages missing _ts field', async () => {
        const data = { _sig: 'abc123', payload: { price: 100 } };
        const result = await verifyMessage(data);
        expect(result.valid).toBe(false);
        expect(result.payload).toBeNull();
      });

      it('should reject messages missing payload field', async () => {
        const data = { _sig: 'abc123', _ts: Date.now() };
        const result = await verifyMessage(data);
        expect(result.valid).toBe(false);
        expect(result.payload).toBeNull();
      });

      it('should reject messages with wrong _sig type', async () => {
        const data = { _sig: 123, _ts: Date.now(), payload: { x: 1 } };
        const result = await verifyMessage(data);
        expect(result.valid).toBe(false);
        expect(result.payload).toBeNull();
      });

      it('should reject messages with wrong _ts type', async () => {
        const data = { _sig: 'abc', _ts: 'not-a-number', payload: { x: 1 } };
        const result = await verifyMessage(data);
        expect(result.valid).toBe(false);
        expect(result.payload).toBeNull();
      });

      it('should reject messages with stale timestamp (older than 30s)', async () => {
        vi.spyOn(console, 'warn').mockImplementation(() => {});
        const staleTs = Date.now() - 31_000; // 31 seconds ago
        const data = {
          _sig: 'somesig',
          _ts: staleTs,
          payload: { price: 100 },
        };
        const result = await verifyMessage(data);
        expect(result.valid).toBe(false);
        expect(result.payload).toBeNull();
      });

      it('should reject messages with future timestamp beyond 30s', async () => {
        vi.spyOn(console, 'warn').mockImplementation(() => {});
        const futureTs = Date.now() + 31_000; // 31 seconds in the future
        const data = {
          _sig: 'somesig',
          _ts: futureTs,
          payload: { price: 100 },
        };
        const result = await verifyMessage(data);
        expect(result.valid).toBe(false);
        expect(result.payload).toBeNull();
      });

      it('should reject messages with invalid signature', async () => {
        vi.spyOn(console, 'warn').mockImplementation(() => {});
        const data = {
          _sig: 'deadbeef', // wrong signature
          _ts: Date.now(),
          payload: { price: 100 },
        };
        const result = await verifyMessage(data);
        expect(result.valid).toBe(false);
        expect(result.payload).toBeNull();
      });

      it('should accept messages with valid HMAC signature', async () => {
        // Manually compute the correct HMAC to create a valid signed message
        const payload = { price: 100, symbol: 'BTC/USD' };
        const ts = Date.now();

        // Replicate the canonical JSON + ts string
        // jsonCanonical sorts keys: {"price":100,"symbol":"BTC/USD"}
        const canonicalJson = '{"price":100,"symbol":"BTC/USD"}' + String(ts);

        // Import key for signing
        const keyData = new Uint8Array(32);
        const hexStr = testKeyHex;
        for (let i = 0; i < hexStr.length; i += 2) {
          keyData[i / 2] = parseInt(hexStr.substring(i, i + 2), 16);
        }
        const cryptoKey = await crypto.subtle.importKey(
          'raw',
          keyData.buffer,
          { name: 'HMAC', hash: 'SHA-256' },
          false,
          ['sign'],
        );
        const sigBytes = await crypto.subtle.sign(
          'HMAC',
          cryptoKey,
          new TextEncoder().encode(canonicalJson),
        );
        const sig = Array.from(new Uint8Array(sigBytes))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');

        const data = {
          _sig: sig,
          _ts: ts,
          payload,
        };
        const result = await verifyMessage(data);
        expect(result.valid).toBe(true);
        expect(result.payload).toEqual(payload);
      });
    });

    describe('jsonCanonical behavior (tested via verifyMessage)', () => {
      it('should produce sorted keys in canonical JSON for signature verification', async () => {
        const testKeyHex = 'ab'.repeat(32);
        await setSessionKey(testKeyHex);

        // Create a payload with keys in non-alphabetical order
        const payload = { z: 1, a: 2, m: 3 };
        const ts = Date.now();

        // The canonical form should sort keys: {"a":2,"m":3,"z":1}
        const canonical = '{"a":2,"m":3,"z":1}' + String(ts);

        const keyData = new Uint8Array(32);
        for (let i = 0; i < testKeyHex.length; i += 2) {
          keyData[i / 2] = parseInt(testKeyHex.substring(i, i + 2), 16);
        }
        const cryptoKey = await crypto.subtle.importKey(
          'raw',
          keyData.buffer,
          { name: 'HMAC', hash: 'SHA-256' },
          false,
          ['sign'],
        );
        const sigBytes = await crypto.subtle.sign(
          'HMAC',
          cryptoKey,
          new TextEncoder().encode(canonical),
        );
        const sig = Array.from(new Uint8Array(sigBytes))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');

        const data = { _sig: sig, _ts: ts, payload };
        const result = await verifyMessage(data);
        expect(result.valid).toBe(true);
        expect(result.payload).toEqual(payload);
      });

      it('should handle nested objects in canonical form', async () => {
        const testKeyHex = 'cd'.repeat(32);
        await setSessionKey(testKeyHex);

        const payload = { b: { z: 1, a: 2 }, a: 'hello' };
        const ts = Date.now();

        // Canonical: {"a":"hello","b":{"a":2,"z":1}} + ts
        const canonical = '{"a":"hello","b":{"a":2,"z":1}}' + String(ts);

        const keyData = new Uint8Array(32);
        for (let i = 0; i < testKeyHex.length; i += 2) {
          keyData[i / 2] = parseInt(testKeyHex.substring(i, i + 2), 16);
        }
        const cryptoKey = await crypto.subtle.importKey(
          'raw',
          keyData.buffer,
          { name: 'HMAC', hash: 'SHA-256' },
          false,
          ['sign'],
        );
        const sigBytes = await crypto.subtle.sign(
          'HMAC',
          cryptoKey,
          new TextEncoder().encode(canonical),
        );
        const sig = Array.from(new Uint8Array(sigBytes))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');

        const data = { _sig: sig, _ts: ts, payload };
        const result = await verifyMessage(data);
        expect(result.valid).toBe(true);
      });

      it('should handle arrays in canonical form', async () => {
        const testKeyHex = 'ef'.repeat(32);
        await setSessionKey(testKeyHex);

        const payload = { items: [3, 1, 2], name: 'test' };
        const ts = Date.now();

        // Canonical: {"items":[3,1,2],"name":"test"} + ts
        const canonical = '{"items":[3,1,2],"name":"test"}' + String(ts);

        const keyData = new Uint8Array(32);
        for (let i = 0; i < testKeyHex.length; i += 2) {
          keyData[i / 2] = parseInt(testKeyHex.substring(i, i + 2), 16);
        }
        const cryptoKey = await crypto.subtle.importKey(
          'raw',
          keyData.buffer,
          { name: 'HMAC', hash: 'SHA-256' },
          false,
          ['sign'],
        );
        const sigBytes = await crypto.subtle.sign(
          'HMAC',
          cryptoKey,
          new TextEncoder().encode(canonical),
        );
        const sig = Array.from(new Uint8Array(sigBytes))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');

        const data = { _sig: sig, _ts: ts, payload };
        const result = await verifyMessage(data);
        expect(result.valid).toBe(true);
      });
    });
  });
});
