import type { Language } from '../App';
import { MobileBalanceSummaryCard } from './MobileBalanceSummaryCard';

export function MobileHomeBalanceCard({ language }: { language?: Language }) {
  return <MobileBalanceSummaryCard variant="home" language={language} />;
}
