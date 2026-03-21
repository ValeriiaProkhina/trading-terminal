import { useOutletContext } from 'react-router-dom';
import { translations } from '../../translations';
import { getFaqCategories } from '../../data/faqHelpCenter';
import { FAQHero } from './FAQHero';
import { FAQCategories } from './FAQCategories';
import type { FaqOutletContext } from './FaqLayout';

export function FaqIndexPage() {
  const { language } = useOutletContext<FaqOutletContext>();
  const t = translations[language]?.faqPage ?? translations.en.faqPage;
  const categories = getFaqCategories(language);

  return (
    <>
      <FAQHero copy={t} />
      <FAQCategories categories={categories} articleCountCopy={t} />
    </>
  );
}
