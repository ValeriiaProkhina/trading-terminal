import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const PROXY_NOTICE = [
  '',
  '================================================================================',
  '  БЕЗ ПРОКСИ РАБОТАТЬ НЕ БУДЕТ',
  '================================================================================',
  '  Приложение рассчитано на развёртывание за обратным прокси.',
  '  API и WebSocket должны быть доступны по тому же origin, что и статика:',
  '  — проксируйте /api и /ws на бэкенд (например nginx, Caddy).',
  '  Либо задайте VITE_BACKEND_URL при сборке (тогда запросы пойдут на указанный URL).',
  '================================================================================',
  '',
].join('\n');

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'birga-proxy-notice',
      closeBundle() {
        console.log(PROXY_NOTICE);
      },
    },
  ],
  server: {
    port: 3000,
    open: true,
    host: true,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false,
        // Критично: пробрасываем Authorization для /api/bars (коэффициенты пользователя)
        configure: (proxy) => {
          const p = proxy as unknown as { on: (ev: string, fn: (...a: unknown[]) => void) => void };
          p.on('proxyReq', (proxyReq: { setHeader: (name: string, value: string) => void }, req: { headers: Record<string, string> }) => {
            const auth = req.headers['authorization'];
            if (auth) proxyReq.setHeader('Authorization', auth);
          });
        },
      },
      '/ws': {
        target: 'ws://localhost:3001',
        ws: true,
        changeOrigin: true,
      },
    },
  },
  publicDir: 'public',
});

