import { useEffect, useState } from 'react';
import { getServerUrl } from '../../config';

export type InstrumentProfileRecord = Record<string, unknown>;

export type UseInstrumentProfileResult = {
  profile: InstrumentProfileRecord | null;
  available: boolean | undefined;
  loading: boolean;
  loadError: boolean;
};

type CacheEntry = {
  profile: InstrumentProfileRecord | null;
  available: boolean | undefined;
};

/** In-memory dedupe for the same symbol (modal + mobile inline). */
let profileResponseCache = new Map<string, CacheEntry>();

function readCache(sym: string): CacheEntry | undefined {
  return profileResponseCache.get(sym);
}

export function useInstrumentProfile(symbol: string | null | undefined): UseInstrumentProfileResult {
  const sym = symbol?.trim() ?? '';

  const [profile, setProfile] = useState<InstrumentProfileRecord | null>(() => {
    if (!sym) return null;
    return readCache(sym)?.profile ?? null;
  });
  const [available, setAvailable] = useState<boolean | undefined>(() => {
    if (!sym) return undefined;
    return readCache(sym)?.available;
  });
  const [loading, setLoading] = useState(() => {
    if (!sym) return false;
    return !profileResponseCache.has(sym);
  });
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!sym) {
      setProfile(null);
      setAvailable(undefined);
      setLoading(false);
      setLoadError(false);
      return;
    }

    const cached = readCache(sym);
    if (cached) {
      setProfile(cached.profile);
      setAvailable(cached.available);
      setLoading(false);
      setLoadError(false);
      return;
    }

    const ac = new AbortController();
    setLoading(true);
    setLoadError(false);
    setProfile(null);
    setAvailable(undefined);

    const encoded = encodeURIComponent(sym);
    const token = localStorage.getItem('auth_token');
    fetch(`${getServerUrl()}/api/instruments/${encoded}/profile`, {
      signal: ac.signal,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => r.json().then((body) => ({ ok: r.ok, body })).catch(() => ({ ok: r.ok, body: null })))
      .then(({ ok, body }: { ok: boolean; body: { profile?: InstrumentProfileRecord; available?: boolean } | null }) => {
        if (!ok) {
          setProfile(null);
          setAvailable(body?.available);
          setLoadError(true);
          return;
        }
        const p = body?.profile ?? null;
        const a = body?.available;
        profileResponseCache.set(sym, { profile: p, available: a });
        setProfile(p);
        setAvailable(a);
      })
      .catch((e) => {
        if ((e as Error).name === 'AbortError') return;
        setLoadError(true);
        setProfile(null);
      })
      .finally(() => {
        if (ac.signal.aborted) return;
        setLoading(false);
      });

    return () => ac.abort();
  }, [sym]);

  return { profile, available, loading, loadError };
}
