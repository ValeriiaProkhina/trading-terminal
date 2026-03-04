/**
 * Централизованная система логов.
 * — В dev: все уровни в консоль с префиксом [Birga].
 * — В prod: только warn/error в консоль; последние ошибки хранятся для поддержки.
 * — Уровень в prod можно поднять: localStorage.setItem('birga_log_level', 'debug').
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LEVEL_ORDER: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const PREFIX = '[Birga]';
const RECENT_ERRORS_KEY = 'birga_recent_errors';
const RECENT_ERRORS_MAX = 20;

function getMinLevel(): LogLevel {
  if (typeof import.meta !== 'undefined' && import.meta.env?.DEV) return 'debug';
  try {
    const stored = localStorage?.getItem('birga_log_level');
    if (stored && LEVEL_ORDER[stored as LogLevel] !== undefined) return stored as LogLevel;
  } catch (_) {}
  return 'info'; // prod по умолчанию: info, warn, error (чтобы видеть бары и подключение datafeed)
}

function shouldLog(level: LogLevel): boolean {
  return LEVEL_ORDER[level] >= LEVEL_ORDER[getMinLevel()];
}

function formatMessage(level: LogLevel, tag: string | undefined, args: unknown[]): unknown[] {
  const tagPart = tag ? `[${tag}]` : '';
  const prefix = `${PREFIX}${tagPart}`;
  if (args.length === 0) return [prefix];
  const first = args[0];
  if (typeof first === 'string') return [`${prefix} ${first}`, ...args.slice(1)];
  return [prefix, ...args];
}

function storeError(args: unknown[]): void {
  try {
    const payload = {
      t: Date.now(),
      msg: args.map((a) => (typeof a === 'object' && a !== null ? JSON.stringify(a) : String(a))).join(' '),
    };
    const raw = sessionStorage?.getItem(RECENT_ERRORS_KEY);
    const list: typeof payload[] = raw ? JSON.parse(raw) : [];
    list.push(payload);
    if (list.length > RECENT_ERRORS_MAX) list.shift();
    sessionStorage?.setItem(RECENT_ERRORS_KEY, JSON.stringify(list));
  } catch (_) {}
}

function createLogger(level: LogLevel) {
  return (tag?: string) =>
    (...args: unknown[]) => {
      if (!shouldLog(level)) return;
      const formatted = formatMessage(level, tag, args);
      switch (level) {
        case 'debug':
          console.debug(...formatted);
          break;
        case 'info':
          console.info(...formatted);
          break;
        case 'warn':
          console.warn(...formatted);
          break;
        case 'error':
          console.error(...formatted);
          storeError(args);
          break;
      }
    };
}

export const logger = {
  debug: createLogger('debug')(),
  info: createLogger('info')(),
  warn: createLogger('warn')(),
  error: createLogger('error')(),

  /** Логгер с постоянным тегом (например logger.tag('datafeed').debug(...)) */
  tag(tag: string) {
    return {
      debug: createLogger('debug')(tag),
      info: createLogger('info')(tag),
      warn: createLogger('warn')(tag),
      error: createLogger('error')(tag),
    };
  },

  /** Последние сохранённые ошибки (для копирования в поддержку) */
  getRecentErrors(): Array<{ t: number; msg: string }> {
    try {
      const raw = sessionStorage?.getItem(RECENT_ERRORS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  },

  /** Очистить буфер последних ошибок */
  clearRecentErrors(): void {
    try {
      sessionStorage?.removeItem(RECENT_ERRORS_KEY);
    } catch (_) {}
  },
};

if (typeof window !== 'undefined') {
  (window as unknown as { __BIRGA_LOG__?: typeof logger }).__BIRGA_LOG__ = logger;
}
