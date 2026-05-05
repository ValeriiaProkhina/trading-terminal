import React, { useState, useEffect, useRef, useMemo } from 'react';
import { getServerUrl } from '../../config';
import { getIconForSymbol } from '../../utils/getIconForSymbol';
import { coinCapIconUrl } from '../../utils/coinCapIconUrl';
import { symbolTwoLetter } from '../../utils/symbolTwoLetter';

/** Shared cache: one API resolution per symbol (URL or null). */
export const logoUrlCache = new Map<string, string | null>();

/** Session-only: image URLs that failed to load — never block fallbacks on bad URLs. */
const brokenImageUrls = new Set<string>();

/**
 * Deterministic color pair [from, to] for a gradient badge.
 * Maps symbol → one of 8 vibrant palettes so each ticker always gets
 * the same color across renders.
 */
const SYMBOL_GRADIENTS: [string, string][] = [
  ['#7c3aed', '#4f46e5'], // violet → indigo
  ['#2563eb', '#0891b2'], // blue → cyan
  ['#059669', '#0d9488'], // emerald → teal
  ['#d97706', '#ea580c'], // amber → orange
  ['#e11d48', '#db2777'], // rose → pink
  ['#0284c7', '#7c3aed'], // sky → violet
  ['#ea580c', '#dc2626'], // orange → red
  ['#65a30d', '#16a34a'], // lime → green
];

function symbolGradient(symbol: string): [string, string] {
  let h = 0;
  for (let i = 0; i < symbol.length; i++) {
    h = (h * 31 + symbol.charCodeAt(i)) & 0xffff;
  }
  return SYMBOL_GRADIENTS[h % SYMBOL_GRADIENTS.length];
}

interface InstrumentLogoProps {
  symbol: string;
  /** Enables CoinCap tier + category-aware getIconForSymbol. */
  category?: string;
  /** Optional tier-3 override (e.g. product-specific hint) before initials. */
  fallbackIcon?: string;
  /** Applied to tier-3/4 wrappers and fallback <span> (sizing). */
  className?: string;
  /** When set, applied to successful logo <img> only (default matches legacy object-cover + bg). */
  imgClassName?: string;
  /** marketList: pill badge for list rows. featuredCard: Markets-style gradient for home cards. */
  letterBadgeVariant?: 'default' | 'marketList' | 'featuredCard';
}

export function InstrumentLogo({
  symbol,
  category,
  fallbackIcon,
  className = 'w-8 h-8',
  imgClassName,
  letterBadgeVariant = 'default',
}: InstrumentLogoProps) {
  const cacheEntry = logoUrlCache.get(symbol);
  const [logoUrl, setLogoUrl] = useState<string | null>(
    cacheEntry !== undefined ? cacheEntry : null,
  );
  const [failedPrimary, setFailedPrimary] = useState(false);
  const [failedSecondary, setFailedSecondary] = useState(false);
  const requestedSymbol = useRef<string | null>(null);

  const secondaryUrl = useMemo(() => coinCapIconUrl(symbol, category), [symbol, category]);

  const tier3Text = (fallbackIcon?.trim() || getIconForSymbol(symbol, category)).trim();

  useEffect(() => {
    setFailedPrimary(false);
    setFailedSecondary(false);
  }, [symbol]);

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
      headers: token ? { Authorization: `Bearer ${token}` } : {},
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

  const primaryBlocked =
    !logoUrl || brokenImageUrls.has(logoUrl) || failedPrimary;
  const secondaryBlocked =
    !secondaryUrl || brokenImageUrls.has(secondaryUrl) || failedSecondary;

  const defaultImgClass = `${className} flex-shrink-0 rounded object-cover bg-gray-100 dark:bg-gray-700`;
  const resolvedImgClass = imgClassName ?? defaultImgClass;

  if (!primaryBlocked) {
    return (
      <img
        src={logoUrl!}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => {
          brokenImageUrls.add(logoUrl!);
          setFailedPrimary(true);
        }}
        className={resolvedImgClass}
      />
    );
  }

  if (!secondaryBlocked) {
    return (
      <img
        src={secondaryUrl!}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => {
          brokenImageUrls.add(secondaryUrl!);
          setFailedSecondary(true);
        }}
        className={
          imgClassName
            ? imgClassName
            : `${className} flex-shrink-0 rounded-none object-contain bg-transparent`
        }
      />
    );
  }

  if (tier3Text) {
    const isPictographic = /\p{Extended_Pictographic}/u.test(tier3Text);
    if (
      letterBadgeVariant === 'featuredCard' &&
      !isPictographic &&
      tier3Text.length <= 4
    ) {
      const [c1, c2] = symbolGradient(symbol);
      return (
        <div
          className={`flex h-full w-full min-h-0 min-w-0 shrink-0 items-center justify-center rounded-full font-bold tracking-tight text-white ${className}`}
          style={{ background: `linear-gradient(135deg, ${c1}, ${c2})` }}
        >
          {tier3Text}
        </div>
      );
    }
    if (
      letterBadgeVariant === 'marketList' &&
      !isPictographic &&
      tier3Text.length <= 4
    ) {
      const [c1, c2] = symbolGradient(symbol);
      return (
        <div
          className={`flex shrink-0 items-center justify-center rounded-full text-[11px] font-bold tracking-tight text-white ${className}`}
          style={{ background: `linear-gradient(135deg, ${c1}, ${c2})` }}
        >
          {tier3Text}
        </div>
      );
    }
    return (
      <span
        className={`flex shrink-0 items-center justify-center ${className} text-[13px] font-semibold leading-none`}
      >
        {tier3Text}
      </span>
    );
  }

  if (letterBadgeVariant === 'marketList') {
    const [c1, c2] = symbolGradient(symbol);
    return (
      <div
        className={`flex shrink-0 items-center justify-center rounded-full text-[11px] font-bold uppercase tracking-tight text-white ${className}`}
        style={{ background: `linear-gradient(135deg, ${c1}, ${c2})` }}
      >
        {symbolTwoLetter(symbol)}
      </div>
    );
  }

  if (letterBadgeVariant === 'featuredCard') {
    const [c1, c2] = symbolGradient(symbol);
    return (
      <div
        className={`flex h-full w-full min-h-0 min-w-0 shrink-0 items-center justify-center rounded-full font-bold uppercase tracking-tight text-white ${className}`}
        style={{ background: `linear-gradient(135deg, ${c1}, ${c2})` }}
      >
        {symbolTwoLetter(symbol)}
      </div>
    );
  }

  const letterBadgeClass = `flex shrink-0 items-center justify-center rounded-full bg-gray-200 text-[10px] font-semibold
    uppercase tracking-tight text-gray-700 dark:bg-white/[0.06] dark:text-gray-300
    shadow-[0_0_8px_rgba(0,0,0,0.08)] dark:shadow-[0_0_12px_rgba(255,255,255,0.12)] ${className}`;

  return <div className={letterBadgeClass}>{symbolTwoLetter(symbol)}</div>;
}
