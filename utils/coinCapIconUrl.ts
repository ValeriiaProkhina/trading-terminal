/** CoinCap static icons (crypto only). No backend; fails gracefully if asset missing. */
const QUOTE_SUFFIXES = [
  'USDT',
  'USDC',
  'BUSD',
  'USD',
  'EUR',
  'GBP',
  'TRY',
  'BRL',
  'AUD',
  'CAD',
  'PERP',
  'USD.P',
] as const;

export function coinCapIconUrl(symbol: string, category?: string): string | null {
  if (category !== 'crypto') return null;
  const raw = symbol.trim().toUpperCase();
  if (!raw) return null;
  let base = raw;
  for (const suf of QUOTE_SUFFIXES) {
    if (raw.endsWith(suf) && raw.length > suf.length) {
      base = raw.slice(0, -suf.length);
      break;
    }
  }
  if (base.length < 2) return null;
  return `https://assets.coincap.io/assets/icons/${base.toLowerCase()}@2x.png`;
}
