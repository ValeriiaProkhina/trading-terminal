import { authFetch } from './authFetch';

/**
 * Fire-and-forget: persist UI preferences (language / theme) to the server.
 * Skips silently when the user is not logged in.
 */
export function savePreferencesToServer(
  prefs: { preferred_language?: string; preferred_theme?: string },
): void {
  authFetch('/api/auth/me', {
    method: 'POST',
    body: JSON.stringify(prefs),
  }).catch(() => {});
}
