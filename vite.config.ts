import { defineConfig, loadEnv } from 'vite';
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

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const backendUrl = env.BACKEND_URL || 'http://localhost:3001';
  console.log('[vite.config] proxy target:', backendUrl);

  return {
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
        target: backendUrl,
        changeOrigin: true,
        secure: false,
        rewrite: (path: string) => path.replace(/^\/api/, ''),
      },
      '/ws': {
        target: backendUrl.replace(/^http/, 'ws'),
        ws: true,
        changeOrigin: true,
      },
    },
  },
  publicDir: 'public',
  };
});

