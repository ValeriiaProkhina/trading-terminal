import { useEffect, useRef } from 'react';
import { getServerUrl } from '../../config';
import { useTradingContext } from '../../contexts/TradingContext';
import { formatPrice } from '../../utils/formatPrice';

const getIconForSymbol = (symbol: string, category?: string): string => {
  const upperSymbol = symbol.toUpperCase();
  if (upperSymbol.includes('GOLD')) return '🟡';
  if (upperSymbol.includes('SILVER') || upperSymbol.includes('PLATINUM') || upperSymbol.includes('PALLADIUM')) return '⚪';
  if (upperSymbol.includes('OIL') || upperSymbol.includes('CRUDE') || upperSymbol.includes('GAS')) return '⚫';
  if (upperSymbol.includes('GAS') || upperSymbol.includes('NATURAL')) return '🔵';
  if (category === 'commodity') {
    if (upperSymbol.includes('CORN') || upperSymbol.includes('WHEAT') || upperSymbol.includes('SOYBEAN') || upperSymbol.includes('OAT') || upperSymbol.includes('RICE')) return '🌾';
    if (upperSymbol.includes('COTTON')) return '🧵';
    if (upperSymbol.includes('SUGAR')) return '🍬';
    if (upperSymbol.includes('COFFEE')) return '☕';
    if (upperSymbol.includes('COCOA')) return '🍫';
    if (upperSymbol.includes('ORANGE')) return '🍊';
    if (upperSymbol.includes('CATTLE') || upperSymbol.includes('HOGS')) return '🐄';
    if (upperSymbol.includes('LUMBER')) return '🪵';
    if (upperSymbol.includes('MILK')) return '🥛';
    if (upperSymbol.includes('COPPER') || upperSymbol.includes('ALI')) return '🟠';
  }
  if (category === 'indices' || category === 'bonds') return '📈';
  return '📊';
};

const generateChange = () => {
  const change = (Math.random() * 4 - 2).toFixed(2);
  const sign = parseFloat(change) >= 0 ? '+' : '';
  return `${sign}${change}%`;
};

export const useInstruments = () => {
  const {
    setInstruments,
    setLoadingInstruments,
    setSelectedInstrument,
    selectedInstrument
  } = useTradingContext();
  const hasSetDefaultInstrument = useRef<boolean>(false);

  useEffect(() => {
    const loadInstruments = async () => {
      try {
        setLoadingInstruments(true);
        const serverUrl = getServerUrl();
        
        const controller = new AbortController();
        const timeoutId = setTimeout(() => {
          console.error('⏱️ Request timeout after 10 seconds - aborting');
          controller.abort();
        }, 10000);
        
        let response;
        try {
          const token = localStorage.getItem('auth_token');
          response = await fetch(`${serverUrl}/api/instruments`, {
            method: 'GET',
            headers: {
              'Accept': 'application/json',
              ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
            },
            signal: controller.signal,
          });
          clearTimeout(timeoutId);
        } catch (fetchError: any) {
          clearTimeout(timeoutId);
          if (fetchError.name === 'AbortError') {
            console.error('❌ Request timeout - server did not respond in 10 seconds');
            throw new Error('Request timeout - server is not responding');
          } else if (fetchError.message?.includes('Failed to fetch')) {
            console.error('❌ Network error - cannot connect to server');
            throw new Error('Cannot connect to server. Is it running on port 3001?');
          } else {
            console.error('❌ Fetch error:', fetchError);
            throw fetchError;
          }
        }
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error(`❌ HTTP error! status: ${response.status}`, errorText);
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (!data.instruments || data.instruments.length === 0) {
          console.warn('⚠️ No instruments in response!');
          setInstruments([]);
          setSelectedInstrument(null);
          setLoadingInstruments(false);
          return;
        }
        
        // /api/instruments возвращает начальные цены в base_price
        const instrumentsData = (data.instruments || []).map((inst: any) => {
          const basePrice = Number(inst.base_price) || 0;
          const hasPrice = basePrice > 0;
          const priceStr = hasPrice ? formatPrice(basePrice, inst.category) : '—';
          return {
            name: inst.symbol,
            icon: getIconForSymbol(inst.symbol, inst.category),
            change: generateChange(),
            changePercent: generateChange(),
            sellPrice: priceStr,
            buyPrice: priceStr,
            chartPath: 'M 0,40 L 20,35 L 40,32 L 60,28 L 80,25 L 100,20',
            chartColor: '#a855f7',
            category: inst.category || 'commodity',
            exchange: inst.exchange || undefined
          };
        });
        
        setInstruments(instrumentsData);
        
        if (instrumentsData.length > 0 && !hasSetDefaultInstrument.current) {
          const bnbInstrument = instrumentsData.find((inst: any) => inst.name === 'BNBUSD');
          if (bnbInstrument) {
            setSelectedInstrument('BNBUSD');
          } else {
            setSelectedInstrument(instrumentsData[0].name);
          }
          hasSetDefaultInstrument.current = true;
        }
      } catch (error: any) {
        console.error('❌ Error loading instruments:', error);
        setInstruments([]);
      } finally {
        setLoadingInstruments(false);
      }
    };

    loadInstruments();
  }, [setInstruments, setLoadingInstruments, setSelectedInstrument]);
};
