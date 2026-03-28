// Утилита для проверки статуса рынка
export interface MarketStatus {
  isOpen: boolean;
  status: string;
  description: string;
}

export const getMarketStatus = (category?: string, exchange?: string): MarketStatus => {
  const now = new Date();
  const dayOfWeek = now.getUTCDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  const hour = now.getUTCHours();
  const minute = now.getUTCMinutes();
  const currentTime = hour * 60 + minute; // время в минутах от начала дня UTC

  // Crypto: всегда открыт (24/7)
  if (category === 'crypto') {
    return {
      isOpen: true,
      status: 'open',
      description: '24/7'
    };
  }

  // Forex, Commodities: 24/5 (понедельник 00:00 UTC - пятница 23:59 UTC)
  if (category === 'forex' || category === 'commodity') {
    if (dayOfWeek >= 1 && dayOfWeek <= 5) {
      // Понедельник-пятница
      return {
        isOpen: true,
        status: 'open',
        description: '24/5'
      };
    } else {
      // Выходные
      return {
        isOpen: false,
        status: 'closed',
        description: 'Closed (Weekend)'
      };
    }
  }

  // Indices: часы работы биржи (зависит от биржи)
  if (category === 'indices') {
    const exchangeUpper = (exchange || '').toUpperCase();
    
    // Определяем биржу и её часы работы
    let isMarketOpen = false;
    let marketDescription = '';

    // США (NASDAQ, NYSE, AMEX): 14:30-21:00 UTC (9:30-16:00 EST)
    if (exchangeUpper.includes('NASDAQ') || exchangeUpper.includes('NYSE') || exchangeUpper.includes('AMEX') || 
        exchangeUpper.includes('US') || exchangeUpper.includes('NYSE') || exchangeUpper.includes('NASDAQ')) {
      const marketOpen = 14 * 60 + 30; // 14:30 UTC
      const marketClose = 21 * 60; // 21:00 UTC
      
      if (dayOfWeek >= 1 && dayOfWeek <= 5 && currentTime >= marketOpen && currentTime < marketClose) {
        isMarketOpen = true;
        marketDescription = 'US Market Hours';
      } else {
        marketDescription = 'US Market Closed';
      }
    }
    // Европа (LSE, XETR, EURONEXT): 8:00-16:30 UTC (9:00-17:30 CET)
    else if (exchangeUpper.includes('LSE') || exchangeUpper.includes('XETR') || exchangeUpper.includes('EURONEXT') || 
             exchangeUpper.includes('LONDON') || exchangeUpper.includes('FRANKFURT') || exchangeUpper.includes('EUROPE')) {
      const marketOpen = 8 * 60; // 8:00 UTC
      const marketClose = 16 * 60 + 30; // 16:30 UTC
      
      if (dayOfWeek >= 1 && dayOfWeek <= 5 && currentTime >= marketOpen && currentTime < marketClose) {
        isMarketOpen = true;
        marketDescription = 'European Market Hours';
      } else {
        marketDescription = 'European Market Closed';
      }
    }
    // Азия (TSE, HKEX, SSE): 1:00-7:00 UTC (10:00-16:00 JST/HKT/CST)
    else if (exchangeUpper.includes('TSE') || exchangeUpper.includes('HKEX') || exchangeUpper.includes('SSE') || 
             exchangeUpper.includes('TOKYO') || exchangeUpper.includes('HONG') || exchangeUpper.includes('SHANGHAI') ||
             exchangeUpper.includes('ASIA')) {
      const marketOpen = 1 * 60; // 1:00 UTC
      const marketClose = 7 * 60; // 7:00 UTC
      
      if (dayOfWeek >= 1 && dayOfWeek <= 5 && currentTime >= marketOpen && currentTime < marketClose) {
        isMarketOpen = true;
        marketDescription = 'Asian Market Hours';
      } else {
        marketDescription = 'Asian Market Closed';
      }
    }
    // По умолчанию для индексов: используем часы США
    else {
      const marketOpen = 14 * 60 + 30; // 14:30 UTC
      const marketClose = 21 * 60; // 21:00 UTC
      
      if (dayOfWeek >= 1 && dayOfWeek <= 5 && currentTime >= marketOpen && currentTime < marketClose) {
        isMarketOpen = true;
        marketDescription = 'Market Hours';
      } else {
        marketDescription = 'Market Closed';
      }
    }

    return {
      isOpen: isMarketOpen,
      status: isMarketOpen ? 'open' : 'closed',
      description: marketDescription
    };
  }

  // Stocks: часы фондового рынка (зависит от биржи)
  if (category === 'stock' || category === 'stocks') {
    const exchangeUpper = (exchange || '').toUpperCase();

    let isMarketOpen = false;
    let marketDescription = '';

    // США (NASDAQ, NYSE, AMEX): 14:30-21:00 UTC (9:30-16:00 EST)
    if (exchangeUpper.includes('NASDAQ') || exchangeUpper.includes('NYSE') || exchangeUpper.includes('AMEX')) {
      const marketOpen = 14 * 60 + 30;
      const marketClose = 21 * 60;
      if (dayOfWeek >= 1 && dayOfWeek <= 5 && currentTime >= marketOpen && currentTime < marketClose) {
        isMarketOpen = true;
        marketDescription = 'US Market Hours';
      } else {
        marketDescription = 'US Market Closed';
      }
    }
    // Европа (LSE): 8:00-16:30 UTC
    else if (exchangeUpper.includes('LSE') || exchangeUpper.includes('LON')) {
      const marketOpen = 8 * 60;
      const marketClose = 16 * 60 + 30;
      if (dayOfWeek >= 1 && dayOfWeek <= 5 && currentTime >= marketOpen && currentTime < marketClose) {
        isMarketOpen = true;
        marketDescription = 'European Market Hours';
      } else {
        marketDescription = 'European Market Closed';
      }
    }
    // Азия (HKEX, TSE): 1:00-8:00 UTC
    else if (exchangeUpper.includes('HKEX') || exchangeUpper.includes('TSE') || exchangeUpper.includes('HKG')) {
      const marketOpen = 1 * 60;
      const marketClose = 8 * 60;
      if (dayOfWeek >= 1 && dayOfWeek <= 5 && currentTime >= marketOpen && currentTime < marketClose) {
        isMarketOpen = true;
        marketDescription = 'Asian Market Hours';
      } else {
        marketDescription = 'Asian Market Closed';
      }
    }
    // По умолчанию для акций: часы США
    else {
      const marketOpen = 14 * 60 + 30;
      const marketClose = 21 * 60;
      if (dayOfWeek >= 1 && dayOfWeek <= 5 && currentTime >= marketOpen && currentTime < marketClose) {
        isMarketOpen = true;
        marketDescription = 'Market Hours';
      } else {
        marketDescription = 'Market Closed';
      }
    }

    return {
      isOpen: isMarketOpen,
      status: isMarketOpen ? 'open' : 'closed',
      description: marketDescription
    };
  }

  // ETFs: часы фондового рынка (зависит от биржи)
  if (category === 'etf') {
    const exchangeUpper = (exchange || '').toUpperCase();
    
    // Определяем биржу и её часы работы
    let isMarketOpen = false;
    let marketDescription = '';

    // США (NYSE, NASDAQ): 14:30-21:00 UTC (9:30-16:00 EST)
    if (exchangeUpper.includes('NYSE') || exchangeUpper.includes('NASDAQ') || exchangeUpper.includes('NYSE') || 
        exchangeUpper.includes('US') || exchangeUpper.includes('AMEX')) {
      const marketOpen = 14 * 60 + 30; // 14:30 UTC
      const marketClose = 21 * 60; // 21:00 UTC
      
      if (dayOfWeek >= 1 && dayOfWeek <= 5 && currentTime >= marketOpen && currentTime < marketClose) {
        isMarketOpen = true;
        marketDescription = 'US Market Hours';
      } else {
        marketDescription = 'US Market Closed';
      }
    }
    // Европа (LSE, XETR, EURONEXT): 8:00-16:30 UTC (9:00-17:30 CET)
    else if (exchangeUpper.includes('LSE') || exchangeUpper.includes('XETR') || exchangeUpper.includes('EURONEXT') || 
             exchangeUpper.includes('LONDON') || exchangeUpper.includes('FRANKFURT') || exchangeUpper.includes('EUROPE')) {
      const marketOpen = 8 * 60; // 8:00 UTC
      const marketClose = 16 * 60 + 30; // 16:30 UTC
      
      if (dayOfWeek >= 1 && dayOfWeek <= 5 && currentTime >= marketOpen && currentTime < marketClose) {
        isMarketOpen = true;
        marketDescription = 'European Market Hours';
      } else {
        marketDescription = 'European Market Closed';
      }
    }
    // Азия (TSE, HKEX, SSE): 1:00-7:00 UTC (10:00-16:00 JST/HKT/CST)
    else if (exchangeUpper.includes('TSE') || exchangeUpper.includes('HKEX') || exchangeUpper.includes('SSE') || 
             exchangeUpper.includes('TOKYO') || exchangeUpper.includes('HONG') || exchangeUpper.includes('SHANGHAI') ||
             exchangeUpper.includes('ASIA')) {
      const marketOpen = 1 * 60; // 1:00 UTC
      const marketClose = 7 * 60; // 7:00 UTC
      
      if (dayOfWeek >= 1 && dayOfWeek <= 5 && currentTime >= marketOpen && currentTime < marketClose) {
        isMarketOpen = true;
        marketDescription = 'Asian Market Hours';
      } else {
        marketDescription = 'Asian Market Closed';
      }
    }
    // По умолчанию для ETF: используем часы США
    else {
      const marketOpen = 14 * 60 + 30; // 14:30 UTC
      const marketClose = 21 * 60; // 21:00 UTC
      
      if (dayOfWeek >= 1 && dayOfWeek <= 5 && currentTime >= marketOpen && currentTime < marketClose) {
        isMarketOpen = true;
        marketDescription = 'Market Hours';
      } else {
        marketDescription = 'Market Closed';
      }
    }

    return {
      isOpen: isMarketOpen,
      status: isMarketOpen ? 'open' : 'closed',
      description: marketDescription
    };
  }

  // По умолчанию: закрыт
  return {
    isOpen: false,
    status: 'closed',
    description: 'Unknown'
  };
};
