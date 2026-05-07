import { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { Datafeed, GetUserIdFn, OnBarPriceFn, OnNoIntradayDataFn } from './datafeed';

type IChartingLibraryWidget = any;

interface UseTradingViewWidgetOptions {
  containerRef: React.RefObject<HTMLDivElement>;
  defaultSymbol?: string;
  defaultInterval?: string;
  onReady?: () => void;
  onError?: (error: Error) => void;
  /** Для модифицированной последней свечи (коэффициенты) — id текущего пользователя */
  getUserId?: GetUserIdFn;
  /** Цена с графика (bar_update) подставляется в кнопки/watchlist при отсутствии price_update по /ws */
  onBarPrice?: OnBarPriceFn;
  /** Тёмная тема */
  isDarkMode?: boolean;
}

interface UseTradingViewWidgetReturn {
  widget: IChartingLibraryWidget | null;
  widgetReady: boolean;
  updateSymbol: (symbol: string) => void;
  updateLastBar: (symbol: string, price: number, forceChart?: boolean) => void;
}

/**
 * Force a solid pane fill so `paneProperties.background` tracks app surfaces
 * (TV dark defaults to gradient; light also benefits from an explicit solid).
 */
function paneBackgroundOverrides(
  _isDarkMode: boolean,
  paneBg: string,
): Record<string, string> {
  return {
    'paneProperties.backgroundType': 'solid',
    'paneProperties.background': paneBg,
    /** TV may still sample gradient stops; keep them identical to avoid a bluish wash in light theme */
    'paneProperties.backgroundGradientStartColor': paneBg,
    'paneProperties.backgroundGradientEndColor': paneBg,
  };
}

/**
 * Chart pane fill from `--tt-tv-chart-pane-bg` (light: `var(--bg-base)`; dark: hex in globals).
 */
function resolveTradingViewPaneBackground(isDarkMode: boolean): string {
  if (typeof document === 'undefined') {
    return isDarkMode ? '#151d2a' : '#f8fafc';
  }
  const docEl = document.documentElement;
  const chart =
    getComputedStyle(docEl).getPropertyValue('--tt-tv-chart-pane-bg').trim() ||
    getComputedStyle(docEl).getPropertyValue('--bg-base').trim();
  if (chart) return chart;
  return isDarkMode ? '#151d2a' : '#f8fafc';
}

const TV_IFRAME_LAYOUT_CHROME_STYLE_ID = 'tt-tv-layout-chrome';

/**
 * Injects CSS into the TradingView iframe (same-origin).
 * All viewports + light/dark: chrome bg from `--tt-tv-chrome-bg`, accent from `--tt-tv-toolbar-accent`,
 * drawing wizard hint: `--tt-tv-wizard-tooltip-bg` (light: slate-500, dark: `--bg-surface`), text from `--tt-tv-wizard-tooltip-text`.
 * Price scale mode toggle (linear/log/…): replaces TV default blue `--priceScaleModeButtons-*` with `--tt-tv-toolbar-accent`.
 * Popup menu active row: dark — `--tt-hover-bg` (synced from app); light — `--tt-tv-toolbar-accent`.
 * Toolbar active icons/text + sidebar toggle SVG: `--tv-color-toolbar-button-text-active`, `--tv-color-toolbar-toggle-button-background-active` (+ hover stroke).
 * UI lib brand buttons: `--themed-color-btn-brand-primary|secondary-*` (replaces #2962ff on `.brand-*`).
 * Selectors omit `html.theme-dark` so rules apply inside the iframe regardless of TV theme class.
 */
function syncTradingViewIframeLayoutChrome(): void {
  if (typeof document === 'undefined') return;

  const iframeEl = document.querySelector(
    'iframe[id^="tradingview"]',
  ) as HTMLIFrameElement | null;
  const doc = iframeEl?.contentDocument;
  if (!doc?.documentElement) return;

  let bg = getComputedStyle(document.documentElement).getPropertyValue('--tt-tv-chrome-bg').trim();
  if (!bg) {
    bg =
      getComputedStyle(document.documentElement).getPropertyValue('--bg-base').trim() ||
      '#f1f5f9';
  }

  const accent =
    getComputedStyle(document.documentElement).getPropertyValue('--tt-tv-toolbar-accent').trim() ||
    getComputedStyle(document.documentElement).getPropertyValue('--btn-arrow-color').trim() ||
    '#03594a';

  const wizardBg =
    getComputedStyle(document.documentElement).getPropertyValue('--tt-tv-wizard-tooltip-bg').trim() ||
    getComputedStyle(document.documentElement).getPropertyValue('--bg-surface').trim() ||
    '#64748b';

  const wizardText =
    getComputedStyle(document.documentElement).getPropertyValue('--tt-tv-wizard-tooltip-text').trim() ||
    '#0f172a';

  const isAppDark = document.documentElement.classList.contains('dark');
  const priceScaleActivatedText = isAppDark ? '#0a0a0a' : '#ffffff';

  const ttHoverBg =
    getComputedStyle(document.documentElement).getPropertyValue('--tt-hover-bg').trim() ||
    'rgba(255,255,255,0.035)';

  let style = doc.getElementById(TV_IFRAME_LAYOUT_CHROME_STYLE_ID) as HTMLStyleElement | null;
  if (!style) {
    style = doc.createElement('style');
    style.id = TV_IFRAME_LAYOUT_CHROME_STYLE_ID;
    doc.head?.appendChild(style);
  }

  style.textContent = `
html {
  --themed-color-tooltip-wizard-bg: ${wizardBg};
  --tv-color-tooltip-wizard-bg: ${wizardBg};
  --tv-spinner-color: ${accent};
  --tv-color-popup-element-background-active: ${accent} !important;
  --themed-color-popup-element-background-active: ${accent} !important;
  --tv-color-toolbar-button-text-active: ${accent} !important;
  --themed-color-toolbar-button-text-active: ${accent} !important;
  --tv-color-toolbar-toggle-button-background-active: ${accent} !important;
  --themed-color-toolbar-toggle-button-background-active: ${accent} !important;
  --tv-color-toolbar-toggle-button-background-active-hover: color-mix(in srgb, ${accent} 72%, black) !important;
  --themed-color-toolbar-toggle-button-background-active-hover: color-mix(in srgb, ${accent} 72%, black) !important;
  --themed-color-btn-brand-primary-default-bg: ${accent} !important;
  --themed-color-btn-brand-primary-default-border: ${accent} !important;
  --themed-color-btn-brand-primary-default-content: #ffffff !important;
  --themed-color-btn-brand-primary-hover-bg: color-mix(in srgb, ${accent} 72%, black) !important;
  --themed-color-btn-brand-primary-hover-border: color-mix(in srgb, ${accent} 72%, black) !important;
  --themed-color-btn-brand-primary-hover-content: #ffffff !important;
  --themed-color-btn-brand-primary-active-bg: color-mix(in srgb, ${accent} 58%, black) !important;
  --themed-color-btn-brand-primary-active-border: color-mix(in srgb, ${accent} 58%, black) !important;
  --themed-color-btn-brand-primary-active-content: #ffffff !important;
  --themed-color-btn-brand-secondary-default-bg: transparent !important;
  --themed-color-btn-brand-secondary-default-border: ${accent} !important;
  --themed-color-btn-brand-secondary-default-content: ${accent} !important;
  --themed-color-btn-brand-secondary-hover-bg: color-mix(in srgb, ${accent} 72%, black) !important;
  --themed-color-btn-brand-secondary-hover-border: color-mix(in srgb, ${accent} 72%, black) !important;
  --themed-color-btn-brand-secondary-hover-content: #ffffff !important;
  --themed-color-btn-brand-secondary-active-bg: color-mix(in srgb, ${accent} 58%, black) !important;
  --themed-color-btn-brand-secondary-active-border: color-mix(in srgb, ${accent} 58%, black) !important;
  --themed-color-btn-brand-secondary-active-content: #ffffff !important;
}
html.theme-dark {
  --tt-hover-bg: ${ttHoverBg};
  --tv-color-popup-element-background-active: var(--tt-hover-bg) !important;
  --themed-color-popup-element-background-active: var(--tt-hover-bg) !important;
}
[class^="container-"][style*="bottom"],
[class^="container-"][style*="fixed"] {
  color: ${wizardText} !important;
}
.layout__area--left,
.layout__area--top,
[class*="layout__area--left"],
[class*="layout__area--top"],
#drawing-toolbar,
[class*="layout__area--left"] #drawing-toolbar {
  background-color: ${bg} !important;
}
[class*="layout__area--top"] [class*="accessible-"]:after,
[class*="layout__area--left"] [class*="accessible-"]:after,
[class*="layout__area--top"] [class*="accessible-"][class*="active-"]:after,
[class*="layout__area--left"] [class*="accessible-"][class*="active-"]:after {
  border-color: ${accent} !important;
}
[class*="layout__area--top"] [class*="button-"]:before,
[class*="layout__area--left"] [class*="button-"]:before,
[class*="layout__area--top"] [class*="button-"][class*="active-"]:before,
[class*="layout__area--left"] [class*="button-"][class*="active-"]:before {
  outline-color: ${accent} !important;
}
[class*="layout__area--top"] [class*="active-"] svg,
[class*="layout__area--left"] [class*="active-"] svg {
  color: ${accent} !important;
}
#drawing-toolbar [class*="button-"][class*="isActive-"] [class*="icon-"],
#drawing-toolbar [class*="button-"][class*="isTransparent-"][class*="isActive-"] [class*="icon-"],
[class*="layout__area--left"] [class*="button-"][class*="isActive-"] [class*="icon-"] {
  color: ${accent} !important;
}
#drawing-toolbar [class*="button-"][class*="isActive-"] [class*="icon-"] svg,
#drawing-toolbar [class*="button-"][class*="isActive-"] [class*="icon-"] svg path {
  fill: currentColor !important;
  stroke: currentColor !important;
}
[class*="priceScaleModeButtons"] {
  --priceScaleModeButtons-background-activated: ${accent} !important;
  --priceScaleModeButtons-background-activated-hover: color-mix(in srgb, ${accent} 72%, black) !important;
  --priceScaleModeButtons-text-activated: ${priceScaleActivatedText} !important;
}
`.trim();
}

export function useTradingViewWidget({
  containerRef,
  defaultSymbol = 'ETH/USD',
  defaultInterval = '5',
  onReady,
  onError,
  getUserId,
  onBarPrice,
  isDarkMode = false,
}: UseTradingViewWidgetOptions): UseTradingViewWidgetReturn {
  const [widgetReady, setWidgetReady] = useState(false);
  const widgetRef = useRef<IChartingLibraryWidget | null>(null);
  const datafeedRef = useRef<Datafeed | null>(null);
  const currentSymbolRef = useRef<string>(defaultSymbol);
  
  // Создаем функцию setInterval сразу, чтобы она всегда была определена
  // Это гарантирует, что функция будет доступна даже до инициализации виджета
  const _setIntervalFnRef = useRef<((interval: string) => void) | null>(null);
  const isInitializingRef = useRef<boolean>(false);
  const initializationStartedRef = useRef<boolean>(false);
  const widgetCheckIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  /** Incremented on each theme apply so stale async changeTheme().then callbacks do not overwrite. */
  const themeApplyGenerationRef = useRef(0);
  /** Pending resolution change when intraday data is unavailable (set before widget is ready, applied after) */
  const pendingResolutionRef = useRef<string | null>(null);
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
    
    // Символ: выбранный или fallback, чтобы виджет всегда создался (потом setSymbol при выборе)
    const initialSymbol = currentSymbolRef.current || defaultSymbol || 'ETH/USD';
    pendingResolutionRef.current = null;
    const datafeedInstance = new Datafeed({
      getUserId: getUserId ?? undefined,
      onBarPrice: onBarPrice ?? undefined,
      onNoIntradayData: (_symbol: string, _resolution: string) => {
        // Intraday data unavailable — switch chart to 1D
        const w = widgetRef.current;
        if (w && typeof w.activeChart === 'function') {
          try {
            w.activeChart().setResolution('1D');
          } catch (_e) { /* ignore */ }
        } else {
          // Widget not ready yet — apply after onChartReady
          pendingResolutionRef.current = '1D';
        }
      },
    });
    datafeedRef.current = datafeedInstance;

    const paneBgInit = resolveTradingViewPaneBackground(isDarkMode);

    const widgetOptions = {
      symbol: initialSymbol,
      datafeed: datafeedInstance,
      interval: defaultInterval as any,
      container: containerRef.current,
      library_path: '/charting_library/',
      locale: 'en',
      disabled_features: [
        'use_localstorage_for_settings',
        'save_chart_properties_to_local_storage',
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
        'edit_buttons_in_legend',
        'show_hide_button_in_legend',
        'delete_button_in_legend',
        'format_button_in_legend',
        'legend_context_menu',
        'trading_view_branding_logo_visible',
      ],
      enabled_features: ['right_bar_stays_on_scroll'],
      fullscreen: false,
      autosize: true,
      theme: isDarkMode ? 'dark' : 'light',
      overrides: {
        'mainSeriesProperties.style': 1, // Candle
        'mainSeriesProperties.showPriceLine': true, // горизонтальная пунктирная линия на уровне текущей цены
        'mainSeriesProperties.priceLineWidth': 1,
        'mainSeriesProperties.priceLineColor': isDarkMode ? '#5B9CF6' : '#2962FF',
        'scalesProperties.showSeriesLastValue': true, // ценник на шкале Y
        ...paneBackgroundOverrides(isDarkMode, paneBgInit),
        'paneProperties.legendProperties.showSeriesOHLC': false,
        'paneProperties.legendProperties.showBarChange': false,
      },
    };

    try {
      const widget = new widgetConstructor(widgetOptions);
      widgetRef.current = widget;
      
      
      // Flag to prevent double-fire from onChartReady + checkInterval
      let readyFired = false;
      const markReady = () => {
        if (readyFired) return;
        readyFired = true;
        if (widgetCheckIntervalRef.current) {
          clearInterval(widgetCheckIntervalRef.current);
          widgetCheckIntervalRef.current = null;
        }
        setWidgetReady(true);
        isInitializingRef.current = false;
        onReadyRef.current?.();
        // Apply pending resolution change (intraday data was unavailable during init)
        if (pendingResolutionRef.current && widget) {
          const res = pendingResolutionRef.current;
          pendingResolutionRef.current = null;
          try {
            if (typeof widget.activeChart === 'function') {
              widget.activeChart().setResolution(res);
            }
          } catch (_e) { /* ignore */ }
        }
      };

      // Используем onChartReady callback
      if (typeof widget.onChartReady === 'function') {
        widget.onChartReady(() => {
          if (checkWidgetReady(widget)) {
            markReady();
          }
        });
      }

      // Fallback с проверкой через интервалы (stored in ref for cleanup)
      let attempts = 0;
      const maxAttempts = 40; // 20 секунд

      widgetCheckIntervalRef.current = setInterval(() => {
        attempts++;

        if (checkWidgetReady(widget)) {
          markReady();
        } else if (attempts >= maxAttempts) {
          if (widgetCheckIntervalRef.current) {
            clearInterval(widgetCheckIntervalRef.current);
            widgetCheckIntervalRef.current = null;
          }
          console.warn(`Widget initialization timeout after ${attempts} attempts`);
          if (widget && (typeof widget.setSymbol === 'function' || typeof widget.activeChart === 'function')) {
            markReady();
          } else {
            isInitializingRef.current = false;
            const error = new Error('Widget initialization timeout - methods not available');
            console.error('Widget init error:', error.message);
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
          console.error('❌ Script loading timeout');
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
          console.error('❌ Widget constructor not found');
          const error = new Error('TradingView widget constructor not found');
          onErrorRef.current?.(error);
        }
      }, 100);
    };
    
    script.onerror = () => {
      console.warn('⚠️ Standalone script failed, trying regular version...');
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
            console.error('❌ Widget constructor not found in regular version');
            const error = new Error('TradingView widget not found in regular version either');
            onErrorRef.current?.(error);
          }
        }, 100);
      };
      
      regularScript.onerror = () => {
        console.error('❌ Both script versions failed to load');
        const error = new Error('Failed to load TradingView library from both standalone and regular versions');
        onErrorRef.current?.(error);
      };
      
      document.head.appendChild(regularScript);
    };
    
    document.head.appendChild(script);
  }, [initializeWidgetWithConstructor]);

  // Retry counter for updateSymbol to prevent infinite setTimeout cascade
  const updateSymbolRetryRef = useRef(0);
  const MAX_UPDATE_SYMBOL_RETRIES = 5;

  // Обновление символа
  const updateSymbol = useCallback((symbol: string) => {
    if (!symbol || !widgetRef.current) {
      return;
    }

    currentSymbolRef.current = symbol;

    const widget = widgetRef.current;
    if (!widget || typeof widget.setSymbol !== 'function') {
      if (updateSymbolRetryRef.current < MAX_UPDATE_SYMBOL_RETRIES) {
        updateSymbolRetryRef.current++;
        setTimeout(() => {
          if (widgetRef.current && symbol === currentSymbolRef.current) {
            updateSymbol(symbol);
          }
        }, 200);
      }
      return;
    }

    // Reset retry counter on successful entry
    updateSymbolRetryRef.current = 0;

    // Get current resolution from widget
    let currentResolution = '5';
    if (typeof widget.activeChart === 'function') {
      try {
        const chart = widget.activeChart();
        if (chart && typeof chart.resolution === 'function') {
          const res = chart.resolution();
          if (res) currentResolution = res;
        }
      } catch (_) {}
    }

    // Primary method: widget.setSymbol
    try {
      widget.setSymbol(symbol, currentResolution);
      currentSymbolRef.current = symbol;
    } catch (err: any) {
      // Fallback: try via activeChart
      if (typeof widget.activeChart === 'function') {
        try {
          const chart = widget.activeChart();
          if (chart && typeof chart.setSymbol === 'function') {
            chart.setSymbol(symbol);
            currentSymbolRef.current = symbol;
            return;
          }
        } catch (_) {}
      }
      // widget.setSymbol exists but internal chart state isn't ready yet — retry
      if (updateSymbolRetryRef.current < MAX_UPDATE_SYMBOL_RETRIES) {
        updateSymbolRetryRef.current++;
        setTimeout(() => {
          if (widgetRef.current && symbol === currentSymbolRef.current) {
            updateSymbol(symbol);
          }
        }, 300);
        return;
      }
      console.error('❌ [updateSymbol] Error setting symbol:', err);
    }
  }, [widgetReady]);

  // Обновление последней свечи
  const updateLastBar = useCallback((symbol: string, price: number, forceChart?: boolean) => {
    if (!widgetRef.current || !widgetReady) return;
    // Push tick price to chart: immediately if forceChart, otherwise only if no bar_update for 15s
    if (datafeedRef.current && symbol === currentSymbolRef.current) {
      if (forceChart || datafeedRef.current.getLastBarUpdateAge() > 15000) {
        datafeedRef.current.pushTickPrice(symbol, price);
      }
    }
    if (symbol !== currentSymbolRef.current) return;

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
        console.warn('⚠️ Could not get resolution from chart, using default 5 minutes:', e);
      }
      
      // Время начала текущего периода (чтобы последний бар не «отрывался» от остальных)
      const currentPeriodStart = Math.floor(currentTime / resolutionSeconds) * resolutionSeconds;
      const barTimeMs = currentPeriodStart * 1000;
      
      const updatedBar = {
        time: barTimeMs,
        open: price,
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
          // Ignore
        }
      }
      
      if (typeof (widget as any).updateBar === 'function') {
        try {
          (widget as any).updateBar(updatedBar);
        } catch (e) {
          // Ignore
        }
      }
    } catch (error) {
      console.error('❌ Error updating last bar:', error);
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
          console.error('❌ Container timeout - container not found after 5 seconds');
          const error = new Error('Chart container not found');
          onErrorRef.current?.(error);
        }
      }, 100);
      
      return () => {
        clearInterval(checkContainer);

        isInitializingRef.current = false;
        initializationStartedRef.current = false;
        if (widgetCheckIntervalRef.current) {
          clearInterval(widgetCheckIntervalRef.current);
          widgetCheckIntervalRef.current = null;
        }
        if (datafeedRef.current) {
          datafeedRef.current.destroy();
          datafeedRef.current = null;
        }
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
        if (widgetCheckIntervalRef.current) {
          clearInterval(widgetCheckIntervalRef.current);
          widgetCheckIntervalRef.current = null;
        }
        if (datafeedRef.current) {
          datafeedRef.current.destroy();
          datafeedRef.current = null;
        }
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
  }, []); // Запускаем только один раз при монтировании

  // TradingView: changeTheme() returns Promise<void>. applyOverrides() MUST run after it resolves,
  // otherwise the library reapplies its default pane colors and our pane sync is lost until the next resize/navigation.
  // Pane: `--tt-tv-chart-pane-bg` (light = `--bg-base`, dark = globals).
  useLayoutEffect(() => {
    const widget = widgetRef.current;
    if (!widget || !widgetReady) return;

    const newTheme = isDarkMode ? 'dark' : 'light';

    const gen = ++themeApplyGenerationRef.current;

    const applyPaneAndThemeChrome = () => {
      if (themeApplyGenerationRef.current !== gen) return;
      const paneBgNow = resolveTradingViewPaneBackground(isDarkMode);
      try {
        if (typeof widget.applyOverrides === 'function') {
          widget.applyOverrides({
            ...paneBackgroundOverrides(isDarkMode, paneBgNow),
            'mainSeriesProperties.priceLineColor': isDarkMode ? '#5B9CF6' : '#2962FF',
          });
        }
        if (typeof widget.resize === 'function') {
          widget.resize();
        }
      } catch (_) {
        /* ignore */
      }
      syncTradingViewIframeLayoutChrome();
      if (import.meta.env.DEV) {
        console.debug('[useTradingViewWidget] chart theme applied', {
          isDarkMode,
          paneBg: paneBgNow,
          gen,
        });
      }
    };

    if (import.meta.env.DEV) {
      console.debug('[useTradingViewWidget] theme sync start', {
        isDarkMode,
        newTheme,
        paneBg: resolveTradingViewPaneBackground(isDarkMode),
        widgetReady,
      });
    }

    try {
      if (typeof widget.changeTheme === 'function') {
        void Promise.resolve(widget.changeTheme(newTheme))
          .then(() => {
            applyPaneAndThemeChrome();
            requestAnimationFrame(applyPaneAndThemeChrome);
          })
          .catch(() => {
            applyPaneAndThemeChrome();
          });
      } else {
        applyPaneAndThemeChrome();
        requestAnimationFrame(applyPaneAndThemeChrome);
      }
    } catch (_) {
      applyPaneAndThemeChrome();
    }

    const t1 = window.setTimeout(() => syncTradingViewIframeLayoutChrome(), 300);
    const t2 = window.setTimeout(() => syncTradingViewIframeLayoutChrome(), 1600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [isDarkMode, widgetReady]);

  // КРИТИЧНО: Отслеживаем изменения defaultSymbol и обновляем виджет
  useEffect(() => {
    if (!defaultSymbol) {
      // Если defaultSymbol стал null, но виджет уже инициализирован, не делаем ничего
      // Это нормально, если пользователь еще не выбрал инструмент
      return;
    }
    
    // Обновляем currentSymbolRef при изменении defaultSymbol
    if (defaultSymbol !== currentSymbolRef.current) {
      
      currentSymbolRef.current = defaultSymbol;
      
      // Если виджет готов, обновляем символ
      if (widgetReady && widgetRef.current) {
        
        updateSymbol(defaultSymbol);
      } else if (!widgetRef.current && !isInitializingRef.current) {
        // Если виджет еще не инициализирован, инициализируем его с новым символом
        
        // Виджет будет инициализирован автоматически при монтировании
      } else {
      }
    }
  }, [defaultSymbol, widgetReady, updateSymbol]);

  // КРИТИЧНО: Логируем updateSymbol перед возвратом

  const result: UseTradingViewWidgetReturn = {
    widget: widgetRef.current,
    widgetReady,
    updateSymbol, // Возвращаем updateSymbol напрямую
    updateLastBar,
  };
  
  // КРИТИЧНО: Проверяем, что updateSymbol действительно в результате

  return result;
}
