import { Navigate, useOutletContext, useParams } from 'react-router-dom';
import type { Language } from '../../App';
import { translations } from '../../translations';
import { isTradeInstrumentSlug, TRADE_INSTRUMENT_NAV, type FooterTradingLabels } from '../../config/tradeInstrumentsNav';
import { PAGE_CONTENT_MAX_CLASS } from '../../config/layout';
import { ContentBanner } from '../ContentBanner';
import { TradeBreadcrumbNav } from './TradeBreadcrumbs';

type OutletCtx = { language: Language; user?: unknown; onStartTradingClick?: () => void };

function footerTrading(language: Language): FooterTradingLabels | undefined {
  const t = (translations[language] ?? translations.en) as { footer?: { trading?: FooterTradingLabels } };
  return t.footer?.trading;
}

/** Empty shell for instrument-specific content (tables, filters, etc.). */
export function TradeInstrumentPage() {
  const { slug } = useParams<{ slug: string }>();
  const { language, user, onStartTradingClick } = useOutletContext<OutletCtx>();
  const ft = footerTrading(language);

  if (!isTradeInstrumentSlug(slug)) {
    return <Navigate to="/trade/instruments/stocks-etf" replace />;
  }

  const item = TRADE_INSTRUMENT_NAV.find((i) => i.slug === slug)!;
  const title = ft?.[item.labelKey] ?? slug ?? item.slug;
  const tNav = (translations[language] as { nav?: { getStarted?: string; startTrading?: string } }).nav;
  const tTrading = (translations[language] as { trading?: { contentBannerDescription?: string } }).trading;

  return (
    <div className="pt-0">
      <ContentBanner
        breadcrumbs={<TradeBreadcrumbNav language={language} />}
        title={title}
        description={
          tTrading?.contentBannerDescription ??
          'Access global markets with professional pricing, deep liquidity, and execution tailored to your strategy.'
        }
        ctaText={user ? (tNav?.startTrading ?? 'Start Trading') : (tNav?.getStarted ?? 'Get Started')}
        onCtaClick={onStartTradingClick}
      />
      <section className="bg-gray-50">
        <div className={`${PAGE_CONTENT_MAX_CLASS} pb-10 pt-10 lg:pb-14 lg:pt-12`}>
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
                'Content'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
