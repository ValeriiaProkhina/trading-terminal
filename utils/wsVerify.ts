/**
 * HMAC-SHA256 verification for WebSocket messages.
 * Uses the Web Crypto API (available in all modern browsers).
 */

let sessionKey: CryptoKey | null = null;

const MAX_AGE_MS = 30_000; // reject messages older than 30 seconds

/** Hex string → Uint8Array */
function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.substring(i, i + 2), 16);
  }
  return bytes;
}

/** Uint8Array → hex string */
function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Import hex session key for HMAC use. */
export async function setSessionKey(keyHex: string): Promise<void> {
  const keyData = hexToBytes(keyHex);
  sessionKey = await crypto.subtle.importKey(
    "raw",
    keyData.buffer as ArrayBuffer,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
}

/** Clear session key (on disconnect). */
export function clearSessionKey(): void {
  sessionKey = null;
}

/** Whether a session key has been set. */
export function hasSessionKey(): boolean {
  return sessionKey !== null;
}

export interface VerifyResult {
  valid: boolean;
  payload: Record<string, unknown> | null;
}

/**
 * Verify an incoming signed WS message.
 *
 * Expected shape: { payload: {...}, _ts: number, _sig: string }
 * Returns the unwrapped payload if valid, null otherwise.
 */
export async function verifyMessage(
  data: Record<string, unknown>,
): Promise<VerifyResult> {
  // session_init is always accepted (it carries the key itself)
  if (data.type === "session_init") {
    return { valid: true, payload: data as Record<string, unknown> };
  }

  // If we don't have a key yet, accept unsigned messages (graceful degradation)
  if (!sessionKey) {
    // Legacy unsigned message — pass through
    return { valid: true, payload: data as Record<string, unknown> };
  }

  const sig = data._sig;
  const ts = data._ts;
  const payload = data.payload;

  if (typeof sig !== "string" || typeof ts !== "number" || !payload) {
    // Missing signature fields — reject
    return { valid: false, payload: null };
  }

  // Timestamp freshness check
  const now = Date.now();
  if (Math.abs(now - ts) > MAX_AGE_MS) {
    if (import.meta.env.DEV)
      console.warn("[WS] Message rejected: timestamp too old", {
        ts,
        now,
        diff: now - ts,
      });
    return { valid: false, payload: null };
  }

  // Recompute HMAC — must match Python's json.dumps(separators=(",",":"), sort_keys=True)
  const canonicalCorrect =
    jsonCanonical(payload as Record<string, unknown>) + String(ts);

  const encoder = new TextEncoder();
  const sigBytes = await crypto.subtle.sign(
    "HMAC",
    sessionKey,
    encoder.encode(canonicalCorrect),
  );
  const expectedSig = bytesToHex(new Uint8Array(sigBytes));

  if (expectedSig !== sig) {
    if (import.meta.env.DEV)
      console.warn("[WS] Message rejected: invalid signature");
    return { valid: false, payload: null };
  }

  return { valid: true, payload: payload as Record<string, unknown> };
}

/**
 * Produce JSON matching Python's json.dumps(separators=(",",":"), sort_keys=True).
 * This is compact JSON with sorted keys at every level.
 */
function jsonCanonical(obj: unknown): string {
  if (obj === null || obj === undefined) return "null";
  if (typeof obj === "boolean") return obj ? "true" : "false";
  if (typeof obj === "number") {
    // Match Python's number formatting
    if (Number.isInteger(obj)) return String(obj);
    return String(obj);
  }
  if (typeof obj === "string") return JSON.stringify(obj);
  if (Array.isArray(obj)) {
    return "[" + obj.map((item) => jsonCanonical(item)).join(",") + "]";
  }
  if (typeof obj === "object") {
    const keys = Object.keys(obj as Record<string, unknown>).sort();
    const pairs = keys.map(
      (k) =>
        JSON.stringify(k) +
        ":" +
        jsonCanonical((obj as Record<string, unknown>)[k]),
    );
    return "{" + pairs.join(",") + "}";
  }
  return String(obj);
}
