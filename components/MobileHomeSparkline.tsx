import React from 'react';

/** Same as desktop `generateFlatWavePath` — subtle wave when series is flat */
const GENERATE_FLAT_WAVE_PATH = 'M 0,30 Q 25,28 50,30 T 100,30';

/** Same as desktop `generateChartPath` in TradingTerminal (viewBox 0 0 100 50) */
function generateChartPath(prices: number[]): string {
  if (prices.length === 0) return 'M 0,25 L 100,25';
  if (prices.length === 1) return 'M 0,25 L 100,25';
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;
  const width = 100;
  const Y_TOP = 4;
  const Y_BOT = 46;
  const points = prices.map((price, index) => {
    const x = (index / (prices.length - 1)) * width;
    const y = Y_BOT - ((price - min) / range) * (Y_BOT - Y_TOP);
    return `${x},${y}`;
  });
  return `M ${points.join(' L ')}`;
}

interface MobileHomeSparklineProps {
  data: number[];
  /** For unique gradient id (one list row per symbol) */
  symbol: string;
  /** Same coloring rule as desktop watchlist (`instrument.changePercent`) */
  changePercent?: number | null;
  className?: string;
}

export function MobileHomeSparkline({
  data,
  symbol,
  changePercent = null,
  className = 'w-full h-full shrink-0',
}: MobileHomeSparklineProps) {
  if (data.length < 2) return null;

  const isFlat =
    data.length > 1 && Math.abs(Math.max(...data) - Math.min(...data)) < 1e-8;

  const sparkPath =
    data.length > 1 && !isFlat ? generateChartPath(data) : GENERATE_FLAT_WAVE_PATH;

  const pctForSpark = typeof changePercent === 'number' && Number.isFinite(changePercent)
    ? changePercent
    : NaN;
  const isPositiveTrend = Number.isFinite(pctForSpark) ? pctForSpark >= 0 : true;

  const sparkColorClass = isFlat
    ? 'text-gray-400'
    : isPositiveTrend
      ? 'text-green-400'
      : 'text-red-400';

  const sparkGradientId = `mh-spark-${symbol.replace(/[^a-zA-Z0-9_-]/g, '-')}`;

  return (
    <svg
      className={`${sparkColorClass} ${className}`}
      viewBox="0 0 100 50"
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <linearGradient id={sparkGradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity={0.25} />
          <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
        </linearGradient>
      </defs>
      <path
        d={`${sparkPath} L 100,50 L 0,50 Z`}
        fill={`url(#${sparkGradientId})`}
      />
      <path
        d={sparkPath}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
