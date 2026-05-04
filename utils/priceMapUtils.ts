/**
 * Shared helpers for parsing and looking up prices from /api/prices.
 * Used by MobileHomeMarketTabs and MobileHomeFeaturedRow.
 */

export interface PriceEntry {
  price: number | null;
  pct: number | null;
}

export function normalizePriceEntry(v: unknown): PriceEntry {
  if (typeof v === 'number' && Number.isFinite(v)) return { price: v, pct: null };
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    const priceRaw = o.price;
    const price =
      typeof priceRaw === 'number'
        ? priceRaw
        : priceRaw != null
          ? parseFloat(String(priceRaw))
          : NaN;
    const pctRaw = o.change_percent ?? o.percent_change ?? o.changePercent;
    const pct =
      pctRaw != null && pctRaw !== '' ? parseFloat(String(pctRaw)) : null;
    return {
      price: Number.isFinite(price) ? price : null,
      pct: pct != null && Number.isFinite(pct) ? pct : null,
    };
  }
  return { price: null, pct: null };
}

/** Build lookup: original keys + slashless uppercase variants. */
export function parsePricesPayload(
  pricesObj: Record<string, unknown>,
): Map<string, PriceEntry> {
  const map = new Map<string, PriceEntry>();
  for (const [key, val] of Object.entries(pricesObj)) {
    const parsed = normalizePriceEntry(val);
    map.set(key, parsed);
    map.set(key.replace(/\//g, '').toUpperCase(), parsed);
  }
  return map;
}

export function lookupFromPriceMap(
  map: Map<string, PriceEntry>,
  symbol: string,
): PriceEntry {
  const tryKeys = [
    symbol,
    symbol.replace(/\//g, ''),
    symbol.replace(/\//g, '').toUpperCase(),
    symbol.includes('/')
      ? symbol
      : symbol.replace(/([A-Za-z0-9]+)(USD|EUR|BTC|GBP|JPY)/i, '$1/$2'),
  ];
  for (const k of tryKeys) {
    const e = map.get(k) ?? map.get(k.replace(/\//g, '').toUpperCase());
    if (e) return e;
  }
  const symNorm = symbol.replace(/\//g, '').toUpperCase();
  for (const [key, e] of map.entries()) {
    const kn = key.replace(/\//g, '').split(/\./)[0].toUpperCase();
    if (kn === symNorm) return e;
  }
  return { price: null, pct: null };
}

export function apiChangePercent(inst: Record<string, unknown>): number | null {
  const raw = inst.change_percent ?? inst.changePercent;
  if (raw == null || raw === '') return null;
  const n = parseFloat(String(raw));
  return Number.isFinite(n) ? n : null;
}

/**
 * True when an instrument trades 24/7.
 * Primary: session field from /api/instruments ("24x7", "24/7", "24x5" is NOT 24/7).
 * Fallback: category === "crypto" / "cryptocurrency".
 */
export function deriveIs247(session: unknown, category: unknown): boolean {
  if (typeof session === 'string') {
    const s = session.toLowerCase().replace(/\s/g, '');
    if (s === '24x7' || s === '247') return true;
  }
  if (typeof category === 'string') {
    const c = category.toLowerCase();
    if (c === 'crypto' || c === 'cryptocurrency') return true;
  }
  return false;
}
