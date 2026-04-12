/**
 * Public auth HTTP helpers (no Bearer). Used by Register modal and Open Account lead form.
 *
 * Dev: Vite proxies `/api` → BACKEND_URL (see vite.config.ts). Requests use same-origin
 * paths when VITE_BACKEND_URL is unset (no CORS).
 *
 * Backend (актуально): POST /api/v1/auth/verify-code → { valid: boolean } (inviter опционально);
 * POST /api/v1/auth/register → { success, access_token, token_type?, user, message? }.
 * Старый префикс без v1: VITE_PUBLIC_AUTH_PREFIX=/api/auth
 */
import { getServerUrl } from '../config';
import { getApiErrorMessage } from './parseApiError';
import { sanitizeText } from './sanitize';

/** Инвайт-код: минимум для verify, максимум длины ввода. */
export const INVITE_CODE_MIN_LENGTH = 4;
export const INVITE_CODE_MAX_LENGTH = 20;

/** Читает реферальный код из URL (?ref=CODE или ?invite=CODE) */
export function getRefFromUrl(): string {
  if (typeof window === 'undefined') return '';
  const q = new URLSearchParams(window.location.search);
  const ref = q.get('ref') || q.get('invite') || '';
  return ref.trim().slice(0, INVITE_CODE_MAX_LENGTH);
}

function getAuthPrefix(): string {
  const raw =
    typeof import.meta !== 'undefined' &&
    (import.meta.env as Record<string, string | undefined>).VITE_PUBLIC_AUTH_PREFIX;
  const trimmed = typeof raw === 'string' ? raw.trim().replace(/\/+$/, '') : '';
  return trimmed || '/api/v1/auth';
}

function authUrl(path: 'verify-code' | 'register' | 'forgot-password' | 'reset-password'): string {
  const base = getServerUrl();
  const prefix = getAuthPrefix();
  return `${base}${prefix}/${path}`;
}

/** POST verify-code — body { invitation_code } */
export async function postVerifyInvitationCode(
  rawCode: string,
): Promise<
  { valid: true; inviter?: unknown } | { valid: false; message: string }
> {
  const invitation_code = sanitizeText(rawCode);
  if (!invitation_code) {
    return { valid: false, message: '' };
  }
  try {
    const response = await fetch(authUrl('verify-code'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ invitation_code }),
    });
    const data = (await response.json().catch(() => ({}))) as {
      valid?: boolean | string | number;
      inviter?: unknown;
      error?: string;
      errmsg?: string;
      detail?: unknown;
    };
    if (response.ok && data.valid) {
      return { valid: true, inviter: data.inviter };
    }
    return {
      valid: false,
      message: getApiErrorMessage(data, 'Invalid invitation code'),
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Network error';
    return { valid: false, message: msg };
  }
}

export type PostRegisterParams = {
  username: string;
  email: string;
  password: string;
  invitation_code: string;
};

/** POST register — mirrors Register.tsx payload (+ optional site_id from env). */
export async function postRegister(
  params: PostRegisterParams,
): Promise<
  | { ok: true; access_token: string; user: unknown }
  | { ok: false; message: string; status: number }
> {
  const body: Record<string, unknown> = {
    username: sanitizeText(params.username),
    email: sanitizeText(params.email),
    password: params.password,
    invitation_code: sanitizeText(params.invitation_code),
  };
  const siteId =
    typeof import.meta !== 'undefined' &&
    (import.meta.env as Record<string, string | undefined>).VITE_SITE_ID;
  if (siteId !== undefined && siteId !== '' && siteId != null) {
    const id = parseInt(String(siteId), 10);
    if (!Number.isNaN(id)) body.site_id = id;
  }

  try {
    const response = await fetch(authUrl('register'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = (await response.json().catch(() => ({}))) as {
      success?: boolean;
      access_token?: string;
      user?: unknown;
      error?: string;
      errmsg?: string;
      detail?: unknown;
    };
    if (response.ok && data.success && data.access_token) {
      return {
        ok: true,
        access_token: data.access_token,
        user: data.user ?? {},
      };
    }
    return {
      ok: false,
      message: getApiErrorMessage(data, 'Registration failed'),
      status: response.status,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Network error';
    return { ok: false, message: msg, status: 0 };
  }
}

/** POST forgot-password — body { email }. Backend: { success: true } | { detail?, message?, error? } */
export async function postForgotPassword(
  rawEmail: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const email = sanitizeText(rawEmail);
  try {
    const response = await fetch(authUrl('forgot-password'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = (await response.json().catch(() => ({}))) as {
      success?: boolean;
      detail?: unknown;
      message?: string;
      error?: string;
      errmsg?: string;
    };
    if (response.ok && data.success === true) {
      return { ok: true };
    }
    return { ok: false, message: getApiErrorMessage(data, 'Failed to send reset code') };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Network error';
    return { ok: false, message: msg };
  }
}

/** POST reset-password — body { email, code, password }. Backend: { success: true } | { detail?, message?, error? } */
export async function postResetPassword(
  email: string,
  code: string,
  password: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  try {
    const response = await fetch(authUrl('reset-password'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: sanitizeText(email), code: sanitizeText(code), new_password: password }),
    });
    const data = (await response.json().catch(() => ({}))) as {
      success?: boolean;
      detail?: unknown;
      message?: string;
      error?: string;
      errmsg?: string;
    };
    if (response.ok && data.success === true) {
      return { ok: true };
    }
    return { ok: false, message: getApiErrorMessage(data, 'Failed to reset password') };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Network error';
    return { ok: false, message: msg };
  }
}

export function deriveUsernameFromEmail(rawEmail: string): string {
  const email = sanitizeText(rawEmail).toLowerCase();
  const at = email.indexOf('@');
  if (at <= 0) return '';
  let local = email.slice(0, at).replace(/[^a-z0-9_]/g, '');
  if (local.length >= 3) return local.slice(0, 30);
  if (local.length > 0) {
    return `${local}${'x'.repeat(3 - local.length)}`.slice(0, 30);
  }
  const fallback = email
    .slice(at + 1)
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 8);
  return `user_${fallback || 'acct'}`.slice(0, 30);
}
