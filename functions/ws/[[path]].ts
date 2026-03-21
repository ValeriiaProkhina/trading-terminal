export const onRequest = async (context: {
  request: Request;
  env: { BACKEND_URL?: string; BACKEND_HOST?: string };
  params: Record<string, string | undefined>;
}) => {
  const { request, env, params } = context;

  const backend = env.BACKEND_URL;
  if (!backend) {
    return new Response("BACKEND_URL not configured", { status: 500 });
  }

  const backendWs = backend.replace(/^http/, "ws");

  const url = new URL(request.url);
  const rawPath = params.path;
  const path = Array.isArray(rawPath) ? rawPath.join('/') : (rawPath ?? '');

  const target = `${backendWs}/ws${path ? `/${path}` : ''}${url.search}`;

  const headers = new Headers(request.headers);
  // BACKEND_HOST allows proxying to a raw IP by providing the correct Host header
  headers.set("Host", env.BACKEND_HOST || new URL(target).host);

  return fetch(target, {
    method: request.method,
    headers
  });
};
