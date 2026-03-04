/**
 * Утилиты для генерации session и timezone для TradingView
 * на основе категории и биржи инструмента
 */

/**
 * Генерирует формат session для TradingView на основе категории и биржи
 * Формат: "HHMM-HHMM:12345" где 12345 = дни недели (1=понедельник, 5=пятница)
 * 
 * @param category - категория инструмента (crypto, forex, commodity, indices, etf)
 * @param exchange - биржа инструмента
 * @returns строка session в формате TradingView
 */
export const getTradingSession = (category?: string, exchange?: string): string => {
  // Crypto: всегда открыт (24/7)
  if (category === 'crypto') {
    return '24x7';
  }

  // Forex, Commodities: 24/5 (понедельник 00:00 - пятница 23:59)
  if (category === 'forex' || category === 'commodity') {
    return '0000-2359:12345'; // Понедельник-пятница, круглосуточно
  }

  const exchangeUpper = (exchange || '').toUpperCase();

  // США (NASDAQ, NYSE, AMEX): 14:30-21:00 UTC (9:30-16:00 EST)
  if (category === 'indices' || category === 'etf') {
    if (exchangeUpper.includes('NASDAQ') || exchangeUpper.includes('NYSE') || 
        exchangeUpper.includes('AMEX') || exchangeUpper.includes('US')) {
      return '1430-2100:12345'; // 14:30-21:00 UTC, понедельник-пятница
    }
    // Европа (LSE, XETR, EURONEXT): 8:00-16:30 UTC (9:00-17:30 CET)
    else if (exchangeUpper.includes('LSE') || exchangeUpper.includes('XETR') || 
             exchangeUpper.includes('EURONEXT') || exchangeUpper.includes('LONDON') || 
             exchangeUpper.includes('FRANKFURT') || exchangeUpper.includes('EUROPE')) {
      return '0800-1630:12345'; // 8:00-16:30 UTC, понедельник-пятница
    }
    // Азия (TSE, HKEX, SSE): 1:00-7:00 UTC (10:00-16:00 JST/HKT/CST)
    else if (exchangeUpper.includes('TSE') || exchangeUpper.includes('HKEX') || 
             exchangeUpper.includes('SSE') || exchangeUpper.includes('TOKYO') || 
             exchangeUpper.includes('HONG') || exchangeUpper.includes('SHANGHAI') ||
             exchangeUpper.includes('ASIA')) {
      return '0100-0700:12345'; // 1:00-7:00 UTC, понедельник-пятница
    }
    // По умолчанию для индексов/ETF: используем часы США
    else {
      return '1430-2100:12345'; // 14:30-21:00 UTC, понедельник-пятница
    }
  }

  // По умолчанию: 24/7
  return '24x7';
};

/**
 * Генерирует timezone для TradingView на основе биржи
 * 
 * @param exchange - биржа инструмента
 * @returns строка timezone в формате OlsonDB (например, 'America/New_York')
 */
export const getTradingTimezone = (exchange?: string): string => {
  const exchangeUpper = (exchange || '').toUpperCase();

  // США (NASDAQ, NYSE, AMEX)
  if (exchangeUpper.includes('NASDAQ') || exchangeUpper.includes('NYSE') || 
      exchangeUpper.includes('AMEX') || exchangeUpper.includes('US')) {
    return 'America/New_York'; // EST/EDT
  }
  // Европа (LSE, XETR, EURONEXT)
  else if (exchangeUpper.includes('LSE') || exchangeUpper.includes('LONDON')) {
    return 'Europe/London'; // GMT/BST
  }
  else if (exchangeUpper.includes('XETR') || exchangeUpper.includes('FRANKFURT')) {
    return 'Europe/Berlin'; // CET/CEST
  }
  else if (exchangeUpper.includes('EURONEXT') || exchangeUpper.includes('EUROPE')) {
    return 'Europe/Paris'; // CET/CEST
  }
  // Азия
  else if (exchangeUpper.includes('TSE') || exchangeUpper.includes('TOKYO')) {
    return 'Asia/Tokyo'; // JST
  }
  else if (exchangeUpper.includes('HKEX') || exchangeUpper.includes('HONG')) {
    return 'Asia/Hong_Kong'; // HKT
  }
  else if (exchangeUpper.includes('SSE') || exchangeUpper.includes('SHANGHAI')) {
    return 'Asia/Shanghai'; // CST
  }
  else if (exchangeUpper.includes('ASIA')) {
    return 'Asia/Tokyo'; // По умолчанию для Азии
  }

  // По умолчанию: UTC
  return 'Etc/UTC';
};
