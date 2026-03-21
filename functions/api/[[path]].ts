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

  const url = new URL(request.url);
  const rawPath = params.path;
  const path = Array.isArray(rawPath) ? rawPath.join('/') : (rawPath ?? '');

  const target = `${backend.replace(/\/+$/, "")}/api/${path}${url.search}`;

  const headers = new Headers(request.headers);
  headers.delete("host");
  // BACKEND_HOST allows proxying to a raw IP by providing the correct Host header
  headers.set("Host", env.BACKEND_HOST || new URL(target).host);

  const proxyRequest = new Request(target, {
    method: request.method,
    headers,
    body: request.body
  });

  return fetch(proxyRequest);
};
