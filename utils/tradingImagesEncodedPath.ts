export function tradingImagesEncodedPath(filename: string): string {
  return `/images/trading-images/${encodeURI(filename)}`;
}
