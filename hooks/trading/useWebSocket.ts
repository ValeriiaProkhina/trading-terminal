import { useEffect, useRef } from 'react';
import { getServerUrl } from '../../config';
import { useTradingContext } from '../../contexts/TradingContext';
import { logger } from '../../utils/logger';
import { formatPrice } from '../../utils/formatPrice';

const log = logger.tag('ws');

interface Instrument {
  name: string;
  icon: string;
  change: string;
  changePercent: string;
  sellPrice: string;
  buyPrice: string;
  chartPath: string;
  chartColor: string;
  category?: string;
  exchange?: string;
}

export const useWebSocket = () => {
  const {
    setInstruments,
  } = useTradingContext();
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    let reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
    let isMounted = true;
    
    const connectWebSocket = () => {
      if (!isMounted) return;
      
      // Закрываем предыдущее соединение, если оно существует и не закрыто
      if (wsRef.current) {
        const currentState = wsRef.current.readyState;
        if (currentState === WebSocket.OPEN || currentState === WebSocket.CONNECTING) {
          return;
        }
        // Если соединение закрыто или закрывается, очищаем ссылку
        if (currentState === WebSocket.CLOSING || currentState === WebSocket.CLOSED) {
          wsRef.current = null;
        }
      }
      
      const serverUrl = getServerUrl();
      let wsUrl: string;
      if (serverUrl === '') {
        // Тот же origin — WebSocket идёт через прокси Vite в dev (или напрямую в проде)
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        wsUrl = `${protocol}//${window.location.host}/ws`;
      } else {
        wsUrl = serverUrl.replace('http://', 'ws://').replace('https://', 'wss://') + '/ws';
      }
      // Аутентификация WebSocket через JWT token
      const token = localStorage.getItem('auth_token');
      if (token) {
        const separator = wsUrl.includes('?') ? '&' : '?';
        wsUrl = `${wsUrl}${separator}token=${encodeURIComponent(token)}`;
      }
      try {
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;
      
        ws.onopen = () => {
          // WebSocket connected
        };
      
        ws.onerror = (error) => {
          if (isMounted) {
            log.error('WebSocket error', error, 'state:', ws.readyState, 'url:', wsUrl);
          }
        };
      
        ws.onclose = (event) => {
          if (!isMounted) return;
          
          wsRef.current = null;
          
          if (isMounted) {
            // Переподключаемся только если это не было намеренное закрытие
            if (event.code !== 1000) {
              reconnectTimeout = setTimeout(() => {
                if (isMounted && (!wsRef.current || wsRef.current.readyState === WebSocket.CLOSED)) {
                  connectWebSocket();
                }
              }, 3000);
            }
          }
        };
      
        ws.onmessage = (event) => {
          if (!isMounted) return;
          
          try {
            const data = JSON.parse(event.data);
            if (data.type === 'price_update' && data.data) {
              const dataObj = data.data as Record<string, { price: number; change?: number; change_percent?: number }>;
              setInstruments((prevInstruments: Instrument[]) =>
                prevInstruments.map((inst: Instrument) => {
                  // Совпадение по имени (как в TradingTerminal), чтобы обновлялись все инструменты, а не только первые с точным ключом
                  let priceData = dataObj[inst.name];
                  if (!priceData) {
                    const nameWithoutSlash = inst.name.replace('/', '');
                    const nameWithSlash = inst.name.includes('/') ? inst.name : inst.name.replace(/([A-Za-z0-9]+)(USD|EUR|BTC|GBP|JPY)/i, '$1/$2');
                    priceData = dataObj[nameWithoutSlash] ?? dataObj[nameWithSlash] ?? dataObj[inst.name.toUpperCase()] ?? dataObj[inst.name.toLowerCase()];
                  }
                  if (!priceData && typeof Object.keys === 'function') {
                    const instNorm = inst.name.replace(/\//g, '').toUpperCase();
                    for (const key of Object.keys(dataObj)) {
                      if (key.replace(/\//g, '').toUpperCase() === instNorm) {
                        priceData = dataObj[key];
                        break;
                      }
                    }
                  }
                  if (priceData) {
                    const priceStr = typeof priceData.price === 'number' && !isNaN(priceData.price) ? formatPrice(priceData.price, inst.category) : inst.sellPrice;
                    const change = priceData.change ?? 0;
                    const changePercent = priceData.change_percent ?? 0;
                    return {
                      ...inst,
                      sellPrice: priceStr,
                      buyPrice: priceStr,
                      change: change >= 0 ? `+${change.toFixed(2)}` : change.toFixed(2),
                      changePercent: changePercent >= 0 ? `+${changePercent.toFixed(2)}%` : `${changePercent.toFixed(2)}%`
                    };
                  }
                  return inst;
                })
              );
            }
          } catch (error) {
            log.error('Error parsing WebSocket message', error);
          }
        };
      } catch (error) {
        log.error('Error creating WebSocket', error);
        wsRef.current = null;
        if (isMounted) {
          reconnectTimeout = setTimeout(() => {
            if (isMounted) {
              connectWebSocket();
            }
          }, 3000);
        }
      }
    };
    
    connectWebSocket();
    
    return () => {
      isMounted = false;
      
      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout);
        reconnectTimeout = null;
      }
      
      if (wsRef.current) {
        const ws = wsRef.current;
        const readyState = ws.readyState;
        
        ws.onclose = null;
        ws.onerror = null;
        ws.onmessage = null;
        ws.onopen = null;
        
        if (readyState === WebSocket.OPEN || readyState === WebSocket.CONNECTING) {
          try {
            ws.close(1000, 'Component unmounting');
          } catch (e) {
            // Ignore errors when closing
          }
        }
        wsRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setInstruments]);
};
