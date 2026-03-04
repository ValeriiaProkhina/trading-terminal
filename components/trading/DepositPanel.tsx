import React, { useState, useEffect } from 'react';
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
  DollarSign
} from 'lucide-react';
import { Language } from '../../App';
import { translations } from '../../translations';
import { getServerUrl } from '../../config';
import { toast } from 'sonner';

/** Id карточных способов пополнения (Visa, Mastercard, AmEx, Discover) — пополнение недоступно (только для резидентов США). */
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
}

export const DepositPanel: React.FC<DepositPanelProps> = ({ language, token }) => {
  const t = translations[language]?.trading?.deposit || translations['en']?.trading?.deposit || {};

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

      if (cryptoWallets.length > 0) {
        setSelectedWallet(cryptoWallets[0].id);
      } else {
        setSelectedWallet(CARD_WALLET_IDS.VISA);
      }
    } catch (error) {
      if (import.meta.env.DEV) console.error('Error loading wallets:', error);
      toast.error(t.errorLoadingWallets || 'Failed to load wallets');
      setWallets([]);
    } finally {
      setLoadingWallets(false);
    }
  };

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
      const delayMs = 5000 + Math.random() * 15000; // от 5 до 20 секунд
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

  const getCurrencyIcon = (currency: string) => {
    switch (currency?.toUpperCase()) {
      case 'VISA':
      case 'MASTERCARD':
      case 'AMERICAN EXPRESS':
      case 'DISCOVER':
        return '💳';
      case 'USDT':
        return '💵';
      case 'BTC':
        return '₿';
      case 'ETH':
        return 'Ξ';
      default:
        return '💰';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 text-xs font-semibold rounded-lg">
            <Clock className="w-3 h-3" />
            <span>{t.statusPending || 'Pending'}</span>
          </span>
        );
      case 'paid':
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs font-semibold rounded-lg">
            <Clock className="w-3 h-3" />
            <span>{t.statusPaid || 'Verifying'}</span>
          </span>
        );
      case 'confirmed':
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-semibold rounded-lg">
            <CheckCircle className="w-3 h-3" />
            <span>{t.statusConfirmed || 'Confirmed'}</span>
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs font-semibold rounded-lg">
            <XCircle className="w-3 h-3" />
            <span>{t.statusRejected || 'Rejected'}</span>
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-semibold rounded-lg">
            <XCircle className="w-3 h-3" />
            <span>{t.statusCancelled || 'Cancelled'}</span>
          </span>
        );
      default:
        return <span className="text-xs text-gray-500 dark:text-gray-400">{status}</span>;
    }
  };

  return (
    <div className="space-y-4">
      {/* View Tabs */}
      <div className="flex space-x-2 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm rounded-lg p-1">
        <button
          onClick={() => setActiveView('create')}
          className={`flex-1 flex items-center justify-center space-x-2 px-4 py-2 rounded-md text-sm font-semibold transition-all ${
            activeView === 'create'
              ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg'
              : 'text-gray-600 dark:text-gray-400 hover:bg-white/80 dark:hover:bg-gray-800/80'
          }`}
        >
          <DollarSign className="w-4 h-4" />
          <span>{t.createDeposit || 'New Deposit'}</span>
        </button>
        <button
          onClick={() => setActiveView('history')}
          className={`flex-1 flex items-center justify-center space-x-2 px-4 py-2 rounded-md text-sm font-semibold transition-all ${
            activeView === 'history'
              ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg'
              : 'text-gray-600 dark:text-gray-400 hover:bg-white/80 dark:hover:bg-gray-800/80'
          }`}
        >
          <History className="w-4 h-4" />
          <span>{t.depositHistory || 'History'}</span>
        </button>
      </div>

      {/* Create Deposit View */}
      {activeView === 'create' && (
        <div className="space-y-4">
          {redirectingToCardPayment ? (
            <div className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm rounded-xl p-8 border-2 border-gray-200 dark:border-gray-700 shadow-lg text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-500 border-t-transparent mx-auto mb-4"></div>
              <p className="text-gray-700 dark:text-gray-300 font-semibold">
                {t.redirectingToPayment || 'Redirecting to payment page...'}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                {t.pleaseWait || 'Please wait'}
              </p>
            </div>
          ) : cardBlockedScreen ? (
            <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm rounded-xl p-8 border-2 border-amber-200 dark:border-amber-700 shadow-xl text-center max-w-md mx-auto">
              <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">⚠️</div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                {t.cardPaymentTitle || 'Card payment'}
              </h3>
              <p className="text-amber-800 dark:text-amber-400 font-medium mb-6">
                {t.visaUsOnly || 'Available only to US residents.'}
              </p>
              <button
                type="button"
                onClick={() => setCardBlockedScreen(false)}
                className="w-full px-6 py-3 bg-gray-700 dark:bg-gray-600 text-white rounded-xl font-semibold hover:bg-gray-800 dark:hover:bg-gray-500 transition-colors"
              >
                {t.backToDeposit || 'Back to deposit methods'}
              </button>
            </div>
          ) : !createdDeposit ? (
            <>
              {/* Amount Input */}
              <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-xl p-5 border border-gray-200 dark:border-gray-700 shadow-sm">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  {t.depositAmount || 'Deposit Amount (USD)'}
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="100"
                    min="0"
                    step="0.01"
                    className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none transition-all font-semibold text-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  />
                </div>
                {selectedWallet && wallets.find(w => w.id === selectedWallet)?.min_deposit && (
                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    {t.minimumDeposit || 'Minimum'}: ${wallets.find(w => w.id === selectedWallet)?.min_deposit}
                  </p>
                )}
              </div>

              {/* Wallet Selection */}
              {loadingWallets ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
                </div>
              ) : wallets.length === 0 ? (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-xl p-4 flex items-start space-x-3">
                  <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-yellow-900 dark:text-yellow-300">
                      {t.noWalletsAvailable || 'No wallets available'}
                    </p>
                    <p className="text-xs text-yellow-700 dark:text-yellow-400 mt-1">
                      {t.contactSupport || 'Please contact support to enable deposits.'}
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-xl p-5 border border-gray-200 dark:border-gray-700 shadow-sm">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                      {t.depositMethod || 'Deposit method'}
                    </label>
                    <div className="space-y-2">
                      {wallets.map((wallet) => (
                        <button
                          key={wallet.id}
                          onClick={() => setSelectedWallet(wallet.id)}
                          className={`w-full flex items-center justify-between p-4 rounded-lg border-2 transition-all ${
                            selectedWallet === wallet.id
                              ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                              : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:border-gray-300 dark:hover:border-gray-600'
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-500 rounded-lg flex items-center justify-center text-xl">
                              {getCurrencyIcon(wallet.currency)}
                            </div>
                            <div className="text-left">
                              <div className="font-bold text-gray-900 dark:text-white">{wallet.currency}</div>
                              {wallet.network && (
                                <div className="text-xs text-gray-500 dark:text-gray-400">{wallet.network}</div>
                              )}
                            </div>
                          </div>
                          {selectedWallet === wallet.id && (
                            <Check className="w-5 h-5 text-green-600" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Create Button */}
                  <button
                    onClick={createDeposit}
                    disabled={!amount || parseFloat(amount) <= 0 || !selectedWallet || creatingDeposit}
                    className="w-full flex items-center justify-center space-x-2 px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-bold text-lg hover:from-green-600 hover:to-emerald-700 transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg shadow-green-500/30"
                  >
                    {creatingDeposit ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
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
                </>
              )}
            </>
          ) : (
            /* Payment Instructions */
            <div className="space-y-4">
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-700 rounded-xl p-5">
                <div className="flex items-center space-x-2 mb-4">
                  <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-500" />
                  <h3 className="text-lg font-bold text-green-900 dark:text-green-300">
                    {t.depositCreatedTitle || 'Deposit Request Created!'}
                  </h3>
                </div>
                <p className="text-sm text-green-700 dark:text-green-400 mb-4">
                  {t.depositInstructions || 'Transfer funds to the address below and confirm payment.'}
                </p>

                {/* Amount */}
                <div className="bg-white/80 dark:bg-gray-800/80 rounded-lg p-4 mb-4">
                  <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{t.amount || 'Amount'}</div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">${createdDeposit.amount}</div>
                </div>

                {/* Wallet Info */}
                <div className="bg-white/80 dark:bg-gray-800/80 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-emerald-500 rounded-lg flex items-center justify-center text-lg">
                        {getCurrencyIcon(createdDeposit.wallet_currency || '')}
                      </div>
                      <div>
                        <div className="font-bold text-gray-900 dark:text-white">{createdDeposit.wallet_currency}</div>
                        {createdDeposit.wallet_network && (
                          <div className="text-xs text-gray-500 dark:text-gray-400">{createdDeposit.wallet_network}</div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 bg-gray-100 dark:bg-gray-700 rounded-lg p-3">
                    <code className="flex-1 text-xs text-gray-800 dark:text-gray-200 break-all font-mono">
                      {createdDeposit.wallet_address}
                    </code>
                    <button
                      onClick={() => copyToClipboard(createdDeposit.wallet_address || '')}
                      className={`p-2 rounded-lg transition-all ${
                        copiedAddress === createdDeposit.wallet_address
                          ? 'bg-green-500 text-white'
                          : 'bg-white dark:bg-gray-600 hover:bg-gray-200 dark:hover:bg-gray-500 text-gray-600 dark:text-gray-300'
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
                    <div className="mt-4 flex justify-center">
                      <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-sm">
                        <img
                          src={createdDeposit.wallet_qr_code}
                          alt="QR Code"
                          className="w-40 h-40 rounded"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Transaction Hash Input */}
              <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-xl p-5 border border-gray-200 dark:border-gray-700 shadow-sm">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  {t.transactionHash || 'Transaction Hash (Optional)'}
                </label>
                <input
                  type="text"
                  value={transactionHash}
                  onChange={(e) => setTransactionHash(e.target.value)}
                  placeholder="0x..."
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
              </div>

              {/* Confirm Payment Button */}
              <button
                onClick={() => confirmPayment(createdDeposit.id)}
                disabled={confirmingPayment !== null}
                className="w-full flex items-center justify-center space-x-2 px-6 py-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-bold text-lg hover:from-blue-600 hover:to-indigo-700 transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg shadow-blue-500/30"
              >
                {confirmingPayment ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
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
                onClick={() => {
                  setCreatedDeposit(null);
                  setAmount('');
                  setTransactionHash('');
                }}
                className="w-full px-6 py-3 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 transition-all"
              >
                {t.cancel || 'Cancel'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* History View */}
      {activeView === 'history' && (
        <div className="space-y-3">
          {loadingDeposits ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : deposits.length === 0 ? (
            <div className="bg-white/60 dark:bg-gray-900/60 backdrop-blur-sm rounded-xl p-8 text-center border border-gray-200 dark:border-gray-700">
              <History className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                {t.noDeposits || 'No deposit history yet'}
              </p>
            </div>
          ) : (
            deposits.map((deposit) => (
              <div key={deposit.id} className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-xl p-5 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-lg flex items-center justify-center text-white font-bold">
                      ${deposit.amount}
                    </div>
                    <div>
                      <div className="font-bold text-gray-900 dark:text-white">${deposit.amount} {deposit.currency}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(deposit.created_at).toLocaleString(language)}
                      </div>
                    </div>
                  </div>
                  {getStatusBadge(deposit.status)}
                </div>

                {deposit.wallet_address && (
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 mb-3">
                    <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                      {deposit.wallet_currency} ({deposit.wallet_network})
                    </div>
                    <code className="text-xs text-gray-700 dark:text-gray-300 break-all">{deposit.wallet_address}</code>
                  </div>
                )}

                {deposit.payment_proof && (
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 mb-3">
                    <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{t.transactionHash || 'Transaction'}</div>
                    <code className="text-xs text-gray-700 dark:text-gray-300 break-all">{deposit.payment_proof}</code>
                  </div>
                )}

                {deposit.admin_notes && (
                  <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-lg p-3">
                    <div className="text-xs font-medium text-yellow-800 dark:text-yellow-400 mb-1">{t.adminNotes || 'Admin Notes'}</div>
                    <p className="text-xs text-yellow-700 dark:text-yellow-400">{deposit.admin_notes}</p>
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
