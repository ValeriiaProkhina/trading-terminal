import { useOutletContext, useLocation, Navigate } from 'react-router-dom';
import type { Language } from '../../App';
import { translations } from '../../translations';
import { getNavItems } from '../../config/nav';
import { CONTAINER_CLASS } from '../../config/layout';
import { ContentBanner } from '../ContentBanner';

type OutletCtx = { language: Language };

/** Placeholder for Trade menu items that are not under /trade/instruments/:slug */
export function TradeOtherPage() {
  const { language } = useOutletContext<OutletCtx>();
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
      <div className="flex min-h-[280px] items-center justify-center rounded-lg border border-dashed border-border bg-white/60 px-6 py-12 text-center text-sm text-muted-foreground">
        Coming soon.
      </div>
    </div>
  );
}
