import { Coins } from 'lucide-react';

/** Static logos under `public/icons/payment-methods/` (no CDN, no runtime fetch). */
const PAYMENT_METHOD_ICONS_BASE = '/icons/payment-methods';

function normalizeCurrency(currency: string): string {
  return currency?.trim().toUpperCase() || '';
}

/** Maps API wallet currency label → asset filename. Return null → generic fallback icon. */
function resolvePaymentMethodIconFile(currency: string): string | null {
  switch (normalizeCurrency(currency)) {
    case 'VISA':
      return 'visa.svg';
    case 'MASTERCARD':
      return 'mastercard.svg';
    case 'AMERICAN EXPRESS':
    case 'AMEX':
      return 'americanexpress.svg';
    case 'DISCOVER':
      return 'discover.svg';
    case 'USDT':
    case 'TETHER':
      return 'tether.svg';
    case 'BTC':
    case 'BITCOIN':
      return 'bitcoin.svg';
    case 'ETH':
    case 'ETHEREUM':
      return 'ethereum.svg';
    default:
      return null;
  }
}

function PaymentMethodLogo({ file }: { file: string }) {
  return (
    <img
      src={`${PAYMENT_METHOD_ICONS_BASE}/${file}`}
      alt=""
      className="tt-deposit-payment-img"
      decoding="async"
      draggable={false}
    />
  );
}

export function DepositPaymentMethodIcon({ currency }: { currency: string }) {
  const file = resolvePaymentMethodIconFile(currency);
  if (file) {
    return <PaymentMethodLogo file={file} />;
  }
  return <Coins className="tt-deposit-payment-fallback" strokeWidth={1.75} aria-hidden="true" />;
}
