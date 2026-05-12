/** Normalize commas to dots while typing */
export function normalizeQuantityTyping(raw: string): string {
  return raw.replace(/,/g, '.');
}

/** Allow digits and at most one decimal point */
export const QUANTITY_INPUT_DECIMAL_REGEX = /^\d*\.?\d*$/;

/**
 * Keep only digits and a single decimal separator (already comma→dot).
 */
export function sanitizeQuantityInput(raw: string): string {
  let s = normalizeQuantityTyping(raw);
  s = s.replace(/[^\d.]/g, '');
  const dot = s.indexOf('.');
  if (dot !== -1) {
    s = s.slice(0, dot + 1) + s.slice(dot + 1).replace(/\./g, '');
  }
  return s;
}

export function decimalPlacesFromMinQuantity(minQty: number): number {
  if (!Number.isFinite(minQty) || minQty <= 0) return 8;
  const s = String(minQty);
  const lower = s.toLowerCase();
  if (lower.includes('e-')) {
    const m = lower.match(/e-(\d+)/);
    return m ? parseInt(m[1], 10) : 8;
  }
  const dot = s.indexOf('.');
  if (dot === -1) return 0;
  return s.length - dot - 1;
}

export function roundToQuantityDecimals(value: number, decimals: number): number {
  if (!Number.isFinite(value)) return NaN;
  const f = 10 ** decimals;
  return Math.round((value + Number.EPSILON * Math.sign(value || 1)) * f) / f;
}

export function formatQuantityStringFromNumber(n: number, decimals: number): string {
  if (!Number.isFinite(n)) return '';
  const rounded = roundToQuantityDecimals(n, decimals);
  return String(parseFloat(rounded.toFixed(decimals)));
}

/** Step for +/- buttons = backend min_quantity */
export function quantityStep(minQty: number): number {
  return Number.isFinite(minQty) && minQty > 0 ? minQty : 1;
}

export function clampQuantityOnBlur(raw: string, minQty: number, maxQty: number, decimals: number): string {
  const normalized = sanitizeQuantityInput(normalizeQuantityTyping(raw));
  let n = parseFloat(normalized);
  if (!Number.isFinite(n) || normalized === '' || normalized === '.') {
    n = minQty;
  }
  if (n < minQty) n = minQty;
  if (Number.isFinite(maxQty) && n > maxQty) n = maxQty;
  return formatQuantityStringFromNumber(n, decimals);
}

export function applyQuantityStepChange(
  currentStr: string,
  deltaSteps: number,
  minQty: number,
  maxQty: number,
): string {
  const decimals = decimalPlacesFromMinQuantity(minQty);
  const step = quantityStep(minQty);
  let n = parseFloat(sanitizeQuantityInput(normalizeQuantityTyping(currentStr)));
  if (!Number.isFinite(n)) n = minQty;
  let next = n + deltaSteps * step;
  next = roundToQuantityDecimals(next, decimals);
  next = Math.max(minQty, Math.min(maxQty, next));
  return formatQuantityStringFromNumber(next, decimals);
}

/** Parse for API payloads — NaN if invalid */
export function quantityStringToFloat(s: string): number {
  const n = parseFloat(sanitizeQuantityInput(normalizeQuantityTyping(s)));
  return Number.isFinite(n) ? n : NaN;
}

/** Parse for live notional / margin math while typing */
export function quantityStringToFloatForCalc(s: string): number {
  const normalized = sanitizeQuantityInput(normalizeQuantityTyping(s));
  if (normalized === '' || normalized === '.') return 0;
  const n = parseFloat(normalized);
  return Number.isFinite(n) ? n : 0;
}

export function floorQuantityToStep(maxAffordableUnits: number, step: number, decimals: number, minQty: number): number {
  if (!Number.isFinite(maxAffordableUnits) || maxAffordableUnits < minQty) return minQty;
  const steps = Math.floor((maxAffordableUnits + 1e-12) / step);
  let q = steps * step;
  q = roundToQuantityDecimals(q, decimals);
  return Math.max(minQty, Math.min(maxAffordableUnits, q));
}

/** Portfolio / order list: integers plain; fractions up to 8 significant digits */
export function formatQuantityDisplay(qty: number | string | null | undefined): string {
  const n = Number(qty);
  if (!Number.isFinite(n)) return '—';
  return n % 1 === 0 ? n.toFixed(0) : parseFloat(n.toPrecision(8)).toString();
}
