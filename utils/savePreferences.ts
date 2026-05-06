import { authFetch } from './authFetch';

/**
 * Persist UI preferences (language / theme) to the server.
 * Resolves when the request finishes (ok or error); skips silently when not logged in.
 */
export function savePreferencesToServer(
  prefs: { preferred_language?: string; preferred_theme?: string },
): Promise<void> {
  const req = authFetch('/api/auth/me', {
    method: 'POST',
    body: JSON.stringify(prefs),
  });
  if (!req) return Promise.resolve();
  return req.then(() => undefined).catch(() => undefined);
}
