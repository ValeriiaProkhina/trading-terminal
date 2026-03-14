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

  const res = await fetch(targetUrl, {
    method: request.method,
    headers: request.headers,
  });

  // Cloudflare passes through WebSocket upgrade responses
  return res;
};
