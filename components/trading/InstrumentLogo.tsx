import React, { useState, useEffect, useRef } from 'react';
import { getServerUrl } from '../../config';

// Shared cache across all InstrumentLogo instances (one fetch per symbol)
export const logoUrlCache = new Map<string, string | null>();

interface InstrumentLogoProps {
  symbol: string;
  fallbackIcon: string;
  className?: string;
}

export function InstrumentLogo({ symbol, fallbackIcon, className = 'w-8 h-8' }: InstrumentLogoProps) {
  const cacheEntry = logoUrlCache.get(symbol);
  const [logoUrl, setLogoUrl] = useState<string | null>(cacheEntry !== undefined ? cacheEntry : null);
  const requestedSymbol = useRef<string | null>(null);

  useEffect(() => {
    const cached = logoUrlCache.get(symbol);
    if (cached !== undefined) {
      setLogoUrl(cached);
      return;
    }
    if (requestedSymbol.current === symbol) return;
    requestedSymbol.current = symbol;
    const serverUrl = getServerUrl();
    const encoded = encodeURIComponent(symbol);
    const token = localStorage.getItem('auth_token');
    fetch(`${serverUrl}/api/instruments/${encoded}/logo`, {
      headers: token ? { 'Authorization': `Bearer ${token}` } : {},
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { logo?: { url?: string; logo_base?: string; logo_quote?: string } } | null) => {
        const url = data?.logo?.url ?? data?.logo?.logo_base ?? null;
        logoUrlCache.set(symbol, url);
        setLogoUrl(url);
      })
      .catch(() => {
        logoUrlCache.set(symbol, null);
        setLogoUrl(null);
      })
      .finally(() => {
        if (requestedSymbol.current === symbol) requestedSymbol.current = null;
      });
  }, [symbol]);

  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt=""
        loading="lazy"
        decoding="async"
        className={`${className} flex-shrink-0 rounded object-contain bg-gray-100 dark:bg-gray-700`}
      />
    );
  }
  return <span className={`text-base flex-shrink-0 mt-0.5 ${className} flex items-center justify-center`}>{fallbackIcon}</span>;
}
