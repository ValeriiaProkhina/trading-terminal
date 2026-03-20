import { Navigate, useOutletContext, useParams } from 'react-router-dom';
import type { Language } from '../../App';
import { translations } from '../../translations';
import { isTradeInstrumentSlug, TRADE_INSTRUMENT_NAV, type FooterTradingLabels } from '../../config/tradeInstrumentsNav';
import { CONTAINER_CLASS } from '../../config/layout';
import { ContentBanner } from '../ContentBanner';

type OutletCtx = { language: Language };

function footerTrading(language: Language): FooterTradingLabels | undefined {
  const t = (translations[language] ?? translations.en) as { footer?: { trading?: FooterTradingLabels } };
  return t.footer?.trading;
}

/** Empty shell for instrument-specific content (tables, filters, etc.). */
export function TradeInstrumentPage() {
  const { slug } = useParams<{ slug: string }>();
  const { language } = useOutletContext<OutletCtx>();
  const ft = footerTrading(language);

  if (!isTradeInstrumentSlug(slug)) {
    return <Navigate to="/trade/instruments/stocks-etf" replace />;
  }

  const item = TRADE_INSTRUMENT_NAV.find((i) => i.slug === slug)!;
  const title = ft?.[item.labelKey] ?? slug ?? item.slug;
  const tNav = (translations[language] as { nav?: { getStarted?: string } }).nav;
  const tTrading = (translations[language] as { trading?: { contentBannerDescription?: string } }).trading;

  return (
    <div className={`${CONTAINER_CLASS} pb-10 pt-0 lg:pb-14`}>
      <ContentBanner
        title={title}
        description={
          tTrading?.contentBannerDescription ??
          'Access global markets with professional pricing, deep liquidity, and execution tailored to your strategy.'
        }
        ctaText={tNav?.getStarted ?? 'Get Started'}
      />
      <p className="mb-6 text-xs font-medium uppercase tracking-widest text-muted-foreground">
        {(translations[language] as { trading?: { instruments?: string } }).trading?.instruments ??
          'Trading instruments'}
      </p>
      <div
        className="flex min-h-[320px] items-center justify-center rounded-lg border border-dashed border-border bg-white/60 px-6 py-16 text-center text-muted-foreground"
        aria-hidden={false}
      >
        <p className="max-w-md text-sm leading-relaxed">
          {(translations[language] as { trading?: { contentPlaceholder?: string } }).trading?.contentPlaceholder ??
            'Content for this instrument will appear here.'}
        </p>
      </div>
    </div>
  );
}
