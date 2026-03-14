/**
 * Cloudflare Pages Function: proxy WebSocket /ws to backend.
 * Env: BACKEND_URL (e.g. http://195.211.96.72)
 * Client connects to wss://your-site.pages.dev/ws — we forward to backend's /ws.
 */
export const onRequest = async (
  context: { request: Request; env: { BACKEND_URL?: string } }
) => {
  const { request, env } = context;
  const backendUrl = (env.BACKEND_URL || 'http://195.211.96.72').replace(/\/+$/, '');
  const backendWs = backendUrl.replace(/^http/, 'ws');
  const url = new URL(request.url);
  const targetUrl = `${backendWs}/ws${url.search}`;

  const headers = new Headers(request.headers);
  headers.set('Host', new URL(targetUrl).host);

  const res = await fetch(targetUrl, {
    method: request.method,
    headers,
  });

  // Cloudflare passes through WebSocket upgrade responses
  return res;
};
