export const onRequest = async (context: {
  request: Request;
  env: { BACKEND_URL?: string };
  params: Record<string, string | undefined>;
}) => {
  const { request, env, params } = context;

  const backend = env.BACKEND_URL;
  if (!backend) {
    return new Response("BACKEND_URL not configured", { status: 500 });
  }

  const backendWs = backend.replace(/^http/, "ws");

  const url = new URL(request.url);
  const path = params.path || "";

  const target = `${backendWs}/ws${path ? `/${path}` : ""}${url.search}`;

  return fetch(target, {
    method: request.method,
    headers: request.headers
  });
};
