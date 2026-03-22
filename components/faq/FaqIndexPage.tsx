import { useOutletContext } from 'react-router-dom';
import { translations } from '../../translations';
import { getFaqCategories } from '../../data/faqHelpCenter';
import { Breadcrumb } from '../Breadcrumb';
import { FAQHero } from './FAQHero';
import { FAQCategories } from './FAQCategories';
import type { FaqOutletContext } from './FaqLayout';

export function FaqIndexPage() {
  const { language } = useOutletContext<FaqOutletContext>();
  const t = translations[language]?.faqPage ?? translations.en.faqPage;
  const menuHome = translations[language]?.nav?.menu?.home ?? 'Home';
  const ariaLabel = (translations[language] as unknown as { breadcrumb?: { ariaLabel?: string } }).breadcrumb?.ariaLabel;
  const categories = getFaqCategories(language);

  return (
    <>
      <FAQHero
        copy={t}
        breadcrumbs={
          <Breadcrumb
            embedded
            onDark
            ariaLabel={ariaLabel}
            items={[
              { label: menuHome, to: '/' },
              { label: t.breadcrumbAllCollections },
            ]}
          />
        }
      />
      <FAQCategories categories={categories} articleCountCopy={t} />
    </>
  );
}
