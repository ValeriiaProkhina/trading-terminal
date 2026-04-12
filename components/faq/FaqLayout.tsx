import type { ComponentProps } from 'react';
import { Outlet } from 'react-router-dom';
import type { Language } from '../../App';
import { Header } from '../Header';
import { Footer } from '../Footer';

export type FaqOutletContext = {
  language: Language;
};

type FaqLayoutProps = {
  headerProps: ComponentProps<typeof Header>;
  language: Language;
  setLanguage: (lang: Language) => void;
};

export function FaqLayout({ headerProps, language, setLanguage }: FaqLayoutProps) {
  return (
    <div className="min-h-screen bg-light-section text-foreground">
      <Header {...headerProps} />
      <Outlet context={{ language } satisfies FaqOutletContext} />
      <Footer language={language} setLanguage={setLanguage} />
    </div>
  );
}
