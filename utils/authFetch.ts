import { getServerUrl } from '../config';

/**
 * Authenticated fetch wrapper.
 * Reads token from localStorage, prepends serverUrl, and adds Authorization header.
 * Returns null if no token is found (user not logged in).
 */
export async function authFetch(
  path: string,
  options?: RequestInit,
): Promise<Response | null> {
  const token = localStorage.getItem('auth_token');

  if (!token) return null;

  const serverUrl = getServerUrl();
  const method = (options?.method ?? 'GET').toUpperCase();

  const headers: Record<string, string> = {
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`,
  };

  // Only add Content-Type when the request has a body (POST/PUT/PATCH).
  // Adding it to GET requests turns them into non-simple CORS requests and
  // can trigger preflight failures on restrictive backends.
  if (method !== 'GET' && method !== 'HEAD' && method !== 'DELETE') {
    headers['Content-Type'] = 'application/json';
  }

  // Merge caller headers (overrides defaults)
  if (options?.headers) {
    Object.assign(headers, options.headers as Record<string, string>);
  }

  return fetch(`${serverUrl}${path}`, {
    ...options,
    headers,
  });
}
