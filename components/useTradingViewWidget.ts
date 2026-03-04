import { useState, useEffect, useRef, useCallback } from 'react';
import { Datafeed } from './datafeed';

type IChartingLibraryWidget = any;

interface UseTradingViewWidgetOptions {
  containerRef: React.RefObject<HTMLDivElement>;
  defaultSymbol?: string;
  onReady?: () => void;
  onError?: (error: Error) => void;
}

interface UseTradingViewWidgetReturn {
  widget: IChartingLibraryWidget | null;
  widgetReady: boolean;
  updateSymbol: (symbol: string) => void;
  updateLastBar: (symbol: string, price: number) => void;
}

export function useTradingViewWidget({
  containerRef,
  defaultSymbol = undefined, // Не используем хардкод по умолчанию
  onReady,
  onError
}: UseTradingViewWidgetOptions): UseTradingViewWidgetReturn {
  const [widgetReady, setWidgetReady] = useState(false);
  const widgetRef = useRef<IChartingLibraryWidget | null>(null);
  const currentSymbolRef = useRef<string | null>(defaultSymbol || null);
  const isInitializingRef = useRef<boolean>(false);
  const initializationStartedRef = useRef<boolean>(false);
  const onReadyRef = useRef(onReady);
  const onErrorRef = useRef(onError);
  
  // Обновляем refs при изменении колбэков
  useEffect(() => {
    onReadyRef.current = onReady;
    onErrorRef.current = onError;
  }, [onReady, onError]);
  
  // Не обновляем currentSymbolRef автоматически - он обновляется только при реальном вызове updateSymbol
  // Это предотвращает конфликты при быстрой смене инструментов

  // Функция для проверки готовности виджета
  const checkWidgetReady = useCallback((widget: any): boolean => {
    if (!widget) {
      return false;
    }
    
    const hasSetSymbol = typeof widget.setSymbol === 'function';
    const hasActiveChart = typeof widget.activeChart === 'function';
    
    // Если есть setSymbol, считаем виджет готовым (это минимальное требование)
    if (hasSetSymbol) {
      // Дополнительно проверяем activeChart, если доступен
      if (hasActiveChart) {
        try {
          const chart = widget.activeChart();
          // Если activeChart доступен и возвращает объект, виджет готов
          if (chart) {
            // Не требуем tradingViewApi - это может появиться позже
            return true;
          }
        } catch (e) {
          // Если activeChart выбросил ошибку, но setSymbol есть - все равно готов
          return true;
        }
      }
      // Если есть только setSymbol - тоже готов
      return true;
    }
    
    return false;
  }, []);

  // Инициализация виджета с конструктором
  const initializeWidgetWithConstructor = useCallback((widgetConstructor: any) => {
    if (!containerRef.current) {
      setTimeout(() => {
        if (containerRef.current && widgetConstructor && !isInitializingRef.current) {
          initializeWidgetWithConstructor(widgetConstructor);
        }
      }, 100);
      return;
    }
    
    // Предотвращаем повторную инициализацию
    if (isInitializingRef.current || widgetRef.current) {
      return;
    }
    isInitializingRef.current = true;
    setWidgetReady(false);
    
    // Удаляем предыдущий виджет
    if (widgetRef.current) {
      try {
        if (typeof widgetRef.current.remove === 'function') {
          widgetRef.current.remove();
        }
      } catch (error) {
        // Игнорируем ошибки при удалении
      }
      widgetRef.current = null;
    }
    
    // Не инициализируем виджет, если нет символа
    const symbolToUse = currentSymbolRef.current || defaultSymbol;
    if (!symbolToUse) {
      return;
    }
    
    const widgetOptions = {
      symbol: symbolToUse,
      datafeed: new Datafeed(),
      interval: '5' as const,
      container: containerRef.current,
      library_path: '/charting_library/',
      locale: 'en',
      disabled_features: [
        'use_localstorage_for_settings',
        'volume_force_overlay',
        'create_volume_indicator_by_default',
        'header_symbol_search',
        'symbol_search',
        'header_compare',
        'header_saveload',
        'header_screenshot',
        'header_undo_redo',
        'header_settings',
        'header_fullscreen_button',
        'study_templates',
      ],
      enabled_features: [],
      fullscreen: false,
      autosize: true,
      theme: 'light',
    };

    try {
      const widget = new widgetConstructor(widgetOptions);
      widgetRef.current = widget;
      
      // Используем onChartReady callback
      if (typeof widget.onChartReady === 'function') {
        widget.onChartReady(() => {
          if (checkWidgetReady(widget)) {
            setWidgetReady(true);
            isInitializingRef.current = false;
            onReadyRef.current?.();
          }
        });
      }
      
      // Fallback с проверкой через интервалы
      let attempts = 0;
      const maxAttempts = 40; // Увеличиваем до 20 секунд
      
      const checkInterval = setInterval(() => {
        attempts++;
        
        if (checkWidgetReady(widget)) {
          clearInterval(checkInterval);
          setWidgetReady(true);
          isInitializingRef.current = false;
          onReadyRef.current?.();
        } else if (attempts >= maxAttempts) {
          clearInterval(checkInterval);
          if (widget && (typeof widget.setSymbol === 'function' || typeof widget.activeChart === 'function')) {
            setWidgetReady(true);
            isInitializingRef.current = false;
            onReadyRef.current?.();
          } else {
            isInitializingRef.current = false;
            const error = new Error('Widget initialization timeout - methods not available');
            onErrorRef.current?.(error);
          }
        }
      }, 500);
      
    } catch (error) {
      isInitializingRef.current = false;
      const err = error instanceof Error ? error : new Error('Unknown error initializing widget');
      console.error('❌ Error initializing widget:', err);
      onErrorRef.current?.(err);
    }
  }, [checkWidgetReady, defaultSymbol]);

  // Загрузка библиотеки TradingView
  const loadWidget = useCallback(() => {
    // Предотвращаем повторную загрузку
    if (isInitializingRef.current || widgetRef.current) {
      return;
    }
    
    // Проверяем, не загружена ли библиотека уже
    if ((window as any).TradingView?.widget || (window as any).widget) {
      const widgetConstructor = (window as any).TradingView?.widget || (window as any).widget;
      initializeWidgetWithConstructor(widgetConstructor);
      return;
    }

    // Проверяем, не загружается ли скрипт уже
    const existingScript = document.querySelector('script[src="/charting_library/charting_library.standalone.js"]') ||
                          document.querySelector('script[src="/charting_library/charting_library.js"]');
    if (existingScript) {
      let attempts = 0;
      const maxAttempts = 100; // 10 секунд
      
      const checkScript = setInterval(() => {
        attempts++;
        if ((window as any).TradingView?.widget || (window as any).widget) {
          clearInterval(checkScript);
          const widgetConstructor = (window as any).TradingView?.widget || (window as any).widget;
          initializeWidgetWithConstructor(widgetConstructor);
        } else if (attempts >= maxAttempts) {
          clearInterval(checkScript);
          const error = new Error('TradingView script loading timeout');
          onErrorRef.current?.(error);
        }
      }, 100);
      
      return;
    }
    // Загружаем библиотеку через скрипт-тег
    const script = document.createElement('script');
    script.src = '/charting_library/charting_library.standalone.js';
    script.type = 'text/javascript';
    script.async = true;
    
    script.onload = () => {
      setTimeout(() => {
        let widgetConstructor: any = null;
        
        if ((window as any).TradingView?.widget) {
          widgetConstructor = (window as any).TradingView.widget;
        } else if ((window as any).widget) {
          widgetConstructor = (window as any).widget;
        } else {
          const keys = Object.keys(window).filter(k => 
            k.toLowerCase().includes('trading') || 
            k.toLowerCase().includes('widget') ||
            k.toLowerCase().includes('charting')
          );
          
          for (const key of keys) {
            const obj = (window as any)[key];
            if (obj && typeof obj.widget === 'function') {
              widgetConstructor = obj.widget;
              break;
            }
          }
        }
        
        if (widgetConstructor) {
          initializeWidgetWithConstructor(widgetConstructor);
        } else {
          const error = new Error('TradingView widget constructor not found');
          onErrorRef.current?.(error);
        }
      }, 100);
    };
    
    script.onerror = () => {
      // Пробуем загрузить обычную версию
      const regularScript = document.createElement('script');
      regularScript.src = '/charting_library/charting_library.js';
      regularScript.type = 'text/javascript';
      regularScript.async = true;
      
      regularScript.onload = () => {
        setTimeout(() => {
          let widgetConstructor: any = null;
          if ((window as any).TradingView?.widget) {
            widgetConstructor = (window as any).TradingView.widget;
          } else if ((window as any).widget) {
            widgetConstructor = (window as any).widget;
          }
          
          if (widgetConstructor) {
            initializeWidgetWithConstructor(widgetConstructor);
          } else {
            const error = new Error('TradingView widget not found in regular version either');
            onErrorRef.current?.(error);
          }
        }, 100);
      };
      
      regularScript.onerror = () => {
        const error = new Error('Failed to load TradingView library from both standalone and regular versions');
        onErrorRef.current?.(error);
      };
      
      document.head.appendChild(regularScript);
    };
    
    document.head.appendChild(script);
  }, [initializeWidgetWithConstructor]);

  // Обновление символа
  const updateSymbol = useCallback((symbol: string, _retryCount = 0) => {
    const MAX_RETRIES = 10;
    if (!symbol) {
      return;
    }

    if (!widgetRef.current) {
      return;
    }

    // Проверяем, действительно ли символ уже установлен в виджете
    const previousSymbol = currentSymbolRef.current;

    // Если символ действительно не изменился, пропускаем обновление
    // Но только если виджет уже готов и это точно тот же символ
    if (widgetReady && previousSymbol === symbol) {
      return;
    }

    // Обновляем ref сразу, чтобы следующая проверка работала корректно
    currentSymbolRef.current = symbol;

    try {
      const widget = widgetRef.current;

      // Check that widget has setSymbol AND activeChart is available
      // (setSymbol internally calls activeChart().changeSymbol())
      let chartReady = false;
      if (widget && typeof widget.setSymbol === 'function') {
        try {
          const chart = typeof widget.activeChart === 'function' ? widget.activeChart() : undefined;
          chartReady = !!chart;
        } catch {
          chartReady = false;
        }
      }

      if (!widget || !chartReady) {
        if (_retryCount < MAX_RETRIES) {
          setTimeout(() => {
            if (widgetRef.current && symbol) {
              updateSymbol(symbol, _retryCount + 1);
            }
          }, 100);
        }
        return;
      }

      // Вызываем setSymbol — activeChart гарантированно доступен
      widget.setSymbol(symbol, '5');
    } catch (error) {
      if (import.meta.env.DEV) console.error('❌ [updateSymbol] Error setting symbol:', error);
      if (_retryCount < MAX_RETRIES) {
        setTimeout(() => {
          if (widgetRef.current && symbol) {
            updateSymbol(symbol, _retryCount + 1);
          }
        }, 200);
      }
    }
  }, [widgetReady]);

  // Обновление последней свечи
  const updateLastBar = useCallback((symbol: string, price: number) => {
    if (!widgetRef.current || !widgetReady || symbol !== currentSymbolRef.current) {
      return;
    }
    
    try {
      const widget = widgetRef.current;
      const currentTime = Math.floor(Date.now() / 1000);
      
      // Получаем текущее разрешение из виджета TradingView
      let resolutionSeconds = 300; // По умолчанию 5 минут
      
      try {
        if (typeof widget.activeChart === 'function') {
          const chart = widget.activeChart();
          if (chart) {
            // Пробуем получить разрешение из графика
            const resolution = (chart as any).resolution?.() || (chart as any).getResolution?.();
            if (resolution) {
              // Преобразуем разрешение в секунды
              // "1" = 60 сек, "5" = 300 сек, "60" = 3600 сек, "1D" = 86400 сек и т.д.
              if (resolution === "1") resolutionSeconds = 60;
              else if (resolution === "5") resolutionSeconds = 300;
              else if (resolution === "15") resolutionSeconds = 900;
              else if (resolution === "30") resolutionSeconds = 1800;
              else if (resolution === "60" || resolution === "1H") resolutionSeconds = 3600;
              else if (resolution === "240" || resolution === "4H") resolutionSeconds = 14400;
              else if (resolution === "1D" || resolution === "D") resolutionSeconds = 86400;
              else if (resolution === "1W" || resolution === "W") resolutionSeconds = 604800;
              else if (resolution === "1M" || resolution === "M") resolutionSeconds = 2592000;
              else {
                // Пробуем распарсить как число (минуты)
                const numRes = parseInt(resolution);
                if (!isNaN(numRes)) {
                  resolutionSeconds = numRes * 60;
                }
              }
            }
          }
        }
      } catch (e) {
        // Если не удалось получить разрешение, используем значение по умолчанию
      }
      
      // Округляем время до текущего интервала разрешения
      const barTime = Math.floor(currentTime / resolutionSeconds) * resolutionSeconds;
      
      const updatedBar = {
        time: barTime * 1000,
        close: price,
        high: price,
        low: price,
        volume: 0
      };
      
      if (typeof widget.activeChart === 'function') {
        try {
          const chart = widget.activeChart();
          if (chart && chart.tradingViewApi && typeof chart.updateBar === 'function') {
            chart.updateBar(updatedBar);
            return;
          }
        } catch (e) {
          // Silent fail
        }
      }
      
      if (typeof (widget as any).updateBar === 'function') {
        try {
          (widget as any).updateBar(updatedBar);
        } catch (e) {
          // Silent fail
        }
      }
    } catch (error) {
      console.error('Error updating last bar:', error);
    }
  }, [widgetReady]);

  // Инициализация виджета
  useEffect(() => {
    // Предотвращаем повторную инициализацию
    if (isInitializingRef.current || widgetRef.current) {
      return;
    }
    
    const tryInitialize = () => {
      // Проверяем еще раз перед инициализацией
      if (isInitializingRef.current || widgetRef.current) {
        return;
      }
      
      if (!containerRef.current) {
        return false;
      }
      
      // Не инициализируем виджет, если нет символа
      const symbolToUse = currentSymbolRef.current || defaultSymbol;
      if (!symbolToUse) {
        return false;
      }
      
      initializationStartedRef.current = true;
      loadWidget();
      return true;
    };
    
    if (!containerRef.current) {
      let attempts = 0;
      const maxAttempts = 50; // 5 секунд максимум
      
      const checkContainer = setInterval(() => {
        attempts++;
        if (tryInitialize()) {
          clearInterval(checkContainer);
        } else if (attempts >= maxAttempts) {
          clearInterval(checkContainer);
          // Не считаем это ошибкой, если просто нет символа
          const symbolToUse = currentSymbolRef.current || defaultSymbol;
          if (!symbolToUse) {
          } else {
            console.error('❌ Container timeout - container not found after 5 seconds');
            const error = new Error('Chart container not found');
            onErrorRef.current?.(error);
          }
        }
      }, 100);
      
      return () => {
        clearInterval(checkContainer);
        isInitializingRef.current = false;
        initializationStartedRef.current = false;
        if (widgetRef.current) {
          try {
            if (typeof widgetRef.current.remove === 'function') {
              widgetRef.current.remove();
            }
          } catch (error) {
            console.error('Error removing widget:', error);
          }
          widgetRef.current = null;
        }
        setWidgetReady(false);
      };
    } else {
      tryInitialize();
      
      return () => {
        isInitializingRef.current = false;
        initializationStartedRef.current = false;
        if (widgetRef.current) {
          try {
            if (typeof widgetRef.current.remove === 'function') {
              widgetRef.current.remove();
            }
          } catch (error) {
            console.error('Error removing widget:', error);
          }
          widgetRef.current = null;
        }
        setWidgetReady(false);
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultSymbol]); // Запускаем при изменении defaultSymbol

  // Обновляем currentSymbolRef при изменении defaultSymbol
  useEffect(() => {
    if (defaultSymbol && defaultSymbol !== currentSymbolRef.current) {
      currentSymbolRef.current = defaultSymbol;
      // Если виджет уже готов, обновляем символ
      if (widgetReady && widgetRef.current) {
        updateSymbol(defaultSymbol);
      }
    }
  }, [defaultSymbol, widgetReady, updateSymbol]);

  return {
    widget: widgetRef.current,
    widgetReady,
    updateSymbol,
    updateLastBar
  };
}
