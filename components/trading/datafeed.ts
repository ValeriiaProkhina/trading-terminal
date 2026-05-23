import { getServerUrl } from '../../config';
import { logger } from '../../utils/logger';

const log = logger.tag('datafeed');

export type GetUserIdFn = () => string | number | null;

/** Called on each bar_update sent to the chart — forwards price to buttons/watchlist when no price_update on /ws */
export type OnBarPriceFn = (symbol: string, price: number) => void;

/** When firstDataRequest for intraday resolution returns 0 bars — signal to switch chart to 1D */
export type OnNoIntradayDataFn = (symbol: string, resolution: string) => void;

export class Datafeed {
  private serverUrl: string;
  private wsUrl: string;
  private datafeedWs: WebSocket | null = null;
  private subscriptions: Map<string, { onTick: (bar: any) => void; symbol: string; resolution: string }> = new Map();
  /** Last bar time per subscription (symbol|resolution) — skip bars with older time (time violation) */
  private lastBarTimeBySub: Map<string, number> = new Map();
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
  private staleCheckInterval: ReturnType<typeof setInterval> | null = null;
  private isConnecting: boolean = false;
  /** Last bar_update time (ms) — stale-bar warning threshold */
  private lastBarUpdateAt: number = 0;
  /** Stale warning already logged — no repeat until next bar_update */
  private staleWarned: boolean = false;
  /** Supplies modified close on last candle (avoids jump after historical chart with coefficient) */
  private getUserId: GetUserIdFn | null = null;
  /** Chart price fills buttons/watchlist when no price_update on /ws */
  private onBarPrice: OnBarPriceFn | null = null;
  /** Called when intraday resolution has no data — auto-fallback to 1D */
  private onNoIntradayData: OnNoIntradayDataFn | null = null;
  /** Symbols that already fired onNoIntradayData (avoids loop on manual 5m switch) */
  private noIntradayFiredFor: Set<string> = new Set();
  /** Last price per symbol|resolution — candle body uses open = previous close */
  private lastCloseBySubKey: Map<string, number> = new Map();
  /** Last bar close from history (getBars) — immediate unclosed candle paint */
  private lastCloseFromHistoryByKey: Map<string, number> = new Map();
  /** (modified_close / raw_close) from last bar_update — tick smoothing in pushTickPrice */
  private coeffRatioBySubKey: Map<string, number> = new Map();

