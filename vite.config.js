import { defineConfig } from 'vite';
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
export default defineConfig({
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
                target: 'http://localhost:3001',
                changeOrigin: true,
                secure: false,
                // Критично: пробрасываем Authorization для /api/bars (коэффициенты пользователя)
                configure: function (proxy) {
                    var p = proxy;
                    p.on('proxyReq', function (proxyReq, req) {
                        var auth = req.headers['authorization'];
                        if (auth)
                            proxyReq.setHeader('Authorization', auth);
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
