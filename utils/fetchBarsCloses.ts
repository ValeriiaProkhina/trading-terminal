import { authFetch } from './authFetch';

export type BarsResponse = { s?: string; c?: unknown[] };

/**
 * Last `countBack` close prices from GET /api/bars (TradingView-style `c` array).
 * Returns null if no usable data — do not synthesize.
 */
export async function fetchBarsCloses(
  symbol: string,
  countBack: number,
  signal?: AbortSignal,
): Promise<number[] | null> {
  const trimmed = symbol.trim();
  if (!trimmed) return null;

  const params = new URLSearchParams({
    symbol: trimmed,
    resolution: '5',
    to_time: String(Math.floor(Date.now() / 1000)),
    countBack: String(countBack),
  });

  const res = await authFetch(`/api/bars?${params.toString()}`, { signal });
  if (!res?.ok) return null;

  const data = (await res.json()) as BarsResponse;
  if (data?.s !== 'ok' || !Array.isArray(data.c) || data.c.length === 0) return null;

  const closes = data.c.map((x) => Number(x)).filter((n) => Number.isFinite(n));
  return closes.length > 0 ? closes : null;
}
