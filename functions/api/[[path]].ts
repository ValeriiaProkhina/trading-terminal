/**
 * Cloudflare Pages Function: proxy /api/* to backend.
 * Env: BACKEND_URL (e.g. http://195.211.96.72) — set in Cloudflare Pages dashboard.
 */
export const onRequest = async (context: {
  request: Request;
  env: { BACKEND_URL?: string };
  params: Record<string, string | undefined>;
}) => {
  const { request, env } = context;
  const backendUrl = env.BACKEND_URL?.trim?.();
  if (!backendUrl) {
    return new Response(JSON.stringify({ error: 'BACKEND_URL not configured' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const url = new URL(request.url);
  const path = (context.params.path as string) || '';
  const target = `${backendUrl.replace(/\/+$/, '')}/api${path ? `/${path}` : ''}${url.search}`;

  const headers = new Headers(request.headers);
  headers.delete('cf-connecting-ip');
  headers.delete('cf-ray');
  headers.delete('host');
  const targetHost = new URL(target).host;
  headers.set('Host', targetHost);

  const proxyRequest = new Request(target, {
    method: request.method,
    headers,
    body: request.body,
    redirect: 'manual',
  });

  return fetch(proxyRequest);
};
