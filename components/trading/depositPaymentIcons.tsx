import { Coins } from 'lucide-react';

const PAYMENT_METHOD_ICONS_BASE = '/icons/payment-methods';

const AMEX_ICON_FILE = 'American_Express_logo_(2018).svg';

/** Marks with full-bleed color or extreme aspect ratio: keep inside rounded icon well. */
const PAYMENT_IMG_WELL_CONTAINED_FILES = new Set([
  AMEX_ICON_FILE,
  'Tether_Logo.svg',
  'Bitcoin_logo.svg',
]);

function normalizeCurrency(currency: string): string {
  return currency?.trim().toUpperCase() || '';
}

function resolvePaymentMethodIconFile(currency: string): string | null {
  switch (normalizeCurrency(currency)) {
    case 'VISA':
      return 'visa.svg';
    case 'MASTERCARD':
      return 'mastercard.svg';
    case 'AMERICAN EXPRESS':
    case 'AMEX':
      return AMEX_ICON_FILE;
    case 'DISCOVER':
      return 'discover.svg';
    case 'USDT':
    case 'TETHER':
      return 'Tether_Logo.svg';
    case 'BTC':
    case 'BITCOIN':
      return 'Bitcoin_logo.svg';
    case 'ETH':
    case 'ETHEREUM':
      return 'icons8-ethereum.svg';
    default:
      return null;
  }
}

export function DepositPaymentMethodIcon({ currency }: { currency: string }) {
  const file = resolvePaymentMethodIconFile(currency);
  if (file) {
    const src = `${PAYMENT_METHOD_ICONS_BASE}/${encodeURIComponent(file)}`;
    const needsWellContain = PAYMENT_IMG_WELL_CONTAINED_FILES.has(file);
    return (
      <img
        src={src}
        alt=""
        className={
          needsWellContain
            ? 'tt-deposit-payment-img tt-deposit-payment-img--well-contained'
            : 'tt-deposit-payment-img'
        }
        decoding="async"
        draggable={false}
        loading="lazy"
      />
    );
  }
  return <Coins className="tt-deposit-payment-fallback" strokeWidth={1.75} aria-hidden="true" />;
}
