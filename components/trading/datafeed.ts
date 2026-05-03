import { getServerUrl } from '../../config';
import { logger } from '../../utils/logger';

const log = logger.tag('datafeed');

export type GetUserIdFn = () => string | number | null;

/** Вызывается при каждом bar_update, отправленном на график — чтобы подставить цену в кнопки/watchlist, если по /ws price_update её нет */
export type OnBarPriceFn = (symbol: string, price: number) => void;

/** Вызывается когда firstDataRequest при intraday resolution вернул 0 баров — сигнал переключить график на 1D */
export type OnNoIntradayDataFn = (symbol: string, resolution: string) => void;

export class Datafeed {
  private serverUrl: string;
  private wsUrl: string;
  private datafeedWs: WebSocket | null = null;
  private subscriptions: Map<string, { onTick: (bar: any) => void; symbol: string; resolution: string }> = new Map();
  /** Последнее время бара по подписке (symbol|resolution) — не передаём бары с более старым временем (time violation) */
  private lastBarTimeBySub: Map<string, number> = new Map();
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
  private staleCheckInterval: ReturnType<typeof setInterval> | null = null;
  private isConnecting: boolean = false;
  /** Время (ms) последнего полученного bar_update — для предупреждения «бары не приходят» */
  private lastBarUpdateAt: number = 0;
  /** Уже предупредили о «бары не приходят» — не спамить до следующего bar_update */
  private staleWarned: boolean = false;
  /** Для подстановки модифицированной цены в последнюю свечу (чтобы не было скачка после исторического графика с коэффициентом) */
  private getUserId: GetUserIdFn | null = null;
  /** Цена с графика подставляется в кнопки/watchlist при отсутствии price_update по /ws */
  private onBarPrice: OnBarPriceFn | null = null;
  /** Вызывается когда intraday resolution не имеет данных — для auto-fallback на 1D */
  private onNoIntradayData: OnNoIntradayDataFn | null = null;
  /** Символы, для которых уже сработал onNoIntradayData (чтобы не зацикливаться при ручном переключении на 5m) */
  private noIntradayFiredFor: Set<string> = new Set();
  /** Последняя цена по ключу symbol|resolution — чтобы отрисовывать свечу с телом (open = предыдущий close) */
  private lastCloseBySubKey: Map<string, number> = new Map();
  /** Close последнего бара из истории (при загрузке getBars) — для немедленной отрисовки незакрытой свечи */
  private lastCloseFromHistoryByKey: Map<string, number> = new Map();
  /** Коэффициент (modified_close / raw_close) из последнего bar_update — для корректного сглаживания в pushTickPrice */
  private coeffRatioBySubKey: Map<string, number> = new Map();

  constructor(options?: { getUserId?: GetUserIdFn; onBarPrice?: OnBarPriceFn; onNoIntradayData?: OnNoIntradayDataFn }) {
    this.getUserId = options?.getUserId ?? null;
    this.onBarPrice = options?.onBarPrice ?? null;
    this.onNoIntradayData = options?.onNoIntradayData ?? null;
    const baseUrl = getServerUrl();
    const token = typeof localStorage !== 'undefined' ? localStorage.getItem('auth_token') || '' : '';
    const tokenParam = token ? `?token=${encodeURIComponent(token)}` : '';
    // Относительные URL (тот же origin) — работают при прокси и в проде
    if (baseUrl === '') {
      this.serverUrl = '';
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const host = window.location.host;
      this.wsUrl = `${protocol}//${host}/ws/datafeed${tokenParam}`;
    } else {
      this.serverUrl = baseUrl;
      this.wsUrl = baseUrl.replace('http://', 'ws://').replace('https://', 'wss://') + '/ws/datafeed' + tokenParam;
    }
    
    // Подключаемся к WebSocket при создании
    this.connectWebSocket();
  }

