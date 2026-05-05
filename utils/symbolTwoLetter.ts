/** Ups to two characters for neutral “ticker” badge (e.g. BTCUSD → BT). */
export function symbolTwoLetter(symbol: string): string {
  const cleaned = symbol.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (cleaned.length >= 2) return cleaned.slice(0, 2);
  if (cleaned.length === 1) return `${cleaned}${cleaned}`;
  return '—';
}
