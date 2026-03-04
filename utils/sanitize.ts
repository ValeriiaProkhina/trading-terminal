/**
 * Sanitize user text input before sending to the API.
 * — Strips HTML tags (prevents stored XSS if backend reflects unsanitized)
 * — Removes ASCII control characters (except newline/tab)
 * — Trims leading/trailing whitespace
 */
export function sanitizeText(value: string): string {
  return value
    .replace(/<[^>]*>/g, '')           // strip HTML tags
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '') // strip control chars (keep \n \t \r)
    .trim();
}
