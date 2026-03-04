// URL бэкенда: один общий для всех запросов (API и WebSocket).
// Задаётся через VITE_BACKEND_URL в .env; если не задан — относительные пути (тот же origin).
let _serverUrl: string | null = null;

function getBackendUrlFromEnv(): string {
  if (typeof import.meta === 'undefined' || !import.meta.env) return '';
  const url = (import.meta.env as Record<string, unknown>).VITE_BACKEND_URL;
  if (typeof url !== 'string' || !url.trim()) return '';
  return url.trim().replace(/\/+$/, ''); // без завершающего слэша
}

export function getServerUrl(): string {
  if (_serverUrl !== null) return _serverUrl;

  const fromEnv = getBackendUrlFromEnv();
  if (fromEnv) {
    _serverUrl = fromEnv;
    return _serverUrl;
  }

  // Не задан VITE_BACKEND_URL — относительные пути (тот же origin, прокси в dev)
  _serverUrl = '';
  return _serverUrl;
}

// Экспортируем getter для обратной совместимости
export const SERVER_URL = getServerUrl();

