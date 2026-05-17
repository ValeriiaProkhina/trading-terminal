import type { Language } from '../App';
import { HeroBanner as HeroBannerFavorite } from './HeroBanner';

type HeroBannerSwitcherProps = {
  language: Language;
  onContactClick?: () => void;
  onStartTradingClick?: () => void;
  onOpenAccountClick?: () => void;
  user?: unknown;
};

export function HeroBannerSwitcher(props: HeroBannerSwitcherProps) {
  return <HeroBannerFavorite {...props} />;
}
