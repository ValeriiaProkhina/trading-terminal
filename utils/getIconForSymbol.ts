/**
 * Meaningful emoji or short label when no logo URL (metals tickers, energy, commodities).
 * Avoids abstract shapes (colored circles, generic chart glyphs) so UI never looks “broken”.
 * Empty string → caller should use symbol initials (see symbolTwoLetter).
 */
export function getIconForSymbol(symbol: string, category?: string): string {
  const upperSymbol = symbol.toUpperCase();

  if (upperSymbol.includes('XAU') || upperSymbol.includes('GOLD')) return 'Au';
  if (upperSymbol.includes('XAG') || upperSymbol.includes('SILVER')) return 'Ag';
  if (upperSymbol.includes('XPT') || upperSymbol.includes('PLATINUM')) return 'Pt';
  if (upperSymbol.includes('XPD') || upperSymbol.includes('PALLADIUM')) return 'Pd';

  if (
    upperSymbol.includes('BRENT') ||
    upperSymbol.includes('WTI') ||
    upperSymbol.includes('CRUDE') ||
    upperSymbol.includes('GASOIL') ||
    (upperSymbol.includes('OIL') && !upperSymbol.includes('SOIL'))
  ) {
    return '🛢️';
  }
  if (upperSymbol.includes('NATURAL') && upperSymbol.includes('GAS')) return 'NG';

  if (category === 'commodity') {
    if (
      upperSymbol.includes('CORN') ||
      upperSymbol.includes('WHEAT') ||
      upperSymbol.includes('SOYBEAN') ||
      upperSymbol.includes('OAT') ||
      upperSymbol.includes('RICE')
    ) {
      return '🌾';
    }
    if (upperSymbol.includes('COTTON')) return '🧵';
    if (upperSymbol.includes('SUGAR')) return '🍬';
    if (upperSymbol.includes('COFFEE')) return '☕';
    if (upperSymbol.includes('COCOA')) return '🍫';
    if (upperSymbol.includes('ORANGE')) return '🍊';
    if (upperSymbol.includes('CATTLE') || upperSymbol.includes('HOGS')) return '🐄';
    if (upperSymbol.includes('LUMBER')) return '🪵';
    if (upperSymbol.includes('MILK')) return '🥛';
    if (upperSymbol.includes('COPPER')) return 'Cu';
    if (upperSymbol.includes('ALUMINIUM') || upperSymbol.includes('ALUMINUM')) return 'Al';
  }

  if (category === 'indices' || category === 'bonds') return 'Idx';

  // Prefer initials (symbolTwoLetter) for stocks, FX, crypto, ETF — CoinCap covers most crypto.
  if (category === 'stock' || category === 'forex' || category === 'crypto' || category === 'etf') {
    return '';
  }

  return '';
}
