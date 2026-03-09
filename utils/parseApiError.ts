/**
 * Parse FastAPI-style error response (detail field).
 * Used for 422 Unprocessable Entity and other validation errors.
 */
export function parseDetail(detail: unknown): string | null {
  if (detail == null) return null;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail) && detail.length)
    return detail.map((d: { msg?: string }) => d?.msg ?? JSON.stringify(d)).join('. ');
  return String(detail);
}

export function getApiErrorMessage(data: {
  error?: string;
  errmsg?: string;
  detail?: unknown;
}, fallback: string): string {
  return (data.error || data.errmsg || parseDetail(data.detail) || fallback) as string;
}
