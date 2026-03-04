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
  const headers: Record<string, string> = {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };

  // Merge caller headers (overrides defaults)
  if (options?.headers) {
    const incoming = options.headers as Record<string, string>;
    Object.assign(headers, incoming);
  }

  return fetch(`${serverUrl}${path}`, {
    ...options,
    headers,
  });
}
