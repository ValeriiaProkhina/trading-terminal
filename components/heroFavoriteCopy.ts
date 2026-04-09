import type { Language } from '../App';
import { translations } from '../translations';

export type FavoriteHeroCopy = {
  favoriteBannerHeadlineLine1?: string;
  favoriteBannerHeadlineLine2?: string;
  favoriteBannerDescription?: string;
  favoriteStatVolume?: string;
  favoriteStatVolumeLabel?: string;
  favoriteStatClients?: string;
  favoriteStatClientsLabel?: string;
  favoriteStatCountries?: string;
  favoriteStatCountriesLabel?: string;
  favoriteStatYear?: string;
  favoriteStatYearLabel?: string;
  startTrading?: string;
  openAccountCta?: string;
};

export type FavoriteHeroResolvedCopy = {
  headlineWord1: string;
  headlineWord2: string;
  headlineWord3: string;
  description: string;
  startTrading: string;
  openAccountCta: string;
  stats: { value: string; label: string }[];
};

export function getFavoriteHeroCopy(language: Language): FavoriteHeroResolvedCopy {
  const t = (translations[language]?.hero ?? translations['en'].hero) as FavoriteHeroCopy;
  const headlineLine1 = t.favoriteBannerHeadlineLine1 ?? 'Institutional Access';
  const headlineLine2 = t.favoriteBannerHeadlineLine2 ?? 'for Private Capital';
  const space1 = headlineLine1.indexOf(' ');
  let headlineWord1: string;
  let headlineWord2: string;
  let headlineWord3: string;
  if (space1 > 0) {
    headlineWord1 = headlineLine1.slice(0, space1);
    headlineWord2 = headlineLine1.slice(space1 + 1).trim();
    headlineWord3 = headlineLine2;
  } else {
    const space2 = headlineLine2.indexOf(' ');
    headlineWord1 = headlineLine1;
    if (space2 > 0) {
      headlineWord2 = headlineLine2.slice(0, space2);
      headlineWord3 = headlineLine2.slice(space2 + 1).trim();
    } else {
      headlineWord2 = headlineLine2;
      headlineWord3 = '\u200b';
    }
  }
  const description =
    t.favoriteBannerDescription ??
    'Frontegra Strategies is a U.S. broker providing direct access to global equities, derivatives, commodities, and digital assets through professional institutional-grade trading infrastructure.';
  const startTrading = t.startTrading ?? 'Start Trading';
  const openAccountCta = t.openAccountCta ?? 'Open Account';
  const stats: { value: string; label: string }[] = [
    { value: t.favoriteStatVolume ?? '$1.2B+', label: t.favoriteStatVolumeLabel ?? 'Total Trading Volume' },
    { value: t.favoriteStatClients ?? '15,000+', label: t.favoriteStatClientsLabel ?? 'Active Clients' },
    { value: t.favoriteStatCountries ?? '42', label: t.favoriteStatCountriesLabel ?? 'Countries Served' },
    { value: t.favoriteStatYear ?? '2006', label: t.favoriteStatYearLabel ?? 'Year Established' },
  ];

  return {
    headlineWord1,
    headlineWord2,
    headlineWord3,
    description,
    startTrading,
    openAccountCta,
    stats,
  };
}