  constructor(options?: { getUserId?: GetUserIdFn; onBarPrice?: OnBarPriceFn; onNoIntradayData?: OnNoIntradayDataFn }) {
    this.getUserId = options?.getUserId ?? null;
    this.onBarPrice = options?.onBarPrice ?? null;
    this.onNoIntradayData = options?.onNoIntradayData ?? null;
    const baseUrl = getServerUrl();
    const token = typeof localStorage !== 'undefined' ? localStorage.getItem('auth_token') || '' : '';
    const tokenParam = token ? `?token=${encodeURIComponent(token)}` : '';
    // Relative URLs (same origin) — works with proxy and in production
    if (baseUrl === '') {
      this.serverUrl = '';
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const host = window.location.host;
      this.wsUrl = `${protocol}//${host}/ws/datafeed${tokenParam}`;
    } else {
      this.serverUrl = baseUrl;
      this.wsUrl = baseUrl.replace('http://', 'ws://').replace('https://', 'wss://') + '/ws/datafeed' + tokenParam;
    }
    
    // Open WebSocket on construction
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
        log.debug('WebSocket connected', this.wsUrl, 'subscriptions pending:', this.subscriptions.size);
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
                log.debug(
                  '[TIME] clientNow(UTC)=',
                  new Date(clientNow).toISOString(),
                  '| bar(raw)=',
                  rawBarTime,
                  '| bar(ms)=',
                  barTime != null ? new Date(barTime).toISOString() : null,
                  '| expect: bar in ms UTC'
                );
                return true;
              } catch (_) {
                return false;
              }
            };
            timeDebug();
            log.debug('bar_update received', data.symbol, data.resolution, barTime != null ? new Date(barTime).toISOString() : null, 'close:', data.bar?.close);
            // User-specific modified OHLC so the last candle continues history with coefficient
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
                  skipReason = 'barTime < lastForSub (older bar)';
                  log.debug('bar skipped (past bar)', { symbol: data.symbol, resolution: resNorm });
                  return;
                }
                if (lastForSub === 0) {
                  skipReason = 'lastForSub === 0 (history not loaded)';
                  log.debug('bar skipped (history not loaded yet)', { symbol: data.symbol, resolution: resNorm });
                  return;
                }
                // Skip replay bars: older than 2 candle-periods from now
                if (barTime < Date.now() - 2 * periodMs) {
                  skipReason = 'bar older than 2 periods (replay)';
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
              log.debug(
                '[TIME] decision:',
                pushedCount > 0 ? 'PUSHED' : 'SKIPPED',
                pushedCount > 0 ? '' : `(${skipReason ?? '?'})`,
                '| lastForSub(UTC)=',
                lastForSubLogged ? new Date(lastForSubLogged).toISOString() : 0,
                '| barTime(UTC)=',
                barTime != null ? new Date(barTime).toISOString() : null
              );
            }
            if (pushedCount > 0) {
              log.debug('bar pushed to chart', data.symbol, resNorm, 'subscribers:', pushedCount);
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
   * Canonical symbol matching for subscription vs bar_update.
   * Backend may send "ETH/USD" while chart is "Ethereum / US Dollar" — normalize to one form.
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

  /** Normalized resolution key (5, 5m, 5M -> "5") */
  private normalizeResolution(res: string): string {
    const s = String(res).trim().toLowerCase();
    if (s.endsWith('m') && s.length <= 4) return s.replace(/m$/, '');
    if (s.endsWith('min')) return s.replace(/min$/, '');
    return s;
  }

  /** One bar duration in ms (stale bar cutoff for WS) */
  private resolutionToPeriodMs(resNorm: string): number {
    const n = parseInt(resNorm, 10);
    if (resNorm === '1d' || resNorm === 'd') return 24 * 60 * 60 * 1000;
    if (resNorm === '1w' || resNorm === 'w') return 7 * 24 * 60 * 60 * 1000;
    if (resNorm === '1m' || resNorm === 'm') return 30 * 24 * 60 * 60 * 1000;
    if (!Number.isNaN(n) && n > 0 && n < 60) return n * 60 * 1000;      // minutes
    if (!Number.isNaN(n) && n >= 60 && n < 60 * 24) return n * 60 * 1000; // minutes (60 = 1h)
    if (!Number.isNaN(n) && n >= 60 * 24) return n * 60 * 1000;           // minutes
    return 5 * 60 * 1000; // default 5 min
  }

  private static readonly STALE_MIN_MS = 10 * 60 * 1000; // warn if no bar_update for 10 min (not 4 — avoids noise on short backend gaps)
  private static readonly STALE_CHECK_INTERVAL_MS = 2 * 60 * 1000; // check every 2 min

  private startStaleCheck() {
    this.stopStaleCheck();
    this.staleCheckInterval = setInterval(() => {
      if (this.subscriptions.size === 0) return;
      if (this.lastBarUpdateAt === 0) return; // no bar_update yet — skip warn
      if (this.staleWarned) return;
      const ago = Date.now() - this.lastBarUpdateAt;
      if (ago >= Datafeed.STALE_MIN_MS) {
        this.staleWarned = true;
        const subs = Array.from(this.subscriptions.values()).map(s => `${s.symbol}|${s.resolution}`);
        log.warn(
          'No bars for a while: last bar_update was',
          Math.round(ago / 60000),
          'min ago. Subscriptions:',
          subs.join(', '),
          '— ensure backend sends bar_update on /ws/datafeed with matching symbol and resolution'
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
      log.debug('subscribe', symbol, resolution);
      this.datafeedWs.send(JSON.stringify({
        type: 'subscribe',
        subscriberUID,
        symbol,
        resolution
      }));
    } else if (_retryCount < 5) {
      // WS not open — connect and retry (up to 5 attempts, 2s apart)
      this.connectWebSocket();
      setTimeout(() => {
        // Always schedule next attempt if WS still not open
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
      // Intervals aligned with FMP API for crypto:
      // - 1min, 5min, 1hour
      // - Daily, Weekly, Monthly (via historical-price-eod)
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
    // Strip resolution suffix (e.g. "BNBUSD:1" -> "BNBUSD")
    // TradingView may pass "SYMBOL:RESOLUTION"
    let cleanSymbol = symbolName.trim();
    if (cleanSymbol.includes(':')) {
      cleanSymbol = cleanSymbol.split(':')[0];
    }
    
    // Encode symbol for URL (critical for slashes, e.g. ETH/USD)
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
        // Require JSON Content-Type before parse
        const contentType = response.headers.get('content-type');
        
        if (!response.ok) {
          console.error(`❌ [Datafeed] HTTP error resolving symbol ${cleanSymbol}: ${response.status} ${response.statusText}`);
          // Response body snippet for debugging
          const text = await response.text();
          console.error(`❌ [Datafeed] Error response body:`, text.substring(0, 500));
          try {
            const errorData = JSON.parse(text);
            throw new Error(errorData.errmsg || `HTTP error! status: ${response.status}`);
          } catch (e) {
            throw new Error(`HTTP error! status: ${response.status}, body: ${text.substring(0, 200)}`);
          }
        }
        
        // Ensure body is JSON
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
          // Session and timezone from exchange API — Security Info window
          const session = (inst as { session?: string }).session || '24x7';
          const timezone = (inst as { exchange_timezone?: string }).exchange_timezone || 'Etc/UTC';
          // pricescale: more decimals for crypto and small prices
          const basePrice = Number((inst as { base_price?: number }).base_price) || 0;
          const isCrypto = (inst.type === 'cryptocurrency' || (inst as { category?: string }).category === 'crypto');
          // pricescale from magnitude — ~4+ significant digits
          const pricescale = (() => {
            if (basePrice >= 10000) return 100;        // 2 decimals
            if (basePrice >= 1000) return 100;         // 2 decimals
            if (basePrice >= 100) return 1000;         // 3 decimals
            if (basePrice >= 10) return 10000;         // 4 decimals
            if (basePrice >= 1) return 10000;          // 4 decimals
            if (basePrice >= 0.01) return 1000000;     // 6 decimals
            if (basePrice >= 0.0001) return 100000000; // 8 decimals
            if (basePrice > 0) return 100000000;       // 8 decimals
            return 10000;  // default 4 decimals
          })();
          const symbolInfo = {
            name: inst.symbol,
            ticker: inst.symbol,
            description: inst.name,
            type: inst.type || 'stock',
            session,
            timezone,
            // TradingView requires exchange (may be placeholder)
            exchange: inst.exchange || (inst.type === 'forex' ? 'FOREX' : inst.type === 'cryptocurrency' ? 'CRYPTO' : 'DEFAULT'),
            minmov: 1,
            pricescale,
            has_intraday: true,
            has_weekly_and_monthly: true,
            // intraday_multipliers required for intraday — without it TV skips 1, 5, 60
            intraday_multipliers: ['1', '5', '60'],
            // daily/weekly/monthly multipliers — required for 1D/1W/1M bars
            daily_multipliers: ['1'],
            weekly_multipliers: ['1'],
            monthly_multipliers: ['1'],
            supported_resolutions: (() => {
              // API may return supported_resolutions as array or JSON string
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

          // Ensure name and ticker match request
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
    
    // 1m: clamp request to now — FMP has no future bars
    if (resolution === "1") {
      const currentTime = Math.floor(Date.now() / 1000);
      // Clamp future `to` to now
      if (to > currentTime) {
        to = currentTime;
      }
      // Clamp future `from`
      if (from > currentTime) {
        from = currentTime - 3600; // 1h before now
      }
    }
    
    // Strip resolution suffix again (e.g. "BNBUSD:1" -> "BNBUSD")
    let symbolName = symbolInfo.name || symbolInfo.ticker || 'GOLD';
    if (symbolName.includes(':')) {
      symbolName = symbolName.split(':')[0];
    }
    
    // Fix symbol/name mismatch — TV cache may send stale symbol
    if (symbolInfo.name && symbolInfo.name !== symbolName) {
      if (import.meta.env.DEV) console.warn(`⚠️ [Datafeed] Symbol mismatch in getBars! symbolInfo.name=${symbolInfo.name}, extracted=${symbolName}`);
      symbolName = symbolInfo.name;
    }
    
    
    // Fix invalid from/to only — do not break historical scroll-left ranges
    const currentTimeSec = Math.floor(Date.now() / 1000);
    let adjustedFrom = from;
    let adjustedTo = to;
    // Only 0 or negative are invalid (no epoch threshold — breaks pre-2001 history)
    if (adjustedFrom === 0 || adjustedFrom < 0) {
      adjustedFrom = Math.floor((Date.now() - 30 * 24 * 60 * 60 * 1000) / 1000);
    }
    if (adjustedTo === 0 || adjustedTo < 0) {
      adjustedTo = currentTimeSec;
    }
    if (adjustedTo > currentTimeSec) {
      adjustedTo = currentTimeSec;
    }

    // Widen range on first narrow request only; scroll-left sends correct range — do not override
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

    // URL-encode symbol for /api/bars
    const encodedSymbolForBars = encodeURIComponent(symbolName);
    const url = `${this.serverUrl}/api/bars?symbol=${encodedSymbolForBars}&resolution=${resolution}&from_time=${adjustedFrom}&to_time=${adjustedTo}&first_data_request=${firstDataRequest}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);
    
    // Auth header for user-specific price modifiers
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
          // Arrays must be same length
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
            // Server t in seconds — TV Bar.time is UTC ms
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
          // Init last bar time per sub (ms)
          const resNorm = this.normalizeResolution(String(resolution));
          const periodMs = this.resolutionToPeriodMs(resNorm);
          let initialLast = lastBarTime;
          // If last bar is current unclosed period, set last to previous so WS bar_update is not blocked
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
        // onResult only — double onError can hang the library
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
    // History loaded — paint current-period unclosed candle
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

    // Safety: resubscribe if no bar_update within 15s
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
   * Push tick from main /ws price_update into chart — candle body (open = previous price).
   * Called from TradingTerminal on price_update for selected instrument.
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
