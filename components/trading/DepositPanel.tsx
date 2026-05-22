import React, { useState, useEffect, useMemo } from 'react';
import {
  Wallet,
  Copy,
  Check,
  AlertCircle,
  Clock,
  CheckCircle,
  XCircle,
  ArrowRight,
  History,
  DollarSign,
  CreditCard,
} from 'lucide-react';
import { Language } from '../../App';
import { translations } from '../../translations';
import { getServerUrl } from '../../config';
import { toast } from 'sonner';
import { DepositPaymentMethodIcon } from './depositPaymentIcons';

/** Negative ids for card rails (Visa, Mastercard, AmEx, Discover) — deposit blocked (US residents only in copy). */
const CARD_WALLET_IDS = { VISA: -1, MASTERCARD: -2, AMEX: -3, DISCOVER: -4 } as const;
const isCardWalletId = (id: number) => id < 0;

interface CryptoWallet {
  id: number;
  currency: string;
  network: string;
  address: string;
  qr_code_url?: string;
  min_deposit?: number;
}

/** High-level pool: bank / wire labels (non-crypto rails). Extend when API adds methods. */
const isBankLikeWallet = (w: CryptoWallet) => {
  const s = `${w.currency} ${w.network}`.toLowerCase();
  return /\b(bank|wire|sepa|swift|ach|transfer|iban)\b/.test(s);
};

type DepositCategoryId = 'cards' | 'crypto' | 'bank' | 'other';

const QUICK_DEPOSIT_AMOUNTS = [100, 250, 500, 1000] as const;

const depositCategoryGlyph = (id: DepositCategoryId) => {
  switch (id) {
    case 'cards':
      return null;
    case 'crypto':
      return '₿';
    case 'bank':
      return '🏦';
    case 'other':
      return '⋯';
    default:
      return '💰';
  }
};

interface DepositRequest {
  id: number;
  amount: number;
  currency: string;
  crypto_wallet_id?: number;
  wallet_address?: string;
  wallet_currency?: string;
  wallet_network?: string;
  wallet_qr_code?: string;
  payment_proof?: string;
  status: 'pending' | 'paid' | 'confirmed' | 'rejected' | 'cancelled';
  admin_notes?: string;
  processed_at?: string;
  paid_at?: string;
  created_at: string;
}

interface DepositPanelProps {
  language: Language;
  token: string;
  /** When set, sidebar controls create vs history (hides internal tabs). */
  depositProfileSection?: 'deposit' | 'deposit-history';
}

