import { useCallback, useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { EconomicCalendarRow as CalendarRowType } from '../../data/newsArticles';
import { cn } from '../ui/utils';

type CalendarRowProps = {
  row: CalendarRowType;
  labels: {
    impactLow: string;
    impactMedium: string;
    impactHigh: string;
  };
};

/** TradingView-style country logos (SVG). Fallback on error → initials. */
const TV_FLAG_COUNTRY: Record<string, string> = {
  US: 'US',
  EU: 'EU',
  AS: 'JP',
  GL: 'UN',
  HK: 'HK',
};

const TV_FLAG_BASE = 'https://s3-symbol-logo.tradingview.com/country';

type RowWithExtras = CalendarRowType & { description?: string };

function tradingViewFlagSrc(countryCode: string): string {
  const code = TV_FLAG_COUNTRY[countryCode] ?? countryCode;
  return `${TV_FLAG_BASE}/${code}.svg`;
}

function buildGoogleCalendarUrl(row: CalendarRowType): string {
  const parts = row.time.split(':').map((p) => parseInt(p, 10));
  const h = Number.isFinite(parts[0]) ? parts[0] : 0;
  const m = Number.isFinite(parts[1]) ? parts[1] : 0;
  const start = new Date(`${row.dateIso}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`);
  const end = new Date(start.getTime() + 30 * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z/, 'Z');
  const text = encodeURIComponent(row.title);
  const dates = `${fmt(start)}/${fmt(end)}`;
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${dates}`;
}

function ImpactBars({ impact, ariaLabel }: { impact: CalendarRowType['impact']; ariaLabel: string }) {
  const activeCount = impact === 'low' ? 1 : impact === 'medium' ? 2 : 3;

  const heights = ['h-2', 'h-3', 'h-4'];

  return (
    <div className="flex items-end justify-center gap-[2px]" role="img" aria-label={ariaLabel}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={cn(
            'w-[3px] rounded-[1px] transition-all',
            heights[i],
            i < activeCount
              ? 'bg-primary-outline shadow-[0_0_4px_rgba(59,130,246,0.6)]'
              : 'bg-white/20'
          )}
        />
      ))}
    </div>
  );
}

function formatValueCell(value: string | undefined): string {
  if (value == null || value.trim() === '') return '—';
  return value;
}

export function CalendarRow({ row, labels }: CalendarRowProps) {
  const [open, setOpen] = useState(false);
  const [flagOk, setFlagOk] = useState(true);

  const impactLabel =
    row.impact === 'low' ? labels.impactLow : row.impact === 'medium' ? labels.impactMedium : labels.impactHigh;

  const extras = row as RowWithExtras;
  const description =
    extras.description?.trim() ||
    'Scheduled market event. Times are shown in your local session. Figures are illustrative for demo.';

  const calendarUrl = useMemo(() => buildGoogleCalendarUrl(row), [row]);

  const onFlagError = useCallback(() => setFlagOk(false), []);

  const actualDisplay = formatValueCell(row.actual);
  const forecastDisplay = formatValueCell(row.forecast);
  const previousDisplay = formatValueCell(row.previous);
  const actualMuted = !row.actual || row.actual.trim() === '' || row.actual.trim() === '—';

  return (
    <div className="border-b border-white/[0.06] bg-[#0b0f14]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'w-full text-left transition-colors',
          'flex flex-col gap-2 py-3 pl-3 pr-3 sm:grid sm:grid-cols-[5rem_2.5rem_2rem_minmax(0,1fr)_6rem_6rem_6rem] sm:items-center sm:gap-x-2 sm:gap-y-0 sm:px-0',
          'hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20 focus-visible:ring-inset',
        )}
        aria-expanded={open}
      >
        {/* Mobile */}
        <div className="flex min-w-0 w-full items-center gap-2 sm:contents">
          <div className="shrink-0 font-mono text-[13px] font-medium tabular-nums text-white/60 sm:pl-1">
            {row.time}
          </div>

          <div className="flex shrink-0 justify-center">
  {flagOk ? (
    <div className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full bg-white/[0.06] ring-1 ring-white/[0.08]">
      <img
        src={tradingViewFlagSrc(row.countryCode)}
        alt=""
        className="h-full w-full object-cover"
        loading="lazy"
        decoding="async"
        onError={onFlagError}
      />
    </div>
  ) : (
    <span
      className="flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-semibold uppercase tracking-wide text-white/50 ring-1 ring-white/[0.08]"
      aria-hidden
    >
      {row.countryCode}
    </span>
  )}
</div>

          <div className="flex shrink-0 justify-center">
            <ImpactBars impact={row.impact} ariaLabel={impactLabel} />
          </div>

          <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:min-w-0 sm:pr-1">
            <span className="min-w-0 truncate text-[14px] font-semibold leading-snug tracking-tight text-white">
              {row.title}
            </span>
            <ChevronDown
              className={cn(
                'h-4 w-4 shrink-0 text-white/40 transition-transform duration-200',
                open && 'rotate-180',
              )}
              aria-hidden
            />
          </div>
        </div>

        
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 font-mono text-[13px] tabular-nums sm:hidden">
          <span>
            <span className="text-white/40">A:</span>{' '}
            <span className={cn(actualMuted ? 'text-white/40' : 'text-white')}>{actualDisplay}</span>
          </span>
          <span>
            <span className="text-white/40">F:</span>{' '}
            <span className="text-white/60">{forecastDisplay}</span>
          </span>
          <span>
            <span className="text-white/40">P:</span>{' '}
            <span className="text-white/60">{previousDisplay}</span>
          </span>
        </div>

        <div
          className={cn(
            'hidden text-end font-mono text-[13px] tabular-nums text-white sm:block',
            actualMuted && 'text-white/40',
          )}
        >
          {actualDisplay}
        </div>
        <div className="hidden text-end font-mono text-[13px] tabular-nums text-white/60 sm:block">{forecastDisplay}</div>
        <div className="hidden text-end font-mono text-[13px] tabular-nums text-white/60 sm:block sm:pr-1">{previousDisplay}</div>
      </button>

      {open ? (
        <div className="border-t border-white/[0.06] bg-black/25 px-3 py-3 sm:px-4">
          <p className="text-[13px] leading-relaxed text-white/60">{description}</p>
          <a
            href={calendarUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center justify-center rounded border border-white/[0.12] bg-white/[0.06] px-3 py-2 text-[12px] font-medium text-white transition-colors hover:bg-white/[0.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25"
          >
            Add to calendar
          </a>
        </div>
      ) : null}
    </div>
  );
}