  private connectWebSocket() {
    if (this.isConnecting || (this.datafeedWs && this.datafeedWs.readyState === WebSocket.OPEN)) {
      return;
    }

    this.isConnecting = true;

    try {
      const ws = new WebSocket(this.wsUrl);
      this.datafeedWs = ws;

      ws.onopen = () => {
        this.isConnecting = false;
        this.lastBarUpdateAt = Date.now();
        log.info('WebSocket connected', this.wsUrl, 'subscriptions pending:', this.subscriptions.size);
        this.resubscribeAll();
        this.startStaleCheck();
      };

      ws.onerror = (error) => {
        log.error('WebSocket error', error, 'url:', this.wsUrl);
        this.isConnecting = false;
      };

      ws.onclose = () => {
        this.datafeedWs = null;
        this.isConnecting = false;
        this.stopStaleCheck();
        if (this.reconnectTimeout) {
          clearTimeout(this.reconnectTimeout);
        }
        this.reconnectTimeout = setTimeout(() => {
          this.connectWebSocket();
        }, 3000);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          if (data.type === 'bar_update') {
            this.lastBarUpdateAt = Date.now();
            this.staleWarned = false;
            const clientNow = Date.now();
            const rawBarTime = data.bar?.time;
            let barTime = rawBarTime;
            const resNorm = this.normalizeResolution(String(data.resolution || ''));
            if (barTime != null && barTime < 1e10) barTime = barTime * 1000;
            const timeDebug = (): boolean => {
              try {
                if (localStorage?.getItem('birga_debug_time') !== '1') return false;
                log.info(
                  '[TIME] clientNow(UTC)=',
                  new Date(clientNow).toISOString(),
                  '| bar(raw)=',
                  rawBarTime,
                  '| bar(ms)=',
                  barTime != null ? new Date(barTime).toISOString() : null,
                  '| expect: bar в мс UTC'
                );
                return true;
              } catch (_) {
                return false;
              }
            };
            timeDebug();
            log.info('bar_update received', data.symbol, data.resolution, barTime != null ? new Date(barTime).toISOString() : null, 'close:', data.bar?.close);
            // Используем модифицированную цену для текущего пользователя, чтобы последняя свеча плавно продолжала историю с коэффициентом
            let bar = { ...data.bar, time: barTime != null ? barTime : data.bar?.time };
            const rawClose = data.bar?.close;
            const modifiedPrices = data.modified_prices;
            if (modifiedPrices && this.getUserId) {
              const userId = this.getUserId();
              if (userId != null) {
                const mod = modifiedPrices[String(userId)];
                if (mod != null && typeof mod === 'object' && mod !== null) {
                  if ('open' in mod) {
                    // Full OHLC from bar_update — each field has its own coefficient applied
                    bar = { ...bar, open: Number(mod.open), high: Number(mod.high), low: Number(mod.low), close: Number(mod.close) };
                  } else if ('price' in mod) {
                    // Single price from price_update — apply uniformly
                    const price = Number((mod as { price: number }).price);
                    if (!Number.isNaN(price)) {
                      bar = { ...bar, open: price, high: price, low: price, close: price };
                    }
                  }
                }
              }
            }
            // Store coefficient ratio (modified/raw) so pushTickPrice can apply the same smoothing
            const symStr = String(data.symbol ?? '');
            if (typeof rawClose === 'number' && rawClose > 0 && typeof bar.close === 'number' && bar.close !== rawClose) {
              this.coeffRatioBySubKey.set(`${symStr}|${resNorm}`, bar.close / rawClose);
            } else {
              this.coeffRatioBySubKey.delete(`${symStr}|${resNorm}`);
            }
            const periodMs = this.resolutionToPeriodMs(resNorm);
            let pushedCount = 0;
            let hadMatchingSub = false;
            let skipReason: string | null = null;
            let lastForSubLogged = 0;
            this.subscriptions.forEach((sub) => {
              const subResNorm = this.normalizeResolution(String(sub.resolution ?? ''));
              if (!this.symbolMatch(String(data.symbol ?? ''), String(sub.symbol ?? '')) || subResNorm !== resNorm) return;
              hadMatchingSub = true;
              const subKey = `${sub.symbol}|${subResNorm}`;
              const lastForSub = this.lastBarTimeBySub.get(subKey) ?? 0;
              lastForSubLogged = lastForSub;
              if (barTime != null) {
                // Always skip bars that are strictly older than the last pushed bar
                // (covers race conditions where a replay batch arrives out of order)
                if (barTime < lastForSub) {
                  skipReason = 'barTime < lastForSub (прошлый бар)';
                  log.debug('bar skipped (past bar)', { symbol: data.symbol, resolution: resNorm });
                  return;
                }
                if (lastForSub === 0) {
                  skipReason = 'lastForSub === 0 (история ещё не загружена)';
                  log.debug('bar skipped (history not loaded yet)', { symbol: data.symbol, resolution: resNorm });
                  return;
                }
                // Skip replay bars: older than 2 candle-periods from now
                if (barTime < Date.now() - 2 * periodMs) {
                  skipReason = 'бар старше 2 periods (реплей)';
                  log.debug('bar skipped (replay, older than 2 periods)', { symbol: data.symbol, resolution: resNorm });
                  return;
                }
              }
              sub.onTick(bar);
              pushedCount++;
              this.lastCloseBySubKey.set(subKey, bar.close);
              if (barTime != null) this.lastBarTimeBySub.set(subKey, barTime);
            });
            if (typeof localStorage !== 'undefined' && localStorage.getItem('birga_debug_time') === '1') {
              log.info(
                '[TIME] решение:',
                pushedCount > 0 ? 'PUSHED' : 'SKIPPED',
                pushedCount > 0 ? '' : `(${skipReason ?? '?'})`,
                '| lastForSub(UTC)=',
                lastForSubLogged ? new Date(lastForSubLogged).toISOString() : 0,
                '| barTime(UTC)=',
                barTime != null ? new Date(barTime).toISOString() : null
              );
            }
            if (pushedCount > 0) {
              log.info('bar pushed to chart', data.symbol, resNorm, 'subscribers:', pushedCount);
              const closePrice = typeof bar?.close === 'number' && !Number.isNaN(bar.close) ? bar.close : null;
              if (closePrice != null && this.onBarPrice) {
                try {
                  this.onBarPrice(String(data.symbol ?? ''), closePrice);
                } catch (e) {
                  log.error('onBarPrice error', e);
                }
              }
            } else if (hadMatchingSub) {
              log.debug('bar_update: bar skipped (duplicate or too old)', data.symbol, resNorm);
            } else if (this.subscriptions.size > 0) {
              log.warn('bar_update: no matching subscription (symbol/resolution?)', data.symbol, resNorm, 'current subs:', Array.from(this.subscriptions.values()).map(s => `${s.symbol}|${s.resolution}`));
            }
          } else if (data.type === 'subscribed') {
            // Subscribed
          } else if (data.type === 'unsubscribed') {
            // Unsubscribed
          } else if (data.type === 'pong') {
            // Keep-alive response
          }
        } catch (error) {
          log.error('Error parsing WebSocket message', error);
        }
      };
    } catch (error) {
      log.error('Error creating datafeed WebSocket', error);
      this.isConnecting = false;
    }
  }

  /**
   * Канонический ключ символа для сопоставления подписки и bar_update.
   * Бэкенд может присылать "ETH/USD", а график подписан как "Ethereum / US Dollar" — приводим к одному виду.
   */
  private symbolMatch(a: string, b: string): boolean {
    if (!a || !b) return a === b;
    if (a === b) return true;
    const canon = (s: string) => {
      const t = s.trim().toUpperCase().replace(/\s+/g, ' ');
      if (t === 'ETH/USD' || t === 'ETHUSD' || (t.includes('ETHEREUM') && t.includes('DOLLAR'))) return 'ETH/USD';
      if (t === 'BTC/USD' || t === 'BTCUSD' || (t.includes('BITCOIN') && t.includes('DOLLAR'))) return 'BTC/USD';
      if (t === 'BNBUSD' || (t.includes('BNB') && t.includes('DOLLAR')) || t.includes('BINANCE')) return 'BNBUSD';
      return t.replace(/\s/g, '').replace('/', '');
    };
    return canon(a) === canon(b);
  }

  /** Единый формат resolution для ключа (5, 5m, 5M -> "5") */
  private normalizeResolution(res: string): string {
    const s = String(res).trim().toLowerCase();
    if (s.endsWith('m') && s.length <= 4) return s.replace(/m$/, '');
    if (s.endsWith('min')) return s.replace(/min$/, '');
    return s;
  }

  /** Длительность одного бара в миллисекундах (для отсечения устаревших баров по WS) */
  private resolutionToPeriodMs(resNorm: string): number {
    const n = parseInt(resNorm, 10);
    if (resNorm === '1d' || resNorm === 'd') return 24 * 60 * 60 * 1000;
    if (resNorm === '1w' || resNorm === 'w') return 7 * 24 * 60 * 60 * 1000;
    if (resNorm === '1m' || resNorm === 'm') return 30 * 24 * 60 * 60 * 1000;
    if (!Number.isNaN(n) && n > 0 && n < 60) return n * 60 * 1000;      // минуты
    if (!Number.isNaN(n) && n >= 60 && n < 60 * 24) return n * 60 * 1000; // минуты (60 = 1h)
    if (!Number.isNaN(n) && n >= 60 * 24) return n * 60 * 1000;           // минуты
    return 5 * 60 * 1000; // по умолчанию 5 мин
  }

  private static readonly STALE_MIN_MS = 10 * 60 * 1000; // 10 мин без bar_update — предупреждение (не 4, чтобы не пугать при кратких простоях бэка)
  private static readonly STALE_CHECK_INTERVAL_MS = 2 * 60 * 1000; // проверка раз в 2 мин

  private startStaleCheck() {
    this.stopStaleCheck();
    this.staleCheckInterval = setInterval(() => {
      if (this.subscriptions.size === 0) return;
      if (this.lastBarUpdateAt === 0) return; // ещё не было ни одного bar_update — не предупреждать
      if (this.staleWarned) return;
      const ago = Date.now() - this.lastBarUpdateAt;
      if (ago >= Datafeed.STALE_MIN_MS) {
        this.staleWarned = true;
        const subs = Array.from(this.subscriptions.values()).map(s => `${s.symbol}|${s.resolution}`);
        log.warn(
          'Бары давно не приходят: последний bar_update был',
          Math.round(ago / 60000),
          'мин назад. Подписки:',
          subs.join(', '),
          '— проверьте, что бэкенд шлёт bar_update по /ws/datafeed с теми же symbol и resolution'
        );
      }
    }, Datafeed.STALE_CHECK_INTERVAL_MS);
  }

  private stopStaleCheck() {
    if (this.staleCheckInterval) {
      clearInterval(this.staleCheckInterval);
      this.staleCheckInterval = null;
    }
  }

  private resubscribeAll() {
    this.subscriptions.forEach((sub, uid) => {
      this.sendSubscribe(uid, sub.symbol, sub.resolution);
    });
  }

  private sendSubscribe(subscriberUID: string, symbol: string, resolution: string, _retryCount = 0) {
    if (this.datafeedWs && this.datafeedWs.readyState === WebSocket.OPEN) {
      log.info('subscribe', symbol, resolution);
      this.datafeedWs.send(JSON.stringify({
        type: 'subscribe',
        subscriberUID,
        symbol,
        resolution
      }));
    } else if (_retryCount < 5) {
      // WS не подключен — пробуем подключиться и ретраим (до 5 попыток, 2с каждая)
      this.connectWebSocket();
      setTimeout(() => {
        // Всегда делаем следующую попытку — не молчим если WS всё ещё не открыт
        this.sendSubscribe(subscriberUID, symbol, resolution, _retryCount + 1);
      }, 2000);
    } else {
      log.warn('sendSubscribe: giving up after 5 retries for', symbol, resolution);
    }
  }

  private sendUnsubscribe(subscriberUID: string) {
    if (this.datafeedWs && this.datafeedWs.readyState === WebSocket.OPEN) {
      this.datafeedWs.send(JSON.stringify({
        type: 'unsubscribe',
        subscriberUID
      }));
    }
  }

  onReady(callback: (configuration: any) => void) {
    setTimeout(() => {
      // Поддерживаемые интервалы согласно FMP API для криптовалют:
      // - 1min (1 минута)
      // - 5min (5 минут)
      // - 1hour (1 час)
      // - Daily, Weekly, Monthly (через historical-price-eod)
      callback({
        supported_resolutions: ['1', '5', '60', '1D', '1W', '1M'],
        supports_marks: false,
        supports_timescale_marks: false,
        supports_time: true,
        exchanges: [],
        symbols_types: []
      });
    }, 0);
  }

  searchSymbols(
    _userInput: string,
    _exchange: string,
    _symbolType: string,
    onResult: (symbols: any[]) => void
  ) {
    // Basic symbol search implementation
    // You can enhance this to call your API
    onResult([]);
  }

  resolveSymbol(
    symbolName: string,
    onResolve: (symbolInfo: any) => void,
    onError: (reason: string) => void
  ) {
    // Убираем разрешение из символа (например, "BNBUSD:1" -> "BNBUSD")
    // TradingView может передавать символ с разрешением в формате "SYMBOL:RESOLUTION"
    let cleanSymbol = symbolName.trim();
    if (cleanSymbol.includes(':')) {
      cleanSymbol = cleanSymbol.split(':')[0];
    }
    
    // КРИТИЧНО: Правильно кодируем символ для URL (особенно важно для символов с /, например ETH/USD)
    const encodedSymbol = encodeURIComponent(cleanSymbol);
    
    // Fetch symbol info from API
    const url = this.serverUrl ? `${this.serverUrl}/api/instruments/${encodedSymbol}` : `/api/instruments/${encodedSymbol}`;
    const token = localStorage.getItem('auth_token');
    const resolveHeaders: HeadersInit = {};
    if (token) {
      resolveHeaders['Authorization'] = `Bearer ${token}`;
    }
    fetch(url, { headers: resolveHeaders })
      .then(async response => {
        // КРИТИЧНО: Проверяем Content-Type перед парсингом JSON
        const contentType = response.headers.get('content-type');
        
        if (!response.ok) {
          console.error(`❌ [Datafeed] HTTP error resolving symbol ${cleanSymbol}: ${response.status} ${response.statusText}`);
          // Пробуем получить текст ответа для отладки
          const text = await response.text();
          console.error(`❌ [Datafeed] Error response body:`, text.substring(0, 500));
          try {
            const errorData = JSON.parse(text);
            throw new Error(errorData.errmsg || `HTTP error! status: ${response.status}`);
          } catch (e) {
            throw new Error(`HTTP error! status: ${response.status}, body: ${text.substring(0, 200)}`);
          }
        }
        
        // Проверяем, что ответ действительно JSON
        if (!contentType || !contentType.includes('application/json')) {
          const text = await response.text();
          console.error(`❌ [Datafeed] Response is not JSON! Content-Type: ${contentType}, body:`, text.substring(0, 500));
          throw new Error(`Server returned non-JSON response: ${contentType}`);
        }
        
        return response.json();
      })
      .then(data => {
        if (data.instrument) {
          const inst = data.instrument;
          // Сессия и часовой пояс из таблицы графика бирж (API), для окна Security Info
          const session = (inst as { session?: string }).session || '24x7';
          const timezone = (inst as { exchange_timezone?: string }).exchange_timezone || 'Etc/UTC';
          // Точность цен на графике: для крипто и малых цен — больше знаков (0,00001 не как 0.00)
          const basePrice = Number((inst as { base_price?: number }).base_price) || 0;
          const isCrypto = (inst.type === 'cryptocurrency' || (inst as { category?: string }).category === 'crypto');
          // Точность шкалы графика: подбираем по величине цены, чтобы показать 4+ значащих цифр
          const pricescale = (() => {
            if (basePrice >= 10000) return 100;        // 2 знака: 65432.10
            if (basePrice >= 1000) return 100;         // 2 знака: 1234.56
            if (basePrice >= 100) return 1000;         // 3 знака: 123.456
            if (basePrice >= 10) return 10000;         // 4 знака: 12.3456
            if (basePrice >= 1) return 10000;          // 4 знака: 1.2345
            if (basePrice >= 0.01) return 1000000;     // 6 знаков: 0.704300
            if (basePrice >= 0.0001) return 100000000; // 8 знаков: 0.00012345
            if (basePrice > 0) return 100000000;       // 8 знаков
            return 10000;  // 4 знака по умолчанию
          })();
          const symbolInfo = {
            name: inst.symbol,
            ticker: inst.symbol,
            description: inst.name,
            type: inst.type || 'stock',
            session,
            timezone,
            // КРИТИЧНО: TradingView требует поле exchange, даже если оно пустое
            exchange: inst.exchange || (inst.type === 'forex' ? 'FOREX' : inst.type === 'cryptocurrency' ? 'CRYPTO' : 'DEFAULT'),
            minmov: 1,
            pricescale,
            has_intraday: true,
            has_weekly_and_monthly: true,
            // КРИТИЧНО: intraday_multipliers обязателен для внутридневных данных!
            // Без него TradingView не будет запрашивать данные для 1, 5, 60 минут
            intraday_multipliers: ['1', '5', '60'], // Поддерживаемые внутридневные интервалы
            // Обязательно для дневных/недельных/месячных: без них график 1D/1W/1M может не отображать бары
            daily_multipliers: ['1'],
            weekly_multipliers: ['1'],
            monthly_multipliers: ['1'],
            supported_resolutions: (() => {
              // Сервер возвращает supported_resolutions как массив, а не строку JSON
              if (inst.supported_resolutions) {
                if (Array.isArray(inst.supported_resolutions)) {
                  return inst.supported_resolutions;
                } else if (typeof inst.supported_resolutions === 'string') {
                  try {
                    return JSON.parse(inst.supported_resolutions);
                  } catch (e) {
                    if (import.meta.env.DEV) console.warn(`⚠️ [Datafeed] Failed to parse supported_resolutions for ${cleanSymbol}:`, e);
                    return ['1', '5', '60', '1D', '1W', '1M'];
                  }
                }
              }
              return ['1', '5', '60', '1D', '1W', '1M'];
            })(),
            volume_precision: 2,
            data_status: 'streaming'
          };

          // Filter out 1m and 5m for stocks — intraday data is unreliable
          const category = ((inst as any).category || '').toLowerCase();
          const isStock = category === 'stock' || category === 'stocks' || inst.type === 'stock';
          if (isStock) {
            symbolInfo.supported_resolutions = symbolInfo.supported_resolutions.filter(
              (r: string) => r !== '1' && r !== '5'
            );
            symbolInfo.intraday_multipliers = ['60'];
          }

          // КРИТИЧНО: Убеждаемся, что name и ticker установлены правильно
          if (symbolInfo.name !== cleanSymbol) {
            if (import.meta.env.DEV) console.warn(`⚠️ [Datafeed] Symbol name mismatch! Expected: ${cleanSymbol}, got: ${symbolInfo.name}`);
            symbolInfo.name = cleanSymbol;
            symbolInfo.ticker = cleanSymbol;
          }
          
          onResolve(symbolInfo);
        } else {
          onError('Symbol not found');
        }
      })
      .catch(error => {
        if (import.meta.env.DEV) {
          console.error(`❌ [Datafeed] Error resolving symbol ${cleanSymbol}:`, error);
          console.error(`   URL: ${url}`);
        }
        onError(`Failed to resolve symbol: ${error.message || error}`);
      });
  }

  getBars(
    symbolInfo: any,
    resolution: string,
    periodParams: { from: number; to: number; firstDataRequest: boolean },
    onResult: (bars: any[], meta: any) => void,
    _onError: (error: any) => void
  ) {
    let { from, to, firstDataRequest } = periodParams;
    
    // Для 1-минутных данных ограничиваем запрос текущим временем
    // FMP API возвращает только исторические данные, не будущие
    if (resolution === "1") {
      const currentTime = Math.floor(Date.now() / 1000);
      // Если запрашивается будущее время, ограничиваем текущим временем
      if (to > currentTime) {
        to = currentTime;
      }
      // Также ограничиваем from_time, если он в будущем
      if (from > currentTime) {
        from = currentTime - 3600; // 1 час назад от текущего времени
      }
    }
    
    // Убираем разрешение из символа на всякий случай (например, "BNBUSD:1" -> "BNBUSD")
    let symbolName = symbolInfo.name || symbolInfo.ticker || 'GOLD';
    if (symbolName.includes(':')) {
      symbolName = symbolName.split(':')[0];
    }
    
    // КРИТИЧНО: Проверяем несоответствие символа и исправляем его
    // TradingView может передавать старый символ из кэша
          if (symbolInfo.name && symbolInfo.name !== symbolName) {
      if (import.meta.env.DEV) console.warn(`⚠️ [Datafeed] Symbol mismatch in getBars! symbolInfo.name=${symbolInfo.name}, extracted=${symbolName}`);
      // Принудительно используем правильный символ
      symbolName = symbolInfo.name;
    }
    
    
    // Обрабатываем невалидные/нулевые метки; НЕ трогаем легитимные исторические даты (при прокрутке влево).
    const currentTimeSec = Math.floor(Date.now() / 1000);
    let adjustedFrom = from;
    let adjustedTo = to;
    // Только 0 или отрицательные считаем невалидными (не порог 1000000000 — иначе ломается запрос истории до 2001).
    if (adjustedFrom === 0 || adjustedFrom < 0) {
      adjustedFrom = Math.floor((Date.now() - 30 * 24 * 60 * 60 * 1000) / 1000);
    }
    if (adjustedTo === 0 || adjustedTo < 0) {
      adjustedTo = currentTimeSec;
    }
    if (adjustedTo > currentTimeSec) {
      adjustedTo = currentTimeSec;
    }

    // Расширяем диапазон только при ПЕРВОМ запросе и узком диапазоне (~2 года истории).
    // При прокрутке влево (firstDataRequest=false) TradingView шлёт нужный диапазон (1978, 1954…) — его не менять.
    const TWO_YEARS_SEC = 2 * 365.25 * 24 * 60 * 60;
    const requestedRangeSec = adjustedTo - adjustedFrom;
    const minRange1M = 6 * 30 * 24 * 60 * 60;
    const minRange1W = 3 * 30 * 24 * 60 * 60;
    const minRange1D = 30 * 24 * 60 * 60;
    const shouldExpand1M = resolution === '1M' && firstDataRequest && requestedRangeSec < minRange1M;
    const shouldExpand1W = resolution === '1W' && firstDataRequest && requestedRangeSec < minRange1W;
    const shouldExpand1D = resolution === '1D' && firstDataRequest && requestedRangeSec < minRange1D;
    if (shouldExpand1M || shouldExpand1W || shouldExpand1D) {
      const from2y = Math.floor(adjustedTo - TWO_YEARS_SEC);
      adjustedFrom = from2y > 0 ? from2y : adjustedFrom;
    }

    // КРИТИЧНО: Правильно кодируем символ для URL (особенно важно для символов с /)
    const encodedSymbolForBars = encodeURIComponent(symbolName);
    const url = `${this.serverUrl}/api/bars?symbol=${encodedSymbolForBars}&resolution=${resolution}&from_time=${adjustedFrom}&to_time=${adjustedTo}&first_data_request=${firstDataRequest}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);
    
    // Добавляем токен авторизации для применения пользовательских модификаторов
    const token = localStorage.getItem('auth_token');
    const headers: HeadersInit = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    fetch(url, { signal: controller.signal, headers })
      .then(response => {
        clearTimeout(timeoutId);
        if (!response.ok) {
          if (import.meta.env.DEV) console.error(`❌ [Datafeed] HTTP error! status: ${response.status} for resolution ${resolution}`);
          return response.text().then((text) => {
            let errmsg = `HTTP ${response.status}`;
            try {
              const data = JSON.parse(text);
              if (data?.errmsg) errmsg = data.errmsg;
            } catch (_) {}
            throw new Error(errmsg);
          });
        }
        return response.text();
      })
      .then((text) => {
        let data: any;
        try {
          data = JSON.parse(text);
        } catch (e) {
          clearTimeout(timeoutId);
          if (import.meta.env.DEV) console.error(`❌ [Datafeed] Invalid JSON for ${symbolInfo.name}@${resolution}`, e);
          onResult([], { noData: true });
          return null;
        }
        return data;
      })
      .then((data) => {
        if (data == null) return;
        if (data.s === 'error') {
          if (import.meta.env.DEV) console.error(`❌ [Datafeed] Server returned error for ${symbolInfo.name}@${resolution}:`, data.errmsg);
          onResult([], {
            noData: true
          });
          return;
        }
        
        if (data.s === 'ok' && data.t && data.t.length > 0) {
          // Проверяем, что все массивы имеют одинаковую длину
          const lengths = {
            times: data.t?.length || 0,
            opens: data.o?.length || 0,
            highs: data.h?.length || 0,
            lows: data.l?.length || 0,
            closes: data.c?.length || 0,
            volumes: data.v?.length || 0
          };
          
          const maxLength = Math.max(...Object.values(lengths));
          const minLength = Math.min(...Object.values(lengths));
          
          if (maxLength !== minLength && import.meta.env.DEV) {
            console.warn(`⚠️ [Datafeed] Array length mismatch for ${symbolInfo.name}@${resolution}:`, lengths);
          }
          
          const bars = data.t.map((t: number, i: number) => {
            // Сервер возвращает timestamp в секундах. TradingView Bar.time — миллисекунды с эпохи UTC
            const timestamp = t < 1e10 ? t * 1000 : t;
            return {
              time: timestamp,
              low: data.l?.[i] ?? 0,
              high: data.h?.[i] ?? 0,
              open: data.o?.[i] ?? 0,
              close: data.c?.[i] ?? 0,
              volume: data.v?.[i] ?? 0
            };
          });
          
          const requestedFrom = from * 1000;
          const requestedTo = to * 1000;
          const firstBarTime = bars[0].time;
          const lastBarTime = bars[bars.length - 1].time;
          const hasOverlap = firstBarTime <= requestedTo && lastBarTime >= requestedFrom;
          
          if (!hasOverlap) {
            if (import.meta.env.DEV && resolution === "1") {
              console.warn(`⚠️ [1MIN CLIENT] Data doesn't overlap requested range, returning noData`);
              console.warn(`   Available: ${new Date(firstBarTime).toISOString()} to ${new Date(lastBarTime).toISOString()}`);
              console.warn(`   Requested: ${new Date(requestedFrom).toISOString()} to ${new Date(requestedTo).toISOString()}`);
            }
            // Intraday data exists but is too old — suggest fallback to 1D
            if (firstDataRequest && ['1', '5', '60'].includes(String(resolution)) && !this.noIntradayFiredFor.has(symbolName)) {
              this.noIntradayFiredFor.add(symbolName);
              this.onNoIntradayData?.(symbolName, String(resolution));
            }
            onResult([], { noData: true });
            return;
          }
          // Инициализируем последнее время бара для подписки (в мс)
          const resNorm = this.normalizeResolution(String(resolution));
          const periodMs = this.resolutionToPeriodMs(resNorm);
          let initialLast = lastBarTime;
          // Если последний бар в ответе — текущий (незакрытый) интервал, не блокировать bar_update по WS: ставим «последний» на предыдущий бар
          if (lastBarTime >= Date.now() - periodMs && bars.length > 1) {
            initialLast = bars[bars.length - 2].time;
          }
          this.lastBarTimeBySub.set(`${symbolName}|${resNorm}`, initialLast);
          const lastClose = bars[bars.length - 1].close;
          const subKey = `${symbolName}|${resNorm}`;
          this.lastCloseFromHistoryByKey.set(subKey, lastClose);
          this.lastCloseBySubKey.set(subKey, lastClose);
          onResult(bars, { noData: false });
          // Push an initial bar for the current unclosed period — but only if the gap
          // between the last historical bar and current period is small (≤ 2 periods).
          // A bigger gap means the data source is stale; pushing a far-future bar would
          // create a visual jump on the chart (e.g. history ends at 00:00, current = 09:00).
          const currentPeriodStartMs = Math.floor(Date.now() / periodMs) * periodMs;
          const historyEndTime = bars[bars.length - 1].time;
          const gapPeriods = (currentPeriodStartMs - historyEndTime) / periodMs;
          if (gapPeriods <= 2) {
            const initialBar = {
              time: currentPeriodStartMs,
              open: lastClose,
              high: lastClose,
              low: lastClose,
              close: lastClose,
              volume: 0,
            };
            this.subscriptions.forEach((sub) => {
              if (!this.symbolMatch(symbolName, sub.symbol)) return;
              const subResNorm = this.normalizeResolution(String(sub.resolution ?? '5'));
              if (subResNorm !== resNorm) return;
              try {
                sub.onTick(initialBar);
              } catch (e) {
                log.error('push initial bar onTick error', e);
              }
            });
          } else if (import.meta.env.DEV) {
            console.warn(`[Datafeed] Skipping initial bar: gap too large (${gapPeriods.toFixed(1)} periods, last=${new Date(historyEndTime).toISOString()}, current=${new Date(currentPeriodStartMs).toISOString()})`);
          }
        } else {
          if (import.meta.env.DEV) {
            console.warn(`⚠️ [Datafeed] No data returned for ${symbolInfo.name}@${resolution}`, {
              status: data.s,
              hasTimes: !!data.t,
              timesLength: data.t?.length || 0,
              errorMsg: data.errmsg
            });
          }
          // No intraday data at all — suggest fallback to 1D
          if (firstDataRequest && ['1', '5', '60'].includes(String(resolution)) && !this.noIntradayFiredFor.has(symbolName)) {
            this.noIntradayFiredFor.add(symbolName);
            this.onNoIntradayData?.(symbolName, String(resolution));
          }
          onResult([], {
            noData: true
          });
        }
      })
      .catch(error => {
        clearTimeout(timeoutId);
        if (import.meta.env.DEV) console.error(`❌ [Datafeed] Error fetching bars for ${symbolInfo.name}@${resolution}:`, error);
        // Только onResult — иначе библиотека может зависнуть при двойном вызове
        onResult([], { noData: true });
      });
  }

  subscribeBars(
    symbolInfo: any,
    resolution: string,
    onTick: (bar: any) => void,
    subscriberUID: string,
    _onResetCacheNeededCallback: () => void
  ) {
    this.subscriptions.set(subscriberUID, {
      onTick,
      symbol: symbolInfo.name,
      resolution
    });
    const resNorm = this.normalizeResolution(resolution);
    const subKey = `${symbolInfo.name}|${resNorm}`;
    // Если история уже загружена — сразу отрисовываем незакрытую свечу текущего периода
    const lastClose = this.lastCloseFromHistoryByKey.get(subKey);
    if (lastClose != null && Number.isFinite(lastClose)) {
      const periodMs = this.resolutionToPeriodMs(resNorm);
      const currentPeriodStartMs = Math.floor(Date.now() / periodMs) * periodMs;
      const initialBar = {
        time: currentPeriodStartMs,
        open: lastClose,
        high: lastClose,
        low: lastClose,
        close: lastClose,
        volume: 0,
      };
      try {
        onTick(initialBar);
      } catch (e) {
        log.error('subscribeBars initial bar onTick error', e);
      }
      this.lastCloseBySubKey.set(subKey, lastClose);
    }
    this.sendSubscribe(subscriberUID, symbolInfo.name, resolution);

    // Safety net: если через 15 сек не было ни одного bar_update — повторяем подписку
    const subSymbol = symbolInfo.name;
    const savedBarUpdateAt = this.lastBarUpdateAt;
    setTimeout(() => {
      if (this.subscriptions.has(subscriberUID) && this.lastBarUpdateAt === savedBarUpdateAt) {
        log.warn('subscribeBars safety: no bar_update in 15s for', subSymbol, '— resubscribing');
        this.sendSubscribe(subscriberUID, subSymbol, resolution);
      }
    }, 15000);
  }

  unsubscribeBars(subscriberUID: string) {
    const sub = this.subscriptions.get(subscriberUID);
    if (sub) {
      const resNorm = this.normalizeResolution(String(sub.resolution ?? '5'));
      this.lastCloseBySubKey.delete(`${sub.symbol}|${resNorm}`);
    }
    this.subscriptions.delete(subscriberUID);
    this.sendUnsubscribe(subscriberUID);
  }

  /** Clean up all resources: WebSocket, timers, subscriptions */
  destroy() {
    this.stopStaleCheck();
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    if (this.datafeedWs) {
      this.datafeedWs.onclose = null;
      this.datafeedWs.onerror = null;
      this.datafeedWs.onmessage = null;
      this.datafeedWs.onopen = null;
      if (this.datafeedWs.readyState === WebSocket.OPEN || this.datafeedWs.readyState === WebSocket.CONNECTING) {
        try { this.datafeedWs.close(1000, 'Datafeed destroyed'); } catch (_) {}
      }
      this.datafeedWs = null;
    }
    this.subscriptions.clear();
    this.lastBarTimeBySub.clear();
    this.lastCloseBySubKey.clear();
    this.lastCloseFromHistoryByKey.clear();
    this.coeffRatioBySubKey.clear();
  }

  /** How many ms since the last bar_update from /ws/datafeed. Infinity if none received yet. */
  getLastBarUpdateAge(): number {
    return this.lastBarUpdateAt > 0 ? Date.now() - this.lastBarUpdateAt : Infinity;
  }

  /**
   * Прогнать цену тика с основного /ws (price_update) в график — отрисовываем свечу с телом (open = предыдущая цена).
   * Вызывается из TradingTerminal при получении price_update для выбранного инструмента.
   */
  pushTickPrice(symbol: string, price: number): void {
    if (!symbol || typeof price !== 'number' || !Number.isFinite(price)) return;
    this.subscriptions.forEach((sub) => {
      if (!this.symbolMatch(symbol, sub.symbol)) return;
      const resNorm = this.normalizeResolution(String(sub.resolution ?? '5'));
      const subKey = `${sub.symbol}|${resNorm}`;
      // Apply coefficient ratio from bar_update so tick smoothing matches the chart's resolution
      const ratio = this.coeffRatioBySubKey.get(subKey);
      const effectivePrice = ratio !== undefined ? price * ratio : price;
      const prevClose = this.lastCloseBySubKey.get(subKey) ?? this.lastCloseFromHistoryByKey.get(subKey);
      this.lastCloseBySubKey.set(subKey, effectivePrice);
      const open = prevClose !== undefined && Number.isFinite(prevClose) ? prevClose : effectivePrice;
      const high = Math.max(open, effectivePrice);
      const low = Math.min(open, effectivePrice);
      const periodMs = this.resolutionToPeriodMs(resNorm);
      const currentPeriodStartMs = Math.floor(Date.now() / periodMs) * periodMs;
      const bar = {
        time: currentPeriodStartMs,
        open,
        high,
        low,
        close: effectivePrice,
        volume: 0,
      };
      try {
        sub.onTick(bar);
      } catch (e) {
        log.error('pushTickPrice onTick error', e);
      }
    });
  }
}
