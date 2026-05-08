import React from 'react';
import { MobileHomeSparkline } from '../MobileHomeSparkline';
import { MobileSparklinePlaceholder } from '../MobileSparklinePlaceholder';

function historyIsFlat(hist: number[] | undefined): boolean {
  if (!hist || hist.length <= 1) return false;
  return Math.abs(Math.max(...hist) - Math.min(...hist)) < 1e-8;
}

/** Desktop + mobile watchlist: real sparkline or unified Home-style placeholder (loading / unavailable). */
export function WatchlistSparklineCell({
  symbol,
  category,
  changePercent,
  histSeries,
}: {
  symbol: string;
  category?: string;
  changePercent: string;
  histSeries: number[] | undefined;
}) {
  const isFlat = historyIsFlat(histSeries);
  const hasRealSparkline = !!histSeries && histSeries.length > 1 && !isFlat;

  const cat = (category || '').toLowerCase();
  const barsEligible = !['commodity', 'indices', 'etf'].includes(cat);
  const loadingPlaceholder = barsEligible && isFlat;

  const pctRaw = parseFloat(changePercent);

  if (hasRealSparkline) {
    return (
      <div className="mt-1.5 h-[28px] w-[107px] shrink-0">
        <div className="flex h-full w-full items-center justify-center motion-safe:animate-mh-spark-enter motion-reduce:opacity-100">
          <MobileHomeSparkline
            symbol={symbol}
            changePercent={Number.isFinite(pctRaw) ? pctRaw : null}
            data={histSeries!}
            className="h-[28px] w-[107px] shrink-0"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="mt-1.5 h-[28px] w-[107px] shrink-0">
      <MobileSparklinePlaceholder loading={loadingPlaceholder} className="h-[28px] w-[107px]" />
    </div>
  );
}
