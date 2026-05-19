/**
 * Safe URL for `/public/images/trading-images/*` filenames that include `&` and/or Cyrillic ×.
 *
 * Use `encodeURI` (not `encodeURIComponent`) for the basename: Vite’s static middleware matches
 * files when `&` stays literal in the path (`Stocks&ETFs_…`). With `%26`, dev may fall through to
 * SPA `index.html`, the image request fails, and `AboutValidatedImage` shows its fallback.
 */
export function tradingImagesEncodedPath(filename: string): string {
  return `/images/trading-images/${encodeURI(filename)}`;
}
