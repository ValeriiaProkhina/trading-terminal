import type { EconomicCalendarRow as CalendarRowType } from '../../data/newsArticles';
import { cn } from '../ui/utils';

type CalendarRowProps = {
  row: CalendarRowType;
  labels: {
    impactLow: string;
    impactMedium: string;
    impactHigh: string;
    calendarPrev: string;
    calendarFcst: string;
    calendarAct: string;
  };
};

const IMPACT_DOT: Record<CalendarRowType['impact'], string> = {
  low: 'bg-slate-300 shadow-[0_0_6px_rgba(148,163,184,0.55)]',
  medium: 'bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.5)]',
  high: 'bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.45)]',
};

const REGION_TAG_TITLE: Record<string, string> = {
  US: 'United States market / Coinbase',
  EU: 'European regulation & listings',
  AS: 'Asia / Binance',
  GL: 'Global / on-chain',
  HK: 'Hong Kong / Asia Pacific',
};

export function CalendarRow({ row, labels }: CalendarRowProps) {
  const impactLabel =
    row.impact === 'low' ? labels.impactLow : row.impact === 'medium' ? labels.impactMedium : labels.impactHigh;

  const showMeta = Boolean(row.previous || row.forecast || row.actual);
  const regionTitle = REGION_TAG_TITLE[row.countryCode] ?? 'Market region';
  const actualIsPending = !row.actual || row.actual.trim() === '—';

  return (
    <div
      className={cn(
        'grid cursor-default grid-cols-[4.5rem_3rem_minmax(0,1fr)_auto] items-start gap-3 border-b border-black/[0.04] py-5 transition-colors sm:grid-cols-[5rem_3.5rem_minmax(0,1fr)_auto] sm:gap-4',
        '-mx-4 px-4 sm:-mx-6 sm:px-6 md:-mx-8 md:px-8',
        'hover:bg-black/[0.02]',
      )}
    >
      <div className="pt-0.5 font-mono text-[13px] font-medium tabular-nums text-foreground/70 sm:text-sm">
        {row.time}
      </div>
      <div className="flex justify-center pt-0.5">
        <span
          className="flex h-8 w-8 cursor-default items-center justify-center rounded-lg bg-white/60 text-[10px] font-semibold uppercase tracking-wide text-foreground/55 ring-1 ring-black/[0.04]"
          title={regionTitle}
          aria-label={regionTitle}
        >
          {row.countryCode}
        </span>
      </div>
      <div className="min-w-0">
        <p className="text-[15px] font-semibold leading-snug tracking-tight text-foreground sm:text-base">
          {row.title}
        </p>
        {showMeta ? (
          <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-0.5 text-[12px] text-foreground/60">
            {row.previous ? (
              <span className="whitespace-nowrap">
                <span className="text-foreground/60">{labels.calendarPrev}</span>{' '}
                <span className="font-mono tabular-nums text-foreground/60">{row.previous}</span>
              </span>
            ) : null}
            {row.forecast ? (
              <span className="whitespace-nowrap">
                <span className="text-foreground/60">{labels.calendarFcst}</span>{' '}
                <span className="font-mono tabular-nums text-foreground/60">{row.forecast}</span>
              </span>
            ) : null}
            {row.actual ? (
              <span className={cn('whitespace-nowrap', actualIsPending && 'opacity-50')}>
                <span className="text-foreground/60">{labels.calendarAct}</span>{' '}
                <span className="font-mono tabular-nums text-foreground/60">{row.actual}</span>
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
      <div className="flex items-center justify-end pt-1">
        <span
          className={cn('h-2.5 w-2.5 shrink-0 rounded-full', IMPACT_DOT[row.impact])}
          role="img"
          aria-label={impactLabel}
        />
      </div>
    </div>
  );
}
