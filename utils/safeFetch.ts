/**
 * Fetch wrapper with AbortController timeout.
 * Prevents requests from hanging indefinitely.
 */
const DEFAULT_TIMEOUT = 15_000; // 15 seconds

export function safeFetch(
  input: RequestInfo | URL,
  init?: RequestInit & { timeout?: number },
): Promise<Response> {
  const { timeout = DEFAULT_TIMEOUT, signal: externalSignal, ...rest } = init ?? {};

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  // If caller passed their own signal, abort ours when theirs fires
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', () => controller.abort(), { once: true });
    }
  }

  return fetch(input, { ...rest, signal: controller.signal }).finally(() =>
    clearTimeout(timer),
  );
}