export const DepositPanel: React.FC<DepositPanelProps> = ({ language, token, depositProfileSection }) => {
  const t = translations[language]?.trading?.deposit || translations['en']?.trading?.deposit || {};
  const tStr = t as Record<string, string | undefined>;

  const [activeView, setActiveView] = useState<'create' | 'history'>('create');
  const [wallets, setWallets] = useState<CryptoWallet[]>([]);
  const [deposits, setDeposits] = useState<DepositRequest[]>([]);
  const [loadingWallets, setLoadingWallets] = useState(true);
  const [loadingDeposits, setLoadingDeposits] = useState(false);
  const [creatingDeposit, setCreatingDeposit] = useState(false);
  const [confirmingPayment, setConfirmingPayment] = useState<number | null>(null);

  // Form state
  const [amount, setAmount] = useState<string>('');
  const [selectedWallet, setSelectedWallet] = useState<number | null>(null);
  const [createdDeposit, setCreatedDeposit] = useState<DepositRequest | null>(null);
  const [transactionHash, setTransactionHash] = useState<string>('');
  const [copiedAddress, setCopiedAddress] = useState<string | null>(null);
  const [redirectingToCardPayment, setRedirectingToCardPayment] = useState(false);
  const [cardBlockedScreen, setCardBlockedScreen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<DepositCategoryId | null>(null);

  const categoryDefs = useMemo(() => {
    const cardWallets = wallets.filter((w) => isCardWalletId(w.id));
    const nonCard = wallets.filter((w) => !isCardWalletId(w.id));
    const bankWallets = nonCard.filter(isBankLikeWallet);
    const cryptoWallets = nonCard.filter((w) => !isBankLikeWallet(w));
    const otherWallets: CryptoWallet[] = [];

    const all: Array<{ id: DepositCategoryId; label: string; items: CryptoWallet[] }> = [
      { id: 'cards', label: tStr.depositCategoryCards ?? 'Cards', items: cardWallets },
      { id: 'crypto', label: tStr.depositCategoryCrypto ?? 'Crypto', items: cryptoWallets },
      { id: 'bank', label: tStr.depositCategoryBank ?? 'Bank Transfer', items: bankWallets },
      { id: 'other', label: tStr.depositCategoryOther ?? 'Other', items: otherWallets },
    ];
    return all.filter((c) => c.items.length > 0);
  }, [wallets, language]);

  const visibleWallets = useMemo(() => {
    const def = categoryDefs.find((c) => c.id === selectedCategory);
    return def?.items ?? [];
  }, [categoryDefs, selectedCategory]);

  useEffect(() => {
    loadWallets();
    if (token) {
      loadDeposits();
    }
  }, [token]);

  const loadWallets = async () => {
    try {
      setLoadingWallets(true);
      const serverUrl = getServerUrl();
      const apiUrl = serverUrl ? `${serverUrl}/api/crypto-wallets` : '/api/crypto-wallets';
      const token = localStorage.getItem('auth_token');
      const response = await fetch(apiUrl, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      });

      if (!response.ok) {
        throw new Error(`Failed to load wallets: ${response.statusText}`);
      }

      const data = await response.json();
      const cryptoWallets = data.wallets || [];
      const cardLabel = t.cardPayment || 'Card';
      const cardOptions: CryptoWallet[] = [
        { id: CARD_WALLET_IDS.VISA, currency: 'Visa', network: cardLabel, address: '' },
        { id: CARD_WALLET_IDS.MASTERCARD, currency: 'Mastercard', network: cardLabel, address: '' },
        { id: CARD_WALLET_IDS.AMEX, currency: 'American Express', network: cardLabel, address: '' },
        { id: CARD_WALLET_IDS.DISCOVER, currency: 'Discover', network: cardLabel, address: '' }
      ];
      setWallets([...cardOptions, ...cryptoWallets]);
    } catch (error) {
      if (import.meta.env.DEV) console.error('Error loading wallets:', error);
      toast.error(t.errorLoadingWallets || 'Failed to load wallets');
      setWallets([]);
    } finally {
      setLoadingWallets(false);
    }
  };

  useEffect(() => {
    if (categoryDefs.length === 0) return;
    if (selectedCategory === null || !categoryDefs.some((c) => c.id === selectedCategory)) {
      setSelectedCategory(categoryDefs[0].id);
    }
  }, [categoryDefs, selectedCategory]);

  useEffect(() => {
    if (visibleWallets.length === 0) return;
    if (selectedWallet === null || !visibleWallets.some((w) => w.id === selectedWallet)) {
      setSelectedWallet(visibleWallets[0].id);
    }
  }, [visibleWallets, selectedWallet]);

  const loadDeposits = async () => {
    if (!token) return;

    try {
      setLoadingDeposits(true);
      const serverUrl = getServerUrl();
      const apiUrl = serverUrl ? `${serverUrl}/api/deposit-requests` : '/api/deposit-requests';
      const response = await fetch(apiUrl, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to load deposits: ${response.statusText}`);
      }

      const data = await response.json();
      setDeposits(data.requests || []);
    } catch (error) {
      if (import.meta.env.DEV) console.error('Error loading deposits:', error);
      toast.error(t.errorLoadingDeposits || 'Failed to load deposit history');
    } finally {
      setLoadingDeposits(false);
    }
  };

  const createDeposit = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast.error(t.enterValidAmount || 'Please enter a valid amount');
      return;
    }
    if (selectedWallet !== null && isCardWalletId(selectedWallet)) {
      setRedirectingToCardPayment(true);
      const delayMs = 5000 + Math.random() * 15000; // 5–20s simulated redirect
      setTimeout(() => {
        setRedirectingToCardPayment(false);
        setCardBlockedScreen(true);
      }, delayMs);
      return;
    }

    try {
      setCreatingDeposit(true);
      const serverUrl = getServerUrl();
      const apiUrl = serverUrl ? `${serverUrl}/api/deposit-requests` : '/api/deposit-requests';
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          amount: parseFloat(amount),
          currency: 'USD',
          crypto_wallet_id: selectedWallet
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create deposit request');
      }

      setCreatedDeposit(data.request);
      toast.success(t.depositCreated || 'Deposit request created successfully!');
      loadDeposits(); // Reload history
    } catch (error: any) {
      if (import.meta.env.DEV) console.error('Error creating deposit:', error);
      toast.error(error.message || (t.errorCreatingDeposit || 'Failed to create deposit'));
    } finally {
      setCreatingDeposit(false);
    }
  };

  const confirmPayment = async (depositId: number) => {
    try {
      setConfirmingPayment(depositId);
      const serverUrl = getServerUrl();
      const apiUrl = serverUrl ? `${serverUrl}/api/deposit-requests/${depositId}/confirm-payment` : `/api/deposit-requests/${depositId}/confirm-payment`;
      const response = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          payment_proof: transactionHash || undefined
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to confirm payment');
      }

      toast.success(t.paymentConfirmed || 'Payment confirmed! Waiting for admin verification.');
      setCreatedDeposit(null);
      setAmount('');
      setTransactionHash('');
      loadDeposits();
    } catch (error: any) {
      if (import.meta.env.DEV) console.error('Error confirming payment:', error);
      toast.error(error.message || (t.errorConfirmingPayment || 'Failed to confirm payment'));
    } finally {
      setConfirmingPayment(null);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedAddress(text);
      toast.success(t.addressCopied || 'Address copied to clipboard!');
      setTimeout(() => setCopiedAddress(null), 2000);
    });
  };

  const depositViewFromProfile =
    depositProfileSection === 'deposit-history' ? 'history' : 'create';

  const showDepositCreate =
    depositProfileSection === undefined ? activeView === 'create' : depositViewFromProfile === 'create';
  const showDepositHistory =
    depositProfileSection === undefined ? activeView === 'history' : depositViewFromProfile === 'history';
  const showDepositTabs = depositProfileSection === undefined;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <span className="tt-deposit-status tt-deposit-status--pending">
            <Clock className="w-3 h-3" />
            <span>{t.statusPending || 'Pending'}</span>
          </span>
        );
      case 'paid':
        return (
          <span className="tt-deposit-status tt-deposit-status--paid">
            <Clock className="w-3 h-3" />
            <span>{t.statusPaid || 'Verifying'}</span>
          </span>
        );
      case 'confirmed':
        return (
          <span className="tt-deposit-status tt-deposit-status--confirmed">
            <CheckCircle className="w-3 h-3" />
            <span>{t.statusConfirmed || 'Confirmed'}</span>
          </span>
        );
      case 'rejected':
        return (
          <span className="tt-deposit-status tt-deposit-status--rejected">
            <XCircle className="w-3 h-3" />
            <span>{t.statusRejected || 'Rejected'}</span>
          </span>
        );
      case 'cancelled':
        return (
          <span className="tt-deposit-status tt-deposit-status--cancelled">
            <XCircle className="w-3 h-3" />
            <span>{t.statusCancelled || 'Cancelled'}</span>
          </span>
        );
      default:
        return <span className="tt-deposit-status-fallback">{status}</span>;
    }
  };

  return (
    <div className="tt-deposit-root">
      {/* View Tabs */}
      {showDepositTabs && (
        <div className="tt-deposit-view-tabs">
          <button
            onClick={() => setActiveView('create')}
            type="button"
            className={`tt-deposit-tab ${activeView === 'create' ? 'tt-deposit-tab--active-create' : 'tt-deposit-tab--inactive'}`}
          >
            <DollarSign className="w-4 h-4" />
            <span>{t.createDeposit || 'New Deposit'}</span>
          </button>
          <button
            onClick={() => setActiveView('history')}
            type="button"
            className={`tt-deposit-tab ${activeView === 'history' ? 'tt-deposit-tab--active-history' : 'tt-deposit-tab--inactive'}`}
          >
            <History className="w-4 h-4" />
            <span>{t.depositHistory || 'History'}</span>
          </button>
        </div>
      )}

      {/* Create Deposit View */}
      {showDepositCreate && (
        <div className="tt-deposit-stack">
          {redirectingToCardPayment ? (
            <div className="tt-deposit-card-redirect">
              <div className="tt-deposit-spinner-lg" aria-hidden />
              <p className="tt-deposit-text-redirect-title">
                {t.redirectingToPayment || 'Redirecting to payment page...'}
              </p>
              <p className="tt-deposit-text-redirect-sub">
                {t.pleaseWait || 'Please wait'}
              </p>
            </div>
          ) : cardBlockedScreen ? (
            <div className="tt-deposit-card-blocked">
              <div className="tt-deposit-card-blocked-icon">⚠️</div>
              <h3 className="tt-deposit-card-blocked-title">
                {t.cardPaymentTitle || 'Card payment'}
              </h3>
              <p className="tt-deposit-card-blocked-text">
                {t.visaUsOnly || 'Available only to US residents.'}
              </p>
              <button
                type="button"
                onClick={() => setCardBlockedScreen(false)}
                className="tt-deposit-btn-back"
              >
                {t.backToDeposit || 'Back to deposit methods'}
              </button>
            </div>
          ) : !createdDeposit ? (
            <>
              {/* 1 — Hero amount zone */}
              <section className="tt-deposit-hero" aria-labelledby="tt-deposit-amount-label">
                <div className="tt-deposit-card">
                  <label id="tt-deposit-amount-label" className="tt-deposit-label" htmlFor="tt-deposit-amount-input">
                    {t.depositAmount || 'Deposit Amount (USD)'}
                  </label>
                  <div className="tt-deposit-input-wrap">
                    <span className="tt-deposit-input-icon" aria-hidden>
                      $
                    </span>
                    <input
                      id="tt-deposit-amount-input"
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="100"
                      min="0"
                      step="0.01"
                      className="tt-deposit-input-amount"
                    />
                  </div>
                  {selectedWallet != null &&
                    wallets.find((w) => w.id === selectedWallet)?.min_deposit != null && (
                      <p className="tt-deposit-hint">
                        {t.minimumDeposit || 'Minimum'}: $
                        {wallets.find((w) => w.id === selectedWallet)?.min_deposit}
                      </p>
                    )}
                </div>
                <div
                  className="tt-deposit-hero-chips"
                  role="group"
                  aria-label={tStr.quickAmounts ?? 'Quick amounts'}
                >
                  {QUICK_DEPOSIT_AMOUNTS.map((amt) => {
                    const active =
                      amount !== '' && !Number.isNaN(parseFloat(amount)) && parseFloat(amount) === amt;
                    return (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setAmount(String(amt))}
                        className={`tt-deposit-hero-chip ${active ? 'tt-deposit-hero-chip--active' : 'tt-deposit-hero-chip--idle'}`}
                      >
                        ${amt}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 2–4 — Categories → methods → CTA */}
              {loadingWallets ? (
                <div className="tt-deposit-loading-wrap">
                  <div className="tt-deposit-spinner-md" aria-hidden />
                </div>
              ) : wallets.length === 0 ? (
                <div className="tt-deposit-alert-wallets">
                  <AlertCircle className="tt-deposit-alert-wallets-icon" />
                  <div>
                    <p className="tt-deposit-alert-wallets-title">
                      {t.noWalletsAvailable || 'No wallets available'}
                    </p>
                    <p className="tt-deposit-alert-wallets-text">
                      {t.contactSupport || 'Please contact support to enable deposits.'}
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div
                    className="tt-deposit-method-groups"
                    role="tablist"
                    aria-label={tStr.paymentCategories ?? 'Payment category'}
                  >
                    {categoryDefs.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        role="tab"
                        aria-selected={selectedCategory === cat.id}
                        onClick={() => {
                          setSelectedCategory(cat.id);
                          const first = cat.items[0];
                          if (first) setSelectedWallet(first.id);
                        }}
                        className={`tt-deposit-wallet-row ${
                          selectedCategory === cat.id
                            ? 'tt-deposit-wallet-row--selected'
                            : 'tt-deposit-wallet-row--idle'
                        }`}
                      >
                        <div className="tt-deposit-wallet-row-inner">
                          <div className="tt-deposit-wallet-icon">
                            {cat.id === 'cards' ? (
                              <CreditCard
                                className="tt-deposit-category-icon-cards"
                                strokeWidth={1.5}
                                aria-hidden
                              />
                            ) : (
                              depositCategoryGlyph(cat.id)
                            )}
                          </div>
                          <div className="tt-deposit-wallet-text">
                            <div className="tt-deposit-wallet-currency">{cat.label}</div>
                            <div className="tt-deposit-wallet-network">
                              {cat.items.length}{' '}
                              {cat.items.length === 1
                                ? tStr.methodSingular ?? 'method'
                                : tStr.methodPlural ?? 'methods'}
                            </div>
                          </div>
                        </div>
                        {selectedCategory === cat.id && <Check className="tt-deposit-wallet-check" />}
                      </button>
                    ))}
                  </div>

                  {selectedCategory != null && visibleWallets.length > 0 && (
                    <div className="tt-deposit-method-list">
                      <label className="tt-deposit-label-spaced">
                        {t.depositMethod || 'Deposit method'}
                      </label>
                      <div className="tt-deposit-wallet-list">
                        {visibleWallets.map((wallet) => (
                          <button
                            key={wallet.id}
                            type="button"
                            onClick={() => setSelectedWallet(wallet.id)}
                            className={`tt-deposit-wallet-row ${
                              selectedWallet === wallet.id
                                ? 'tt-deposit-wallet-row--selected'
                                : 'tt-deposit-wallet-row--idle'
                            }`}
                          >
                            <div className="tt-deposit-wallet-row-inner">
                              <div className="tt-deposit-wallet-icon">
                                <DepositPaymentMethodIcon currency={wallet.currency} />
                              </div>
                              <div className="tt-deposit-wallet-text">
                                <div className="tt-deposit-wallet-currency">{wallet.currency}</div>
                                {wallet.network && (
                                  <div className="tt-deposit-wallet-network">{wallet.network}</div>
                                )}
                              </div>
                            </div>
                            {selectedWallet === wallet.id && <Check className="tt-deposit-wallet-check" />}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="tt-deposit-action-zone">
                    <button
                      type="button"
                      onClick={createDeposit}
                      disabled={
                        !amount ||
                        parseFloat(amount) <= 0 ||
                        !selectedWallet ||
                        creatingDeposit ||
                        visibleWallets.length === 0
                      }
                      className="tt-panel-accent-cta tt-deposit-btn-create"
                    >
                      {creatingDeposit ? (
                        <>
                          <div className="tt-deposit-spinner-btn" aria-hidden />
                          <span>{t.creating || 'Creating...'}</span>
                        </>
                      ) : (
                        <>
                          <Wallet className="w-5 h-5" />
                          <span>{t.createDepositButton || 'Create Deposit Request'}</span>
                          <ArrowRight className="w-5 h-5" />
                        </>
                      )}
                    </button>
                  </div>
                </>
              )}
            </>
          ) : (
            /* Payment Instructions */
            <div className="tt-deposit-stack">
              <div className="tt-deposit-success-banner">
                <div className="tt-deposit-success-header">
                  <CheckCircle className="tt-deposit-success-icon" />
                  <h3 className="tt-deposit-success-title">
                    {t.depositCreatedTitle || 'Deposit Request Created!'}
                  </h3>
                </div>
                <p className="tt-deposit-success-lead">
                  {t.depositInstructions || 'Transfer funds to the address below and confirm payment.'}
                </p>

                {/* Amount */}
                <div className="tt-deposit-instruction-box">
                  <div className="tt-deposit-instruction-label">{t.amount || 'Amount'}</div>
                  <div className="tt-deposit-instruction-amount">${createdDeposit.amount}</div>
                </div>

                {/* Wallet Info */}
                <div className="tt-deposit-instruction-box-tight">
                  <div className="tt-deposit-wallet-header-row">
                    <div className="tt-deposit-wallet-header-inner">
                      <div className="tt-deposit-wallet-icon-sm">
                        <DepositPaymentMethodIcon currency={createdDeposit.wallet_currency || ''} />
                      </div>
                      <div>
                        <div className="tt-deposit-wallet-currency">{createdDeposit.wallet_currency}</div>
                        {createdDeposit.wallet_network && (
                          <div className="tt-deposit-wallet-network">{createdDeposit.wallet_network}</div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="tt-deposit-address-row">
                    <code className="tt-deposit-address-code">
                      {createdDeposit.wallet_address}
                    </code>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(createdDeposit.wallet_address || '')}
                      className={`tt-deposit-copy-btn ${
                        copiedAddress === createdDeposit.wallet_address ? 'tt-deposit-copy-btn--active' : 'tt-deposit-copy-btn--idle'
                      }`}
                    >
                      {copiedAddress === createdDeposit.wallet_address ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {createdDeposit.wallet_qr_code && (
                    <div className="tt-deposit-qr-wrap">
                      <div className="tt-deposit-qr-inner">
                        <img
                          src={createdDeposit.wallet_qr_code}
                          alt="QR Code"
                          className="tt-deposit-qr-img"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Transaction Hash Input */}
              <div className="tt-deposit-card">
                <label className="tt-deposit-label">
                  {t.transactionHash || 'Transaction Hash (Optional)'}
                </label>
                <input
                  type="text"
                  value={transactionHash}
                  onChange={(e) => setTransactionHash(e.target.value)}
                  placeholder="0x..."
                  className="tt-deposit-input-hash"
                />
              </div>

              {/* Confirm Payment Button */}
              <button
                type="button"
                onClick={() => confirmPayment(createdDeposit.id)}
                disabled={confirmingPayment !== null}
                className="tt-deposit-btn-confirm"
              >
                {confirmingPayment ? (
                  <>
                    <div className="tt-deposit-spinner-btn" aria-hidden />
                    <span>{t.confirming || 'Confirming...'}</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    <span>{t.confirmPaymentButton || 'I Have Paid'}</span>
                  </>
                )}
              </button>

              {/* Cancel Button */}
              <button
                type="button"
                onClick={() => {
                  setCreatedDeposit(null);
                  setAmount('');
                  setTransactionHash('');
                }}
                className="tt-deposit-btn-cancel"
              >
                {t.cancel || 'Cancel'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* History View */}
      {showDepositHistory && (
        <div className="tt-deposit-stack-sm">
          {loadingDeposits ? (
            <div className="tt-deposit-history-loading">
              <div className="tt-deposit-spinner-history" aria-hidden />
            </div>
          ) : deposits.length === 0 ? (
            <div className="tt-deposit-history-empty">
              <History className="tt-deposit-history-empty-icon" />
              <p className="tt-deposit-history-empty-text">
                {t.noDeposits || 'No deposit history yet'}
              </p>
            </div>
          ) : (
            deposits.map((deposit) => (
              <div key={deposit.id} className="tt-deposit-history-card">
                <div className="tt-deposit-history-card-header">
                  <div className="tt-deposit-history-card-main">
                    <div className="tt-deposit-history-amount-badge">
                      ${deposit.amount}
                    </div>
                    <div>
                      <div className="tt-deposit-history-amount-title">${deposit.amount} {deposit.currency}</div>
                      <div className="tt-deposit-history-date">
                        {new Date(deposit.created_at).toLocaleString(language)}
                      </div>
                    </div>
                  </div>
                  {getStatusBadge(deposit.status)}
                </div>

                {deposit.wallet_address && (
                  <div className="tt-deposit-history-meta">
                    <div className="tt-deposit-history-meta-label">
                      {deposit.wallet_currency} ({deposit.wallet_network})
                    </div>
                    <code className="tt-deposit-history-meta-code">{deposit.wallet_address}</code>
                  </div>
                )}

                {deposit.payment_proof && (
                  <div className="tt-deposit-history-meta">
                    <div className="tt-deposit-history-meta-label">{t.transactionHash || 'Transaction'}</div>
                    <code className="tt-deposit-history-meta-code">{deposit.payment_proof}</code>
                  </div>
                )}

                {deposit.admin_notes && (
                  <div className="tt-deposit-history-admin">
                    <div className="tt-deposit-history-admin-label">{t.adminNotes || 'Admin Notes'}</div>
                    <p className="tt-deposit-history-admin-text">{deposit.admin_notes}</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
