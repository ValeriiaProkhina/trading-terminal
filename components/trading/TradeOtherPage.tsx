import { useOutletContext, useLocation, Navigate } from 'react-router-dom';
import type { Language } from '../../App';
import { translations } from '../../translations';
import { getNavItems } from '../../config/nav';
import { PAGE_CONTENT_MAX_CLASS } from '../../config/layout';
import { ContentBanner } from '../ContentBanner';
import { TradeBreadcrumbNav } from './TradeBreadcrumbs';
import { TRADE_CONTENT_BANNER_BACKGROUND } from './tradeContentBannerMedia';

type OutletCtx = { language: Language; user?: unknown; onStartTradingClick?: () => void };

/** Placeholder for Trade menu items that are not under /trade/instruments/:slug */
export function TradeOtherPage() {
  const { language, user, onStartTradingClick } = useOutletContext<OutletCtx>();
  const { pathname } = useLocation();
  const segment = pathname.replace(/^\/trade\/?/, '').replace(/\/$/, '');

  if (!segment || segment.startsWith('instruments')) {
    return <Navigate to="/trade/instruments/stocks-etf" replace />;
  }

  const trade = getNavItems(language).find((n) => n.id === 'trade');
  const child = trade?.children?.find((c) => {
    const hrefPath = (c.href ?? '').replace(/^\//, '');
    return hrefPath === `trade/${segment}` || c.href === `/trade/${segment}`;
  });
  const title = child?.label ?? segment.replace(/-/g, ' ');
  const tNav = (translations[language] as { nav?: { getStarted?: string; startTrading?: string } }).nav;
  const tTrading = (translations[language] as { trading?: { contentBannerDescription?: string } }).trading;

  return (
    <div className="pt-0">
      <ContentBanner
        background={TRADE_CONTENT_BANNER_BACKGROUND}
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
          <div className="flex min-h-[280px] items-center justify-center rounded-lg border border-dashed border-border bg-white/60 px-6 py-12 text-center text-sm text-muted-foreground">
            Coming soon.
          </div>
        </div>
      </section>
    </div>
  );
}
