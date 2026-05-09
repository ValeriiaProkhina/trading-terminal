import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
var PROXY_NOTICE = [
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
export default defineConfig(function (_a) {
    var mode = _a.mode;
    var env = loadEnv(mode, process.cwd(), '');
    var backendUrl = env.BACKEND_URL || 'http://localhost:3001';
    console.log('[vite.config] proxy target:', backendUrl);
    return {
        optimizeDeps: {
            include: ['lucide-react'],
        },
        plugins: [
            react(),
            {
                name: 'birga-proxy-notice',
                closeBundle: function () {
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
