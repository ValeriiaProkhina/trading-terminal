import type { ComponentProps } from 'react';
import { Outlet } from 'react-router-dom';
import type { Language } from '../../App';
import { Header } from '../Header';
import { Footer } from '../Footer';
import { Toaster } from '../ui/sonner';
import { TradeInstrumentsSidebar } from './TradeInstrumentsSidebar';
import { TradeBreadcrumbs } from './TradeBreadcrumbs';

type HeaderProps = ComponentProps<typeof Header>;

export function TradeSectionLayout({
  language,
  setLanguage,
  headerProps,
}: {
  language: Language;
  setLanguage: (lang: Language) => void;
  headerProps: HeaderProps;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-light-section">
      <Toaster />
      <Header {...headerProps} />
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <TradeInstrumentsSidebar language={language} />
        <main
          className="min-h-[50vh] min-w-0 flex-1 overflow-x-hidden bg-[#FAFAF9] md:border-l md:border-border"
          id="trade-main-content"
        >
          <TradeBreadcrumbs language={language} />
          <Outlet context={{ language }} />
        </main>
      </div>
      <Footer language={language} setLanguage={setLanguage} />
    </div>
  );
}
