import type { Language } from '../App';
import { translations } from '../translations';

export type TradeInstrumentPageUi = {
  marketInsight: string;
  marketPerspective: string;
  marketStructure: string;
  marketContext: string;
  structuralStandard: string;
  executionIntegrity: string;
};

export function getTradeInstrumentPageUi(language: Language): TradeInstrumentPageUi {
  const en = (translations.en as unknown as { tradeInstrumentPageUi: TradeInstrumentPageUi }).tradeInstrumentPageUi;
  const loc = (translations[language] as unknown as { tradeInstrumentPageUi?: Partial<TradeInstrumentPageUi> })
    .tradeInstrumentPageUi;
  return { ...en, ...loc };
}
