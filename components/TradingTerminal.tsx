import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { TrendingUp, Briefcase, Menu, Bell, Star, Search, ChevronDown, X, Settings, Info, ChevronUp, Minus, Plus, ArrowLeft, ChevronRight, ChevronLeft, LogOut, Copy, Check, User, Mail, Wallet, Globe, Moon, Sun, Pencil, FileDown, Share2, MessageCircle, RefreshCw, Building2, ExternalLink, Users, Phone, MapPin, FileSignature, Camera, Trash2, Flag, Save } from 'lucide-react';
import { toPng } from 'html-to-image';
import { ShareTradeCard } from './trading/ShareTradeCard';
import { ConfirmDialog } from './trading/ConfirmDialog';
import { Language } from '../App';
import { translations, TradingTranslations } from '../translations';
import { getServerUrl } from '../config';
import { useTradingViewWidget } from './trading/useTradingViewWidget';
import { ErrorBoundary } from './ErrorBoundary';
import { toast } from 'sonner';
import { DepositPanel } from './trading/DepositPanel';
import { useTradingContext } from '../contexts/TradingContext';
// useBalance removed — loadMeOnce effect handles /api/auth/me + loadingBalance
import { formatPrice } from '../utils/formatPrice';
import { savePreferencesToServer } from '../utils/savePreferences';
import { setSessionKey, clearSessionKey, verifyMessage, hasSessionKey } from '../utils/wsVerify';
import { InstrumentLogo } from './trading/InstrumentLogo';

declare global {
  interface Window {
    TradingView: {
      widget: any;
    };
  }
}


interface Instrument {
  name: string;
  icon: string;
  change: string;
  changePercent: string;
  sellPrice: string;
  buyPrice: string;
  chartPath: string;
  chartColor: string;
  category?: string;
  exchange?: string;
  high24h?: number;
  low24h?: number;
  volume24h?: number;
  marketStatus?: { isOpen: boolean; statusText: string };
  companyName?: string; // Полное название компании (например, "Tesla Inc." для TSLA)
  description?: string;
  minQuantity?: number;
}

// Утилита для проверки статуса рынка
interface MarketStatus {
  isOpen: boolean;
  status: string;
  description: string;
}

const getMarketStatus = (category?: string, exchange?: string): MarketStatus => {
  const now = new Date();
  const dayOfWeek = now.getUTCDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  const hour = now.getUTCHours();
  const minute = now.getUTCMinutes();
  const currentTime = hour * 60 + minute; // время в минутах от начала дня UTC

  // Crypto: всегда открыт (24/7)
  if (category === 'crypto') {
    return {
      isOpen: true,
      status: 'open',
      description: '24/7'
    };
  }

  // Forex, Commodities: 24/5 (понедельник 00:00 UTC - пятница 23:59 UTC)
  if (category === 'forex' || category === 'commodity') {
    if (dayOfWeek >= 1 && dayOfWeek <= 5) {
      // Понедельник-пятница
      return {
        isOpen: true,
        status: 'open',
        description: '24/5'
      };
    } else {
      // Выходные
      return {
        isOpen: false,
        status: 'closed',
        description: 'Closed (Weekend)'
      };
    }
  }

  // Indices: часы работы биржи (зависит от биржи)
  if (category === 'indices') {
    const exchangeUpper = (exchange || '').toUpperCase();
    
    // Определяем биржу и её часы работы
    let isMarketOpen = false;
    let marketDescription = '';

    // США (NASDAQ, NYSE, AMEX): 14:30-21:00 UTC (9:30-16:00 EST)
    if (exchangeUpper.includes('NASDAQ') || exchangeUpper.includes('NYSE') || exchangeUpper.includes('AMEX') || 
        exchangeUpper.includes('US') || exchangeUpper.includes('NYSE') || exchangeUpper.includes('NASDAQ')) {
      const marketOpen = 14 * 60 + 30; // 14:30 UTC
      const marketClose = 21 * 60; // 21:00 UTC
      
      if (dayOfWeek >= 1 && dayOfWeek <= 5 && currentTime >= marketOpen && currentTime < marketClose) {
        isMarketOpen = true;
        marketDescription = 'US Market Hours';
      } else {
        marketDescription = 'US Market Closed';
      }
    }
    // Европа (LSE, XETR, EURONEXT): 8:00-16:30 UTC (9:00-17:30 CET)
    else if (exchangeUpper.includes('LSE') || exchangeUpper.includes('XETR') || exchangeUpper.includes('EURONEXT') || 
             exchangeUpper.includes('LONDON') || exchangeUpper.includes('FRANKFURT') || exchangeUpper.includes('EUROPE')) {
      const marketOpen = 8 * 60; // 8:00 UTC
      const marketClose = 16 * 60 + 30; // 16:30 UTC
      
      if (dayOfWeek >= 1 && dayOfWeek <= 5 && currentTime >= marketOpen && currentTime < marketClose) {
        isMarketOpen = true;
        marketDescription = 'European Market Hours';
      } else {
        marketDescription = 'European Market Closed';
      }
    }
    // Азия (TSE, HKEX, SSE): 1:00-7:00 UTC (10:00-16:00 JST/HKT/CST)
    else if (exchangeUpper.includes('TSE') || exchangeUpper.includes('HKEX') || exchangeUpper.includes('SSE') || 
             exchangeUpper.includes('TOKYO') || exchangeUpper.includes('HONG') || exchangeUpper.includes('SHANGHAI') ||
             exchangeUpper.includes('ASIA')) {
      const marketOpen = 1 * 60; // 1:00 UTC
      const marketClose = 7 * 60; // 7:00 UTC
      
      if (dayOfWeek >= 1 && dayOfWeek <= 5 && currentTime >= marketOpen && currentTime < marketClose) {
        isMarketOpen = true;
        marketDescription = 'Asian Market Hours';
      } else {
        marketDescription = 'Asian Market Closed';
      }
    }
    // По умолчанию для индексов: используем часы США
    else {
      const marketOpen = 14 * 60 + 30; // 14:30 UTC
      const marketClose = 21 * 60; // 21:00 UTC
      
      if (dayOfWeek >= 1 && dayOfWeek <= 5 && currentTime >= marketOpen && currentTime < marketClose) {
        isMarketOpen = true;
        marketDescription = 'Market Hours';
      } else {
        marketDescription = 'Market Closed';
      }
    }

    return {
      isOpen: isMarketOpen,
      status: isMarketOpen ? 'open' : 'closed',
      description: marketDescription
    };
  }

  // Stocks: часы фондового рынка (зависит от биржи)
  if (category === 'stock' || category === 'stocks') {
    const exchangeUpper = (exchange || '').toUpperCase();

    let isMarketOpen = false;
    let marketDescription = '';

    // США (NASDAQ, NYSE, AMEX): 14:30-21:00 UTC (9:30-16:00 EST)
    if (exchangeUpper.includes('NASDAQ') || exchangeUpper.includes('NYSE') || exchangeUpper.includes('AMEX')) {
      const marketOpen = 14 * 60 + 30;
      const marketClose = 21 * 60;
      if (dayOfWeek >= 1 && dayOfWeek <= 5 && currentTime >= marketOpen && currentTime < marketClose) {
        isMarketOpen = true;
        marketDescription = 'US Market Hours';
      } else {
        marketDescription = 'US Market Closed';
      }
    }
    // Европа (LSE): 8:00-16:30 UTC
    else if (exchangeUpper.includes('LSE') || exchangeUpper.includes('LON')) {
      const marketOpen = 8 * 60;
      const marketClose = 16 * 60 + 30;
      if (dayOfWeek >= 1 && dayOfWeek <= 5 && currentTime >= marketOpen && currentTime < marketClose) {
        isMarketOpen = true;
        marketDescription = 'European Market Hours';
      } else {
        marketDescription = 'European Market Closed';
      }
    }
    // Азия (HKEX, TSE): 1:00-8:00 UTC
    else if (exchangeUpper.includes('HKEX') || exchangeUpper.includes('TSE') || exchangeUpper.includes('HKG')) {
      const marketOpen = 1 * 60;
      const marketClose = 8 * 60;
      if (dayOfWeek >= 1 && dayOfWeek <= 5 && currentTime >= marketOpen && currentTime < marketClose) {
        isMarketOpen = true;
        marketDescription = 'Asian Market Hours';
      } else {
        marketDescription = 'Asian Market Closed';
      }
    }
    // По умолчанию для акций: часы США
    else {
      const marketOpen = 14 * 60 + 30;
      const marketClose = 21 * 60;
      if (dayOfWeek >= 1 && dayOfWeek <= 5 && currentTime >= marketOpen && currentTime < marketClose) {
        isMarketOpen = true;
        marketDescription = 'Market Hours';
      } else {
        marketDescription = 'Market Closed';
      }
    }

    return {
      isOpen: isMarketOpen,
      status: isMarketOpen ? 'open' : 'closed',
      description: marketDescription
    };
  }

  // ETFs: часы фондового рынка (зависит от биржи)
  if (category === 'etf') {
    const exchangeUpper = (exchange || '').toUpperCase();
    
    // Определяем биржу и её часы работы
    let isMarketOpen = false;
    let marketDescription = '';

    // США (NYSE, NASDAQ): 14:30-21:00 UTC (9:30-16:00 EST)
    if (exchangeUpper.includes('NYSE') || exchangeUpper.includes('NASDAQ') || exchangeUpper.includes('NYSE') || 
        exchangeUpper.includes('US') || exchangeUpper.includes('AMEX')) {
      const marketOpen = 14 * 60 + 30; // 14:30 UTC
      const marketClose = 21 * 60; // 21:00 UTC
      
      if (dayOfWeek >= 1 && dayOfWeek <= 5 && currentTime >= marketOpen && currentTime < marketClose) {
        isMarketOpen = true;
        marketDescription = 'US Market Hours';
      } else {
        marketDescription = 'US Market Closed';
      }
    }
    // Европа (LSE, XETR, EURONEXT): 8:00-16:30 UTC (9:00-17:30 CET)
    else if (exchangeUpper.includes('LSE') || exchangeUpper.includes('XETR') || exchangeUpper.includes('EURONEXT') || 
             exchangeUpper.includes('LONDON') || exchangeUpper.includes('FRANKFURT') || exchangeUpper.includes('EUROPE')) {
      const marketOpen = 8 * 60; // 8:00 UTC
      const marketClose = 16 * 60 + 30; // 16:30 UTC
      
      if (dayOfWeek >= 1 && dayOfWeek <= 5 && currentTime >= marketOpen && currentTime < marketClose) {
        isMarketOpen = true;
        marketDescription = 'European Market Hours';
      } else {
        marketDescription = 'European Market Closed';
      }
    }
    // Азия (TSE, HKEX, SSE): 1:00-7:00 UTC (10:00-16:00 JST/HKT/CST)
    else if (exchangeUpper.includes('TSE') || exchangeUpper.includes('HKEX') || exchangeUpper.includes('SSE') || 
             exchangeUpper.includes('TOKYO') || exchangeUpper.includes('HONG') || exchangeUpper.includes('SHANGHAI') ||
             exchangeUpper.includes('ASIA')) {
      const marketOpen = 1 * 60; // 1:00 UTC
      const marketClose = 7 * 60; // 7:00 UTC
      
      if (dayOfWeek >= 1 && dayOfWeek <= 5 && currentTime >= marketOpen && currentTime < marketClose) {
        isMarketOpen = true;
        marketDescription = 'Asian Market Hours';
      } else {
        marketDescription = 'Asian Market Closed';
      }
    }
    // По умолчанию для ETF: используем часы США
    else {
      const marketOpen = 14 * 60 + 30; // 14:30 UTC
      const marketClose = 21 * 60; // 21:00 UTC
      
      if (dayOfWeek >= 1 && dayOfWeek <= 5 && currentTime >= marketOpen && currentTime < marketClose) {
        isMarketOpen = true;
        marketDescription = 'Market Hours';
      } else {
        marketDescription = 'Market Closed';
      }
    }

    return {
      isOpen: isMarketOpen,
      status: isMarketOpen ? 'open' : 'closed',
      description: marketDescription
    };
  }

  // По умолчанию: закрыт
  return {
    isOpen: false,
    status: 'closed',
    description: 'Unknown'
  };
};

// Генерируем случайные изменения цен для инструментов
const generateChange = () => {
  const change = (Math.random() * 4 - 2).toFixed(2);
  const sign = parseFloat(change) >= 0 ? '+' : '';
  return `${sign}${change}%`;
};

/**
 * Format a P/L dollar value with sign and thousand separators.
 * e.g. 1234.56 → "+$1,234.56", -0.5 → "-$0.50"
 */
const formatPL = (pl: number): string => {
  const sign = pl >= 0 ? '+' : '';
  const abs = Math.abs(pl);
  const formatted = abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${sign}$${formatted}`;
};

// Иконки для разных типов инструментов
const getIconForSymbol = (symbol: string, category?: string): string => {
  const upperSymbol = symbol.toUpperCase();
  if (upperSymbol.includes('GOLD')) return '🟡';
  if (upperSymbol.includes('SILVER') || upperSymbol.includes('PLATINUM') || upperSymbol.includes('PALLADIUM')) return '⚪';
  if (upperSymbol.includes('OIL') || upperSymbol.includes('CRUDE') || upperSymbol.includes('GAS')) return '⚫';
  if (upperSymbol.includes('GAS') || upperSymbol.includes('NATURAL')) return '🔵';
  if (category === 'commodity') {
    if (upperSymbol.includes('CORN') || upperSymbol.includes('WHEAT') || upperSymbol.includes('SOYBEAN') || upperSymbol.includes('OAT') || upperSymbol.includes('RICE')) return '🌾';
    if (upperSymbol.includes('COTTON')) return '🧵';
    if (upperSymbol.includes('SUGAR')) return '🍬';
    if (upperSymbol.includes('COFFEE')) return '☕';
    if (upperSymbol.includes('COCOA')) return '🍫';
    if (upperSymbol.includes('ORANGE')) return '🍊';
    if (upperSymbol.includes('CATTLE') || upperSymbol.includes('HOGS')) return '🐄';
    if (upperSymbol.includes('LUMBER')) return '🪵';
    if (upperSymbol.includes('MILK')) return '🥛';
    if (upperSymbol.includes('COPPER') || upperSymbol.includes('ALI')) return '🟠';
  }
  if (category === 'indices' || category === 'bonds') return '📈';
  return '📊';
};

// Logo URL cache lives in ./trading/InstrumentLogo (shared across all instances)

interface WatchlistProfileModalProps {
  symbol: string;
  onClose: () => void;
  language?: Language;
}

function WatchlistProfileModal({ symbol, onClose, language = 'en' }: WatchlistProfileModalProps) {
  const t: TradingTranslations = translations[language]?.trading || translations['en'].trading;
  const [profile, setProfile] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const encoded = encodeURIComponent(symbol);
    const token = localStorage.getItem('auth_token');
    fetch(`${getServerUrl()}/api/instruments/${encoded}/profile`, {
      headers: token ? { 'Authorization': `Bearer ${token}` } : {},
    })
      .then((r) => r.json().then((body) => ({ ok: r.ok, body })).catch(() => ({ ok: r.ok, body: null })))
      .then(({ ok, body }: { ok: boolean; body: { profile?: Record<string, unknown>; available?: boolean } | null }) => {
        const data = ok ? body : null;
        setProfile(data?.profile ?? null);
        if (!data?.profile) {
          const msg = data?.available === false
            ? (t.instStocksOnly || 'Detailed profile is only available for stocks.')
            : (t.instNotAvailable || 'Profile not available for this instrument');
          setError(msg);
        }
      })
      .catch(() => setError(t.instLoadError || 'Failed to load'))
      .finally(() => setLoading(false));
  }, [symbol, language]);

  const ip = {
    title: t.instProfileTitle || 'Instrument profile', name: t.instName || 'Name', sector: t.instSector || 'Sector',
    industry: t.instIndustry || 'Industry', employees: t.instEmployees || 'Employees', website: t.instWebsite || 'Website',
    description: t.instDescription || 'Description', ceo: t.instCeo || 'CEO', address: t.instAddress || 'Address',
    country: t.instCountry || 'Country', phone: t.instPhone || 'Phone', exchange: t.instExchange || 'Exchange',
    company: t.instCompany || 'Company', contact: t.instContact || 'Contact',
  };

  const row = (icon: React.ReactNode, label: string, value: React.ReactNode) => (
    <div className="flex gap-3 py-2.5 border-b border-gray-100 dark:border-gray-700/80 last:border-0">
      <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-500 dark:text-gray-400">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-xs font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500">{label}</div>
        <div className="mt-0.5 text-gray-900 dark:text-gray-100">{value}</div>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200/80 dark:border-gray-700 max-w-xl w-full max-h-[88vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800 dark:to-gray-800 border-b border-gray-200 dark:border-gray-700">
          <div className="min-w-0">
            <div className="text-xs font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500">{ip.title}</div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 truncate mt-0.5">{symbol}</h3>
          </div>
          <button type="button" onClick={onClose} className="flex-shrink-0 p-2 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-gray-500 dark:text-gray-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1">
          {loading && (
            <div className="flex items-center justify-center py-12 text-gray-500 dark:text-gray-400">
              <RefreshCw className="w-8 h-8 animate-spin" />
            </div>
          )}
          {error && !loading && (
            <div className="py-8 px-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-center">
              {error}
            </div>
          )}
          {profile && !loading && (
            <div className="space-y-6">
              {profile.name != null && (
                <div className="pb-3 border-b border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-500 dark:text-gray-400">{ip.name}</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-gray-100 mt-1 leading-snug">{String(profile.name)}</p>
                </div>
              )}

              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 px-1">{ip.company}</p>
                <div className="rounded-xl bg-gray-50 dark:bg-gray-700/50 p-3 space-y-0">
                  {profile.exchange != null && row(<Building2 className="w-4 h-4" />, ip.exchange, String(profile.exchange))}
                  {profile.sector != null && row(<Briefcase className="w-4 h-4" />, ip.sector, String(profile.sector))}
                  {profile.industry != null && row(<TrendingUp className="w-4 h-4" />, ip.industry, String(profile.industry))}
                  {profile.employees != null && row(<Users className="w-4 h-4" />, ip.employees, String(profile.employees))}
                </div>
              </div>

              {profile.description != null && (
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 px-1">{ip.description}</p>
                  <div className="rounded-xl bg-gray-50 dark:bg-gray-700/50 p-4">
                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed text-justify">{String(profile.description)}</p>
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 px-1">{ip.contact}</p>
                <div className="rounded-xl bg-gray-50 dark:bg-gray-700/50 p-3 space-y-0">
                  {profile.website != null && row(
                    <Globe className="w-4 h-4" />,
                    ip.website,
                    <a href={String(profile.website)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400 hover:underline">
                      {String(profile.website)} <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
                    </a>
                  )}
                  {profile.CEO != null && row(<User className="w-4 h-4" />, ip.ceo, String(profile.CEO))}
                  {(profile.address != null || profile.address2 != null || profile.city != null) && row(
                    <MapPin className="w-4 h-4" />,
                    ip.address,
                    [profile.address, profile.address2, profile.city, profile.state, profile.zip].filter(Boolean).join(', ')
                  )}
                  {profile.country != null && !profile.address && !profile.city && row(<MapPin className="w-4 h-4" />, ip.country, String(profile.country))}
                  {profile.phone != null && row(<Phone className="w-4 h-4" />, ip.phone, <a href={`tel:${profile.phone}`} className="hover:underline">{String(profile.phone)}</a>)}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface TradingTerminalProps {
  user?: any;
  onLogout?: () => void;
  onUserUpdate?: (updatedUser: any) => void;
  language?: Language;
  setLanguage?: (lang: Language) => void;
}

// Deposit Section Component
function WithdrawalSection({ language, balance }: { language: Language; user: any; balance: number }) {
  const t: TradingTranslations = translations[language]?.trading || translations['en'].trading;
  const [wdConfirmDialog, setWdConfirmDialog] = useState<{ title: string; message: string; danger?: boolean; onConfirm: () => void } | null>(null);
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('crypto');
  const [, setPaymentDetails] = useState('');
  const [cryptoCurrency, setCryptoCurrency] = useState('');
  const [cryptoNetwork, setCryptoNetwork] = useState('');
  const [cryptoAddress, setCryptoAddress] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [availableWallets, setAvailableWallets] = useState<any[]>([]);
  const [loadingWallets, setLoadingWallets] = useState(false);
  const [loading, setLoading] = useState(false);
  const [requests, setRequests] = useState<any[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [showForm, setShowForm] = useState(true);
  const [pendingConfirmRequestId, setPendingConfirmRequestId] = useState<number | null>(null);
  const [emailConfirmCode, setEmailConfirmCode] = useState('');
  const [confirmingCode, setConfirmingCode] = useState(false);

  useEffect(() => {
    loadRequests();
    loadAvailableWallets();
  }, []);
  
  const loadAvailableWallets = async () => {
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
      setAvailableWallets(data.wallets || []);
    } catch (error) {
      if (import.meta.env.DEV) console.error('Error loading wallets:', error);
      setAvailableWallets([]);
    } finally {
      setLoadingWallets(false);
    }
  };

  // Format card number: add spaces every 4 digits
  const formatCardNumber = (value: string): string => {
    // Remove all non-digit characters
    const digitsOnly = value.replace(/\D/g, '');
    // Limit to 16 digits
    const limited = digitsOnly.slice(0, 16);
    // Add space every 4 digits
    return limited.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCardNumber(e.target.value);
    setCardNumber(formatted);
  };

  // Handle recipient name input - only Latin letters and spaces
  const handleRecipientNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Allow only Latin letters, spaces, and hyphens
    const latinOnly = value.replace(/[^a-zA-Z\s-]/g, '');
    setRecipientName(latinOnly);
  };

  const loadRequests = async () => {
    try {
      setLoadingRequests(true);
      const serverUrl = getServerUrl();
      const token = localStorage.getItem('auth_token');
      
      if (!token) return;
      
      const response = await fetch(`${serverUrl}/api/withdrawal-requests`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setRequests(data.requests || []);
      }
    } catch (error) {
      if (import.meta.env.DEV) console.error('Error loading withdrawal requests:', error);
    } finally {
      setLoadingRequests(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || parseFloat(amount) <= 0) {
      toast.error(t.wdEnterAmount || 'Enter a valid amount');
      return;
    }
    
            if (parseFloat(amount) > (balance || 0)) {
              toast.error(t.wdInsufficientFunds || 'Insufficient balance');
              return;
            }
    
    // Validate and prepare payment details based on payment method
    let finalPaymentDetails = '';
    if (paymentMethod === 'crypto') {
      if (!cryptoCurrency.trim()) {
        toast.error(t.wdSelectCryptoError || 'Select a cryptocurrency');
        return;
      }
      if (!cryptoNetwork.trim()) {
        toast.error(t.wdSelectNetworkError || 'Select a network');
        return;
      }
      if (!cryptoAddress.trim()) {
        toast.error(t.wdEnterWallet || 'Enter wallet address');
        return;
      }
      // Combine currency, network and address for payment_details (без ФИО для крипты)
      finalPaymentDetails = `${cryptoCurrency}:${cryptoNetwork}:${cryptoAddress}`;
    } else if (paymentMethod === 'card') {
      if (!cardNumber.trim()) {
        toast.error(t.wdEnterCard || 'Enter card number');
        return;
      }
      // Validate recipient name for card
      if (!recipientName.trim()) {
        toast.error(t.wdEnterRecipient || 'Enter recipient name in Latin letters');
        return;
      }
      // Save without spaces for storage, add recipient name
      const digitsOnly = cardNumber.replace(/\D/g, '');
      finalPaymentDetails = `${digitsOnly} | ${recipientName.trim()}`;
    }
    
    try {
      setLoading(true);
      const serverUrl = getServerUrl();
      const token = localStorage.getItem('auth_token');
      
      if (!token) {
        toast.error(t.authRequired || 'Authorization required');
        return;
      }

      const response = await fetch(`${serverUrl}/api/withdrawal-requests`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: parseFloat(amount),
          currency: 'USD',
          payment_method: paymentMethod,
          payment_details: `${finalPaymentDetails} | ${recipientName.trim()}`,
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        if (data.requires_email_confirmation && data.request?.id) {
          setPendingConfirmRequestId(data.request.id);
          setEmailConfirmCode('');
          toast.success(data.message || t.wdCodeSent || 'Code sent to your email.');
          setShowForm(false);
          loadRequests();
        } else {
          toast.success(t.wdRequestCreated || 'Withdrawal request created');
          setAmount('');
          setPaymentDetails('');
          setCryptoCurrency('');
          setCryptoNetwork('');
          setCryptoAddress('');
          setCardNumber('');
          setRecipientName('');
          setShowForm(false);
          loadRequests();
          window.dispatchEvent(new CustomEvent('reloadNotifications'));
          if (data.new_balance !== undefined) {
            window.dispatchEvent(new CustomEvent('updateBalance', { detail: { balance: data.new_balance } }));
            setTimeout(() => window.dispatchEvent(new CustomEvent('reloadBalance')), 100);
          } else {
            setTimeout(() => window.dispatchEvent(new CustomEvent('reloadBalance')), 100);
          }
        }
      } else {
        // Показываем детальное сообщение об ошибке
        const errorMessage = data.error || t.wdUnknownError || 'Unknown error';
        if (import.meta.env.DEV) console.error('Withdrawal request error:', errorMessage);
        
        // Используем warning для блокировок, error для остальных ошибок
        if (errorMessage.includes('заблокирован') || errorMessage.includes('blocked')) {
          toast.warning(errorMessage, {
            duration: 6000,
            description: t.wdBlockedHint || 'Contact administrator to unblock'
          });
        } else {
          toast.error(errorMessage, {
            duration: 5000
          });
        }
      }
    } catch (error: any) {
      if (import.meta.env.DEV) console.error('Error creating withdrawal request:', error);
      toast.error((t.wdSendError || 'Request error: ') + error.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'email_pending':
        return 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200';
      case 'pending':
        return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200';
      case 'approved':
        return 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200';
      case 'completed':
        return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200';
      case 'rejected':
        return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200';
      case 'cancelled':
        return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200';
      default:
        return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'email_pending':
        return t.wdStatusEmailPending || 'Awaiting email confirmation';
      case 'pending':
        return t.wdStatusPending || 'Pending';
      case 'approved':
        return t.wdStatusApproved || 'Approved';
      case 'completed':
        return t.wdStatusCompleted || 'Completed';
      case 'rejected':
        return t.wdStatusRejected || 'Rejected';
      case 'cancelled':
        return t.wdStatusCancelled || 'Cancelled';
      default:
        return status;
    }
  };

  const handleConfirmWithdrawalCode = async () => {
    if (pendingConfirmRequestId == null || !emailConfirmCode.trim()) {
      toast.error(t.wdEnterCode || 'Enter the code from email');
      return;
    }
    setConfirmingCode(true);
    try {
      const serverUrl = getServerUrl();
      const token = localStorage.getItem('auth_token');
      if (!token) {
        toast.error(t.authRequired || 'Authorization required');
        return;
      }
      const response = await fetch(`${serverUrl}/api/withdrawal-requests/${pendingConfirmRequestId}/confirm-email`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code: emailConfirmCode.trim() }),
      });
      const data = await response.json();
      if (response.ok) {
        toast.success(data.message || t.wdConfirmed || 'Request confirmed');
        setPendingConfirmRequestId(null);
        setEmailConfirmCode('');
        loadRequests();
        window.dispatchEvent(new CustomEvent('reloadNotifications'));
        if (data.new_balance !== undefined) {
          window.dispatchEvent(new CustomEvent('updateBalance', { detail: { balance: data.new_balance } }));
          setTimeout(() => window.dispatchEvent(new CustomEvent('reloadBalance')), 100);
        }
      } else {
        toast.error(data.error || t.wdConfirmError || 'Confirmation error');
      }
    } catch (error: any) {
      toast.error((t.error || 'Error') + ': ' + error.message);
    } finally {
      setConfirmingCode(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Form */}
      {showForm && (
        <div className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/30 dark:to-red-900/30 rounded-xl p-5 border border-orange-100 dark:border-orange-800 shadow-sm">
          <div className="flex items-center space-x-2 mb-4">
            <TrendingUp className="w-5 h-5 text-orange-600 dark:text-orange-400 rotate-180" />
            <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">{t.wdTitle || 'Withdrawal request'}</h3>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t.wdAmountLabel || 'Withdrawal amount (USD)'}
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                max={balance || 0}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={`${t.wdAvailablePlaceholder || 'Available:'} $${(balance || 0).toFixed(2)}`}
                className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
              />
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                {t.wdAvailableHint || 'Available for withdrawal:'} <span className="font-semibold">${(balance || 0).toFixed(2)}</span>
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t.wdMethodLabel || 'Withdrawal method'}
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => {
                  setPaymentMethod(e.target.value);
                  // Clear fields when switching methods
                  setCryptoCurrency('');
                  setCryptoNetwork('');
                  setCryptoAddress('');
                  setCardNumber('');
                  setRecipientName('');
                  setPaymentDetails('');
                }}
                className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="crypto">{t.wdMethodCrypto || 'Cryptocurrency'}</option>
                <option value="card">{t.wdMethodCard || 'Bank card'}</option>
              </select>
            </div>

            {paymentMethod === 'crypto' ? (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    {t.wdMethodCrypto || 'Cryptocurrency'}
                  </label>
                  {loadingWallets ? (
                    <div className="flex items-center justify-center py-3">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-orange-600 dark:border-orange-400"></div>
                    </div>
                  ) : (
                    <select
                      value={cryptoCurrency}
                      onChange={(e) => setCryptoCurrency(e.target.value)}
                      className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      required
                    >
                      <option value="">{t.wdSelectCrypto || 'Select cryptocurrency'}</option>
                      {availableWallets.map((wallet) => (
                        <option key={wallet.id} value={wallet.currency}>
                          {wallet.currency}
                        </option>
                      ))}
                    </select>
                  )}
                  {availableWallets.length === 0 && !loadingWallets && (
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      {t.wdNoCrypto || 'No cryptocurrencies available for withdrawal'}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    {t.wdNetworkLabel || 'Network'}
                  </label>
                  <select
                    value={cryptoNetwork}
                    onChange={(e) => setCryptoNetwork(e.target.value)}
                    className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    required
                  >
                    <option value="">{t.wdSelectNetwork || 'Select network'}</option>
                    <option value="Tron">Tron (TRC20)</option>
                    <option value="Ethereum">Ethereum (ERC20)</option>
                    <option value="Bitcoin">Bitcoin</option>
                    <option value="BSC">Binance Smart Chain (BEP20)</option>
                    <option value="Polygon">Polygon</option>
                    <option value="Arbitrum">Arbitrum</option>
                    <option value="Optimism">Optimism</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    {t.wdWalletLabel || 'Wallet address'}
                  </label>
                  <input
                    type="text"
                    value={cryptoAddress}
                    onChange={(e) => setCryptoAddress(e.target.value)}
                    placeholder={t.wdWalletPlaceholder || 'Enter wallet address'}
                    className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-orange-500 focus:border-transparent font-mono text-sm"
                    required
                  />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    {t.wdCardLabel || 'Card number'}
                  </label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    placeholder="0000 0000 0000 0000"
                    maxLength={19}
                    className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-orange-500 focus:border-transparent font-mono text-lg tracking-wider"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    {t.wdRecipientLabel || 'Recipient name (Latin letters)'}
                  </label>
                  <input
                    type="text"
                    value={recipientName}
                    onChange={handleRecipientNameChange}
                    placeholder="Ivan Petrov"
                    className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    required
                  />
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    {t.wdRecipientHint || 'Latin letters, spaces and hyphens only'}
                  </p>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-3 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-lg font-semibold hover:from-orange-600 hover:to-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (t.wdSubmitting || 'Submitting...') : (t.wdSubmit || 'Create request')}
            </button>
          </form>
        </div>
      )}

      {/* Подтверждение вывода по коду из email */}
      {pendingConfirmRequestId != null && (
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-xl p-5 border border-amber-200 dark:border-amber-800 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-2">{t.wdConfirmTitle || 'Withdrawal confirmation'}</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
            {t.wdConfirmHint || 'A code has been sent to your email. Enter it within 15 minutes.'}
          </p>
          <div className="flex flex-wrap items-end gap-2">
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={emailConfirmCode}
              onChange={(e) => setEmailConfirmCode(e.target.value.replace(/\D/g, ''))}
              placeholder={t.wdCodePlaceholder || 'Code from email (6 digits)'}
              className="flex-1 min-w-[140px] px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-orange-500 font-mono text-lg tracking-widest"
            />
            <button
              type="button"
              onClick={handleConfirmWithdrawalCode}
              disabled={confirmingCode || emailConfirmCode.trim().length < 6}
              className="px-4 py-3 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-lg font-semibold hover:from-orange-600 hover:to-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {confirmingCode ? (t.wdVerifying || 'Verifying...') : (t.wdVerify || 'Confirm')}
            </button>
            <button
              type="button"
              onClick={() => { setPendingConfirmRequestId(null); setEmailConfirmCode(''); }}
              className="px-3 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 text-sm"
            >
              {t.wdCancel || 'Cancel'}
            </button>
          </div>
        </div>
      )}

      {/* Requests List */}
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">{t.wdHistory || 'Request history'}</h3>
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="px-3 py-1.5 text-xs font-semibold bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-all"
            >
              {t.wdNewRequest || '+ New request'}
            </button>
          )}
        </div>

        {loadingRequests ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 dark:border-orange-400"></div>
          </div>
        ) : requests.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <TrendingUp className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600 rotate-180" />
            <p>{t.wdNoRequests || 'No withdrawal requests'}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {requests.map((request) => (
              <div
                key={request.id}
                className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-lg font-bold text-gray-900 dark:text-gray-100">
                        ${request.amount.toFixed(2)} {request.currency}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold ${getStatusColor(request.status)}`}>
                        {getStatusText(request.status)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {t.wdMethod || 'Method'}: {request.payment_method === 'bank' ? (t.wdMethodBank || 'Bank transfer') :
                               request.payment_method === 'crypto' ? (t.wdMethodCrypto || 'Cryptocurrency') :
                               request.payment_method === 'card' ? (t.wdMethodCard || 'Bank card') : request.payment_method}
                    </p>
                  </div>
                  {(request.status === 'pending' || request.status === 'email_pending') && (
                    <button
                      onClick={() => {
                        const reqId = request.id;
                        setWdConfirmDialog({
                          title: t.wdCancelRequest || 'Cancel request',
                          message: t.wdCancelConfirm || 'Cancel this withdrawal request?',
                          danger: true,
                          onConfirm: async () => {
                            setWdConfirmDialog(null);
                            try {
                              const serverUrl = getServerUrl();
                              const token = localStorage.getItem('auth_token');
                              const response = await fetch(`${serverUrl}/api/withdrawal-requests/${reqId}`, {
                                method: 'DELETE',
                                headers: { 'Authorization': `Bearer ${token}` },
                              });
                              if (response.ok) {
                                loadRequests();
                                window.dispatchEvent(new CustomEvent('reloadNotifications'));
                              }
                            } catch (error) {
                              if (import.meta.env.DEV) console.error('Error cancelling request:', error);
                            }
                          },
                        });
                      }}
                      className="px-3 py-1 text-xs font-semibold bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-300 dark:hover:bg-gray-600"
                    >
                      {t.wdCancelRequest || 'Cancel'}
                    </button>
                  )}
                </div>
                <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                    <strong>{t.wdDetails || 'Details'}:</strong> {request.payment_details}
                  </p>
                  {request.admin_notes && (
                    <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">
                      <strong>{t.wdAdminNotes || 'Admin notes'}:</strong> {request.admin_notes}
                    </p>
                  )}
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                    {t.wdCreated || 'Created'}: {request.created_at ? new Date(request.created_at).toLocaleString(language === 'ru' ? 'ru-RU' : language === 'es' ? 'es-ES' : language === 'pl' ? 'pl-PL' : 'en-US') : '-'}
                    {request.processed_at && ` • ${t.wdProcessed || 'Processed'}: ${new Date(request.processed_at).toLocaleString(language === 'ru' ? 'ru-RU' : language === 'es' ? 'es-ES' : language === 'pl' ? 'pl-PL' : 'en-US')}`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <ConfirmDialog
        open={!!wdConfirmDialog}
        title={wdConfirmDialog?.title || ''}
        message={wdConfirmDialog?.message || ''}
        danger={wdConfirmDialog?.danger}
        confirmLabel={t.confirm || 'Confirm'}
        cancelLabel={t.cancel || 'Cancel'}
        onConfirm={() => wdConfirmDialog?.onConfirm()}
        onCancel={() => setWdConfirmDialog(null)}
      />
    </div>
  );
}

// DepositSection удален - теперь используется DepositPanel из ./trading/DepositPanel

export function TradingTerminal({ user, onLogout, onUserUpdate, language = 'en', setLanguage }: TradingTerminalProps = {}) {
  const t: TradingTranslations = translations[language]?.trading || translations['en'].trading;
  const tNav = translations[language]?.nav || translations['en'].nav;
  
  // Загружаем user из localStorage, если не передан через props
  const [displayUser, setDisplayUser] = useState<any>(user);
  const [profileTab, setProfileTab] = useState<'profile' | 'deposit' | 'withdrawal' | 'settings' | 'support'>('profile');
  // Форма редактирования профиля (логин, email, пароль)
  const [editUsername, setEditUsername] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editCurrentPassword, setEditCurrentPassword] = useState('');
  const [editNewPassword, setEditNewPassword] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [showEditProfileForm, setShowEditProfileForm] = useState(false);
  const [personalPhone, setPersonalPhone] = useState('');
  const [personalCity, setPersonalCity] = useState('');
  const [personalCountry, setPersonalCountry] = useState('');
  const [personalCitizenship, setPersonalCitizenship] = useState('');
  const [personalSaving, setPersonalSaving] = useState(false);
  const [showNotificationsPanel, setShowNotificationsPanel] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  /** Время последнего обновления цены по /ws — для пересчёта позиции на графике */
  const [lastPriceBlinkAt, setLastPriceBlinkAt] = useState(0);
  /** Позиция последней цены по вертикали (0–100%), по видимому диапазону графика */
  const [lastPriceTopPercent, setLastPriceTopPercent] = useState<number | null>(50);
  /** Направление цены для цвета: зелёный вверх, красный вниз */
  const [priceDirection, setPriceDirection] = useState<'up' | 'down' | null>(null);
  const prevPriceRef = useRef<number | null>(null);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [supportMessages, setSupportMessages] = useState<Array<{ id: number; sender_username?: string; is_from_staff: boolean; message: string; created_at: string | null }>>([]);
  const [supportChatLoading, setSupportChatLoading] = useState(false);
  const [supportChatSending, setSupportChatSending] = useState(false);
  const [supportChatError, setSupportChatError] = useState<string | null>(null);
  const supportChatInputRef = useRef<HTMLTextAreaElement>(null);
  const supportChatListRef = useRef<HTMLDivElement>(null);
  
  // Состояние темы
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    // По умолчанию проверяем системную тему
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  
  // Применяем тему к документу
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);
  
  useEffect(() => {
    if (user) {
      setDisplayUser(user);
    } else {
      try {
        const savedUser = localStorage.getItem('user');
        if (savedUser && savedUser !== 'undefined' && savedUser !== 'null') {
          const parsed = JSON.parse(savedUser);
          setDisplayUser(parsed);
        } else if (savedUser === 'undefined' || savedUser === 'null') {
          localStorage.removeItem('user');
        }
      } catch (e) {
        if (import.meta.env.DEV) console.error('Error loading user from localStorage:', e);
        localStorage.removeItem('user');
      }
    }
  }, [user]);

  // (Один вызов /api/auth/me при старте — см. useEffect «loadMeOnce» ниже, после контекста)

  const effectiveUser = user ?? displayUser;

  useEffect(() => {
    if (effectiveUser) {
      setEditUsername(effectiveUser.username ?? '');
      setEditEmail(effectiveUser.email ?? '');
      setPersonalPhone(effectiveUser.phone ?? '');
      setPersonalCity(effectiveUser.city ?? '');
      setPersonalCountry(effectiveUser.country ?? '');
      setPersonalCitizenship(effectiveUser.citizenship ?? '');
    }
  }, [effectiveUser?.id, effectiveUser?.username, effectiveUser?.email]);
  
  const [selectedInstrument, setSelectedInstrument] = useState<string | null>(() => sessionStorage.getItem('trading_instrument'));
  const [savedSelectedInstrument, setSavedSelectedInstrument] = useState<string | null>(null); // Сохраняем выбранный инструмент при переключении
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [watchlistProfileSymbol, setWatchlistProfileSymbol] = useState<string | null>(null);
  const [selectedSidebar, setSelectedSidebar] = useState<string>(() => sessionStorage.getItem('trading_sidebar') || 'trades');
  const [showBanner, setShowBanner] = useState(true);
  
  // Состояние для обратного отсчета дней
  const [daysLeft, setDaysLeft] = useState<number>(7);
  
  // Дедлайн и статус ID задаются одним вызовом /api/auth/me при монтировании (см. loadMeOnce ниже)
  
  const [showMobileWatchlist, setShowMobileWatchlist] = useState(false);
  const [isWatchlistCollapsed, setIsWatchlistCollapsed] = useState(false);
  const [favoriteInstruments, setFavoriteInstruments] = useState<Set<string>>(new Set());
  const [isUpdatingFavorite, setIsUpdatingFavorite] = useState(false);
  const [isCategoriesCollapsed, setIsCategoriesCollapsed] = useState(false);
  const [instruments, setInstruments] = useState<Instrument[]>([]);
  /** Общее число инструментов по текущему фильтру (с бэкенда). null = пагинация не поддерживается или ещё не загружено */
  const [instrumentsTotal, setInstrumentsTotal] = useState<number | null>(null);
  const [watchlistDisplayedCount, setWatchlistDisplayedCount] = useState(4);
  const WATCHLIST_PAGE_SIZE = 4;
  /** Размер страницы при запросе к API (если бэкенд поддерживает limit/offset) */
  const INSTRUMENTS_API_PAGE_SIZE = 4;
  /** Лимит при загрузке для вкладки «Избранное» (без category), чтобы среди ответа оказались избранные пары */
  const FAVORITES_LOAD_LIMIT = 100;
  const [loadingInstruments, setLoadingInstruments] = useState(true);
  const [loadingMoreInstruments, setLoadingMoreInstruments] = useState(false);
  /** Категория, по которой сейчас загружены инструменты (для пагинации) */
  const loadedCategoryRef = useRef<string | null>(null);
  /** Текущий поисковый запрос (если ввод в поле поиска — загрузка по API с параметром search) */
  const loadedSearchRef = useRef<string | null>(null);
  /** Список символов избранного как вернул API (для загрузки по GET /api/instruments/{symbol}) */
  const favoriteSymbolsListRef = useRef<string[]>([]);
  // Фильтр по открытым/закрытым биржам в watchlist
  const [exchangeFilter, setExchangeFilter] = useState<'all' | 'open' | 'closed'>('open');
  const [watchlistSearch, setWatchlistSearch] = useState('');
  const [watchlistExchangeFilter, setWatchlistExchangeFilter] = useState<string>('');
  const [refreshInstrumentsTrigger, setRefreshInstrumentsTrigger] = useState(0);
  const [exchangeStatusMap, setExchangeStatusMap] = useState<Record<string, boolean>>({});
  // Refs for exchange filters (accessed inside loadInstrumentsPage callback to avoid stale closures)
  const exchangeFilterRef = useRef<'all' | 'open' | 'closed'>('open');
  exchangeFilterRef.current = exchangeFilter;
  const watchlistExchangeFilterRef = useRef<string>('');
  watchlistExchangeFilterRef.current = watchlistExchangeFilter;
  // История цен для мини-графиков (храним последние 30 точек для каждого инструмента)
  const [priceHistory, setPriceHistory] = useState<Map<string, number[]>>(new Map());
  
  // Функция для генерации SVG path из массива цен
  const generateChartPath = (prices: number[]): string => {
    if (prices.length === 0) return 'M 0,25 L 100,25';
    if (prices.length === 1) {
      const y = 25; // Центр по вертикали
      return `M 0,${y} L 100,${y}`;
    }
    
    const maxPrice = Math.max(...prices);
    const minPrice = Math.min(...prices);
    const priceRange = maxPrice - minPrice || 1; // Избегаем деления на ноль
    const width = 100;
    const height = 50;
    const padding = 5; // Отступы сверху и снизу
    
    const points = prices.map((price, index) => {
      const x = (index / (prices.length - 1)) * width;
      // Инвертируем Y (0 вверху, height внизу), нормализуем цену
      const normalizedPrice = (price - minPrice) / priceRange;
      const y = height - padding - (normalizedPrice * (height - padding * 2));
      return `${x},${y}`;
    });
    
    return `M ${points.join(' L ')}`;
  };
  
  // Используем баланс и ордера из контекста вместо локального состояния
  const { balance, loadingBalance, setLoadingBalance, creditAmount, creditAccount, setBalance, setCreditAmount, setCreditBalance, setCreditAccount, setCreditEnabled, setLeverageEnabled, setDisabledMarkets, setTotalClosedPL, orders, setOrders, setByInstrument, netPL, setNetPL, netPLPct, setNetPLPct, byInstrument, freeMargin, setFreeMargin, margin, setMargin, usedCredit, setUsedCredit, creditEnabled, leverageEnabled, disabledMarkets, totalClosedPL } = useTradingContext();
  
  // Balance loaded by loadMeOnce effect below (single /api/auth/me fetch)
  
  const [showOrderPanel, setShowOrderPanel] = useState(false);
  const [showSellPanel, setShowSellPanel] = useState(false);
  const [sellOrderId, setSellOrderId] = useState<number | null>(null);
  const [sellQuantity, setSellQuantity] = useState<number>(1);
  const [sellPreview, setSellPreview] = useState<{ estimated_pl: number; estimated_pl_pct: number } | null>(null);
  const [loadingSellPreview, setLoadingSellPreview] = useState(false);
  const [editSlTpOrderId, setEditSlTpOrderId] = useState<number | null>(null);
  const [editSlTpSl, setEditSlTpSl] = useState<string>('');
  const [editSlTpTp, setEditSlTpTp] = useState<string>('');
  const [shareOrder, setShareOrder] = useState<any | null>(null);
  const [shareOrderClosed, setShareOrderClosed] = useState(false);
  const shareCardRef = useRef<HTMLDivElement>(null);
  const [liquidationAlerts, setLiquidationAlerts] = useState<{ id: number; free_margin: number; margin: number; message: string | null; created_at: string | null; resolved_at: string | null; active: boolean }[]>([]);
  const [activeAlertsCount, setActiveAlertsCount] = useState(0);
  const [, setOrderType] = useState<'buy' | 'sell'>('buy');
  const [quantity, setQuantity] = useState<number>(4);
  const [showAdvancedOrders, setShowAdvancedOrders] = useState(false);
  const [buyWhenPrice, setBuyWhenPrice] = useState(false);
  const [buyWhenPriceValue, setBuyWhenPriceValue] = useState<string>('');
  const [stopLoss, setStopLoss] = useState(false);
  const [stopLossValue, setStopLossValue] = useState<string>('');
  const [takeProfit, setTakeProfit] = useState(false);
  const [takeProfitValue, setTakeProfitValue] = useState<string>('');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [showOrderConfirm, setShowOrderConfirm] = useState(false);
  const [showSellConfirm, setShowSellConfirm] = useState(false);
  const [isClosingOrder, setIsClosingOrder] = useState(false);
  const [closeConfirmOrderId, setCloseConfirmOrderId] = useState<number | null>(null);
  const [closeAllInstrument, setCloseAllInstrument] = useState<string | null>(null);
  const [leverage, setLeverage] = useState<number>(1);
  const [showTradesPanel, setShowTradesPanel] = useState(false);
  const [showPortfolioPanel, setShowPortfolioPanel] = useState(() => (sessionStorage.getItem('trading_sidebar') || 'trades') === 'portfolio');
  const [showCreditConditionsPanel, setShowCreditConditionsPanel] = useState(() => (sessionStorage.getItem('trading_sidebar') || 'trades') === 'credit');
  const [showReferralPanel, setShowReferralPanel] = useState(() => (sessionStorage.getItem('trading_sidebar') || 'trades') === 'referral');
  const [referralPanelLoading, setReferralPanelLoading] = useState(false);

  // При открытии панели «Условия и реклама» один раз подгружаем данные с сервера (referral_code и т.д.)
  const prevShowReferralRef = useRef(false);
  useEffect(() => {
    const justOpened = showReferralPanel && !prevShowReferralRef.current;
    prevShowReferralRef.current = showReferralPanel;
    if (!justOpened) return;
    const token = localStorage.getItem('auth_token');
    if (!token) return;
    let cancelled = false;
    setReferralPanelLoading(true);
    (async () => {
      try {
        const res = await fetch(`${getServerUrl()}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
        });
        if (!res.ok || cancelled) {
          setReferralPanelLoading(false);
          return;
        }
        const data = await res.json().catch(() => null);
        if (data && !cancelled) {
          setDisplayUser(data);
          onUserUpdate?.(data);
          try {
            localStorage.setItem('user', JSON.stringify(data));
          } catch (_) {}
        }
      } catch (_) {}
      if (!cancelled) setReferralPanelLoading(false);
    })();
    return () => { cancelled = true; };
  }, [showReferralPanel]);

  // Sell preview: only from backend (GET /api/orders/:id/sell-preview?quantity=N)
  useEffect(() => {
    if (sellOrderId == null) {
      setSellPreview(null);
      setLoadingSellPreview(false);
      return;
    }
    let cancelled = false;
    setLoadingSellPreview(true);
    setSellPreview(null);
    const token = localStorage.getItem('auth_token');
    if (!token) {
      setLoadingSellPreview(false);
      return;
    }
    (async () => {
      try {
        const res = await fetch(
          `${getServerUrl()}/api/orders/${sellOrderId}/sell-preview?quantity=${encodeURIComponent(sellQuantity)}`,
          { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } }
        );
        if (cancelled) return;
        setLoadingSellPreview(false);
        if (!res.ok) {
          setSellPreview(null);
          return;
        }
        const data = await res.json().catch(() => null);
        if (cancelled || !data) {
          setSellPreview(null);
          return;
        }
        const pl = data.estimated_pl != null ? Number(data.estimated_pl) : null;
        const pct = data.estimated_pl_pct != null ? Number(data.estimated_pl_pct) : null;
        if (pl != null && pct != null) setSellPreview({ estimated_pl: pl, estimated_pl_pct: pct });
        else setSellPreview(null);
      } catch {
        if (!cancelled) {
          setLoadingSellPreview(false);
          setSellPreview(null);
        }
      }
    })();
    return () => { cancelled = true; };
  }, [sellOrderId, sellQuantity]);

  const [creditAgreeChecked, setCreditAgreeChecked] = useState(false);
  const [creditSigning, setCreditSigning] = useState(false);
  const [creditSignedAtLocal, setCreditSignedAtLocal] = useState<string | null>(null);
  const [showProfilePanel, setShowProfilePanel] = useState(false);
  const [generalConfirm, setGeneralConfirm] = useState<{ title: string; message: string; danger?: boolean; confirmLabel?: string; onConfirm: () => void } | null>(null);
  const [avatarTs, setAvatarTs] = useState(() => Date.now());
  const [avatarUploading, setAvatarUploading] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [showFloatingSupportButton, setShowFloatingSupportButton] = useState(() => {
    try { return localStorage.getItem('floating_support_chat') !== 'hidden'; } catch { return true; }
  });
  const [showFloatingChatPanel, setShowFloatingChatPanel] = useState(false);
  // orders теперь берется из контекста, удалено локальное состояние
  const [netAmount, setNetAmount] = useState<number>(0);
  const [idVerificationStatus, setIdVerificationStatus] = useState<string>('pending');
  const [idDocumentPath, setIdDocumentPath] = useState<string | null>(null);
  const [uploadingId, setUploadingId] = useState(false);
  // netPL теперь берется из контекста, удалено локальное состояние
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [closedOrders, setClosedOrders] = useState<any[]>([]);
  const [loadingClosedOrders, setLoadingClosedOrders] = useState(false);
  const [portfolioTab, setPortfolioTab] = useState<'trades' | 'orders' | 'alerts' | 'closed'>('trades');
  const [expandedInstruments, setExpandedInstruments] = useState<Set<string>>(new Set());
  const [expandAll, setExpandAll] = useState(false);
  const [portfolioCategoryFilter, setPortfolioCategoryFilter] = useState<string | null>(null);
  const [currentInterval, setCurrentInterval] = useState<string>(() => {
    const saved = sessionStorage.getItem('trading_interval') || '5';
    // Stocks have no reliable 1m/5m data — default to 1H on reload
    const savedCat = (sessionStorage.getItem('trading_instrument_category') || '').toLowerCase();
    if ((savedCat === 'stock' || savedCat === 'stocks') && (saved === '1' || saved === '5')) return '60';
    return saved;
  });
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const selectedInstrumentRef = useRef<string | null>(selectedInstrument);
  const hasSetDefaultInstrument = useRef<boolean>(selectedInstrument != null);
  /** Latest bar price per symbol from TradingView chart — used as fallback when instrument is not yet in the instruments array */
  const latestBarPriceRef = useRef<Map<string, number>>(new Map());
  const priceUpdateBlinkRequestedRef = useRef(false);
  const setChartIntervalRef = useRef<((interval: string) => void) | null>(null);

  // Persist trading state to sessionStorage so page refresh keeps the same view
  useEffect(() => {
    if (selectedInstrument) {
      sessionStorage.setItem('trading_instrument', selectedInstrument);
      const inst = instruments.find(i => i.name === selectedInstrument);
      if (inst?.category) sessionStorage.setItem('trading_instrument_category', inst.category);
    }
  }, [selectedInstrument, instruments]);
  useEffect(() => {
    sessionStorage.setItem('trading_interval', currentInterval);
  }, [currentInterval]);
  useEffect(() => {
    sessionStorage.setItem('trading_sidebar', selectedSidebar);
  }, [selectedSidebar]);

  /** Применить объект ответа /api/auth/me или me_update к контексту (баланс, кредит, маржа и т.д.) */
  const applyMeDataToContext = useCallback((d: Record<string, unknown>) => {
    if (d.balance !== null && d.balance !== undefined) {
      const v = parseFloat(String(d.balance));
      setBalance(Number.isFinite(v) ? v : null);
    }
    if (d.credit_amount !== null && d.credit_amount !== undefined) {
      const v = parseFloat(String(d.credit_amount));
      setCreditAmount(Number.isFinite(v) ? v : null);
    }
    if (d.credit_balance !== null && d.credit_balance !== undefined) {
      const v = parseFloat(String(d.credit_balance));
      setCreditBalance(Number.isFinite(v) ? v : null);
    }
    if (d.credit_account !== null && d.credit_account !== undefined) {
      const v = parseFloat(String(d.credit_account));
      setCreditAccount(Number.isFinite(v) ? v : null);
    } else if ('credit_account' in d) setCreditAccount(null);
    if (d.free_margin !== null && d.free_margin !== undefined) {
      const v = parseFloat(String(d.free_margin));
      setFreeMargin(Number.isFinite(v) ? v : null);
    }
    if (d.margin !== null && d.margin !== undefined) {
      const v = parseFloat(String(d.margin));
      setMargin(Number.isFinite(v) ? v : null);
    }
    const usedRaw = d.used_credit ?? d.credit_used;
    if (usedRaw !== null && usedRaw !== undefined) {
      const v = parseFloat(String(usedRaw));
      setUsedCredit(Number.isFinite(v) ? v : null);
    }
    if (d.net_pl !== null && d.net_pl !== undefined) {
      const v = parseFloat(String(d.net_pl));
      setNetPL(Number.isFinite(v) ? v : 0);
    }
    if (d.net_pl_pct !== null && d.net_pl_pct !== undefined) {
      const v = parseFloat(String(d.net_pl_pct));
      setNetPLPct(Number.isFinite(v) ? v : null);
    } else if ('net_pl_pct' in d) setNetPLPct(null);
    if (d.total_closed_pl !== null && d.total_closed_pl !== undefined) {
      const v = parseFloat(String(d.total_closed_pl));
      setTotalClosedPL(Number.isFinite(v) ? v : null);
    } else if ('total_closed_pl' in d) setTotalClosedPL(null);
    if ('credit_enabled' in d) setCreditEnabled(!!d.credit_enabled);
    if ('leverage_enabled' in d) setLeverageEnabled(!!d.leverage_enabled);
    if (Array.isArray(d.disabled_markets)) setDisabledMarkets(d.disabled_markets as string[]);
  }, [setBalance, setCreditAmount, setCreditBalance, setCreditAccount, setFreeMargin, setMargin, setUsedCredit, setNetPL, setNetPLPct, setTotalClosedPL, setCreditEnabled, setLeverageEnabled, setDisabledMarkets]);

  // Один раз при монтировании: /api/auth/me (user, баланс, кредит, дедлайн). Дальше — по WS (me_update).
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      setLoadingBalance(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${getServerUrl()}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
        });
        if (!res.ok || cancelled) return;
        const data = await res.json().catch(() => null) as Record<string, unknown> | null;
        if (!data || cancelled) return;
        applyMeDataToContext(data);
        setDisplayUser(data as any);
        onUserUpdate?.(data as any);
        try { localStorage.setItem('user', JSON.stringify(data)); } catch (_) {}
        if (data.id_verification_status != null) setIdVerificationStatus(String(data.id_verification_status));
        if (data.id_document_path != null && data.id_document_path !== '') setIdDocumentPath('uploaded');
        if (data.id_upload_deadline != null) {
          const deadline = new Date(data.id_upload_deadline as string | number);
          setDaysLeft(Math.max(0, Math.ceil((deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24))));
        } else if (data.id_upload_days_left !== undefined) {
          setDaysLeft(Math.max(0, Number(data.id_upload_days_left)));
        }
        // Apply server-saved theme preference
        const serverTheme = data.preferred_theme as string | undefined;
        if (serverTheme === 'dark' || serverTheme === 'light') {
          setIsDarkMode(prev => {
            const want = serverTheme === 'dark';
            if (prev !== want) return want;
            return prev;
          });
        }
        // Apply server-saved language preference
        const serverLang = data.preferred_language as string | undefined;
        if (serverLang && ['en', 'ru', 'es', 'pl'].includes(serverLang)) {
          const cur = localStorage.getItem('preferred_language');
          if (cur !== serverLang) {
            setLanguage?.(serverLang as any);
            localStorage.setItem('preferred_language', serverLang);
          }
        }
      } catch (_) {
        /* balance stays null — shows $0.00 */
      } finally {
        if (!cancelled) setLoadingBalance(false);
      }
    })();
    return () => { cancelled = true; };
  }, [applyMeDataToContext]);

  // Загрузка избранных пар с бэкенда при старте (чтобы вкладка «Избранное» отображала список)
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${getServerUrl()}/api/favorites`, {
          headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
        });
        if (!res.ok || cancelled) return;
        const data = await res.json().catch(() => null) as Record<string, unknown> | null;
        if (!data || cancelled) return;
        // Поддержка разных форматов: { favorites: [ { instrument_symbol }, ... ] } или { favorites: [ "SYMBOL", ... ] } или { data: { favorites: [...] } }
        const raw = (data.favorites ?? (data.data as Record<string, unknown>)?.favorites) as unknown;
        const list = Array.isArray(raw) ? raw : [];
        const symbols = new Set<string>();
        const symbolList: string[] = [];
        for (const f of list) {
          const sym = typeof f === 'string' ? f : (f && typeof f === 'object' && (('instrument_symbol' in f && (f as any).instrument_symbol) || ('symbol' in f && (f as any).symbol)));
          if (typeof sym === 'string' && sym.trim()) {
            const s = sym.trim();
            symbols.add(s);
            symbols.add(s.replace(/\//g, '').toUpperCase());
            symbolList.push(s);
          }
        }
        favoriteSymbolsListRef.current = symbolList;
        setFavoriteInstruments(symbols);
        // Выбираем первый избранный инструмент как начальный (если ещё не выбран)
        if (symbolList.length > 0 && !hasSetDefaultInstrument.current) {
          setSelectedInstrument(symbolList[0]);
          hasSetDefaultInstrument.current = true;
        }
        // Если уже открыта вкладка «Избранное», подгружаем инструменты по этим символам
        if (symbolList.length > 0) setRefreshInstrumentsTrigger(prev => prev + 1);
      } catch (_) {}
    })();
    return () => { cancelled = true; };
  }, []);
  
  // Используем хук для управления TradingView виджетом
  // КРИТИЧНО: Не используем первый инструмент из списка, только selectedInstrument
  // Это предотвращает инициализацию с неправильным символом
  // Цена с графика (bar_update) подставляется в кнопки/watchlist, если по /ws нет price_update для этого инструмента
  const onBarPriceFromChart = useCallback((symbol: string, price: number) => {
    if (!Number.isFinite(price)) return;
    const symNorm = (s: string) => s.replace(/\//g, '').toUpperCase();
    const symbolNorm = symNorm(symbol);
    latestBarPriceRef.current.set(symbol, price);
    latestBarPriceRef.current.set(symbolNorm, price);
    setInstruments(prev => {
      let found = false;
      const updated = prev.map(inst => {
        if (inst.name === symbol || symNorm(inst.name) === symbolNorm) {
          found = true;
          const priceStr = formatPrice(price, inst.category);
          return { ...inst, sellPrice: priceStr, buyPrice: priceStr };
        }
        return inst;
      });
      if (found) return updated;
      // Instrument not yet in array (e.g. favorite loaded before instruments API) — add a stub
      // so selectedData finds it and displays the price from the chart
      const category = (symbol.includes('/') || symbol.endsWith('USD')) ? 'crypto' : 'commodity';
      const priceStr = formatPrice(price, category);
      return [...prev, {
        name: symbol,
        icon: '📈',
        change: '—',
        changePercent: '',
        sellPrice: priceStr,
        buyPrice: priceStr,
        chartPath: '',
        chartColor: '#3b82f6',
        category,
      }];
    });
  }, [setInstruments]);

  const hookResult = useTradingViewWidget({
    containerRef: chartContainerRef,
    defaultSymbol: selectedInstrument ?? undefined,
    defaultInterval: currentInterval,
    getUserId: () => {
      if (user && (user as any).id != null) return String((user as any).id);
      try {
        const u = localStorage.getItem('user');
        if (u && u !== 'undefined' && u !== 'null') { const p = JSON.parse(u); return p?.id != null ? String(p.id) : null; }
      } catch { /* ignore */ }
      return null;
    },
    onBarPrice: onBarPriceFromChart,
    onReady: () => {
      // Виджет готов - если есть selectedInstrument, обновляем символ с небольшой задержкой
      // Это гарантирует, что виджет полностью инициализирован
      if (selectedInstrument && tvWidget) {
        setTimeout(() => {
          if (selectedInstrument && tvWidget && widgetReady) {
            try {
              updateChartSymbol(selectedInstrument);
            } catch (error) {
              if (import.meta.env.DEV) console.error(`❌ [TradingTerminal] Error calling updateChartSymbol in onReady:`, error);
            }
          }
        }, 100);
      }
    },
    onError: (error) => {
      if (import.meta.env.DEV) console.error('TradingView widget error:', error);
    },
    isDarkMode,
  });

  // Деструктурируем результат хука
  const {
    widget: tvWidget,
    widgetReady,
    updateSymbol: updateChartSymbol,
    updateLastBar: updateLastBarFromHook,
  } = hookResult;

  // Refs for values used inside the WS onmessage closure (which has [] deps)
  const widgetReadyRef = useRef(widgetReady);
  const tvWidgetRef = useRef(tvWidget);
  const updateLastBarRef = useRef(updateLastBarFromHook);
  useEffect(() => { widgetReadyRef.current = widgetReady; }, [widgetReady]);
  useEffect(() => { tvWidgetRef.current = tvWidget; }, [tvWidget]);
  useEffect(() => { updateLastBarRef.current = updateLastBarFromHook; }, [updateLastBarFromHook]);

  // Hide native TradingView price line for stocks (always) and other instruments when market is closed
  // Also hide OHLC legend values for all instruments
  useEffect(() => {
    if (!tvWidget || !widgetReady || !selectedInstrument) return;
    const inst = instruments.find(i => i.name === selectedInstrument);
    const category = inst?.category;
    const cat = (category || '').toLowerCase();
    const isStock = cat === 'stock' || cat === 'stocks';
    const exchange = inst?.exchange;
    const { isOpen } = getMarketStatus(category, exchange);
    const showPrice = isStock ? false : isOpen;
    const overrides = {
      'mainSeriesProperties.showPriceLine': showPrice,
      'scalesProperties.showSeriesLastValue': showPrice,
      'paneProperties.legendProperties.showSeriesOHLC': false,
      'paneProperties.legendProperties.showBarChange': false,
    };
    try { tvWidget.applyOverrides(overrides); } catch (_) {}
    // Reapply after symbol loads — TradingView resets overrides on symbol change
    const t = setTimeout(() => {
      try { tvWidget.applyOverrides(overrides); } catch (_) {}
    }, 800);
    return () => clearTimeout(t);
  }, [tvWidget, widgetReady, selectedInstrument, instruments]);

  // Функция для изменения интервала свечей (как в Birja)
  const setChartInterval = useCallback((interval: string) => {
    // Проверяем, что TradingView виджет инициализирован и готов
    if (!tvWidget) {
      return;
    }
    
    if (!widgetReady) {
      return;
    }
    
    try {
      // Пробуем использовать activeChart() - это правильный способ для TradingView
      if (typeof (tvWidget as any).activeChart === 'function') {
        const chart = (tvWidget as any).activeChart();
        if (chart && typeof chart.setResolution === 'function') {
          chart.setResolution(interval, () => {
            setCurrentInterval(interval); // Обновляем состояние текущего интервала
          });
          return;
        }
      }
      
      // Fallback: пробуем использовать chart()
      if (typeof (tvWidget as any).chart === 'function') {
        const chart = (tvWidget as any).chart();
        if (chart && typeof chart.setResolution === 'function') {
          chart.setResolution(interval, () => {
            setCurrentInterval(interval);
          });
          return;
        }
      }
      
      // Fallback: пробуем использовать setInterval напрямую
      if (typeof (tvWidget as any).setInterval === 'function') {
        (tvWidget as any).setInterval(interval, () => {
          setCurrentInterval(interval);
        });
        return;
      }
    } catch (e) {
      // Silent fail
    }
  }, [tvWidget, widgetReady]);

  // Сохраняем функцию в ref сразу после создания (не только в useEffect)
  if (typeof setChartInterval === 'function' && setChartIntervalRef.current !== setChartInterval) {
    setChartIntervalRef.current = setChartInterval;
    if (import.meta.env.DEV) {
      (window as any).__setChartIntervalFn = setChartInterval;
    }
  }

  // Загружаем статус верификации ID
  const loadIdStatus = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      if (!token) return;
      
      const serverUrl = getServerUrl();
      const response = await fetch(`${serverUrl}/api/user/id-status`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setIdVerificationStatus(data.verification_status || 'pending');
        setIdDocumentPath(data.has_document ? 'uploaded' : null);
      }
    } catch (error) {
      if (import.meta.env.DEV) console.error('Error loading ID status:', error);
    }
  };


  // Преобразование элемента API в Instrument (общая логика для первой загрузки и подгрузки)
  const mapApiInstrumentsToState = useCallback((rawList: any[], initialHistory: Map<string, number[]>) => {
    return (rawList || []).map((inst: any) => {
      const basePrice = Number(inst.base_price) || 0;
      const hasPrice = basePrice > 0;
      const displayPrice = hasPrice ? basePrice : 0;
      const history = initialHistory.get(inst.symbol) || Array(10).fill(displayPrice);
      const chartPath = generateChartPath(history);
      const isOpen = typeof (inst as { is_market_open?: boolean }).is_market_open === 'boolean'
        ? (inst as { is_market_open: boolean }).is_market_open
        : getMarketStatus(inst.category || 'commodity', inst.exchange).isOpen;
      return {
        name: inst.symbol,
        icon: getIconForSymbol(inst.symbol, inst.category),
        change: inst.change != null && Number.isFinite(Number(inst.change))
          ? (Number(inst.change) >= 0 ? `+${Number(inst.change).toFixed(2)}` : Number(inst.change).toFixed(2))
          : '0.00',
        changePercent: inst.change_percent != null && Number.isFinite(Number(inst.change_percent))
          ? (Number(inst.change_percent) >= 0 ? `+${Number(inst.change_percent).toFixed(2)}%` : `${Number(inst.change_percent).toFixed(2)}%`)
          : '0.00%',
        sellPrice: hasPrice ? formatPrice(basePrice, inst.category) : '—',
        buyPrice: hasPrice ? formatPrice(basePrice, inst.category) : '—',
        chartPath,
        chartColor: '#a855f7',
        category: inst.category || 'commodity',
        exchange: inst.exchange || undefined,
        companyName: inst.name || undefined,
        high24h: undefined,
        low24h: undefined,
        volume24h: undefined,
        marketStatus: { isOpen, statusText: isOpen ? t.marketStatus.open : t.marketStatus.closed },
        minQuantity: inst.min_quantity != null ? Number(inst.min_quantity) : 1,
      } as Instrument;
    });
  }, [t.marketStatus]);

  // Загрузка инструментов: при append=true добавляем к текущим, иначе заменяем. Поддержка limit/offset/category/search на бэкенде (см. BACKEND_TZ §10).
  const loadInstrumentsPage = useCallback(async (category: string | null, offset: number, append: boolean, searchQuery?: string, limitOverride?: number) => {
    const isLoadMore = append;
    if (!isLoadMore) setLoadingInstruments(true);
    else setLoadingMoreInstruments(true);
    try {
      const serverUrl = getServerUrl();
      const params = new URLSearchParams();
      const limit = limitOverride ?? INSTRUMENTS_API_PAGE_SIZE;
      params.set('limit', String(limit));
      params.set('offset', String(offset));
      if (category && category !== 'favorites') params.set('category', category);
      if (searchQuery && searchQuery.trim()) params.set('search', searchQuery.trim());
      // Server-side exchange filters
      if (exchangeFilterRef.current !== 'all') {
        params.set('exchange_status', exchangeFilterRef.current);
      }
      if (watchlistExchangeFilterRef.current) {
        params.set('exchange', watchlistExchangeFilterRef.current);
      }

      const authToken = typeof localStorage !== 'undefined' ? localStorage.getItem('auth_token') : null;
      const headers: Record<string, string> = { 'Accept': 'application/json' };
      if (authToken) headers['Authorization'] = `Bearer ${authToken}`;

      const url = `${serverUrl}/api/instruments?${params.toString()}`;
      const TIMEOUT_MS = 30_000;
      const MAX_RETRIES = 2;
      let response!: Response;
      for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);
        try {
          response = await fetch(url, { method: 'GET', headers, signal: controller.signal });
          clearTimeout(timeoutId);
          break; // success
        } catch (fetchError: any) {
          clearTimeout(timeoutId);
          if (attempt < MAX_RETRIES && (fetchError.name === 'AbortError' || fetchError.message?.includes('Failed to fetch'))) {
            await new Promise(r => setTimeout(r, 1000 * (attempt + 1))); // backoff 1s, 2s
            continue;
          }
          if (fetchError.name === 'AbortError') throw new Error('Request timeout - server is not responding');
          if (fetchError.message?.includes('Failed to fetch')) throw new Error('Cannot connect to server. Is it running on port 3001?');
          throw fetchError;
        }
      }

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const list = data.instruments || [];
      const totalFromApi = typeof data.total === 'number' ? data.total : null;

      const initialHistory = new Map<string, number[]>();
      list.forEach((inst: any) => {
        const basePrice = Number(inst.base_price) || 0;
        initialHistory.set(inst.symbol, Array(10).fill(basePrice > 0 ? basePrice : 0));
      });
      setPriceHistory(prev => {
        const next = new Map(prev);
        initialHistory.forEach((h, sym) => { if (!next.has(sym)) next.set(sym, h); });
        return next;
      });

      const instrumentsData = mapApiInstrumentsToState(list, initialHistory);

      if (append) {
        setInstruments(prev => [...prev, ...instrumentsData]);
      } else {
        setInstruments(instrumentsData);
        setWatchlistDisplayedCount(WATCHLIST_PAGE_SIZE);
      }
      setInstrumentsTotal(totalFromApi);
      if (searchQuery?.trim()) loadedSearchRef.current = searchQuery.trim();
      else loadedSearchRef.current = null;

      if (instrumentsData.length > 0 && !hasSetDefaultInstrument.current) {
        const eth = instrumentsData.find((i: Instrument) => i.name === 'ETH/USD' || i.name === 'ETHUSD');
        setSelectedInstrument(eth ? eth.name : instrumentsData[0].name);
        hasSetDefaultInstrument.current = true;
      }
    } catch (error: any) {
      if (import.meta.env.DEV) console.error('❌ Error loading instruments:', error?.message ?? error);
      if (!append) setInstruments([]);
    } finally {
      setLoadingInstruments(false);
      setLoadingMoreInstruments(false);
    }
  }, [mapApiInstrumentsToState, INSTRUMENTS_API_PAGE_SIZE]);

  // Загрузка инструментов для вкладки «Избранное» по каждому символу (GET /api/instruments/{symbol}), т.к. без category бэкенд может вернуть пустой список
  const loadFavoritesInstruments = useCallback(async () => {
    const symbols = favoriteSymbolsListRef.current;
    if (!symbols.length) {
      setInstruments([]);
      setInstrumentsTotal(0);
      setLoadingInstruments(false);
      return;
    }
    setLoadingInstruments(true);
    try {
      const serverUrl = getServerUrl();
      const authToken = typeof localStorage !== 'undefined' ? localStorage.getItem('auth_token') : null;
      const headers: Record<string, string> = { Accept: 'application/json' };
      if (authToken) headers['Authorization'] = `Bearer ${authToken}`;
      const results = await Promise.all(
        symbols.map(async (sym) => {
          const res = await fetch(`${serverUrl}/api/instruments/${encodeURIComponent(sym)}`, { method: 'GET', headers });
          if (!res.ok) return null;
          const data = await res.json().catch(() => null) as { instrument?: any } | null;
          return data?.instrument ?? null;
        })
      );
      const list = results.filter((inst): inst is any => inst != null);
      const initialHistory = new Map<string, number[]>();
      list.forEach((inst: any) => {
        const basePrice = Number(inst.base_price) || 0;
        initialHistory.set(inst.symbol, Array(10).fill(basePrice > 0 ? basePrice : 0));
      });
      setPriceHistory(prev => {
        const next = new Map(prev);
        initialHistory.forEach((h, sym) => { if (!next.has(sym)) next.set(sym, h); });
        return next;
      });
      const instrumentsData = mapApiInstrumentsToState(list, initialHistory);
      setInstruments(instrumentsData);
      setInstrumentsTotal(instrumentsData.length);
      setWatchlistDisplayedCount(WATCHLIST_PAGE_SIZE);
    } catch (e: any) {
      if (import.meta.env.DEV) console.error('❌ Error loading favorites instruments:', e?.message ?? e);
      setInstruments([]);
      setInstrumentsTotal(0);
    } finally {
      setLoadingInstruments(false);
    }
  }, [mapApiInstrumentsToState]);

  // Первая загрузка и при смене категории. Для «Избранное» — загрузка по каждому символу (GET /api/instruments/{symbol}), иначе по category/search.
  useEffect(() => {
    if (watchlistSearch.trim()) return;
    loadedCategoryRef.current = selectedCategory;
    loadedSearchRef.current = null;
    if (selectedCategory === 'favorites') {
      loadFavoritesInstruments();
      return;
    }
    loadInstrumentsPage(selectedCategory ?? null, 0, false);
  }, [refreshInstrumentsTrigger, selectedCategory, loadInstrumentsPage, loadFavoritesInstruments]);

  // Reload instruments when exchange filters change (server-side filtering)
  const prevExchangeFilterRef = useRef(exchangeFilter);
  const prevWatchlistExchangeFilterRef = useRef(watchlistExchangeFilter);
  useEffect(() => {
    // Skip on initial mount (the category useEffect above handles it)
    if (prevExchangeFilterRef.current === exchangeFilter && prevWatchlistExchangeFilterRef.current === watchlistExchangeFilter) return;
    prevExchangeFilterRef.current = exchangeFilter;
    prevWatchlistExchangeFilterRef.current = watchlistExchangeFilter;
    if (watchlistSearch.trim()) {
      loadInstrumentsPage(null, 0, false, watchlistSearch.trim());
    } else if (selectedCategory === 'favorites') {
      // Favorites are loaded per-symbol; exchange filter still applied client-side as safety net
      return;
    } else {
      loadInstrumentsPage(selectedCategory ?? null, 0, false);
    }
  }, [exchangeFilter, watchlistExchangeFilter, selectedCategory, watchlistSearch, loadInstrumentsPage]);

  // When selectedInstrument is set (e.g. from favorites) but not found in instruments array,
  // fetch it directly from /api/instruments/{symbol} so prices are displayed immediately
  const fetchedMissingInstrumentRef = useRef<string | null>(null);
  useEffect(() => {
    if (!selectedInstrument) return;
    // Already in instruments array — no action needed
    if (instruments.some(i => i.name === selectedInstrument)) {
      fetchedMissingInstrumentRef.current = null;
      return;
    }
    // Already fetched this one — avoid infinite loop
    if (fetchedMissingInstrumentRef.current === selectedInstrument) return;
    fetchedMissingInstrumentRef.current = selectedInstrument;

    let cancelled = false;
    (async () => {
      try {
        const serverUrl = getServerUrl();
        const authToken = typeof localStorage !== 'undefined' ? localStorage.getItem('auth_token') : null;
        const headers: Record<string, string> = { Accept: 'application/json' };
        if (authToken) headers['Authorization'] = `Bearer ${authToken}`;
        const res = await fetch(`${serverUrl}/api/instruments/${encodeURIComponent(selectedInstrument)}`, { method: 'GET', headers });
        if (!res.ok || cancelled) return;
        const data = await res.json().catch(() => null) as { instrument?: any } | null;
        const inst = data?.instrument;
        if (!inst || cancelled) return;

        const basePrice = Number(inst.base_price) || 0;
        const initialHistory = new Map<string, number[]>();
        initialHistory.set(inst.symbol, Array(10).fill(basePrice > 0 ? basePrice : 0));
        setPriceHistory(prev => {
          const next = new Map(prev);
          initialHistory.forEach((h, sym) => { if (!next.has(sym)) next.set(sym, h); });
          return next;
        });

        const mapped = mapApiInstrumentsToState([inst], initialHistory);
        if (mapped.length > 0 && !cancelled) {
          setInstruments(prev => {
            // Don't add if already present (another effect might have added it)
            if (prev.some(i => i.name === selectedInstrument)) return prev;
            return [mapped[0], ...prev];
          });
        }
      } catch (_) {}
    })();
    return () => { cancelled = true; };
  }, [selectedInstrument, instruments, mapApiInstrumentsToState]);

  // Поиск по инструментам через API: при вводе в поле поиска запрашиваем с бэкенда (параметр search). Дебаунс 400 мс.
  useEffect(() => {
    const searchTrim = watchlistSearch.trim();
    const t = setTimeout(() => {
      if (searchTrim) {
        loadedSearchRef.current = searchTrim;
        loadInstrumentsPage(selectedCategory ?? null, 0, false, searchTrim);
      } else if (loadedSearchRef.current != null) {
        // Пользователь очистил поиск — возвращаем список по категории (не дублируем загрузку при первом монтировании)
        loadedSearchRef.current = null;
        loadedCategoryRef.current = selectedCategory;
        if (selectedCategory === 'favorites') loadFavoritesInstruments();
        else loadInstrumentsPage(selectedCategory ?? null, 0, false);
      }
    }, 400);
    return () => clearTimeout(t);
  }, [watchlistSearch, selectedCategory, loadInstrumentsPage, loadFavoritesInstruments]);

  // Подгрузка следующей страницы: либо поиск (тот же search), либо категория
  const loadMoreInstrumentsFromApi = useCallback(() => {
    const total = instrumentsTotal;
    if (total == null || instruments.length >= total) return;
    const searchQ = loadedSearchRef.current;
    setLoadingMoreInstruments(true);
    if (searchQ) loadInstrumentsPage(loadedCategoryRef.current ?? null, instruments.length, true, searchQ);
    else loadInstrumentsPage(loadedCategoryRef.current ?? null, instruments.length, true);
  }, [instrumentsTotal, instruments.length, loadInstrumentsPage]);

  // Загрузка статусов бирж (открыта/закрыта) для фильтра watchlist; ключи в верхнем регистре
  useEffect(() => {
    const loadExchangeStatus = async () => {
      try {
        const serverUrl = getServerUrl();
        const token = localStorage.getItem('auth_token');
        const res = await fetch(`${serverUrl}/api/market/exchange-status`, {
          headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        });
        if (res.ok) {
          const data = await res.json();
          const raw = data.exchanges || {};
          const normalized: Record<string, boolean> = {};
          for (const [k, v] of Object.entries(raw)) {
            if (typeof v === 'boolean') normalized[(k as string).trim().toUpperCase()] = v;
          }
          setExchangeStatusMap(normalized);
        }
      } catch (e) {
        if (import.meta.env.DEV) console.debug('Exchange status load failed:', e);
      }
    };
    loadExchangeStatus();
  }, []);

  // Функция для загрузки уведомлений
  const loadNotifications = async () => {
    try {
      setLoadingNotifications(true);
      const serverUrl = getServerUrl();
      const token = localStorage.getItem('auth_token');
      
      if (!token) {
        return;
      }

      const response = await fetch(`${serverUrl}/api/notifications`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to load notifications: ${response.statusText}`);
      }

      const data = await response.json();
      if (import.meta.env.DEV) console.log('📬 Notifications loaded:', data.notifications?.length || 0, 'unread:', data.unread_count || 0);
      setNotifications(data.notifications || []);
      setUnreadCount(data.unread_count || 0);
    } catch (error: any) {
      if (import.meta.env.DEV) console.error('❌ Error loading notifications:', error);
      setNotifications([]);
      setUnreadCount(0);
    } finally {
      setLoadingNotifications(false);
    }
  };

  // Загружаем уведомления один раз при монтировании. Дальше — по WebSocket (notifications_update) при /ws?user_id=...
  useEffect(() => {
    loadNotifications();
    const handleReloadNotifications = () => {
      if (import.meta.env.DEV) console.log('🔔 reloadNotifications event received');
      setTimeout(() => loadNotifications(), 500);
    };
    window.addEventListener('reloadNotifications', handleReloadNotifications);
    return () => window.removeEventListener('reloadNotifications', handleReloadNotifications);
  }, []);

  // Функция для отметки уведомления как прочитанного
  const markAsRead = async (notificationId: number) => {
    try {
      const serverUrl = getServerUrl();
      const token = localStorage.getItem('auth_token');
      
      if (!token) return;

      const response = await fetch(`${serverUrl}/api/notifications/${notificationId}/read`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        // Обновляем локальное состояние
        setNotifications(prev => prev.map(n => 
          n.id === notificationId ? { ...n, is_read: true } : n
        ));
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      if (import.meta.env.DEV) console.error('Error marking notification as read:', error);
    }
  };

  // Функция для отметки всех уведомлений как прочитанных
  const markAllAsRead = async () => {
    try {
      const serverUrl = getServerUrl();
      const token = localStorage.getItem('auth_token');
      
      if (!token) return;

      const response = await fetch(`${serverUrl}/api/notifications/read-all`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
        setUnreadCount(0);
      }
    } catch (error) {
      if (import.meta.env.DEV) console.error('Error marking all as read:', error);
    }
  };

  const handleSignCreditAgreement = async () => {
    if (!creditAgreeChecked) return;
    const token = localStorage.getItem('auth_token');
    if (!token) return;
    setCreditSigning(true);
    try {
      const res = await fetch(`${getServerUrl()}/api/auth/credit-agreement/sign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.credit_agreement_signed_at) {
        setCreditSignedAtLocal(data.credit_agreement_signed_at);
        // Запрашиваем обновлённого пользователя с сервера и передаём в App (для админки и localStorage)
        try {
          const meRes = await fetch(`${getServerUrl()}/api/auth/me`, {
            headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
          });
          if (meRes.ok) {
            const userData = await meRes.json();
            onUserUpdate?.(userData);
          }
        } catch (_) {
          onUserUpdate?.(undefined as any);
        }
      } else {
        toast.error(t.creditSignError || 'Failed to sign agreement');
      }
    } catch {
      toast.error(t.creditSignError || 'Failed to sign agreement');
    } finally {
      setCreditSigning(false);
    }
  };

  // Чат поддержки: загрузка сообщений
  const loadSupportChat = useCallback(async () => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      setSupportMessages([]);
      return;
    }
    setSupportChatLoading(true);
    setSupportChatError(null);
    try {
      const serverUrl = getServerUrl();
      const response = await fetch(`${serverUrl}/api/support-chat`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' },
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data?.error || response.statusText);
      }
      const data = await response.json();
      setSupportMessages(data.messages || []);
    } catch (e: any) {
      setSupportChatError(e?.message || 'Failed to load');
      setSupportMessages([]);
    } finally {
      setSupportChatLoading(false);
    }
  }, []);

  // Чат поддержки: отправка сообщения
  const sendSupportMessage = useCallback(async (text: string) => {
    const trimmed = (text || '').trim();
    if (!trimmed) return;
    const token = localStorage.getItem('auth_token');
    if (!token) return;
    setSupportChatSending(true);
    setSupportChatError(null);
    try {
      const serverUrl = getServerUrl();
      const response = await fetch(`${serverUrl}/api/support-chat`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: trimmed }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to send');
      }
      await loadSupportChat();
    } catch (e: any) {
      setSupportChatError(e?.message || 'Failed to send');
    } finally {
      setSupportChatSending(false);
    }
  }, [loadSupportChat]);

  useEffect(() => {
    if (profileTab === 'support' && showProfilePanel) {
      loadSupportChat();
    }
  }, [profileTab, showProfilePanel, loadSupportChat]);

  useEffect(() => {
    if (showFloatingChatPanel) loadSupportChat();
  }, [showFloatingChatPanel, loadSupportChat]);

  // Автообновление чата поддержки, пока он открыт (чтобы видеть ответы администратора)
  const supportChatVisible = showFloatingChatPanel || (showProfilePanel && profileTab === 'support');
  useEffect(() => {
    if (!supportChatVisible) return;
    const interval = setInterval(() => loadSupportChat(), 5000);
    return () => clearInterval(interval);
  }, [supportChatVisible, loadSupportChat]);

  const hideFloatingSupport = () => {
    setShowFloatingSupportButton(false);
    setShowFloatingChatPanel(false);
    try { localStorage.setItem('floating_support_chat', 'hidden'); } catch {}
  };
  const showFloatingSupport = () => {
    setShowFloatingSupportButton(true);
    try { localStorage.setItem('floating_support_chat', 'visible'); } catch {}
  };

  useEffect(() => {
    if (supportMessages.length && supportChatListRef.current) {
      supportChatListRef.current.scrollTop = supportChatListRef.current.scrollHeight;
    }
  }, [supportMessages]);

  // Функция для загрузки закрытых ордеров (история)
  const loadClosedOrders = async () => {
    try {
      setLoadingClosedOrders(true);
      const serverUrl = getServerUrl();
      const token = localStorage.getItem('auth_token');
      
      if (!token) {
        return;
      }

      const response = await fetch(`${serverUrl}/api/orders/history`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          if (import.meta.env.DEV) console.error('❌ Unauthorized - token may be invalid or expired');
          return;
        }
        throw new Error(`Failed to load closed orders: ${response.statusText}`);
      }

      const data = await response.json();
      setClosedOrders(data.orders || []);
    } catch (error: any) {
      if (import.meta.env.DEV) console.error('❌ Error loading closed orders:', error);
    } finally {
      setLoadingClosedOrders(false);
    }
  };

  // Функция для загрузки ордеров
  const loadOrders = async (showLoading: boolean = false) => {
    try {
      if (showLoading) {
        setLoadingOrders(true);
      }
      const serverUrl = getServerUrl();
      const token = localStorage.getItem('auth_token');
      
      if (!token) {
        return;
      }

      const response = await fetch(`${serverUrl}/api/orders`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          if (import.meta.env.DEV) console.error('❌ Unauthorized - token may be invalid or expired');
          return;
        }
        throw new Error(`Failed to load orders: ${response.statusText}`);
      }

      const data = await response.json();
      setOrders(data.orders || []);
      setNetAmount(data.net_amount || 0);
      setNetPL(data.net_pl || 0);
      setByInstrument(data.by_instrument || {});
    } catch (error: any) {
      if (import.meta.env.DEV) console.error('❌ Error loading orders:', error);
    } finally {
      if (showLoading) {
        setLoadingOrders(false);
      }
    }
  };

  const doCancelPending = async (orderId: number) => {
    try {
      const serverUrl = getServerUrl();
      const token = localStorage.getItem('auth_token');
      if (!token) {
        toast.error(t.orderError || 'Order error', { description: t.notAuthorized || 'Authorization required', duration: 4000 });
        return;
      }
      const response = await fetch(`${serverUrl}/api/orders/cancel`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_id: orderId }),
      });
      const result = await response.json();
      if (!response.ok) {
        toast.error(t.orderError || 'Order error', { description: result.error || (t.unknownError || 'Unknown error'), duration: 5000 });
        return;
      }
      toast.success(t.cancelPendingOrder || 'Order cancelled');
      loadOrders(true);
    } catch (error: any) {
      toast.error(t.orderError || 'Order error', { description: error.message || (t.unknownError || 'Unknown error'), duration: 5000 });
    }
  };

  const handleCancelPending = (orderId: number) => {
    setGeneralConfirm({
      title: t.cancelPendingConfirm || 'Cancel this order?',
      message: t.cancelPendingConfirm || 'Are you sure you want to cancel this pending order?',
      danger: true,
      onConfirm: () => { setGeneralConfirm(null); doCancelPending(orderId); },
    });
  };

  const loadAlerts = async () => {
    const token = localStorage.getItem('auth_token');
    if (!token) return;
    try {
      const res = await fetch(`${getServerUrl()}/api/alerts`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      setLiquidationAlerts(data.alerts || []);
      setActiveAlertsCount(data.active_count ?? 0);
    } catch (_) {}
  };

  // Первая загрузка ордеров при монтировании. Дальше ордера приходят по WS (orders_update) при /ws?user_id=...
  useEffect(() => {
    loadOrders(true);
  }, []);

  // Сообщаем бэкенду по основному /ws, какой символ открыт на графике — чтобы в price_update приходила и эта пара
  useEffect(() => {
    selectedInstrumentRef.current = selectedInstrument ?? null;
    const ws = wsRef.current;
    if (!selectedInstrument || !ws || ws.readyState !== WebSocket.OPEN) return;
    try {
      ws.send(JSON.stringify({ type: 'watch_symbol', symbol: selectedInstrument }));
    } catch (_) {}
  }, [selectedInstrument]);

  // Загружаем алерты ликвидации при открытии портфеля и обновляем периодически
  useEffect(() => {
    if (!showPortfolioPanel) return;
    loadAlerts();
    const interval = setInterval(loadAlerts, 10000);
    return () => clearInterval(interval);
  }, [showPortfolioPanel]);

  // Обновлять алерты после закрытия позиций (продажа / закрыть все)
  useEffect(() => {
    const onReloadAlerts = () => loadAlerts();
    window.addEventListener('reloadAlerts', onReloadAlerts);
    return () => window.removeEventListener('reloadAlerts', onReloadAlerts);
  }, []);

  // Слушаем событие обновления баланса из других компонентов (useBalance уже загружает баланс автоматически)
  useEffect(() => {
    const handleUpdateBalance = (event: any) => {
      if (event.detail && event.detail.balance !== undefined) {
        setBalance(event.detail.balance);
      }
    };
    
    const handleReloadBalance = () => {
      // useBalance автоматически обновляет баланс каждые 15 секунд
      // Здесь можно принудительно обновить, если нужно
    };
    
    window.addEventListener('updateBalance', handleUpdateBalance);
    window.addEventListener('reloadBalance', handleReloadBalance);
    
    return () => {
      window.removeEventListener('updateBalance', handleUpdateBalance);
      window.removeEventListener('reloadBalance', handleReloadBalance);
    };
  }, [setBalance]);

  // После продажи/закрытия из SellPanel или TradesPanel — принудительно обновить баланс и маржу через /api/auth/me
  useEffect(() => {
    const handleRefreshMe = async () => {
      const token = localStorage.getItem('auth_token');
      if (!token) return;
      try {
        const res = await fetch(`${getServerUrl()}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
        });
        if (!res.ok) return;
        const data = await res.json().catch(() => null) as Record<string, unknown> | null;
        if (!data) return;
        applyMeDataToContext(data);
        setDisplayUser(data as any);
        try { localStorage.setItem('user', JSON.stringify(data)); } catch (_) {}
      } catch (_) {}
    };
    window.addEventListener('refreshMe', handleRefreshMe);
    return () => window.removeEventListener('refreshMe', handleRefreshMe);
  }, [applyMeDataToContext]);

  // WebSocket connection for real-time price updates
  useEffect(() => {
    let reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
    let isMounted = true;
    
    const connectWebSocket = () => {
      if (!isMounted) return;
      
      // Если уже есть активное соединение, не создаем новое
      if (wsRef.current && (wsRef.current.readyState === WebSocket.OPEN || wsRef.current.readyState === WebSocket.CONNECTING)) {
        return;
      }
      
      // Определяем URL для WebSocket (тот же origin — запрос пойдёт через прокси Vite в dev)
      const serverUrl = getServerUrl();
      let wsUrl: string;
      if (serverUrl === '') {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        wsUrl = `${protocol}//${window.location.host}/ws`;
      } else {
        wsUrl = serverUrl.replace('http://', 'ws://').replace('https://', 'wss://') + '/ws';
      }
      
      // Аутентификация WebSocket через JWT token
      const token = localStorage.getItem('auth_token');
      if (token) {
        const separator = wsUrl.includes('?') ? '&' : '?';
        wsUrl = `${wsUrl}${separator}token=${encodeURIComponent(token)}`;
      }
      
      try {
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;
      
      ws.onopen = () => {
        if (isMounted) {
          // Очищаем timeout закрытия, если соединение установилось
          if ((ws as any)._closeTimeout) {
            clearTimeout((ws as any)._closeTimeout);
            delete (ws as any)._closeTimeout;
          }
          // Сообщаем бэкенду текущий символ графика, чтобы в price_update приходила и открытая пара
          const sym = selectedInstrumentRef.current;
          if (sym && ws.readyState === WebSocket.OPEN) {
            try {
              ws.send(JSON.stringify({ type: 'watch_symbol', symbol: sym }));
            } catch (_) {}
          }
        }
      };
      
      ws.onerror = (error) => {
        if (isMounted) {
          if (import.meta.env.DEV) console.error('WebSocket error:', error);
        }
      };
      
      ws.onclose = (event) => {
        if (!isMounted) return;

        wsRef.current = null;
        clearSessionKey();
        
        // Переподключаемся только если это не было намеренное закрытие
        if (isMounted && event.code !== 1000) {
          reconnectTimeout = setTimeout(() => {
            if (isMounted && (!wsRef.current || wsRef.current.readyState === WebSocket.CLOSED)) {
              connectWebSocket();
            }
          }, 3000);
        }
      };
      
      ws.onmessage = (event) => {
        if (!isMounted) return;

        (async () => {
        try {
          const raw = JSON.parse(event.data);

          // Handle session_init: store the HMAC session key
          if (raw.type === 'session_init' && raw.session_key) {
            await setSessionKey(raw.session_key);
            if (import.meta.env.DEV) console.log('[WS] Session key received');
            return;
          }

          // Verify HMAC signature if session key is set
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          let data: any;
          if (hasSessionKey() && raw.payload) {
            const result = await verifyMessage(raw);
            if (!result.valid || !result.payload) {
              if (import.meta.env.DEV) console.warn('[WS] Dropped message: invalid signature');
              return;
            }
            data = result.payload;
          } else {
            // Unsigned message (legacy / datafeed)
            data = raw;
          }

          if (data.type === 'price_update' && data.data) {
            // Цены для инструментов и графика берём из /ws?user_id=... (price_update раз в ~5 сек)
            // Поддержка формата одного символа: { symbol: "ETH/USD", price: 1991, change?, change_percent? }
            const raw = data.data as Record<string, unknown>;
            if (raw && typeof raw.symbol === 'string' && typeof raw.price === 'number') {
              data.data = { [raw.symbol]: { price: raw.price, change: raw.change, change_percent: raw.change_percent } };
            }

            // Update prices for instruments
            setInstruments(prevInstruments => {
              let updated = false;
              const updatedInstruments = prevInstruments.map(inst => {
                // Пробуем найти цену по имени инструмента (может быть "ETH/USD", "ETHUSD", "0911", "0911.L" и т.д.)
                let priceData = data.data[inst.name];
                
                if (!priceData) {
                  const nameWithoutSlash = inst.name.replace('/', '');
                  const nameWithSlash = inst.name.includes('/') ? inst.name : inst.name.replace(/([A-Za-z0-9]+)(USD|EUR|BTC|GBP|JPY)/i, '$1/$2');
                  priceData = data.data[nameWithoutSlash] || data.data[nameWithSlash] ||
                             data.data[inst.name.toUpperCase()] || data.data[inst.name.toLowerCase()];
                }
                // Подбор по нормализованному ключу (бэкенд может слать "EUR/USD", "0911.L", а у нас "EURUSD", "0911")
                if (!priceData && typeof Object.keys === 'function') {
                  const instNorm = inst.name.replace(/\//g, '').toUpperCase();
                  for (const key of Object.keys(data.data)) {
                    const keyNorm = key.replace(/\//g, '').split(/\./)[0].toUpperCase();
                    if (keyNorm === instNorm || key.replace(/\//g, '').toUpperCase() === instNorm) {
                      priceData = data.data[key];
                      break;
                    }
                  }
                }
                
                if (priceData) {
                  updated = true;
                  
                  // Используем модифицированную цену, если она есть для текущего пользователя
                  let basePrice = priceData.price;
                  
                  // Получаем user_id из объекта user или из localStorage
                  let userId: string | null = null;
                  
                  // Сначала пробуем получить из пропса user
                  if (user) {
                    // Проверяем структуру user объекта
                    if (typeof user === 'object' && user !== null) {
                      // Пробуем разные варианты получения id
                      if ('id' in user && user.id != null) {
                        userId = String(user.id);
                      } else if ('user_id' in user && user.user_id != null) {
                        userId = String(user.user_id);
                      } else if ('userId' in user && user.userId != null) {
                        userId = String(user.userId);
                      }
                    }
                  }
                  
                  // Если не получили из пропса, пробуем из localStorage
                  if (!userId) {
                    try {
                      const savedUser = localStorage.getItem('user');
                      if (savedUser && savedUser !== 'undefined' && savedUser !== 'null') {
                        const parsedUser = JSON.parse(savedUser);
                        if (parsedUser && parsedUser.id != null) {
                          userId = String(parsedUser.id);
                        }
                      }
                    } catch (e) {
                      if (import.meta.env.DEV) console.error('Error parsing saved user from localStorage:', e);
                      localStorage.removeItem('user');
                    }
                  }
                  
                  // Получаем модифицированные данные для пользователя, если есть
                  let modifiedData = null;
                  if (userId && priceData.modified_prices && priceData.modified_prices[userId]) {
                    const modPrice = priceData.modified_prices[userId];
                    // Проверяем, является ли это объектом с полями или просто числом (для обратной совместимости)
                    if (typeof modPrice === 'object' && modPrice !== null && 'price' in modPrice) {
                      modifiedData = modPrice;
                      const modPriceValue = typeof modifiedData.price === 'number' 
                        ? modifiedData.price 
                        : parseFloat(String(modifiedData.price));
                      basePrice = isNaN(modPriceValue) ? basePrice : modPriceValue;
                    } else if (typeof modPrice === 'number') {
                      // Старый формат (только цена)
                      basePrice = modPrice;
                    } else {
                      // Если это строка или другой тип, пытаемся преобразовать
                      const parsed = parseFloat(String(modPrice));
                      if (!isNaN(parsed)) {
                        basePrice = parsed;
                      }
                    }
                  }
                  
                  // Убеждаемся, что basePrice - это число
                  if (typeof basePrice !== 'number' || isNaN(basePrice)) {
                    basePrice = parseFloat(String(priceData.price)) || 0;
                  }
                  
                  const displayPrice = basePrice;
                  
                  // Используем модифицированные change и change_percent, если они есть
                  const change = modifiedData?.change !== undefined ? modifiedData.change : priceData.change;
                  const changePercent = modifiedData?.change_percent !== undefined ? modifiedData.change_percent : priceData.change_percent;
                  
                  // Обновляем историю цен для мини-графика
                  let updatedHistory: number[] = [];
                  setPriceHistory(prev => {
                    const newHistory = new Map(prev);
                    const currentHistory = newHistory.get(inst.name) || [];
                    // Добавляем новую цену и ограничиваем до 30 точек
                    updatedHistory = [...currentHistory, displayPrice].slice(-30);
                    newHistory.set(inst.name, updatedHistory);
                    return newHistory;
                  });
                  
                  // Используем обновленную историю, если она есть, иначе создаем новую
                  const historyToUse = updatedHistory.length > 0 
                    ? updatedHistory 
                    : (priceHistory.get(inst.name) || [displayPrice]);
                  const chartPath = generateChartPath(historyToUse);
                  
                  // Обновляем последнюю свечу на графике и запрашиваем моргание точки, если это выбранный инструмент (цена из /ws)
                  // Uses refs to avoid stale closure (this effect has [] deps)
                  // Pass RAW price — Datafeed applies its own coefficient ratio from bar_update
                  // to match the chart resolution's smoothing window (not the /ws 300s default)
                  if (inst.name === selectedInstrumentRef.current && tvWidgetRef.current && widgetReadyRef.current) {
                    const rawPriceForChart = typeof priceData.price === 'number' ? priceData.price : parseFloat(String(priceData.price)) || 0;
                    const instCat = (inst.category || '').toLowerCase();
                    const isStockInst = instCat === 'stock' || instCat === 'stocks';
                    updateLastBarRef.current(inst.name, rawPriceForChart, isStockInst);
                    priceUpdateBlinkRequestedRef.current = true;
                  }
                  
                  return {
                    ...inst,
                    sellPrice: formatPrice(basePrice, inst.category),
                    buyPrice: formatPrice(basePrice, inst.category),
                    change: change >= 0 ? `+${change.toFixed(2)}` : change.toFixed(2),
                    changePercent: changePercent >= 0 ? `+${changePercent.toFixed(2)}%` : `${changePercent.toFixed(2)}%`,
                    chartPath: chartPath,
                    // Обновляем high24h, low24h, volume24h если они приходят с сервера
                    high24h: priceData.high_24h !== undefined ? priceData.high_24h : inst.high24h,
                    low24h: priceData.low_24h !== undefined ? priceData.low_24h : inst.low24h,
                    volume24h: priceData.volume_24h !== undefined ? priceData.volume_24h : inst.volume24h
                  };
                }
                return inst;
              });
              
              if (updated) {
                // Принудительно обновляем компонент, если выбранный инструмент был обновлен
              } else {
              }
              
              return updatedInstruments;
            });
            if (priceUpdateBlinkRequestedRef.current) {
              priceUpdateBlinkRequestedRef.current = false;
              setLastPriceBlinkAt(Date.now());
            }
          } else if (data.type === 'orders_update' && data.data) {
            // Список ордеров и маржа с /ws — не нужно опрашивать GET /api/orders пока подключён user_id
            const d = data.data as {
              orders?: any[];
              net_amount?: number;
              net_pl?: number;
              net_pl_pct?: number | null;
              by_instrument?: Record<string, { net_amount: number; net_pl: number; avg_entry_price: number }>;
              free_margin?: number | null;
              margin?: number | null;
              used_credit?: number | null;
            };
            setOrders(d.orders ?? []);
            setNetAmount(d.net_amount ?? 0);
            setNetPL(d.net_pl ?? 0);
            if (d.net_pl_pct !== undefined) setNetPLPct(d.net_pl_pct);
            setByInstrument(d.by_instrument ?? {});
            if (d.free_margin !== undefined) setFreeMargin(d.free_margin ?? null);
            if (d.margin !== undefined) setMargin(d.margin ?? null);
            if (d.used_credit !== undefined) setUsedCredit(d.used_credit ?? null);
          } else if (data.type === 'me_update' && data.data) {
            applyMeDataToContext(data.data as Record<string, unknown>);
          } else if (data.type === 'notifications_update' && data.data) {
            const d = data.data as { notifications?: any[]; unread_count?: number };
            if (d.notifications !== undefined) setNotifications(d.notifications || []);
            if (d.unread_count !== undefined) setUnreadCount(d.unread_count ?? 0);
          }
        } catch (error) {
          if (import.meta.env.DEV) console.error('❌ Error parsing WebSocket message:', error);
        }
        })();
      };
      } catch (error) {
        // Если не удалось создать WebSocket, очищаем ссылку
        wsRef.current = null;
        if (isMounted) {
          // Попробуем переподключиться через 3 секунды
          reconnectTimeout = setTimeout(() => {
            if (isMounted) {
              connectWebSocket();
            }
          }, 3000);
        }
      }
    };
    
    // Initial connection
    connectWebSocket();
    
    return () => {
      isMounted = false;
      clearSessionKey();

      // Clear reconnect timeout
      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout);
        reconnectTimeout = null;
      }
      
      // Close WebSocket connection only if it exists
      if (wsRef.current) {
        const ws = wsRef.current;
        const readyState = ws.readyState;
        wsRef.current = null;

        // Remove message/close handlers to prevent reconnection attempts
        ws.onmessage = null;
        ws.onclose = null;

        if (readyState === WebSocket.OPEN) {
          ws.onopen = null;
          ws.onerror = null;
          try {
            ws.close(1000, 'Component unmounting');
          } catch (_) {}
        } else if (readyState === WebSocket.CONNECTING) {
          // Set handlers that close the socket once it connects (or errors)
          ws.onopen = () => {
            try { ws.close(1000, 'Component unmounting'); } catch (_) {}
          };
          ws.onerror = () => {
            try { ws.close(1000, 'Component unmounting'); } catch (_) {}
          };
          // Fallback timeout — uses direct `ws` reference (not wsRef)
          setTimeout(() => {
            if (ws.readyState === WebSocket.CONNECTING || ws.readyState === WebSocket.OPEN) {
              try { ws.close(1000, 'Component unmounting'); } catch (_) {}
            }
          }, 5000);
        } else {
          ws.onopen = null;
          ws.onerror = null;
        }
      }
    };
  }, []);


  // Список бирж для фильтра watchlist — из exchangeStatusMap (loaded from /api/market/exchange-status),
  // чтобы показывать все биржи независимо от загруженной страницы инструментов.
  const watchlistExchangeOptions = useMemo(() => {
    const options: { value: string; label: string }[] = [];
    for (const key of Object.keys(exchangeStatusMap)) {
      options.push({ value: key, label: key });
    }
    options.sort((a, b) => a.label.localeCompare(b.label));
    return options;
  }, [exchangeStatusMap]);

  // Фильтруем инструменты по выбранной категории, по бирже, по открытым/закрытым биржам и по поиску
  const filteredInstruments = useMemo(() => {
    let filtered: Instrument[];
    if (!selectedCategory) {
      filtered = instruments;
    } else if (selectedCategory === 'favorites') {
      filtered = instruments.filter(instrument => {
        const name = instrument.name || '';
        return favoriteInstruments.has(name) || favoriteInstruments.has((name).replace(/\//g, '').toUpperCase());
      });
    } else {
      filtered = instruments.filter(instrument => {
        const cat = (instrument.category || '').toLowerCase();
        const sel = selectedCategory!.toLowerCase();
        if (sel === 'stock') return cat === 'stock' || cat === 'stocks';
        if (sel === 'crypto') return cat === 'crypto' || cat === 'cryptocurrency';
        return cat === sel;
      });
    }
    // Exchange and open/closed filters are now applied server-side (exchange_status, exchange query params).
    // Client-side search kept as safety net for favorites tab (loaded per-symbol).
    const searchTrim = watchlistSearch.trim().toLowerCase();
    if (searchTrim) {
      filtered = filtered.filter(instrument => {
        const name = (instrument.name || '').toLowerCase();
        const desc = (instrument.description || instrument.companyName || '').toLowerCase();
        return name.includes(searchTrim) || desc.includes(searchTrim);
      });
    }
    return filtered;
  }, [selectedCategory, instruments, favoriteInstruments, watchlistSearch]);

  // Инструменты для отображения в watchlist: при пагинации с API показываем все загруженные; иначе — по watchlistDisplayedCount
  const watchlistInstruments = useMemo(() => {
    if (instrumentsTotal != null) return filteredInstruments;
    return filteredInstruments.slice(0, watchlistDisplayedCount);
  }, [filteredInstruments, watchlistDisplayedCount, instrumentsTotal]);

  // Загрузка следующей порции: либо следующая страница с API, либо «показать еще» по текущему списку
  const loadMoreWatchlist = useCallback(() => {
    if (instrumentsTotal != null && instruments.length < instrumentsTotal) {
      loadMoreInstrumentsFromApi();
    } else if (watchlistDisplayedCount < filteredInstruments.length) {
      setWatchlistDisplayedCount(prev => Math.min(prev + WATCHLIST_PAGE_SIZE, filteredInstruments.length));
    }
  }, [instrumentsTotal, instruments.length, filteredInstruments.length, watchlistDisplayedCount, loadMoreInstrumentsFromApi]);

  // Сбрасываем счетчик отображаемых инструментов при изменении категории, поиска или биржи
  useEffect(() => {
    setWatchlistDisplayedCount(WATCHLIST_PAGE_SIZE);
  }, [selectedCategory, watchlistSearch, watchlistExchangeFilter]);

  const sidebarItems = useMemo(() => {
    const items: { id: string; icon: typeof TrendingUp; label: string }[] = [
      { id: 'trades', icon: TrendingUp, label: t.sidebar.instruments },
      { id: 'portfolio', icon: Briefcase, label: t.sidebar.portfolio },
    ];
    if (creditEnabled) {
      items.push({ id: 'credit', icon: FileSignature, label: t.creditTerms || 'Credit terms' });
    }
    if (effectiveUser?.referral_program_enabled) {
      items.push({ id: 'referral', icon: Share2, label: t.termsAndReferral || 'Terms & Referral' });
    }
    return items;
  }, [creditEnabled, language, t.sidebar.instruments, t.sidebar.portfolio, effectiveUser?.referral_program_enabled]);

  // Загружаем доступные категории с бекенда (а не вычисляем из порции инструментов)
  const [availableCategories, setAvailableCategories] = useState<Set<string>>(new Set());
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const token = localStorage.getItem('auth_token');
        const res = await fetch(`${getServerUrl()}/api/instruments/categories`, {
          headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        });
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data.categories)) {
          setAvailableCategories(new Set(data.categories));
        }
      } catch (_) {}
    })();
    return () => { cancelled = true; };
  }, []);

  const categories = useMemo(() => {
    const allCategories = [
      { id: 'favorites', icon: '⭐', label: t.categories.favorites },
      { id: 'forex', icon: '💱', label: t.categories.currencies },
      { id: 'crypto', icon: '₿', label: t.categories.crypto },
      { id: 'stock', icon: '📈', label: t.stocksCategory || 'Stocks' },
      { id: 'commodity', icon: '📦', label: t.categories.commodity || 'Commodities' },
      { id: 'etf', icon: '📊', label: t.categories.etfs || 'ETF' },
      { id: 'indices', icon: '📊', label: t.categories.indices },
      { id: 'ipo', icon: '📈', label: 'IPO' }
    ];
    
    // Показываем только те категории, в которых есть инструменты и которые не отключены для пользователя (кроме favorites)
    // Алиасы: backend может хранить "stocks"/"cryptocurrency", а frontend tab id — "stock"/"crypto"
    const categoryAliases: Record<string, string[]> = {
      stock: ['stock', 'stocks'],
      crypto: ['crypto', 'cryptocurrency'],
    };
    const hasCategory = (id: string) => {
      const aliases = categoryAliases[id] || [id];
      return aliases.some(a => availableCategories.has(a));
    };
    const disabledSet = new Set((disabledMarkets || []).map(m => m.toLowerCase()));
    return allCategories.filter(cat =>
      cat.id === 'favorites' || (hasCategory(cat.id) && !disabledSet.has(cat.id))
    );
  }, [availableCategories, disabledMarkets, t.categories]);

  // Вычисляем selectedData с зависимостью от instruments для автоматического обновления.
  // Если выбранный инструмент не найден в списке (например, переключились с кнопки «Продать»),
  // показываем fallback с правильным именем пары, чтобы над графиком не оставалась старая пара.
  const selectedData = useMemo((): Instrument | null => {
    if (!selectedInstrument) return instruments[0] || null;
    const found = instruments.find(i => i.name === selectedInstrument);
    if (found) return found;
    // Fallback: instrument not yet in the array — use bar price from chart if available
    const barPrice = latestBarPriceRef.current.get(selectedInstrument)
      ?? latestBarPriceRef.current.get(selectedInstrument.replace(/\//g, '').toUpperCase());
    const category = (selectedInstrument.includes('/') || selectedInstrument.endsWith('USD')) ? 'crypto' : 'commodity';
    const priceStr = barPrice != null ? formatPrice(barPrice, category) : '';
    return {
      name: selectedInstrument,
      icon: '📈',
      change: '—',
      changePercent: '',
      sellPrice: priceStr,
      buyPrice: priceStr,
      chartPath: '',
      chartColor: '#3b82f6',
      category,
    };
  }, [selectedInstrument, instruments]);

  /** Цена выбранного инструмента для отображения (с учётом крипто/малых значений) */
  const selectedPriceNum = useMemo(() => {
    if (!selectedData) return NaN;
    const n = (parseFloat(selectedData.sellPrice) + parseFloat(selectedData.buyPrice)) / 2;
    return Number.isFinite(n) ? n : NaN;
  }, [selectedData]);
  const selectedPriceStr = Number.isFinite(selectedPriceNum) ? formatPrice(selectedPriceNum, selectedData?.category) : '—';

  // Set default quantity to instrument's min_quantity when order panel opens
  const prevShowOrderPanelRef = useRef(false);
  useEffect(() => {
    if (showOrderPanel && !prevShowOrderPanelRef.current && selectedData?.minQuantity) {
      setQuantity(selectedData.minQuantity);
    }
    prevShowOrderPanelRef.current = showOrderPanel;
  }, [showOrderPanel, selectedData?.minQuantity]);

  // Keyboard shortcuts: Escape to close panels/dialogs
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (closeAllInstrument) { setCloseAllInstrument(null); return; }
        if (closeConfirmOrderId != null) { setCloseConfirmOrderId(null); return; }
        if (showOrderConfirm) { setShowOrderConfirm(false); return; }
        if (showSellConfirm) { setShowSellConfirm(false); return; }
        if (showOrderPanel) { setShowOrderPanel(false); return; }
        if (showSellPanel) { setShowSellPanel(false); setSellOrderId(null); return; }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeAllInstrument, closeConfirmOrderId, showOrderConfirm, showSellConfirm, showOrderPanel, showSellPanel]);

  // Функция для обновления последней свечи на графике (используем хук)
  const updateLastBar = useCallback((symbol: string, price: number) => {
    updateLastBarFromHook(symbol, price);
  }, [updateLastBarFromHook]);


  // Сохраняем функцию в ref и в глобальную переменную для надежного доступа
  useEffect(() => {
    if (typeof setChartInterval === 'function') {
      setChartIntervalRef.current = setChartInterval;
      // Также сохраняем в глобальную переменную для прямого доступа
      if (import.meta.env.DEV) {
        (window as any).__setChartIntervalFn = setChartInterval;
      }
    } else {
      // Очищаем ref и глобальную переменную, если функция не доступна
      setChartIntervalRef.current = null;
      if (import.meta.env.DEV) {
        delete (window as any).__setChartIntervalFn;
      }
    }
  }, [setChartInterval, widgetReady]);

  // Делаем setChartInterval доступной глобально для отладки (только в development)
  useEffect(() => {
    if (import.meta.env.DEV) {
      // Всегда экспортируем функцию через ref для надежного доступа
      // Используем функцию, которая всегда читает из ref, а не из замыкания
      (window as any).setChartInterval = (interval: string) => {
        // Пробуем получить функцию из разных источников (ref -> глобальная переменная)
        const fn = setChartIntervalRef.current || (window as any).__setChartIntervalFn;
        
        // Проверяем, что функция доступна
        if (typeof fn !== 'function') {
          return;
        }
        
        try {
          fn(interval);
        } catch (error) {
          if (import.meta.env.DEV) console.error('Error calling setChartInterval:', error);
        }
      };
      
      return () => {
        delete (window as any).setChartInterval;
        delete (window as any).__setChartIntervalFn;
      };
    }
  }, [setChartInterval, widgetReady]);

  // Позиция точки последней цены по вертикали: по видимому диапазону графика (чтобы точка была на уровне цены)
  useEffect(() => {
    if (!tvWidget || !widgetReady || !Number.isFinite(selectedPriceNum)) return;
    const t = setTimeout(() => {
      try {
        const chart = (tvWidget as any).activeChart?.();
        if (!chart?.getPanes) return;
        const panes = chart.getPanes();
        if (!panes?.length) return;
        const pane = panes[0];
        const scale = pane.getRightPriceScales?.()?.[0] ?? pane.getMainSourcePriceScale?.();
        if (!scale?.getVisiblePriceRange) return;
        const range = scale.getVisiblePriceRange();
        if (!range || range.from === range.to) return;
        const { from, to } = range;
        const topPercent = ((to - selectedPriceNum) / (to - from)) * 100;
        setLastPriceTopPercent(Math.max(0, Math.min(100, topPercent)));
      } catch (_) {}
    }, 100);
    return () => clearTimeout(t);
  }, [tvWidget, widgetReady, selectedPriceNum, lastPriceBlinkAt]);

  // Метка текущей торговой цены на шкале Y графика (order line)
  // Зелёная — вверх, красная — вниз (по изменению цены)
  useEffect(() => {
    if (!Number.isFinite(selectedPriceNum)) return;
    const prev = prevPriceRef.current;
    if (prev !== null && prev !== selectedPriceNum) {
      setPriceDirection(selectedPriceNum > prev ? 'up' : 'down');
    }
    prevPriceRef.current = selectedPriceNum;
  }, [selectedPriceNum, lastPriceBlinkAt]);

  // Сброс направления цены при смене инструмента
  useEffect(() => {
    prevPriceRef.current = null;
    setPriceDirection(null);
  }, [selectedInstrument]);

  // Обновляем символ графика при изменении selectedInstrument
  useEffect(() => {
    if (!selectedInstrument) {
      return;
    }
    
    
    // Обновляем сразу, если виджет готов
    if (widgetReady && tvWidget) {
      try {
        // КРИТИЧНО: Вызываем функцию напрямую и логируем результат
        void updateChartSymbol(selectedInstrument);

        // Stocks have unreliable 1m/5m data — force switch to 1H and hide disabled items
        const inst = instruments.find(i => i.name === selectedInstrument);
        const cat = (inst?.category || '').toLowerCase();
        const isStock = cat === 'stock' || cat === 'stocks';
        try {
          const w = tvWidget as any;
          if (isStock && typeof w.activeChart === 'function') {
            const chart = w.activeChart();
            const res = chart.resolution?.() || '';
            if (res === '1' || res === '5') {
              chart.setResolution('60');
            }
          }
          // Inject CSS into TradingView iframe to hide disabled resolution items
          const iframeEl = document.querySelector('iframe[id^="tradingview"]') as HTMLIFrameElement;
          const iframeDoc = iframeEl?.contentDocument;
          if (iframeDoc) {
            let style = iframeDoc.getElementById('stock-res-hide') as HTMLStyleElement;
            if (!style) {
              style = iframeDoc.createElement('style');
              style.id = 'stock-res-hide';
              iframeDoc.head.appendChild(style);
            }
            style.textContent = isStock
              ? `/* Hide disabled 1m/5m items + Minutes header + first separator */
                 [data-value="1"][aria-disabled="true"],
                 [data-value="5"][aria-disabled="true"],
                 div:has(> [data-value="1"][aria-disabled="true"]),
                 div:has(> [data-value="5"][aria-disabled="true"]),
                 div:has(> [data-value="1"][aria-disabled="true"]) ~ [role="separator"]:first-of-type
                   { display: none !important; }
                 div:has([data-value="1"][aria-disabled="true"]) > [data-role="menuitem"]:first-child
                   { display: none !important; }`
              : '';
          }
        } catch (_) {}
      } catch (error) {
        if (import.meta.env.DEV) console.error(`❌ [TradingTerminal] Error calling updateChartSymbol:`, error);
      }
    } else {
    }
    // Если виджет не готов, не ждем - он обновится автоматически когда будет готов
  }, [selectedInstrument, widgetReady, updateChartSymbol, tvWidget]);

  // При открытии панели продажи переключаем график на 1D.
  useEffect(() => {
    if (!showSellPanel || !widgetReady || !tvWidget || !selectedInstrument) return;
    setCurrentInterval('1D');
    const w = tvWidget as any;
    if (typeof w.setSymbol === 'function') {
      try {
        w.setSymbol(selectedInstrument, '1D');
      } catch (_) {}
    }
    setChartInterval('1D');
    const t1 = setTimeout(() => setChartInterval('1D'), 500);
    const t2 = setTimeout(() => setChartInterval('1D'), 1500);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [showSellPanel, widgetReady, setChartInterval, tvWidget, selectedInstrument]);

  /* Метки на графике: линии входа и подпись P/L — временно отключено
  const positionOverlayIdsRef = useRef<any[]>([]);
  const positionOverlayKeyRef = useRef<string>('');
  useEffect(() => {
    if (!tvWidget || !widgetReady || !selectedInstrument) return;
    const chart = (tvWidget as any).activeChart?.();
    if (!chart || typeof chart.removeEntity !== 'function' || typeof chart.createMultipointShape !== 'function') return;

    const openOrdersForSymbol = orders.filter((o: any) => o.status === 'open' && (o.instrument_symbol === selectedInstrument || (o.instrument_symbol || '').replace('/', '') === (selectedInstrument || '').replace('/', '')));
    const stats = byInstrument[selectedInstrument] || byInstrument[(selectedInstrument || '').replace('/', '')];
    const netPL = openOrdersForSymbol.length ? (stats?.net_pl ?? openOrdersForSymbol.reduce((s: number, o: any) => s + (Number(o.pl) || 0), 0)) : 0;
    const pricesKey = openOrdersForSymbol.map((o: any) => (Number(o.price) || 0).toFixed(2)).sort().join(',');
    const key = `${selectedInstrument}|${openOrdersForSymbol.length}|${pricesKey}`;

    if (openOrdersForSymbol.length === 0) {
      positionOverlayIdsRef.current.forEach((id) => {
        try { chart.removeEntity(id); } catch (_) {}
      });
      positionOverlayIdsRef.current = [];
      positionOverlayKeyRef.current = '';
      return;
    }

    if (positionOverlayKeyRef.current === key && positionOverlayIdsRef.current.length > 0) return;

    positionOverlayIdsRef.current.forEach((id) => {
      try { chart.removeEntity(id); } catch (_) {}
    });
    positionOverlayIdsRef.current = [];

    const nowSec = Math.floor(Date.now() / 1000);
    const from = nowSec - 365 * 24 * 3600;
    const to = nowSec + 7 * 24 * 3600;

    try {
      for (const order of openOrdersForSymbol) {
        const price = typeof order.price === 'number' ? order.price : parseFloat(String(order.price || 0));
        const pl = typeof order.pl === 'number' ? order.pl : parseFloat(String(order.pl || 0));
        const plStr = Number.isFinite(pl) ? (pl >= 0 ? `+$${pl.toFixed(2)}` : `-$${Math.abs(pl).toFixed(2)}`) : '—';
        const lineLabel = (t.entryLabel || 'Entry') + ` $${price.toFixed(2)}  |  P/L: ${plStr}`;
        const lineId = chart.createMultipointShape(
          [{ time: from, price }, { time: to, price }],
          { shape: 'horizontal_line', text: lineLabel, lock: true, disableSelection: true, disableSave: true, disableUndo: true, overrides: { linecolor: '#2962FF', linewidth: 2 } }
        );
        if (lineId) positionOverlayIdsRef.current.push(lineId);
      }

      const plText = typeof netPL === 'number' ? (netPL >= 0 ? `+$${netPL.toFixed(2)}` : `-$${Math.abs(netPL).toFixed(2)}`) : `$${netPL}`;
      const labelText = openOrdersForSymbol.length > 1
        ? (t.positionsLabel || 'Positions') + `: ${openOrdersForSymbol.length}  |  P/L: ${plText}`
        : (t.entryLabel || 'Entry') + `: $${(openOrdersForSymbol[0].price != null ? Number(openOrdersForSymbol[0].price).toFixed(2) : '—')}  |  P/L: ${plText}`;
      const createAnchored = chart.createAnchoredShape ?? (tvWidget as any)?.createAnchoredShape;
      const labelId = typeof createAnchored === 'function' ? createAnchored.call(createAnchored === chart.createAnchoredShape ? chart : tvWidget, { x: 0.02, y: 0.08 }, { shape: 'anchored_text', text: labelText, lock: true, disableSelection: true, disableSave: true, disableUndo: true, overrides: { backgroundColor: netPL >= 0 ? 'rgba(8, 153, 129, 0.9)' : 'rgba(204, 47, 60, 0.9)', textColor: '#ffffff', fontsize: 12 } }) : null;
      if (labelId) positionOverlayIdsRef.current.push(labelId);

      positionOverlayKeyRef.current = key;
    } catch (_) {}
  }, [tvWidget, widgetReady, selectedInstrument, orders, byInstrument, language]);
  */

  // Перерисовываем график при переключении с Portfolio
  useEffect(() => {
    if (!showPortfolioPanel && selectedInstrument && widgetReady && tvWidget && chartContainerRef.current) {
      const timer = setTimeout(() => {
        if (tvWidget && chartContainerRef.current && !showPortfolioPanel && selectedInstrument) {
          updateChartSymbol(selectedInstrument);
        }
      }, 300);
      
      return () => clearTimeout(timer);
    } else if (!showPortfolioPanel && !selectedInstrument && instruments.length > 0) {
      // Если нет выбранного инструмента, выбираем первый или сохраненный
      const instrumentToSelect = savedSelectedInstrument || instruments[0]?.name;
      if (instrumentToSelect) {
        setSelectedInstrument(instrumentToSelect);
      }
    }
  }, [showPortfolioPanel, selectedInstrument, widgetReady, updateChartSymbol, tvWidget, instruments, savedSelectedInstrument]);

  return (
    <div className={`flex flex-col md:flex-row h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 overflow-hidden ${isDarkMode ? 'dark' : ''}`}>
      {/* Left Sidebar - Dark Navigation */}
      <div className="hidden md:flex w-20 bg-gray-900 flex-col items-center py-4 space-y-2">
        <button 
          onClick={() => {
            setShowProfilePanel(true);
            setShowTradesPanel(false);
            setShowPortfolioPanel(false);
            setShowOrderPanel(false);
            setShowSellPanel(false);
          }}
          className="text-white hover:text-blue-400 transition-colors p-2"
          title={t.personalAccount || 'Personal account'}
          type="button"
        >
          <Menu className="w-5 h-5" />
        </button>
        
        {sidebarItems.map((item) => {
          const Icon = item.icon;
          const isActive = selectedSidebar === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setSelectedSidebar(item.id);
                  if (item.id === 'trades') {
                  // Левая кнопка Trades - открывает главный терминал (график + watchlist)
                  setShowTradesPanel(false);
                  setShowPortfolioPanel(false);
                  setShowCreditConditionsPanel(false);
                  setShowReferralPanel(false);
                  setShowOrderPanel(false);
                  setShowSellPanel(false);
                  // Восстанавливаем выбранный инструмент при возврате из портфеля
                  if (savedSelectedInstrument && !selectedInstrument) {
                    setSelectedInstrument(savedSelectedInstrument);
                  } else if (!selectedInstrument && instruments.length > 0) {
                    // Если нет сохраненного, выбираем первый инструмент
                    setSelectedInstrument(instruments[0].name);
                  }
                } else if (item.id === 'portfolio') {
                  // Сохраняем выбранный инструмент перед переключением на портфель
                  if (selectedInstrument) {
                    setSavedSelectedInstrument(selectedInstrument);
                  }
                  setShowPortfolioPanel(true);
                  setShowCreditConditionsPanel(false);
                  setShowReferralPanel(false);
                  setShowTradesPanel(false);
                  setShowOrderPanel(false);
                  loadOrders(true);
                  loadClosedOrders();
                } else if (item.id === 'credit') {
                  setShowCreditConditionsPanel(true);
                  setShowReferralPanel(false);
                  setShowPortfolioPanel(false);
                  setShowTradesPanel(false);
                  setShowOrderPanel(false);
                } else if (item.id === 'referral') {
                  setShowReferralPanel(true);
                  setShowCreditConditionsPanel(false);
                  setShowPortfolioPanel(false);
                  setShowTradesPanel(false);
                  setShowOrderPanel(false);
                } else {
                  setShowCreditConditionsPanel(false);
                  setShowReferralPanel(false);
                  setShowTradesPanel(false);
                  setShowPortfolioPanel(false);
                }
              }}
              className={`relative flex flex-col items-center justify-center w-full px-3 py-3 rounded-lg transition-colors ${
                isActive 
                  ? 'bg-blue-500 text-white' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
              title={item.label}
            >
              <Icon className="w-5 h-5 mb-1.5" />
              <span className={`text-xs font-medium ${isActive ? 'text-white' : 'text-gray-400'}`}>
                {item.label}
              </span>
              {item.id === 'portfolio' && orders.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 text-white text-xs rounded-full flex items-center justify-center font-semibold">
                  {orders.length > 99 ? '99+' : orders.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Mobile Menu Button */}
      <div className="md:hidden bg-gray-900 text-white p-3 flex items-center justify-between">
        <button
          onClick={() => {
            // Toggle mobile menu
            const menuOpen = document.getElementById('mobile-menu')?.classList.contains('hidden');
            const menuEl = document.getElementById('mobile-menu');
            if (menuEl) {
              if (menuOpen) {
                menuEl.classList.remove('hidden');
              } else {
                menuEl.classList.add('hidden');
              }
            }
          }}
          className="text-white hover:text-blue-400 transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>
        <div className="text-sm font-semibold">Trading Terminal</div>
        <div className="w-6"></div>
      </div>

      {/* Mobile Menu */}
      <div id="mobile-menu" className="md:hidden hidden bg-gray-800 dark:bg-gray-900 text-white">
        <div className="flex flex-col">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const isActive = selectedSidebar === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setSelectedSidebar(item.id);
                  if (item.id === 'trades') {
                    setShowTradesPanel(false);
                    setShowPortfolioPanel(false);
                    setShowCreditConditionsPanel(false);
                    setShowReferralPanel(false);
                    setShowOrderPanel(false);
                    setShowSellPanel(false);
                    document.getElementById('mobile-menu')?.classList.add('hidden');
                  } else if (item.id === 'portfolio') {
                    setShowPortfolioPanel(true);
                    setShowCreditConditionsPanel(false);
                    setShowReferralPanel(false);
                    setShowTradesPanel(false);
                    setShowOrderPanel(false);
                    loadOrders(true);
                    loadClosedOrders();
                    document.getElementById('mobile-menu')?.classList.add('hidden');
                  } else if (item.id === 'credit') {
                    setShowCreditConditionsPanel(true);
                    setShowReferralPanel(false);
                    setShowPortfolioPanel(false);
                    setShowTradesPanel(false);
                    setShowOrderPanel(false);
                    document.getElementById('mobile-menu')?.classList.add('hidden');
                  } else if (item.id === 'referral') {
                    setShowReferralPanel(true);
                    setShowCreditConditionsPanel(false);
                    setShowPortfolioPanel(false);
                    setShowTradesPanel(false);
                    setShowOrderPanel(false);
                    document.getElementById('mobile-menu')?.classList.add('hidden');
                  } else {
                    setShowCreditConditionsPanel(false);
                    setShowReferralPanel(false);
                    setShowTradesPanel(false);
                    setShowPortfolioPanel(false);
                    document.getElementById('mobile-menu')?.classList.add('hidden');
                  }
                }}
                className={`flex items-center space-x-3 px-4 py-3 transition-colors ${
                  isActive 
                    ? 'bg-blue-500 text-white' 
                    : 'text-gray-400 hover:text-white hover:bg-gray-700'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
                {item.id === 'portfolio' && orders.length > 0 && (
                  <span className="ml-auto w-5 h-5 bg-blue-500 text-white text-xs rounded-full flex items-center justify-center font-semibold">
                    {orders.length > 99 ? '99+' : orders.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sidebar Panels Container - Categories and Watchlist stacked vertically */}
      {!showPortfolioPanel && !showCreditConditionsPanel && !showReferralPanel && (
        <div className="hidden md:flex flex-col border-r border-gray-200 dark:border-gray-700 h-full overflow-hidden">
          {/* Categories Panel - First (top) */}
          <div className={`${isCategoriesCollapsed ? 'w-12' : 'w-[280px]'} bg-white dark:bg-gray-800 flex flex-col transition-all duration-300 border-b border-gray-200 dark:border-gray-700 flex-shrink-0`}>
            {/* Categories Header */}
            {!isCategoriesCollapsed ? (
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-semibold text-gray-400 dark:text-gray-500 tracking-wider">{t.categoriesLabel || 'CATEGORIES'}</h2>
                  <button
                    onClick={() => setIsCategoriesCollapsed(true)}
                    className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                    title={t.collapse || 'Collapse'}
                  >
                    <ChevronLeft className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center">
                <button
                  onClick={() => setIsCategoriesCollapsed(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors mb-3"
                  title={t.expand || 'Expand'}
                >
                  <ChevronRight className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                </button>
                <h2 className="text-xs font-semibold text-gray-400 dark:text-gray-500 tracking-wider" style={{ writingMode: 'vertical-rl', textOrientation: 'mixed', transform: 'rotate(180deg)' }}>
                  {t.categoriesLabel || 'CATEGORIES'}
                </h2>
              </div>
            )}
            
            {/* Categories List */}
            {!isCategoriesCollapsed && (
              <div className="flex-shrink-0">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => {
                      const newCat = selectedCategory === category.id ? null : category.id;
                      if (newCat !== 'stock' && selectedCategory === 'stock') {
                        setExchangeFilter('all');
                        setWatchlistExchangeFilter('');
                      }
                      setWatchlistSearch('');
                      setSelectedCategory(newCat);
                    }}
                    className={`w-full flex items-center space-x-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left text-sm border-b border-gray-100 dark:border-gray-700 ${
                      selectedCategory === category.id
                        ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-medium'
                        : 'text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <span className="text-base">{category.icon}</span>
                    <span>{category.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Watchlist Panel - Second (bottom) */}
          <div className={`${isWatchlistCollapsed ? 'w-12' : 'w-[280px]'} bg-white dark:bg-gray-800 flex flex-col transition-all duration-300 flex-1 min-h-0`}>
        {/* Watchlist Header */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
          {!isWatchlistCollapsed ? (
            <>
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xs font-semibold text-gray-400 dark:text-gray-500 tracking-wider">WATCHLIST</h2>
                <div className="flex items-center gap-0.5">
                  <button
                    onClick={() => setRefreshInstrumentsTrigger(k => k + 1)}
                    disabled={loadingInstruments}
                    className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors disabled:opacity-50"
                    title={t.refreshList || 'Refresh list'}
                  >
                    <RefreshCw className={`w-4 h-4 text-gray-400 dark:text-gray-500 ${loadingInstruments ? 'animate-spin' : ''}`} />
                  </button>
                  <button
                    onClick={() => setIsWatchlistCollapsed(true)}
                    className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                    title={t.collapse || 'Collapse'}
                  >
                    <ChevronLeft className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                  </button>
                </div>
              </div>
              {selectedCategory === 'stock' && (
                <>
                  {!watchlistExchangeFilter && (
                    <div className="flex gap-1 mb-2">
                      <button
                        onClick={() => setExchangeFilter('open')}
                        className={`flex-1 py-1.5 px-2 rounded text-xs font-medium transition-colors ${exchangeFilter === 'open' ? 'bg-blue-500 text-white dark:bg-blue-600' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}`}
                        title={t.openExchangesOnly || 'Open exchanges only'}
                      >
                        {t.filterOpen || 'Open'}
                      </button>
                      <button
                        onClick={() => setExchangeFilter('closed')}
                        className={`flex-1 py-1.5 px-2 rounded text-xs font-medium transition-colors ${exchangeFilter === 'closed' ? 'bg-blue-500 text-white dark:bg-blue-600' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}`}
                        title={t.closedExchangesOnly || 'Closed exchanges only'}
                      >
                        {t.filterClosed || 'Closed'}
                      </button>
                      <button
                        onClick={() => setExchangeFilter('all')}
                        className={`flex-1 py-1.5 px-2 rounded text-xs font-medium transition-colors ${exchangeFilter === 'all' ? 'bg-blue-500 text-white dark:bg-blue-600' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}`}
                        title={t.allExchanges || 'All exchanges'}
                      >
                        {t.filterAll || 'All'}
                      </button>
                    </div>
                  )}
                  <div className="mb-2">
                    <select
                      value={watchlistExchangeFilter}
                      onChange={(e) => { setWatchlistExchangeFilter(e.target.value); if (e.target.value) setExchangeFilter('all'); }}
                      className="w-full py-2 pl-3 pr-8 text-sm rounded border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-200 focus:outline-none focus:border-blue-400"
                      title={t.filterByExchange || 'Filter by exchange'}
                    >
                      <option value="">{t.allExchangesShort || 'All exchanges'}</option>
                      {watchlistExchangeOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>
                </>
              )}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                <input
                  type="text"
                  placeholder="Search"
                  value={watchlistSearch}
                  onChange={(e) => setWatchlistSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded text-sm text-gray-900 dark:text-gray-200 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:bg-white dark:focus:bg-gray-700"
                />
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full py-4">
              <button
                onClick={() => setIsWatchlistCollapsed(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors mb-3"
                title={t.expand || 'Expand'}
              >
                <ChevronRight className="w-4 h-4 text-gray-400 dark:text-gray-500" />
              </button>
              <h2 className="text-xs font-semibold text-gray-400 dark:text-gray-500 tracking-wider" style={{ writingMode: 'vertical-rl', textOrientation: 'mixed', transform: 'rotate(180deg)' }}>
                WATCHLIST
              </h2>
            </div>
          )}
        </div>

        {/* Instruments List - Компактный дизайн */}
        {!isWatchlistCollapsed && (
        <div className="flex-1 overflow-y-auto min-h-0" style={{ 
          WebkitOverflowScrolling: 'touch',
          scrollbarWidth: 'thin',
          scrollbarColor: '#cbd5e1 transparent'
        }}>
          {loadingInstruments ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-sm text-gray-500">{t.loadingInstruments}</div>
            </div>
          ) : filteredInstruments.length === 0 ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-sm text-gray-500">{t.noInstrumentsFound}</div>
            </div>
          ) : (
            <>
            {watchlistInstruments.map((instrument) => {
              const handleStarClick = async (e: React.MouseEvent) => {
                e.stopPropagation();
                e.preventDefault();

                // Защита от множественных одновременных запросов
                if (isUpdatingFavorite) {
                  return;
                }
                
                const isFavorite = favoriteInstruments.has(instrument.name);
                const serverUrl = getServerUrl();
                const token = localStorage.getItem('auth_token');
                
                if (!token) {
                  toast.error(t.authRequired || 'Authorization required');
                  return;
                }

                setIsUpdatingFavorite(true);
                try {
                  if (isFavorite) {
                    const encodedSymbol = encodeURIComponent(instrument.name);
                    const response = await fetch(`${serverUrl}/api/favorites/${encodedSymbol}`, {
                      method: 'DELETE',
                      headers: {
                        'Accept': 'application/json',
                        'Authorization': `Bearer ${token}`
                      }
                    });

                    if (response.ok) {
                      setFavoriteInstruments(prev => {
                        const newSet = new Set(prev);
                        newSet.delete(instrument.name);
                        return newSet;
                      });
                      toast.success(t.removedFromFavorites || 'Removed from favorites');
                    } else {
                      const errorText = await response.text();
                      if (import.meta.env.DEV) console.error('Delete favorite error:', errorText);
                      toast.error(t.favoriteError || 'Favorites error');
                    }
                  } else {
                    const response = await fetch(`${serverUrl}/api/favorites`, {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                        'Authorization': `Bearer ${token}`
                      },
                      body: JSON.stringify({ instrument_symbol: instrument.name })
                    });

                    if (response.ok) {
                      setFavoriteInstruments(prev => new Set(prev).add(instrument.name));
                      toast.success(t.addedToFavorites || 'Added to favorites');
                    } else {
                      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
                      if (import.meta.env.DEV) console.error('Add favorite error:', errorData);
                      toast.error(errorData.error || (t.favoriteError || 'Favorites error'));
                    }
                  }
                } catch (error) {
                  if (import.meta.env.DEV) console.error('Error toggling favorite:', error);
                  toast.error(t.favoriteError || 'Favorites error');
                } finally {
                  setIsUpdatingFavorite(false);
                }
              };

              // Цена уже отформатирована в instrument.sellPrice (с учётом крипто/малых значений)
              const currentPriceStr = instrument.sellPrice !== '—' && instrument.sellPrice ? instrument.sellPrice : '—';
              const marketStatus = instrument.marketStatus || getMarketStatus(instrument.category, instrument.exchange);
              const statusText = marketStatus.isOpen ? t.marketStatus.open : t.marketStatus.closed;
              
              // Получаем название категории для отображения
              const getCategoryLabel = (cat?: string) => {
                if (!cat) return '';
                const categoryMap: { [key: string]: string } = {
                  'crypto': t.categoryCrypto || 'Crypto',
                  'forex': t.categoryForex || 'Forex',
                  'stock': t.categoryStock || 'Stocks',
                  'etf': t.categoryEtf || 'ETF',
                  'commodity': t.categoryCommodity || 'Commodities',
                  'indices': t.categoryIndices || 'Indices'
                };
                return categoryMap[cat] || cat;
              };

              return (
              <div
                key={instrument.name}
                onClick={(e) => {
                  const target = e.target as HTMLElement;
                  if (target.closest('button.star-button') || target.closest('.star-icon') || target.closest('.star-wrapper')) {
                    return;
                  }
                  setSelectedInstrument(instrument.name);
                }}
                className={`border-b border-gray-200 dark:border-gray-700 px-2 py-2.5 cursor-pointer transition-colors relative ${
                  selectedInstrument === instrument.name 
                    ? 'bg-blue-50 dark:bg-blue-900/20 border-l-2 border-l-blue-500' 
                    : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  {/* Левая часть: логотип (или иконка), название, цена, метрики */}
                  <div className="flex items-start gap-2 flex-1 min-w-0">
                    <InstrumentLogo symbol={instrument.name} fallbackIcon={instrument.icon} />
                    <div className="flex-1 min-w-0">
                      {/* Первая строка: Тикер (Полное название...) — как в PORTFOLIO на референсе */}
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3 className="font-semibold text-xs text-gray-900 dark:text-gray-100 truncate">
                          {instrument.companyName
                            ? `${instrument.name} (${instrument.companyName.length > 18 ? instrument.companyName.slice(0, 18) + '...' : instrument.companyName})`
                            : instrument.name}
                        </h3>
                        {(instrument.exchange || instrument.category) && (
                          <span className="text-xs text-gray-400 dark:text-gray-500 whitespace-nowrap">
                            {instrument.exchange || getCategoryLabel(instrument.category)}
                          </span>
                        )}
                      </div>
                      
                      {/* Вторая строка: цена и изменение в бейдже (как на референсе) */}
                      <div className="flex items-center gap-2 flex-wrap mb-1.5">
                        <span className="text-base font-bold text-gray-900 dark:text-gray-100">
                          {currentPriceStr}
                        </span>
                        {(() => {
                          const pctNum = parseFloat(instrument.changePercent);
                          const isZero = pctNum === 0 || instrument.changePercent === '0.00%';
                          const isPositive = pctNum > 0;
                          const colorClass = isZero
                            ? 'bg-gray-500/20 text-gray-600 dark:text-gray-400'
                            : isPositive
                              ? 'bg-green-500/20 text-green-700 dark:text-green-300'
                              : 'bg-red-500/20 text-red-700 dark:text-red-300';
                          const arrow = isZero ? '' : isPositive ? '▲ ' : '▼ ';
                          return (
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded whitespace-nowrap ${colorClass}`}>
                              {arrow}{instrument.changePercent}
                            </span>
                          );
                        })()}
                      </div>
                      
                      {/* Третья строка: High/Low, объем и статус */}
                      <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 flex-wrap">
                        {instrument.high24h && instrument.low24h && (
                          <>
                            <span className="text-green-600 dark:text-green-400">H: ${formatPrice(instrument.high24h, instrument.category)}</span>
                            <span className="text-red-600 dark:text-red-400">L: ${formatPrice(instrument.low24h, instrument.category)}</span>
                          </>
                        )}
                        {instrument.volume24h && instrument.volume24h > 0 && (
                          <span className="text-gray-500 dark:text-gray-400">
                            Vol: {instrument.volume24h >= 1000000
                              ? `${(instrument.volume24h / 1000000).toFixed(1)}M`
                              : instrument.volume24h >= 1000
                              ? `${(instrument.volume24h / 1000).toFixed(1)}K`
                              : instrument.volume24h.toFixed(0)}
                          </span>
                        )}
                        <span className={`${marketStatus.isOpen ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                          ● {statusText}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Правая часть: кнопка «Инфо» (только для акций) и звездочка */}
                  <div className="flex items-center gap-0.5 flex-shrink-0">
                    {!['crypto', 'forex'].includes((instrument.category || '').toLowerCase()) && (
                      <button
                        type="button"
                        className="p-1.5 rounded transition-colors hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                        onClick={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                          setWatchlistProfileSymbol(instrument.name);
                        }}
                        onMouseDown={(e) => { e.stopPropagation(); e.preventDefault(); }}
                        title={t.instrumentInfo || 'Instrument info'}
                        style={{ pointerEvents: 'auto' }}
                      >
                        <Info className="w-4 h-4 pointer-events-none" />
                      </button>
                    )}
                    <button
                      type="button"
                      className="star-button star-wrapper p-1 rounded transition-colors hover:bg-gray-200 dark:hover:bg-gray-600"
                      onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        handleStarClick(e);
                      }}
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                      }}
                      title={favoriteInstruments.has(instrument.name) ? (t.removeFromFavorites || 'Remove from favorites') : (t.addToFavorites || 'Add to favorites')}
                      style={{ pointerEvents: 'auto' }}
                    >
                      <Star 
                        className={`star-icon w-4 h-4 pointer-events-none ${
                          favoriteInstruments.has(instrument.name)
                            ? 'text-yellow-500 fill-yellow-500'
                            : 'text-gray-400 dark:text-gray-500'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
              );
            })}
            
            {/* Кнопка "Загрузить еще" — следующая страница с API или показать еще из уже загруженного */}
            {((instrumentsTotal != null && instruments.length < instrumentsTotal) || (instrumentsTotal === null && watchlistDisplayedCount < filteredInstruments.length)) && (
              <div className="p-2 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={loadMoreWatchlist}
                  disabled={loadingMoreInstruments}
                  className="w-full px-3 py-2 text-xs text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 rounded transition-colors disabled:opacity-50"
                >
                  {loadingMoreInstruments ? (t.loading || 'Loading...') : `${t.loadMore || 'Load more'} (${instrumentsTotal != null ? instrumentsTotal - instruments.length : filteredInstruments.length - watchlistDisplayedCount} ${t.remaining || 'remaining'})`}
                </button>
              </div>
            )}
            </>
          )}
        </div>
        )}
          </div>
        </div>
      )}

      {/* Модальное окно профиля инструмента из Watchlist */}
      {watchlistProfileSymbol && (
        <WatchlistProfileModal
          symbol={watchlistProfileSymbol}
          onClose={() => setWatchlistProfileSymbol(null)}
          language={language}
        />
      )}

      {/* Main Trading Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-3 md:px-6 py-2 md:py-3 flex flex-col md:flex-row items-start md:items-center justify-between gap-2 md:gap-0">
          <div className="flex items-center space-x-2 w-full md:w-auto">
            {/* Mobile: Show instrument name */}
            {selectedInstrument && (
              <div className="md:hidden">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{selectedInstrument}</h2>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2 md:space-x-4 w-full md:w-auto justify-between md:justify-end">
            {/* Отображаем username, если он есть */}
            {(() => {
              let username = displayUser?.username;
              if (!username) {
                try {
                  const savedUser = localStorage.getItem('user');
                  if (savedUser && savedUser !== 'undefined' && savedUser !== 'null') {
                    const parsed = JSON.parse(savedUser);
                    username = parsed?.username;
                  }
                } catch (e) {
                  if (import.meta.env.DEV) console.error('Error loading username:', e);
                  localStorage.removeItem('user');
                }
              }
              
              if (username) {
                return (
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    <span className="text-gray-500 dark:text-gray-500">{t.user || 'User'}:</span>{' '}
                    <span className="font-semibold text-gray-900 dark:text-gray-100">{username}</span>
                  </div>
                );
              }
              return null;
            })()}
            {/* Баланс, Маржа, Кредитный счет, Свободная маржа и PnL */}
            <div className="flex items-center space-x-4">
              <div className="text-sm">
                <div className="text-gray-500 dark:text-gray-500 text-xs">{t.balance}</div>
                <span className="font-semibold text-gray-900 dark:text-gray-100">
                  {loadingBalance ? (
                    '...'
                  ) : balance !== null ? (
                    `$${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                  ) : (
                    '$0.00'
                  )}
                </span>
              </div>
              {(creditEnabled || leverageEnabled) && (
              <div className="text-sm">
                <div className="text-gray-500 dark:text-gray-500 text-xs">{t.marginLabel}</div>
                <span className="font-semibold text-gray-900 dark:text-gray-100">
                  {margin !== null ? (
                    `$${margin.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                  ) : (
                    '$0.00'
                  )}
                </span>
              </div>
              )}
              {creditEnabled && (
              <div className="text-sm">
                <div className="text-gray-500 dark:text-gray-500 text-xs">{t.creditAccount}</div>
                <span className={`font-semibold ${(creditAccount ?? 0) > 0 ? 'text-red-600 dark:text-red-400' : 'text-gray-600 dark:text-gray-400'}`}>
                  {loadingBalance ? (
                    '...'
                  ) : creditAccount !== null ? (
                    `$${creditAccount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                  ) : creditAmount !== null && usedCredit !== null ? (
                    // Fallback: рассчитываем если creditAccount не загружен
                    `$${Math.max(0, (creditAmount ?? 0) - (usedCredit ?? 0)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                  ) : (
                    '$0.00'
                  )}
                </span>
              </div>
              )}
              {(creditEnabled || leverageEnabled) && (
              <div className="text-sm">
                <div className="text-gray-500 dark:text-gray-500 text-xs">{t.freeMargin}</div>
                <span className="font-semibold text-green-600 dark:text-green-400">
                  {loadingBalance ? (
                    '...'
                  ) : freeMargin !== null ? (
                    `$${Math.max(0, freeMargin).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                  ) : (
                    '—'
                  )}
                </span>
              </div>
              )}
              <div className="text-sm">
                <div className="text-gray-500 dark:text-gray-500 text-xs">PnL</div>
                <span className={`font-semibold ${netPL >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                  {netPL >= 0 ? '+' : ''}${netPL.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  <span className="ml-1 text-xs font-medium opacity-90">
                    {netPLPct != null ? `(${netPLPct >= 0 ? '+' : ''}${netPLPct.toFixed(2)}%)` : '(—%)'}
                  </span>
                </span>
              </div>
            </div>
            <button 
              onClick={() => {
                setShowProfilePanel(true);
                setProfileTab('deposit');
              }}
              className="px-4 py-1.5 bg-gray-800 text-white rounded text-sm hover:bg-gray-700 transition-colors"
            >
              {t.addFunds}
            </button>
            <button 
              onClick={() => {
                setShowNotificationsPanel(!showNotificationsPanel);
                if (!showNotificationsPanel) {
                  loadNotifications();
                }
              }}
              className="relative text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              )}
            </button>
            {/* Кнопка выхода */}
            {(() => {
              const hasToken = (() => {
                try {
                  return !!localStorage.getItem('auth_token');
                } catch {
                  return false;
                }
              })();
              
              if (hasToken || onLogout) {
                return (
                  <button 
                    onClick={() => {
                      if (onLogout) {
                        onLogout();
                      } else {
                        localStorage.removeItem('auth_token');
                        localStorage.removeItem('user');
                        window.location.href = '/';
                      }
                    }}
                    className="px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors flex items-center space-x-1"
                    title={tNav.logout || 'Logout'}
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{tNav.logout || 'Logout'}</span>
                  </button>
                );
              }
              return null;
            })()}
          </div>
        </div>

        {/* Blue Banner — не показываем, если верификация уже пройдена */}
        {showBanner && idVerificationStatus !== 'approved' && (
          <div className="bg-blue-500 text-white px-3 md:px-6 py-2 flex flex-col md:flex-row items-start md:items-center justify-between gap-2 md:gap-0">
            <div className="flex items-center space-x-2">
              <Info className="w-5 h-5" />
              <span className="text-sm font-medium">{t.banner?.uploadId || 'Please Upload your ID'}</span>
              <span className="text-xs opacity-90">{daysLeft} {t.banner?.daysLeft || 'days left'}</span>
            </div>
            <button onClick={() => setShowBanner(false)} className="hover:bg-blue-600 p-1 rounded">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Instrument Header */}
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-3 md:px-6 py-2 md:py-3 flex flex-col md:flex-row items-start md:items-center justify-between gap-2 md:gap-0">
          <div className="flex items-center space-x-2 md:space-x-4 flex-wrap w-full md:w-auto">
            {/* Mobile: Watchlist button */}
            <button
              onClick={() => setShowMobileWatchlist(!showMobileWatchlist)}
              className="lg:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
              title="Watchlist"
            >
              <Search className="w-5 h-5 text-gray-400 dark:text-gray-500" />
            </button>
            <button 
              onClick={() => setShowProfilePanel(true)}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
              title={t.profile?.profileSettings || 'Profile Settings'}
            >
              <Settings className="w-5 h-5 text-gray-400 dark:text-gray-500" />
            </button>
            {selectedData && (
              <button
                type="button"
                onClick={async (e) => {
                  e.stopPropagation();
                  
                  // Защита от множественных одновременных запросов
                  if (isUpdatingFavorite) {
                    return;
                  }
                  
                  const isFavorite = favoriteInstruments.has(selectedData.name);
                  const serverUrl = getServerUrl();
                  const token = localStorage.getItem('auth_token');
                  
                  if (!token) {
                    toast.error(t.authRequired || 'Authorization required');
                    return;
                  }

                  setIsUpdatingFavorite(true);
                  try {
                    if (isFavorite) {
                      const encodedSymbol = encodeURIComponent(selectedData.name);
                      const response = await fetch(`${serverUrl}/api/favorites/${encodedSymbol}`, {
                        method: 'DELETE',
                        headers: {
                          'Accept': 'application/json',
                          'Authorization': `Bearer ${token}`
                        }
                      });

                      if (response.ok) {
                        setFavoriteInstruments(prev => {
                          const newSet = new Set(prev);
                          newSet.delete(selectedData.name);
                          return newSet;
                        });
                        toast.success(t.removedFromFavorites || 'Removed from favorites');
                      } else {
                        toast.error(t.favoriteError || 'Favorites error');
                      }
                    } else {
                      const response = await fetch(`${serverUrl}/api/favorites`, {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                          'Accept': 'application/json',
                          'Authorization': `Bearer ${token}`
                        },
                        body: JSON.stringify({ instrument_symbol: selectedData.name })
                      });

                      if (response.ok) {
                        setFavoriteInstruments(prev => new Set(prev).add(selectedData.name));
                        toast.success(t.addedToFavorites || 'Added to favorites');
                      } else {
                        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
                        toast.error(errorData.error || (t.favoriteError || 'Favorites error'));
                      }
                    }
                  } catch (error) {
                    if (import.meta.env.DEV) console.error('Error toggling favorite:', error);
                    toast.error(t.favoriteError || 'Favorites error');
                  } finally {
                    setIsUpdatingFavorite(false);
                  }
                }}
                className={`p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors ${
                  favoriteInstruments.has(selectedData.name)
                    ? 'text-yellow-500'
                    : 'text-gray-400 dark:text-gray-500'
                }`}
                title={favoriteInstruments.has(selectedData.name) ? (t.removeFromFavorites || 'Remove from favorites') : (t.addToFavorites || 'Add to favorites')}
              >
                <Star 
                  className={`w-5 h-5 ${favoriteInstruments.has(selectedData.name) ? 'fill-current' : ''}`}
                />
              </button>
            )}
            {selectedData ? (
              <>
                <InstrumentLogo symbol={selectedData.name} fallbackIcon={selectedData.icon || '📊'} className="w-7 h-7" />
                <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{selectedData.name}</h1>
                {selectedData.companyName && selectedData.companyName !== selectedData.name && (
                  <span className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-[220px]" title={selectedData.companyName}>{selectedData.companyName}</span>
                )}
                <span className={`text-sm font-medium ${selectedData.changePercent.startsWith('-') ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                  {selectedData.changePercent.startsWith('-') ? '▼' : '▲'} {selectedData.changePercent}
                </span>
              </>
            ) : (
              <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{t.noInstruments || 'No instruments available'}</h1>
            )}
          </div>

          <div className="flex items-center space-x-2 md:space-x-3 w-full md:w-auto justify-end">
            {selectedData ? (
              <button 
                onClick={() => {
                  setOrderType('buy');
                  setShowOrderPanel(true);
                  setShowTradesPanel(false);
                  setShowPortfolioPanel(false);
                }}
                className="px-4 md:px-6 py-2 md:py-2.5 bg-blue-500 dark:bg-blue-600 text-white rounded-md hover:bg-blue-600 dark:hover:bg-blue-700 transition-colors font-semibold text-sm md:text-base"
              >
                {t.buy}<br />
                <span className="text-base md:text-lg">
                  {selectedPriceStr}
                </span>
              </button>
            ) : (
              <button disabled className="px-4 md:px-6 py-2 md:py-2.5 bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 rounded-md cursor-not-allowed font-semibold text-sm md:text-base">
                {t.buy}<br />
                <span className="text-base md:text-lg">-</span>
              </button>
            )}
            <button className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 p-1">
              <TrendingUp className="w-4 h-4 md:w-5 md:h-5" />
            </button>
          </div>
        </div>

        {/* Mobile Watchlist Overlay */}
        {showMobileWatchlist && (
          <div className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-50" onClick={() => setShowMobileWatchlist(false)}>
            <div className="absolute right-0 top-0 bottom-0 w-[85%] max-w-sm bg-white dark:bg-gray-900 shadow-xl overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <h2 className="text-xs font-semibold text-gray-400 dark:text-gray-500 tracking-wider">WATCHLIST</h2>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setRefreshInstrumentsTrigger(k => k + 1)}
                    disabled={loadingInstruments}
                    className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors disabled:opacity-50"
                    title={t.refreshList || 'Refresh list'}
                  >
                    <RefreshCw className={`w-5 h-5 text-gray-500 dark:text-gray-400 ${loadingInstruments ? 'animate-spin' : ''}`} />
                  </button>
                  <button onClick={() => setShowMobileWatchlist(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-1">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                {selectedCategory === 'stock' && (
                  <>
                    {!watchlistExchangeFilter && (
                      <div className="flex gap-1 mb-3">
                        <button
                          onClick={() => setExchangeFilter('open')}
                          className={`flex-1 py-1.5 px-2 rounded text-xs font-medium transition-colors ${exchangeFilter === 'open' ? 'bg-blue-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'}`}
                          title={t.openExchangesOnly || 'Open exchanges only'}
                        >
                          {t.exchangeFilterOpen || 'Open'}
                        </button>
                        <button
                          onClick={() => setExchangeFilter('closed')}
                          className={`flex-1 py-1.5 px-2 rounded text-xs font-medium transition-colors ${exchangeFilter === 'closed' ? 'bg-blue-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'}`}
                          title={t.closedExchangesOnly || 'Closed exchanges only'}
                        >
                          {t.exchangeFilterClosed || 'Closed'}
                        </button>
                        <button
                          onClick={() => setExchangeFilter('all')}
                          className={`flex-1 py-1.5 px-2 rounded text-xs font-medium transition-colors ${exchangeFilter === 'all' ? 'bg-blue-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'}`}
                          title={t.allExchanges || 'All exchanges'}
                        >
                          {t.exchangeFilterAll || 'All'}
                        </button>
                      </div>
                    )}
                    <div className="mb-3">
                      <select
                        value={watchlistExchangeFilter}
                        onChange={(e) => { setWatchlistExchangeFilter(e.target.value); if (e.target.value) setExchangeFilter('all'); }}
                        className="w-full py-2 pl-3 pr-8 text-sm rounded border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:border-blue-400"
                        title={t.filterByExchange || 'Filter by exchange'}
                      >
                        <option value="">{t.allExchanges || 'All exchanges'}</option>
                        {watchlistExchangeOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>
                  </>
                )}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search"
                    value={watchlistSearch}
                    onChange={(e) => setWatchlistSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:border-blue-400 focus:bg-white dark:focus:bg-gray-700"
                  />
                </div>
              </div>
              <div className="overflow-y-auto">
                {loadingInstruments ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="text-sm text-gray-500">{t.loadingInstruments}</div>
                  </div>
                ) : filteredInstruments.length === 0 ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="text-sm text-gray-500">{t.noInstrumentsFound}</div>
                  </div>
                ) : (
                  <>
                  {watchlistInstruments.map((instrument) => {
                    const currentPriceStr = instrument.sellPrice !== '—' && instrument.sellPrice ? instrument.sellPrice : '—';
                    const marketStatus = instrument.marketStatus || getMarketStatus(instrument.category, instrument.exchange);
                    const statusText = marketStatus.isOpen ? t.marketStatus.open : t.marketStatus.closed;
                    const getCategoryLabel = (cat?: string) => {
                      if (!cat) return '';
                      const categoryMap: { [key: string]: string } = {
                        'crypto': t.categoryCrypto || 'Crypto',
                        'forex': t.categoryForex || 'Forex',
                        'stock': t.categoryStock || 'Stocks',
                        'etf': t.categoryEtf || 'ETF',
                        'commodity': t.categoryCommodity || 'Commodities',
                        'indices': t.categoryIndices || 'Indices'
                      };
                      return categoryMap[cat] || cat;
                    };
                    
                    return (
                    <div
                      key={instrument.name}
                      onClick={() => {
                        setSelectedInstrument(instrument.name);
                        setShowMobileWatchlist(false);
                      }}
                      className={`border-b border-gray-200 dark:border-gray-700 px-3 py-2.5 cursor-pointer transition-colors ${
                        selectedInstrument === instrument.name
                          ? 'bg-blue-50 dark:bg-blue-900/20 border-l-2 border-l-blue-500'
                          : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2 flex-1 min-w-0">
                          <span className="text-base flex-shrink-0 mt-0.5">{instrument.icon}</span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <h3 className="font-semibold text-xs text-gray-900 dark:text-gray-100 truncate">
                                {instrument.companyName
                                  ? `${instrument.name} (${instrument.companyName.length > 18 ? instrument.companyName.slice(0, 18) + '...' : instrument.companyName})`
                                  : instrument.name}
                              </h3>
                              {(instrument.exchange || instrument.category) && (
                                <span className="text-xs text-gray-400 whitespace-nowrap">
                                  {instrument.exchange || getCategoryLabel(instrument.category)}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              <span className="text-base font-bold text-gray-900 dark:text-gray-100">
                                {currentPriceStr}
                              </span>
                              {(() => {
                                const pctNum = parseFloat(instrument.changePercent);
                                const isZero = pctNum === 0 || instrument.changePercent === '0.00%';
                                const isPositive = pctNum > 0;
                                const colorClass = isZero
                                  ? 'bg-gray-500/20 text-gray-600 dark:text-gray-400'
                                  : isPositive
                                    ? 'bg-green-500/20 text-green-700 dark:text-green-300'
                                    : 'bg-red-500/20 text-red-700 dark:text-red-300';
                                const arrow = isZero ? '' : isPositive ? '▲ ' : '▼ ';
                                return (
                                  <span className={`text-xs font-semibold px-2 py-0.5 rounded whitespace-nowrap ${colorClass}`}>
                                    {arrow}{instrument.changePercent}
                                  </span>
                                );
                              })()}
                            </div>
                            <div className="flex items-center gap-3 text-xs text-gray-500 flex-wrap">
                              {instrument.high24h && instrument.low24h && (
                                <>
                                  <span className="text-green-600">H: ${formatPrice(instrument.high24h, instrument.category)}</span>
                                  <span className="text-red-600">L: ${formatPrice(instrument.low24h, instrument.category)}</span>
                                </>
                              )}
                              {instrument.volume24h && instrument.volume24h > 0 && (
                                <span className="text-gray-500">
                                  Vol: {instrument.volume24h >= 1000000
                                    ? `${(instrument.volume24h / 1000000).toFixed(1)}M`
                                    : instrument.volume24h >= 1000
                                    ? `${(instrument.volume24h / 1000).toFixed(1)}K`
                                    : instrument.volume24h.toFixed(0)}
                                </span>
                              )}
                              <span className={`${marketStatus.isOpen ? 'text-green-600' : 'text-red-600'}`}>
                                ● {statusText}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-0.5 flex-shrink-0">
                          {!['crypto', 'forex'].includes((instrument.category || '').toLowerCase()) && (
                            <button
                              type="button"
                              className="watchlist-row-btn p-1.5 rounded transition-colors hover:bg-gray-200 text-gray-500 hover:text-gray-700"
                              onClick={(e) => {
                                e.stopPropagation();
                                setWatchlistProfileSymbol(instrument.name);
                              }}
                              title={t.instrumentInfo || 'Instrument info'}
                            >
                              <Info className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            className="watchlist-row-btn star-button p-1 rounded transition-colors hover:bg-gray-200 dark:hover:bg-gray-700"
                            onClick={async (e) => {
                              e.stopPropagation();
                              if (isUpdatingFavorite) return;
                              setIsUpdatingFavorite(true);
                              try {
                                const isFav = favoriteInstruments.has(instrument.name);
                                const method = isFav ? 'DELETE' : 'POST';
                                const url = `${getServerUrl()}/api/user/favorites/${encodeURIComponent(instrument.name)}`;
                                const response = await fetch(url, { method, credentials: 'include' });
                                if (response.ok) {
                                  if (isFav) setFavoriteInstruments(prev => { const n = new Set(prev); n.delete(instrument.name); return n; });
                                  else setFavoriteInstruments(prev => new Set([...prev, instrument.name]));
                                  toast.success(isFav ? (t.removedFromFavorites || 'Removed from favorites') : (t.addedToFavorites || 'Added to favorites'));
                                } else {
                                  const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
                                  toast.error(errorData.error || (t.favoriteError || 'Favorites error'));
                                }
                              } catch (err) {
                                if (import.meta.env.DEV) console.error('Error toggling favorite:', err);
                                toast.error(t.favoriteError || 'Favorites error');
                              } finally {
                                setIsUpdatingFavorite(false);
                              }
                            }}
                            title={favoriteInstruments.has(instrument.name) ? (t.removeFromFavorites || 'Remove from favorites') : (t.addToFavorites || 'Add to favorites')}
                          >
                            <Star className={`w-4 h-4 ${favoriteInstruments.has(instrument.name) ? 'text-yellow-500 fill-yellow-500' : 'text-gray-400'}`} />
                          </button>
                        </div>
                      </div>
                    </div>
                    );
                  })}

                  {/* Load more button for mobile */}
                  {((instrumentsTotal != null && instruments.length < instrumentsTotal) || (instrumentsTotal === null && watchlistDisplayedCount < filteredInstruments.length)) && (
                    <div className="p-2 border-t border-gray-200 dark:border-gray-700">
                      <button
                        onClick={loadMoreWatchlist}
                        disabled={loadingMoreInstruments}
                        className="w-full px-3 py-2 text-xs text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 rounded transition-colors disabled:opacity-50"
                      >
                        {loadingMoreInstruments ? (t.loading || 'Loading...') : `${t.loadMore || 'Load more'} (${instrumentsTotal != null ? instrumentsTotal - instruments.length : filteredInstruments.length - watchlistDisplayedCount} ${t.remaining || 'remaining'})`}
                      </button>
                    </div>
                  )}
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Main Chart Area - Show when Portfolio and Credit panels are closed */}
        <div className={showPortfolioPanel || showCreditConditionsPanel || showReferralPanel ? 'hidden' : 'flex-1 flex flex-col'}>
          <ErrorBoundary
            fallback={
              <div className="flex-1 bg-white flex items-center justify-center min-h-[300px] md:min-h-0">
                <div className="text-center p-8">
                  <div className="text-red-500 text-4xl mb-4">⚠️</div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">Chart Error</h2>
                  <p className="text-gray-600 mb-4">Failed to load TradingView chart</p>
                  <button
                    onClick={() => window.location.reload()}
                    className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                  >
                    Reload Page
                  </button>
                </div>
              </div>
            }
          >
            <div key="main-chart-area" className="flex-1 bg-white relative overflow-hidden" style={{ display: 'flex', flexDirection: 'column', minHeight: '400px', width: '100%', height: '100%' }}>
              {/* Chart Container */}
              {instruments.length === 0 && !loadingInstruments ? (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-gray-500 text-lg mb-2">{t.noInstruments || 'No instruments available'}</p>
                    <p className="text-gray-400 text-sm">Please load instruments from the admin panel</p>
                  </div>
                </div>
              ) : (
                <>
                  {/* Контейнер графика и оверлей последней цены (цена из /ws, моргание при обновлении ~раз в 5 сек) */}
                  <div className="w-full h-full" style={{ flex: 1, minHeight: 0, position: 'relative', display: 'flex', flexDirection: 'column' }}>
                    <div
                      ref={chartContainerRef} 
                      className="w-full h-full" 
                      style={{ minHeight: 0, flex: 1, width: '100%', height: '100%', position: 'relative' }}
                    />
                    {/* Кастомный лейбл цены убран — используем встроенный TradingView price indicator на шкале Y */}
                  </div>
                  {/* Показываем спиннер поверх контейнера, пока виджет не готов */}
                  {!widgetReady && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white dark:bg-gray-900 bg-opacity-90 dark:bg-opacity-90 z-10">
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                        <p className="text-gray-600 dark:text-gray-300">{t.loadingChart || 'Loading chart...'}</p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">{t.loadingChartHint || 'This may take a few moments'}</p>
                        <button
                          onClick={() => window.location.reload()}
                          className="mt-4 px-4 py-2 text-sm bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-300 dark:hover:bg-gray-600"
                        >
                          {t.reloadIfStuck || 'Reload if stuck'}
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </ErrorBoundary>
        </div>

        {/* Portfolio Panel - Full Width */}
        <div className={showPortfolioPanel ? 'flex-1 flex flex-col min-h-0' : 'hidden'}>
          <div className="flex-1 min-h-0 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden">
            {/* Tabs */}
            <div className="flex border-b border-gray-200 dark:border-gray-700">
              {([
                { id: 'trades' as const, label: t.portfolioTabs.trades, count: orders.filter((o: any) => o.status === 'open').length },
                { id: 'orders' as const, label: t.portfolioTabs.orders, count: orders.filter((o: any) => o.status === 'pending').length },
                { id: 'alerts' as const, label: t.portfolioTabs.alerts, count: activeAlertsCount },
                { id: 'closed' as const, label: t.portfolioTabs.closedTrades, count: closedOrders.length }
              ]).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setPortfolioTab(tab.id)}
                  className={`relative flex-1 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                    portfolioTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                  }`}
                >
                  {tab.label}
                  {tab.count > 0 && (
                    <span className="ml-2 px-1.5 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 text-xs rounded">
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Global Controls */}
            <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between bg-gray-50 dark:bg-gray-800/50">
              <div className="flex items-center space-x-2">
                <label className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={expandAll}
                    onChange={(e) => {
                      setExpandAll(e.target.checked);
                      if (e.target.checked) {
                        const allInstruments = new Set(orders.map(o => o.instrument_symbol));
                        setExpandedInstruments(allInstruments);
                      } else {
                        setExpandedInstruments(new Set());
                      }
                    }}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span>{t.expandAll}</span>
                </label>
              </div>
              <div className="flex items-center space-x-4">
                {portfolioTab === 'closed' ? (
                  <span className={`text-sm font-semibold ${totalClosedPL != null ? (totalClosedPL >= 0 ? 'text-green-600' : 'text-red-600') : ''}`}>
                    {t.totalClosedPL || 'Total closed deals P/L:'}{' '}
                    {totalClosedPL != null ? formatPL(totalClosedPL) : '—'}
                  </span>
                ) : (
                  <span className={`text-sm font-semibold ${netPL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    Net P/L: {formatPL(netPL)}
                    {netPLPct != null && (
                      <span className="ml-1 text-xs font-medium opacity-90">
                        ({netPLPct >= 0 ? '+' : ''}{netPLPct.toFixed(2)}%)
                      </span>
                    )}
                  </span>
                )}
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap">
                    {t.categoryInstrumentFilter ?? t.categoryFilter}:
                  </span>
                  <select
                    value={portfolioCategoryFilter ?? ''}
                    onChange={(e) => setPortfolioCategoryFilter(e.target.value || null)}
                    className="text-sm border border-gray-300 dark:border-gray-600 rounded px-3 py-1.5 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 min-w-[140px]"
                    title={t.categoryInstrumentFilter ?? t.categoryFilter}
                  >
                    <option value="">{t.allCategories}</option>
                    {(() => {
                      const getCat = (sym: string) => instruments.find((i: Instrument) => i.name === sym)?.category;
                      const categoryLabelMap: Record<string, string> = { crypto: t.categoryCrypto || 'Crypto', forex: t.categoryForex || 'Forex', stock: t.categoryStock || 'Stocks', etf: t.categoryEtf || 'ETF', commodity: t.categoryCommodity || 'Commodities', indices: t.categoryIndices || 'Indices', bonds: t.categoryBonds || 'Bonds' };
                      const symbols = new Set<string>();
                      orders.forEach((o: any) => symbols.add(o.instrument_symbol));
                      closedOrders.forEach((o: any) => symbols.add(o.instrument_symbol));
                      const cats = new Set<string>();
                      symbols.forEach((sym) => { const c = getCat(sym); if (c) cats.add(c); });
                      return Array.from(cats).sort().map((cat) => (
                        <option key={cat} value={cat}>{categoryLabelMap[cat] ?? cat}</option>
                      ));
                    })()}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const token = localStorage.getItem('auth_token');
                    if (!token) return;
                    try {
                      const res = await fetch(`${getServerUrl()}/api/user/trades-statistics/pdf?lang=${language || 'en'}`, { headers: { 'Authorization': `Bearer ${token}` } });
                      if (!res.ok) return;
                      const blob = await res.blob();
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `trades_statistics_${new Date().toISOString().slice(0, 10)}.pdf`;
                      a.click();
                      URL.revokeObjectURL(url);
                    } catch (_) {}
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-600"
                  title={t.downloadTradesPdf || 'Download trades PDF'}
                >
                  <FileDown className="w-4 h-4" />
                  <span className="hidden sm:inline">{t.downloadPdfShort || 'Download PDF'}</span>
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 min-h-0 overflow-y-auto">
              {portfolioTab === 'trades' && (
                <div>
                  {loadingOrders ? (
                    <div className="px-4 py-8 text-center text-gray-400">
                      <p>{t.loading}</p>
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="px-4 py-8 text-center text-gray-400">
                      <p>{t.noOpenOrders}</p>
                    </div>
                  ) : (() => {
                    const getCategoryForSymbol = (sym: string) => instruments.find((i: Instrument) => i.name === sym)?.category;
                    const matchesCategory = (sym: string) => !portfolioCategoryFilter || getCategoryForSymbol(sym) === portfolioCategoryFilter;
                    const openOrdersAll = orders.filter((o: any) => o.status === 'open');
                    const openOrders = openOrdersAll.filter((o: any) => matchesCategory(o.instrument_symbol));
                    if (openOrders.length === 0) {
                      return (
                        <div className="px-4 py-8 text-center text-gray-400">
                          <p>{t.noOpenOrders}</p>
                        </div>
                      );
                    }
                    const groupedOrders = openOrders.reduce((acc: any, order: any) => {
                      if (!acc[order.instrument_symbol]) {
                        acc[order.instrument_symbol] = [];
                      }
                      acc[order.instrument_symbol].push(order);
                      return acc;
                    }, {});

                    return (
                      <>
                        {Object.entries(groupedOrders).map(([instrument, instrumentOrders]: [string, any]) => {
                          const isExpanded = expandedInstruments.has(instrument);
                          const stats = byInstrument[instrument];
                          const instCategory = instruments.find((i: Instrument) => i.name === instrument)?.category;

                      return (
                        <div key={instrument} className="border-b border-gray-200 dark:border-gray-700">
                          {/* Instrument Header */}
                          <div
                            className="px-4 py-3 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer flex items-center justify-between flex-wrap gap-2"
                            onClick={() => {
                              const newExpanded = new Set(expandedInstruments);
                              if (isExpanded) {
                                newExpanded.delete(instrument);
                              } else {
                                newExpanded.add(instrument);
                              }
                              setExpandedInstruments(newExpanded);
                            }}
                          >
                            <div className="flex items-center space-x-2">
                              <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                              <InstrumentLogo symbol={instrument} fallbackIcon="📊" className="w-5 h-5" />
                              <span className="font-semibold text-gray-900 dark:text-gray-100">{instrument}</span>
                            </div>
                            <div className="flex items-center space-x-4 text-sm flex-1 min-w-0 justify-end">
                              <span className="text-gray-500 dark:text-gray-400 whitespace-nowrap">
                                {t.netAmount} <span className="font-semibold text-gray-900 dark:text-gray-100">{stats != null ? stats.net_amount.toFixed(0) : '—'}</span>
                              </span>
                              <span className={`font-semibold whitespace-nowrap ${stats != null ? (stats.net_pl >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400') : ''}`}>
                                {t.totalNetPL} {stats != null ? formatPL(stats.net_pl) : '—'}
                              </span>
                              <span className="text-gray-500 dark:text-gray-400 whitespace-nowrap">
                                {t.avgEntryPrice} <span className="font-semibold text-gray-900 dark:text-gray-100">{stats != null ? `$${formatPrice(stats.avg_entry_price, instCategory)}` : '—'}</span>
                              </span>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedInstrument(instrument);
                                setShowOrderPanel(true);
                                setShowPortfolioPanel(false);
                              }}
                              className="px-3 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600 flex items-center space-x-1 flex-shrink-0"
                            >
                              <Plus className="w-3 h-3" />
                              <span>{t.newTrade}</span>
                            </button>
                          </div>

                          {/* Instrument Summary — только при развёрнутом виде */}
                          {isExpanded && (
                          <div className="px-4 py-2 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-100 dark:border-gray-600 text-sm">
                            <div className="flex items-center space-x-6">
                              <div>
                                <span className="text-gray-600 dark:text-gray-400">{t.netAmount} </span>
                                <span className="font-semibold text-gray-900 dark:text-gray-100">{stats != null ? stats.net_amount.toFixed(0) : '—'}</span>
                              </div>
                              <div>
                                <span className="text-gray-600 dark:text-gray-400">{t.totalNetPL} </span>
                                <span className={`font-semibold ${stats != null ? (stats.net_pl >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400') : ''}`}>
                                  {stats != null ? formatPL(stats.net_pl) : '—'}
                                </span>
                              </div>
                              <div>
                                <span className="text-gray-600 dark:text-gray-400">{t.avgEntryPrice} </span>
                                <span className="font-semibold text-gray-900 dark:text-gray-100">{stats != null ? `$${formatPrice(stats.avg_entry_price, instCategory)}` : '—'}</span>
                              </div>
                            </div>
                          </div>
                          )}

                          {/* Trades Table */}
                          {isExpanded && (
                            <div className="px-4 py-2">
                              <table className="w-full text-sm">
                                <thead>
                                  <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 text-xs">
                                    <th className="text-left py-2">{t.tableHeaders.amount}</th>
                                    {leverageEnabled && <th className="text-left py-2">{t.tableHeaders.leverage || 'Leverage'}</th>}
                                    <th className="text-left py-2">{t.tableHeaders.direction}</th>
                                    <th className="text-left py-2">{t.tableHeaders.openTime}</th>
                                    <th className="text-left py-2">{t.tableHeaders.openPrice}</th>
                                    <th className="text-left py-2">{t.tableHeaders.currentPrice}</th>
                                    <th className="text-left py-2">{t.tableHeaders.dayChg}</th>
                                    <th className="text-left py-2">{t.tableHeaders.pl}</th>
                                    <th className="text-left py-2">{t.tableHeaders.stopLoss}</th>
                                    <th className="text-left py-2">{t.tableHeaders.takeProfit}</th>
                                    <th className="text-right py-2"></th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {instrumentOrders.map((order: any) => {
                                    const orderDate = order.opened_at ? new Date(order.opened_at) : new Date();
                                    const formattedDate = `${String(orderDate.getDate()).padStart(2, '0')}/${String(orderDate.getMonth() + 1).padStart(2, '0')}/${orderDate.getFullYear()} ${String(orderDate.getHours()).padStart(2, '0')}:${String(orderDate.getMinutes()).padStart(2, '0')}`;
                                    const orderPrice = parseFloat(String(order.price));
                                    // Приоритет: order.current_price (orders_update WS, 2с, = get_site_current_price) > instrumentData.sellPrice > цена входа
                                    const currentOrderPrice = (order.current_price != null ? parseFloat(String(order.current_price)) : NaN);
                                    const instData = instruments.find((i: Instrument) => i.name === order.instrument_symbol);
                                    const instLivePrice = instData?.sellPrice != null && instData.sellPrice !== '' && instData.sellPrice !== '—'
                                      ? parseFloat(String(instData.sellPrice)) : NaN;
                                    const effectivePrice = (Number.isFinite(currentOrderPrice) && currentOrderPrice > 0) ? currentOrderPrice
                                      : (Number.isFinite(instLivePrice) && instLivePrice > 0) ? instLivePrice : orderPrice;
                                    const isSellOrder = (order.order_type || '').toLowerCase() === 'sell';
                                    const displayPl = (Number.isFinite(effectivePrice) && effectivePrice > 0)
                                      ? (isSellOrder ? (orderPrice - effectivePrice) : (effectivePrice - orderPrice)) * (Number(order.quantity) || 0)
                                      : (typeof order.pl === 'number' ? order.pl : (order.pl != null ? parseFloat(String(order.pl)) : 0));
                                    const orderChangePercent = orderPrice > 0 && effectivePrice != null
                                      ? ((isSellOrder ? (orderPrice - effectivePrice) : (effectivePrice - orderPrice)) / orderPrice) * 100
                                      : 0;
                                    const orderChangePercentStr = orderChangePercent >= 0
                                      ? `+${orderChangePercent.toFixed(2)}%`
                                      : `${orderChangePercent.toFixed(2)}%`;
                                    
                                    return (
                                      <tr key={order.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                        <td className="py-2">
                                          <button className="px-2 py-1 bg-blue-500 text-white text-xs rounded font-semibold">
                                            +{(Number(order.quantity) || 0).toFixed(0)}
                                          </button>
                                        </td>
                                        {leverageEnabled && <td className="py-2 text-gray-700 dark:text-gray-300">{(order.leverage ?? 1)}x</td>}
                                        <td className="py-2 text-gray-700 dark:text-gray-300">{isSellOrder ? (t.sell || 'Sell') : t.bought}</td>
                                        <td className="py-2 text-gray-600 dark:text-gray-400 text-xs">{formattedDate}</td>
                                        <td className="py-2 text-gray-700 dark:text-gray-300">${formatPrice(orderPrice, instCategory)}</td>
                                        <td className="py-2 text-gray-700 dark:text-gray-300">${formatPrice(effectivePrice, instCategory)}</td>
                                        <td className={`py-2 ${orderChangePercent === 0 ? 'text-gray-500' : orderChangePercent > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                          {orderChangePercentStr}
                                        </td>
                                        <td className={`py-2 font-semibold ${displayPl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                          {formatPL(displayPl)}
                                        </td>
                                        <td className="py-2 text-gray-700 dark:text-gray-300 text-xs">
                                          {order.stop_loss != null ? `$${formatPrice(Number(order.stop_loss), instCategory)}` : '-'}
                                        </td>
                                        <td className="py-2 text-gray-700 dark:text-gray-300 text-xs">
                                          {order.take_profit != null ? `$${formatPrice(Number(order.take_profit), instCategory)}` : '-'}
                                        </td>
                                            <td className="py-2">
                                          <div className="flex items-center justify-end gap-1">
                                            <button
                                              type="button"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                setShareOrder(order);
                                                setShareOrderClosed(false);
                                              }}
                                              className="p-1 text-gray-500 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded"
                                              title={t.shareTrade || 'Share trade'}
                                            >
                                              <Share2 className="w-3.5 h-3.5" />
                                            </button>
                                            <button
                                              type="button"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                setEditSlTpOrderId(order.id);
                                                setEditSlTpSl(order.stop_loss != null ? String(order.stop_loss) : '');
                                                setEditSlTpTp(order.take_profit != null ? String(order.take_profit) : '');
                                              }}
                                              className="p-1 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded"
                                              title={t.editSlTp}
                                            >
                                              <Pencil className="w-3.5 h-3.5" />
                                            </button>
                                            <button 
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                const symbol = order.instrument_symbol;
                                                if (symbol) setSelectedInstrument(symbol);
                                                setSellOrderId(order.id);
                                                setSellQuantity(Math.min(order.quantity, 1));
                                                setShowSellPanel(true);
                                                setShowOrderPanel(false);
                                                setShowPortfolioPanel(false);
                                                // Цена берётся с 1-минутного графика — переключаем интервал сразу
                                                const setIntervalFn = setChartIntervalRef.current || setChartInterval;
                                                if (typeof setIntervalFn === 'function') setIntervalFn('1');
                                              }}
                                              className="px-3 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600 font-medium"
                                            >
                                              {t.sell}
                                            </button>
                                          </div>
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">{t.plNote}</p>
                              <div className="mt-2 flex justify-end">
                                <button 
                                  onClick={() => setCloseAllInstrument(instrument)}
                                  className="px-3 py-1 text-xs text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
                                >
                                  {t.closeAll}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                      </>
                    );
                  })()}
                </div>
              )}

              {portfolioTab === 'closed' && (
                <div className="px-4 py-2">
                  {loadingClosedOrders ? (
                    <div className="px-4 py-8 text-center text-gray-400">
                      <p>{t.loading}</p>
                    </div>
                  ) : (() => {
                    const getCat = (sym: string) => instruments.find((i: Instrument) => i.name === sym)?.category;
                    const closedFiltered = !portfolioCategoryFilter ? closedOrders : closedOrders.filter((o: any) => getCat(o.instrument_symbol) === portfolioCategoryFilter);
                    return closedFiltered.length === 0 ? (
                      <div className="px-4 py-8 text-center text-gray-400">
                        <p>{t.noClosedTrades}</p>
                      </div>
                    ) : (
                    <div className="space-y-3">
                      {closedFiltered.map((order) => {
                        const closedDate = order.closed_at ? new Date(order.closed_at) : null;
                        const openedDate = order.opened_at ? new Date(order.opened_at) : null;
                        const typeLabel = (order.order_type || '').toLowerCase() === 'sell' ? (t.sell || 'Sell') : (t.bought || t.buy || 'Buy');
                        const qty = Number(order.quantity ?? order.qty) || 1;
                        const entryPrice = Number(order.entry_price ?? order.price) || 0;
                        const pl = order.pl != null ? Number(order.pl) : 0;
                        const closePrice = order.close_price != null ? Number(order.close_price) : (order.price != null ? Number(order.price) : (qty ? entryPrice + pl / qty : entryPrice));
                        return (
                          <div key={order.id} className="py-3 px-3 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50/50 dark:bg-gray-800/50">
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <div className="font-semibold text-sm text-gray-900 dark:text-gray-100 flex items-center gap-1.5">
                                  <InstrumentLogo symbol={order.instrument_symbol} fallbackIcon="📊" className="w-5 h-5" />
                                  {order.instrument_symbol}
                                </div>
                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                  {t.orderId ?? 'ID'}: {order.id}
                                  {closedDate && ` · ${closedDate.toLocaleDateString()} ${closedDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setShareOrder(order);
                                    setShareOrderClosed(true);
                                  }}
                                  className="p-1.5 text-gray-500 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded border border-transparent hover:border-green-200"
                                  title={t.shareTrade || 'Share trade'}
                                >
                                  <Share2 className="w-4 h-4" />
                                </button>
                                <div className={`text-sm font-semibold ${order.pl >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                  {formatPL(order.pl != null ? Number(order.pl) : 0)}
                                </div>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-1 text-xs text-gray-600 dark:text-gray-400">
                              <span><span className="text-gray-500 dark:text-gray-500">{t.orderType ?? 'Type'}:</span> {typeLabel}</span>
                              {openedDate && (
                                <span><span className="text-gray-500 dark:text-gray-500">{t.openedAt ?? 'Opened'}:</span> {openedDate.toLocaleDateString()} {openedDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              )}
                              <span><span className="text-gray-500 dark:text-gray-500">{t.entryPrice ?? 'Entry'}:</span> ${formatPrice(entryPrice, getCat(order.instrument_symbol))}</span>
                              <span><span className="text-gray-500 dark:text-gray-500">{t.closePrice ?? 'Close'}:</span> ${formatPrice(closePrice, getCat(order.instrument_symbol))}</span>
                              <span><span className="text-gray-500 dark:text-gray-500">{t.qtyLabel || 'Qty'}:</span> {qty.toFixed(0)}</span>
                              <span><span className="text-gray-500 dark:text-gray-500">{t.statusLabel || 'Status'}:</span> {order.status === 'cancelled' ? (t.orders?.cancel ?? 'Cancelled') : (t.closedAt ?? 'Closed')}</span>
                            </div>
                            {(order.trade_date != null || order.settle_date != null || order.exchange != null || order.commission != null || order.fees != null || order.exec_id != null) && (
                              <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-600 grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
                                {order.trade_date != null && <span><span className="text-gray-400">Trade date:</span> {String(order.trade_date)}</span>}
                                {order.settle_date != null && <span><span className="text-gray-400">Settle date:</span> {String(order.settle_date)}</span>}
                                {order.exchange != null && <span><span className="text-gray-400">Exchange:</span> {String(order.exchange)}</span>}
                                {order.commission != null && <span><span className="text-gray-400">Commission:</span> ${Number(order.commission).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>}
                                {order.fees != null && <span><span className="text-gray-400">Fees:</span> ${Number(order.fees).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>}
                                {order.exec_id != null && <span><span className="text-gray-400">Exec ID:</span> {String(order.exec_id)}</span>}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                  })()}
                </div>
              )}

              {portfolioTab === 'orders' && (
                <div className="px-4 py-2">
                  {loadingOrders ? (
                    <div className="px-4 py-8 text-center text-gray-400">
                      <p>{t.loading}</p>
                    </div>
                  ) : (() => {
                    const getCat = (sym: string) => instruments.find((i: Instrument) => i.name === sym)?.category;
                    const pendingAll = orders.filter((o: any) => o.status === 'pending');
                    const pendingOrders = !portfolioCategoryFilter ? pendingAll : pendingAll.filter((o: any) => getCat(o.instrument_symbol) === portfolioCategoryFilter);
                    return pendingOrders.length === 0 ? (
                      <div className="px-4 py-8 text-center text-gray-400">
                        <p>{t.noPendingOrders}</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                          {t.pendingOrdersDescription}
                        </p>
                        {pendingOrders.map((order: any) => (
                          <div
                            key={order.id}
                            className="text-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 p-3 rounded-lg border border-amber-200 dark:border-amber-800 flex justify-between items-center gap-3"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-1">
                                <InstrumentLogo symbol={order.instrument_symbol} fallbackIcon="📊" className="w-4 h-4" />
                                {order.instrument_symbol}
                              </div>
                              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                {t.qtyLabel || 'Qty'}: {Number(order.quantity).toFixed(0)} | {t.buyWhenPrice}: {order.buy_when_price != null ? formatPrice(Number(order.buy_when_price), instruments.find((i: Instrument) => i.name === order.instrument_symbol)?.category) : '—'}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleCancelPending(order.id)}
                              className="flex-shrink-0 px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800"
                              title={t.cancelPendingOrder || 'Cancel'}
                            >
                              {t.cancelPendingOrder || 'Cancel'}
                            </button>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              )}

              {portfolioTab === 'alerts' && (
                <div className="px-4 py-4">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                    {t.liquidationAlertsDesc || 'Trades close to liquidation (low free margin) are shown here. When margin recovers, the alert is removed.'}
                  </p>
                  {liquidationAlerts.length === 0 ? (
                    <div className="py-8 text-center text-gray-400">
                      <p>{t.noAlerts || 'No alerts'}</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {liquidationAlerts.map((alert: any) => {
                        const isSl = alert.alert_type === 'stop_loss_warning';
                        const title = isSl
                          ? (alert.active ? (t.approachingStopLoss || 'Approaching stop loss') : (t.approachingStopLossResolved || 'Stop loss: risk cleared'))
                          : (alert.active ? (t.liquidationRisk || 'Liquidation risk') : (t.liquidationRiskResolved || 'Risk cleared'));
                        return (
                          <div
                            key={alert.id}
                            className={`rounded-lg border p-3 text-sm ${
                              alert.active
                                ? 'border-amber-400 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-600'
                                : 'border-gray-200 bg-gray-50 dark:bg-gray-800 dark:border-gray-600'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0 flex-1">
                                {isSl && alert.instrument_symbol && (
                                  <div className="text-xs text-gray-500 dark:text-gray-400">{alert.instrument_symbol}</div>
                                )}
                                <div className={`font-medium ${alert.active ? 'text-amber-800 dark:text-amber-200' : 'text-gray-600 dark:text-gray-400'}`}>
                                  {title}
                                </div>
                                {alert.message && <p className="mt-1 text-gray-600 dark:text-gray-400">{alert.message}</p>}
                                {(alert.free_margin != null || alert.margin != null) && (
                                  <div className="mt-2 text-xs text-gray-500">
                                    {alert.free_margin != null && <span>{t.freeMargin || 'Free margin'}: ${Number(alert.free_margin).toFixed(2)}</span>}
                                    {alert.free_margin != null && alert.margin != null && ' · '}
                                    {alert.margin != null && <span>{t.marginLabel || 'Margin'}: ${Number(alert.margin).toFixed(2)}</span>}
                                  </div>
                                )}
                                {alert.resolved_at && (
                                  <div className="mt-1 text-xs text-gray-400">{t.resolvedAt || 'Resolved'}: {new Date(alert.resolved_at).toLocaleString()}</div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Close All Orders Confirmation Dialog */}
      {closeAllInstrument && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999]" onClick={() => setCloseAllInstrument(null)}>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-6 max-w-sm w-full mx-4" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">{t.closeAllConfirm || 'Close all orders?'}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{t.closeAllConfirmDesc || 'Are you sure you want to close all open orders for this instrument?'}</p>
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-5">{closeAllInstrument}</p>
            <div className="flex gap-3">
              <button
                onClick={() => setCloseAllInstrument(null)}
                className="flex-1 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                {t.orderCancel || 'Cancel'}
              </button>
              <button
                disabled={isClosingOrder}
                onClick={async () => {
                  setIsClosingOrder(true);
                  try {
                    const serverUrl = getServerUrl();
                    const token = localStorage.getItem('auth_token');

                    if (!token) {
                      toast.error(t.orderError || 'Order error', {
                        description: t.notAuthorized || 'Authorization required',
                        duration: 4000,
                      });
                      return;
                    }

                    const response = await fetch(`${serverUrl}/api/orders/close-all`, {
                      method: 'POST',
                      headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                      },
                    });

                    const result = await response.json();

                    if (!response.ok) {
                      const errorMsg = result.error || (t.unknownError || 'Unknown error');
                      toast.error(t.orderError || 'Order error', {
                        description: errorMsg,
                        duration: 5000,
                      });
                      return;
                    }

                    if (result.new_balance !== undefined) {
                      setBalance(result.new_balance);
                    }

                    window.dispatchEvent(new Event('reloadNotifications'));
                    loadOrders(true);
                    loadClosedOrders();
                    loadAlerts();
                    window.dispatchEvent(new CustomEvent('reloadAlerts'));
                    setCloseAllInstrument(null);

                    toast.success(t.orderClosedSuccess || 'Orders closed', {
                      description: `${closeAllInstrument} — ${t.closeAll || 'all orders closed'}`,
                      duration: 3000,
                    });

                  } catch (error: any) {
                    if (import.meta.env.DEV) console.error('Error closing orders:', error);
                    toast.error(t.orderError || 'Order error', {
                      description: error.message || (t.unknownError || 'Unknown error'),
                      duration: 5000,
                    });
                  } finally {
                    setIsClosingOrder(false);
                  }
                }}
                className="flex-1 py-2.5 bg-red-500 dark:bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-600 dark:hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isClosingOrder ? (t.closingOrder || 'Closing...') : (t.orderConfirm || 'Confirm')}
              </button>
            </div>
          </div>
        </div>
      )}

        {/* Credit Conditions Panel - Full Width */}
        <div className={showCreditConditionsPanel ? 'flex-1 flex flex-col min-h-0' : 'hidden'}>
          <div className="flex-1 min-h-0 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-200 dark:border-gray-700">
              <button
                type="button"
                onClick={() => {
                  setShowCreditConditionsPanel(false);
                  if (!selectedInstrument && instruments.length > 0) {
                    setSelectedInstrument(instruments[0].name);
                  }
                }}
                className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                title={t.backButton || 'Back'}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {t.creditTerms || 'Credit terms'}
              </h2>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              {creditEnabled ? (
                <div className="max-w-2xl mx-auto space-y-6">
                  <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-xl p-5 border border-amber-100 dark:border-amber-800/50 shadow-sm">
                    <div className="flex items-center space-x-2 mb-4">
                      <FileSignature className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                      <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">{t.creditConditionsTitle || 'Credit conditions'}</h3>
                    </div>
                    <div className="rounded-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm p-4 border border-amber-100 dark:border-amber-800/30 text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line mb-4">
                      {t.creditConditionsText || 'By using credit you agree to repay the borrowed amount according to the terms set by the platform. Interest and fees may apply. Failure to meet obligations may result in position closure and collection measures.'}
                    </div>
                    {(creditSignedAtLocal ?? effectiveUser?.credit_agreement_signed_at) ? (
                      <div className="flex items-center space-x-2 text-amber-700 dark:text-amber-300 bg-amber-100/60 dark:bg-amber-900/30 rounded-lg px-3 py-2 text-sm">
                        <Check className="w-4 h-4 flex-shrink-0" />
                        <span>{t.creditSignedOn || 'Agreement signed on'}: {new Date(creditSignedAtLocal ?? effectiveUser?.credit_agreement_signed_at ?? '').toLocaleString(language === 'ru' ? 'ru-RU' : language === 'es' ? 'es-ES' : language === 'pl' ? 'pl-PL' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <label className="flex items-start gap-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={creditAgreeChecked}
                            onChange={(e) => setCreditAgreeChecked(e.target.checked)}
                            className="mt-1 rounded border-amber-300 text-amber-600 focus:ring-amber-500"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300">{t.creditAgreeLabel || 'I have read and agree to the credit terms and conditions'}</span>
                        </label>
                        <button
                          type="button"
                          onClick={handleSignCreditAgreement}
                          disabled={!creditAgreeChecked || creditSigning}
                          className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-xl font-semibold hover:from-amber-600 hover:to-orange-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-amber-500/30"
                        >
                          <FileSignature className="w-5 h-5" />
                          <span>{creditSigning ? (t.creditSigning || 'Signing...') : (t.creditSignButton || 'Sign agreement')}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="max-w-2xl mx-auto rounded-xl bg-gray-100 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 p-5 text-center">
                  <FileSignature className="w-10 h-10 text-gray-400 dark:text-gray-500 mx-auto mb-3" />
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    {t.creditNotEnabled || 'Credit is not enabled for your account. Contact your manager to enable credit.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Условия и реклама (реферальная программа) — панель слева */}
        <div className={showReferralPanel ? 'flex-1 flex flex-col min-h-0' : 'hidden'}>
          <div className="flex-1 min-h-0 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-200 dark:border-gray-700">
              <button
                type="button"
                onClick={() => {
                  setShowReferralPanel(false);
                  if (!selectedInstrument && instruments.length > 0) {
                    setSelectedInstrument(instruments[0].name);
                  }
                }}
                className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                title={t.backButton || 'Back'}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {t.termsAndReferral || 'Terms & Referral'}
              </h2>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <div className="max-w-2xl mx-auto space-y-6">
                {/* Реферальная программа */}
                <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 rounded-xl p-5 border border-emerald-100 dark:border-emerald-800/50 shadow-sm">
                  <div className="flex items-center space-x-2 mb-4">
                    <Users className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                      {t.referralProgram || 'Referral program'}
                    </h3>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    {t.referralDesc || 'Invite friends with your code or link. You earn a share of their deposits and profits.'}
                  </p>
                  {effectiveUser?.referral_conditions && (
                    <div className="text-sm text-gray-700 dark:text-gray-300 mb-4 rounded-lg bg-white/60 dark:bg-gray-800/60 px-3 py-2 border border-emerald-100 dark:border-emerald-800/40">
                      {(() => {
                        const c = effectiveUser.referral_conditions as { default_pct_from_deposit?: number; default_pct_from_profit?: number; levels?: Array<{ min_refs?: number; max_refs?: number; pct_from_deposit?: number; pct_from_profit?: number }> };
                        const levels = (c.levels && Array.isArray(c.levels) && c.levels.length > 0) ? c.levels : null;
                        const defDep = Number(c.default_pct_from_deposit ?? 0);
                        const defProf = Number(c.default_pct_from_profit ?? 0);
                        const refCount = effectiveUser?.referral_count ?? 0;
                        const findCurrentLevel = () => {
                          if (!levels?.length) return null;
                          for (let i = 0; i < levels.length; i++) {
                            const lev = levels[i];
                            const min = lev.min_refs ?? 0;
                            const max = lev.max_refs ?? 99999;
                            if (refCount >= min && refCount <= max) return { lev, i };
                          }
                          return null;
                        };
                        const currentLevel = findCurrentLevel();
                        const firstLevel = levels?.[0];
                        const nextLevelMin = firstLevel ? (firstLevel.min_refs ?? 0) : 0;
                        if (levels && levels.length > 0) {
                          return (
                            <div className="space-y-1.5">
                              <p className="font-medium text-emerald-700 dark:text-emerald-400">
                                {currentLevel ? (() => {
                                  const min = currentLevel.lev.min_refs ?? 0;
                                  const max = currentLevel.lev.max_refs ?? 99999;
                                  const range = max >= 99999 ? `${min}+ ${t.referralRefs || 'refs'}` : `${min}–${max} ${t.referralRefs || 'refs'}`;
                                  return `${t.referralYourLevel || 'Your level'}: ${range} (${refCount} ${t.referralInvited || 'invited'})`;
                                })() : `${refCount} ${t.referralInvited || 'invited'}. ${t.referralForLevel || 'For level'} ${nextLevelMin}–${levels[0]?.max_refs ?? '?'} ${t.referralRefs || 'refs'} ${t.referralInvitePeople || 'invite'} ${nextLevelMin}+ ${t.referralPeople || 'people'}.`}
                              </p>
                              <span className="font-medium">{t.referralTermsByLevel || 'Terms by level:'}</span>
                              <ul className="list-disc list-inside space-y-0.5 text-xs">
                                {levels.map((lev: { min_refs?: number; max_refs?: number; pct_from_deposit?: number; pct_from_profit?: number }, i: number) => {
                                  const min = lev.min_refs ?? 0;
                                  const max = lev.max_refs ?? 99999;
                                  const pd = lev.pct_from_deposit ?? 0;
                                  const pp = lev.pct_from_profit ?? 0;
                                  const range = max >= 99999 ? `${min}+ ${t.referralRefs || 'refs'}` : `${min}–${max} ${t.referralRefs || 'refs'}`;
                                  const isCurrent = currentLevel?.i === i;
                                  return (
                                    <li key={i} className={isCurrent ? 'font-semibold text-emerald-700 dark:text-emerald-400' : ''}>
                                      {range}: {pd}% {t.referralFromDeposit || 'from deposit'}, {pp}% {t.referralFromProfit || 'from profit'}
                                      {isCurrent ? ` — ${t.referralCurrentLevel || 'current'}` : ''}
                                    </li>
                                  );
                                })}
                              </ul>
                            </div>
                          );
                        }
                        return (
                          <p>
                            {t.referralTermsByLevel || 'Default:'}{' '}
                            <strong>{defDep}%</strong> {t.referralFromDeposit || 'from deposit'}, <strong>{defProf}%</strong> {t.referralFromProfit || 'from profit'}.
                            {refCount >= 0 && <span className="block mt-1 text-emerald-700 dark:text-emerald-400">({t.referralInvited || 'Invited'}: {refCount})</span>}
                          </p>
                        );
                      })()}
                    </div>
                  )}
                  {referralPanelLoading ? (
                    <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      {t.loadingChart ? `${t.referralProgram || 'Referral'}...` : 'Loading referral code...'}
                    </p>
                  ) : (effectiveUser?.referral_code != null && effectiveUser?.referral_code !== '') ? (
                    <>
                      <div className="mb-4">
                        <p className="text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
                          {t.referralYourCode || 'Your referral code'}
                        </p>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xl font-mono font-bold text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 px-3 py-2 rounded-lg border border-emerald-200 dark:border-emerald-700">
                            {effectiveUser.referral_code}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(effectiveUser?.referral_code || '');
                              toast.success(t.referralCopied || 'Referral code copied!');
                            }}
                            className="flex items-center gap-1.5 px-3 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 text-sm font-medium"
                          >
                            <Copy className="w-4 h-4" />
                            {t.referralYourCode || 'Copy code'}
                          </button>
                        </div>
                      </div>
                      <div className="mb-4">
                        <p className="text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
                          {t.referralYourLink || 'Your referral link'}
                        </p>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-mono text-gray-700 dark:text-gray-300 break-all flex-1 min-w-0">
                            {typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname || '/'}?ref=${effectiveUser.referral_code}` : `?ref=${effectiveUser.referral_code}`}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const link = typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname || '/'}?ref=${effectiveUser?.referral_code}` : `?ref=${effectiveUser?.referral_code}`;
                              navigator.clipboard?.writeText(link);
                              toast.success(t.referralLinkCopied || 'Referral link copied!');
                            }}
                            className="flex items-center gap-1.5 px-3 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 text-sm font-medium flex-shrink-0"
                          >
                            <Copy className="w-4 h-4" />
                            {t.referralYourLink || 'Copy link'}
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3 pt-2 border-t border-emerald-200 dark:border-emerald-700/50">
                        <div className="bg-white/80 dark:bg-gray-800/80 rounded-lg p-3 border border-emerald-100 dark:border-emerald-800/30">
                          <p className="text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                            {t.referralTotalRefs || 'Referrals'}
                          </p>
                          <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{effectiveUser?.referral_count ?? 0}</p>
                        </div>
                        <div className="bg-white/80 dark:bg-gray-800/80 rounded-lg p-3 border border-emerald-100 dark:border-emerald-800/30">
                          <p className="text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                            {t.referralTotalEarned || 'Earned'}
                          </p>
                          <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">${Number(effectiveUser?.referral_earnings ?? 0).toFixed(2)}</p>
                        </div>
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {t.referralProgram ? `${t.referralProgram}: N/A` : 'Referral code is not available yet. Please contact support.'}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

      {/* Order Placement Panel - Right Side */}
      {showOrderPanel && selectedData && (() => {
        const orderCost = Number.isFinite(selectedPriceNum) ? (selectedPriceNum * quantity) / (leverageEnabled ? leverage : 1) : 0;
        const availableFM = freeMargin ?? 0;
        const isInsufficientFunds = Number.isFinite(orderCost) && orderCost > 0 && orderCost > availableFM;
        const isMarketClosed = !(selectedData.marketStatus?.isOpen ?? getMarketStatus(selectedData.category, selectedData.exchange).isOpen);
        const slNum = stopLoss && stopLossValue ? parseFloat(stopLossValue) : NaN;
        const tpNum = takeProfit && takeProfitValue ? parseFloat(takeProfitValue) : NaN;
        const slWarning = Number.isFinite(slNum) && Number.isFinite(selectedPriceNum) && slNum >= selectedPriceNum;
        const tpWarning = Number.isFinite(tpNum) && Number.isFinite(selectedPriceNum) && tpNum <= selectedPriceNum;
        const minQty = selectedData.minQuantity || 1;
        return (
        <div className="w-96 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 flex flex-col h-screen overflow-y-auto">
          {/* Header */}
          <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <InstrumentLogo symbol={selectedData.name} fallbackIcon="🟡" />
              <div>
                <div className="font-semibold text-gray-900 dark:text-gray-100">{selectedData.name}</div>
                {selectedData.companyName && selectedData.companyName !== selectedData.name && (
                  <div className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[200px]" title={selectedData.companyName}>{selectedData.companyName}</div>
                )}
                <div className={`text-sm font-medium ${selectedData.changePercent.startsWith('-') ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>{selectedData.changePercent.startsWith('-') ? '▼' : '▲'} {selectedData.changePercent}</div>
              </div>
            </div>
            <button
              onClick={() => setShowOrderPanel(false)}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Buy Price Display */}
          <div className="px-4 py-4">
            <div className="w-full py-3 px-4 rounded-lg font-semibold bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border-2 border-blue-500 text-center">
              {t.buy}
              <div className="text-lg mt-1 text-blue-600 dark:text-blue-400">
                {selectedPriceStr}
              </div>
            </div>
          </div>

          {/* Quantity */}
          <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                {t.quantity}
              </label>
              {minQty > 1 && (
                <span className="text-xs text-gray-400 dark:text-gray-500">{t.minQuantityLabel || 'Min:'} {minQty}</span>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setQuantity(Math.max(minQty, quantity - 1))}
                className="w-8 h-8 flex items-center justify-center border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Math.min(999999, Math.max(minQty, parseInt(e.target.value) || minQty)))}
                onWheel={(e) => e.currentTarget.blur()}
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded text-center bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                min={minQty}
                max="999999"
              />
              <button
                onClick={() => setQuantity(Math.min(999999, quantity + 1))}
                className="w-8 h-8 flex items-center justify-center border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            {/* Quick quantity buttons */}
            <div className="flex items-center space-x-1 mt-2">
              {[5, 10, 50].map((mult) => (
                <button
                  key={mult}
                  onClick={() => setQuantity(Math.min(999999, minQty * mult))}
                  className="flex-1 py-1 text-xs font-medium border border-gray-200 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400"
                >
                  {minQty * mult}
                </button>
              ))}
              <button
                onClick={() => {
                  if (Number.isFinite(selectedPriceNum) && selectedPriceNum > 0 && availableFM > 0) {
                    const effectiveLev = leverageEnabled ? leverage : 1;
                    const maxQ = Math.floor((availableFM * effectiveLev) / selectedPriceNum);
                    setQuantity(Math.max(minQty, Math.min(999999, maxQ)));
                  }
                }}
                className="flex-1 py-1 text-xs font-medium border border-gray-200 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 text-blue-600 dark:text-blue-400"
              >
                {t.quickQtyMax || 'Max'}
              </button>
            </div>
          </div>

          {leverageEnabled && (
          <>
          {/* Leverage */}
          <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700 transition-none">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {t.leverage || 'Leverage'}
            </label>
            <select
              value={leverage}
              onChange={(e) => setLeverage(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 transition-none"
            >
              {[1, 2, 5, 10, 20, 50].map((x) => (
                <option key={x} value={x}>{x}x</option>
              ))}
            </select>
          </div>

          {/* Financial Details — быстрый отклик при смене плеча */}
          <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700 space-y-3 transition-[opacity] duration-75 ease-out">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">{t.value}</span>
              <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 tabular-nums">
                {Number.isFinite(selectedPriceNum) ? `$${formatPrice(selectedPriceNum * quantity, selectedData?.category)}` : '—'}
              </span>
            </div>
            {leverage > 1 && (
              <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 tabular-nums">
                <span>{t.marginWithLeverage || 'Margin'} ({leverage}x)</span>
                <span>{Number.isFinite(selectedPriceNum) ? `$${formatPrice((selectedPriceNum * quantity) / leverage, selectedData?.category)}` : '—'}</span>
              </div>
            )}
          </div>
          </>
          )}
          {!leverageEnabled && (
          <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700 space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">{t.value}</span>
              <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 tabular-nums">
                {Number.isFinite(selectedPriceNum) ? `$${formatPrice(selectedPriceNum * quantity, selectedData?.category)}` : '—'}
              </span>
            </div>
          </div>
          )}

          {/* Available Free Margin */}
          <div className="px-4 py-2 border-t border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-500 dark:text-gray-400">{t.availableFreeMargin || 'Available'}</span>
              <span className={`text-xs font-semibold tabular-nums ${isInsufficientFunds ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                ${availableFM.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Advanced Orders */}
          <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setShowAdvancedOrders(!showAdvancedOrders)}
              className="w-full flex items-center justify-between text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100"
            >
              <span>{t.advancedOrders}</span>
              {showAdvancedOrders ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>

            {showAdvancedOrders && (
              <div className="mt-3 space-y-4">
                {/* Buy when price is */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">{t.buyWhenPrice}</span>
                    <button
                      role="switch"
                      aria-checked={buyWhenPrice}
                      aria-label={t.buyWhenPrice}
                      onClick={() => setBuyWhenPrice(!buyWhenPrice)}
                      className={`w-11 h-6 rounded-full transition-colors focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 ${
                        buyWhenPrice ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                    >
                      <span className={`block w-4 h-4 bg-white rounded-full transform transition-transform ${buyWhenPrice ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                  {buyWhenPrice && (
                    <div className="pl-2">
                      <input
                        type="number"
                        value={buyWhenPriceValue}
                        onChange={(e) => setBuyWhenPriceValue(e.target.value)}
                        placeholder={t.enterPrice}
                        step="0.01"
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                      />
                    </div>
                  )}
                </div>

                {/* Stop Loss */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">{t.stopLoss}</span>
                    <button
                      role="switch"
                      aria-checked={stopLoss}
                      aria-label={t.stopLoss}
                      onClick={() => setStopLoss(!stopLoss)}
                      className={`w-11 h-6 rounded-full transition-colors focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 ${
                        stopLoss ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                    >
                      <span className={`block w-4 h-4 bg-white rounded-full transform transition-transform ${stopLoss ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                  {stopLoss && (
                    <div className="pl-2">
                      <input
                        type="number"
                        value={stopLossValue}
                        onChange={(e) => setStopLossValue(e.target.value)}
                        placeholder={t.enterStopLossPrice}
                        step="0.01"
                        className={`w-full px-3 py-2 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 ${
                          slWarning ? 'border-amber-400 dark:border-amber-500' : 'border-gray-300 dark:border-gray-600'
                        }`}
                      />
                      {slWarning && (
                        <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">{t.slWarningBuy || 'Stop Loss should be below current price'}</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Take Profit */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">{t.takeProfit}</span>
                    <button
                      role="switch"
                      aria-checked={takeProfit}
                      aria-label={t.takeProfit}
                      onClick={() => setTakeProfit(!takeProfit)}
                      className={`w-11 h-6 rounded-full transition-colors focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 ${
                        takeProfit ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                    >
                      <span className={`block w-4 h-4 bg-white rounded-full transform transition-transform ${takeProfit ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                  {takeProfit && (
                    <div className="pl-2">
                      <input
                        type="number"
                        value={takeProfitValue}
                        onChange={(e) => setTakeProfitValue(e.target.value)}
                        placeholder={t.enterTakeProfitPrice}
                        step="0.01"
                        className={`w-full px-3 py-2 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 ${
                          tpWarning ? 'border-amber-400 dark:border-amber-500' : 'border-gray-300 dark:border-gray-600'
                        }`}
                      />
                      {tpWarning && (
                        <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">{t.tpWarningBuy || 'Take Profit should be above current price'}</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Estimated P/L when SL or TP are set */}
          {(Number.isFinite(slNum) || Number.isFinite(tpNum)) && Number.isFinite(selectedPriceNum) && (
            <div className="px-4 py-2 border-t border-gray-200 dark:border-gray-700 space-y-1">
              {Number.isFinite(tpNum) && (
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500 dark:text-gray-400">{t.estProfit || 'Est. Profit'}</span>
                  <span className="font-semibold text-green-600 dark:text-green-400 tabular-nums">
                    +${((tpNum - selectedPriceNum) * quantity).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              )}
              {Number.isFinite(slNum) && (
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500 dark:text-gray-400">{t.estLoss || 'Est. Loss'}</span>
                  <span className="font-semibold text-red-600 dark:text-red-400 tabular-nums">
                    -${((selectedPriceNum - slNum) * quantity).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              )}
              {Number.isFinite(slNum) && Number.isFinite(tpNum) && (selectedPriceNum - slNum) > 0 && (
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500 dark:text-gray-400">{t.riskReward || 'Risk/Reward'}</span>
                  <span className="font-semibold text-gray-700 dark:text-gray-300 tabular-nums">
                    1:{((tpNum - selectedPriceNum) / (selectedPriceNum - slNum)).toFixed(1)}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Place Order Button */}
          <div className="px-4 py-4 border-t border-gray-200 dark:border-gray-700 mt-auto">
            <button
              disabled={isPlacingOrder || isInsufficientFunds || isMarketClosed}
              onClick={() => {
                if (isPlacingOrder || isInsufficientFunds || isMarketClosed) return;
                setShowOrderConfirm(true);
              }}
              className="w-full py-3 bg-blue-500 dark:bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-600 dark:hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPlacingOrder ? (t.placingOrder || 'Placing order...') : t.placeNewOrder}
            </button>
            {isMarketClosed && (
              <p className="text-xs text-red-500 dark:text-red-400 mt-2 text-center">{t.marketClosedCannotTrade || 'Trading is unavailable while the exchange is closed'}</p>
            )}
            {isInsufficientFunds && !isMarketClosed && (
              <p className="text-xs text-red-500 dark:text-red-400 mt-2 text-center">{t.insufficientFreeMargin || 'Insufficient free margin'}</p>
            )}
          </div>

          {/* Order Confirmation Dialog */}
          {showOrderConfirm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowOrderConfirm(false)}>
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-6 w-80 max-w-[90vw]" onClick={(e) => e.stopPropagation()}>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">{t.confirmOrder || 'Confirm Order'}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{t.confirmOrderDesc || 'Please review your order details:'}</p>
                <div className="space-y-2 mb-5">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500 dark:text-gray-400">{t.orderInstrument || 'Instrument'}</span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100">{selectedData.name}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500 dark:text-gray-400">{t.orderQuantity || 'Quantity'}</span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100">{quantity}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500 dark:text-gray-400">{t.orderPrice || 'Price'}</span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100">{selectedPriceStr}</span>
                  </div>
                  {leverageEnabled && leverage > 1 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500 dark:text-gray-400">{t.orderLeverage || 'Leverage'}</span>
                      <span className="font-semibold text-gray-900 dark:text-gray-100">{leverage}x</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500 dark:text-gray-400">{t.value}</span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100 tabular-nums">
                      ${Number.isFinite(orderCost) ? formatPrice(orderCost, selectedData?.category) : '—'}
                    </span>
                  </div>
                  {stopLoss && stopLossValue && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500 dark:text-gray-400">{t.stopLoss}</span>
                      <span className="font-semibold text-gray-900 dark:text-gray-100">${stopLossValue}</span>
                    </div>
                  )}
                  {takeProfit && takeProfitValue && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500 dark:text-gray-400">{t.takeProfit}</span>
                      <span className="font-semibold text-gray-900 dark:text-gray-100">${takeProfitValue}</span>
                    </div>
                  )}
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={() => setShowOrderConfirm(false)}
                    className="flex-1 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    {t.orderCancel || 'Cancel'}
                  </button>
                  <button
                    disabled={isPlacingOrder}
                    onClick={async () => {
                      if (isPlacingOrder) return;
                      try {
                        const serverUrl = getServerUrl();
                        const token = localStorage.getItem('auth_token');

                        if (!token) {
                          toast.error(t.authError || 'Authorization error', {
                            description: t.notAuthorized || 'Not authorized',
                            duration: 4000,
                          });
                          return;
                        }

                        const orderPrice = buyWhenPrice && buyWhenPriceValue
                          ? parseFloat(buyWhenPriceValue)
                          : selectedPriceNum;
                        if (!Number.isFinite(orderPrice)) {
                          toast.error(t.waitForPrice || 'Wait for price to load');
                          return;
                        }

                        setIsPlacingOrder(true);

                        const orderData = {
                          instrument: selectedData.name,
                          quantity: quantity,
                          price: orderPrice,
                          leverage: leverage,
                          buy_when_price: buyWhenPrice && buyWhenPriceValue ? buyWhenPriceValue : null,
                          stop_loss: stopLoss && stopLossValue ? stopLossValue : null,
                          take_profit: takeProfit && takeProfitValue ? takeProfitValue : null,
                        };

                        const response = await fetch(`${serverUrl}/api/orders`, {
                          method: 'POST',
                          headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json',
                          },
                          body: JSON.stringify(orderData),
                        });

                        const result = await response.json();

                        if (!response.ok) {
                          const errorMsg = result.error || t.unknownError || 'Unknown error';
                          if (errorMsg.includes('Insufficient free margin') || errorMsg.includes('Insufficient')) {
                            const match = errorMsg.match(/Required: \$([\d.]+), Available: \$([\d.]+) \(Margin: \$([\d.]+), Credit: \$([\d.]+)\)/);
                            if (match) {
                              const [, required, available, mrgn, credit] = match;
                              toast.error(t.insufficientFreeMargin || 'Insufficient free margin', {
                                description: `${t.requiredLabel || 'Required:'} $${parseFloat(required).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\n${t.availableLabel || 'Available:'} $${parseFloat(available).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\n${t.marginLabel || 'Margin'}: $${parseFloat(mrgn).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\n${t.creditLabel || 'Credit:'} $${parseFloat(credit).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                                duration: 5000,
                              });
                            } else {
                              toast.error(t.insufficientBalance || 'Insufficient balance', {
                                description: errorMsg,
                                duration: 5000,
                              });
                            }
                          } else {
                            toast.error(t.orderError || 'Order error', {
                              description: errorMsg,
                              duration: 5000,
                            });
                          }
                          return;
                        }

                        // Обновляем баланс
                        if (result.balance !== undefined) {
                          setBalance(result.balance);
                        }

                        // Всегда обновляем список ордеров для обновления счетчика (без индикатора загрузки)
                        loadOrders(false);

                        // Уведомление создается на бэкенде, обновляем через событие
                        window.dispatchEvent(new CustomEvent('reloadNotifications'));

                        // Успешный toast
                        const priceDisplay = Number.isFinite(orderPrice) ? orderPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—';
                        toast.success(t.orderSuccess || 'Order placed successfully', {
                          description: (t.orderSuccessDesc || 'Bought {quantity} {instrument} at ${price}')
                            .replace('{quantity}', String(quantity))
                            .replace('{instrument}', selectedData.name)
                            .replace('{price}', priceDisplay),
                          duration: 4000,
                        });

                        // Закрываем панель ордера и диалог
                        setShowOrderConfirm(false);
                        setShowOrderPanel(false);

                        // Сбрасываем значения
                        setQuantity(selectedData?.minQuantity || 1);
                        setLeverage(1);
                        setBuyWhenPrice(false);
                        setBuyWhenPriceValue('');
                        setStopLoss(false);
                        setStopLossValue('');
                        setTakeProfit(false);
                        setTakeProfitValue('');

                      } catch (error: any) {
                        if (import.meta.env.DEV) console.error('Error placing order:', error);
                        toast.error(t.orderError || 'Order error', {
                          description: error.message || t.unknownError || 'Unknown error',
                          duration: 5000,
                        });
                      } finally {
                        setIsPlacingOrder(false);
                      }
                    }}
                    className="flex-1 py-2.5 bg-blue-500 dark:bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-600 dark:hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isPlacingOrder ? (t.placingOrder || 'Placing order...') : (t.orderConfirm || 'Confirm')}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
        );
      })()}

      {/* Sell Panel - Right Side */}
      {showSellPanel && sellOrderId && (() => {
        const orderToSell = orders.find((o: any) => o.id === sellOrderId);
        if (!orderToSell) return null;
        const instrumentData = instruments.find(i => i.name === orderToSell.instrument_symbol);
        const isSellMarketClosed = !(instrumentData?.marketStatus?.isOpen ?? getMarketStatus(instrumentData?.category, instrumentData?.exchange ?? orderToSell.exchange).isOpen);
        // Приоритет: current_price ордера (orders_update WS, обновляется каждые 2с, цена = get_site_current_price на бэкенде)
        // > instrumentData.sellPrice (может осциллировать между tick и bar ценами) > цена входа
        const orderCurrentPrice = orderToSell.current_price != null ? parseFloat(String(orderToSell.current_price)) : NaN;
        const livePrice = instrumentData?.sellPrice != null && instrumentData.sellPrice !== '' && instrumentData.sellPrice !== '—'
          ? parseFloat(String(instrumentData.sellPrice)) : NaN;
        const currentPriceSrc = (Number.isFinite(orderCurrentPrice) && orderCurrentPrice > 0) ? orderCurrentPrice
          : (Number.isFinite(livePrice) && livePrice > 0) ? livePrice
          : (selectedData && selectedData.name === orderToSell.instrument_symbol ? selectedData.sellPrice : null);
        const currentPrice = currentPriceSrc != null && currentPriceSrc !== '' ? parseFloat(String(currentPriceSrc)) : parseFloat(String(orderToSell.price || 0));
        const entryPriceNum = typeof orderToSell.price === 'number' ? orderToSell.price : parseFloat(String(orderToSell.price || 0));
        const maxQuantity = orderToSell.quantity;
        const isSellOrder = (orderToSell.order_type || '').toLowerCase() === 'sell';
        // Estimated P/L считаем по текущей цене и цене входа (бэкенд иногда возвращает 0)
        const estimatedPlLocal = Number.isFinite(currentPrice) && Number.isFinite(entryPriceNum)
          ? (isSellOrder ? (entryPriceNum - currentPrice) : (currentPrice - entryPriceNum)) * sellQuantity
          : null;
        const estimatedPlPctLocal = Number.isFinite(entryPriceNum) && entryPriceNum !== 0 && estimatedPlLocal != null
          ? (estimatedPlLocal / (entryPriceNum * sellQuantity)) * 100
          : null;
        const displayPl = estimatedPlLocal != null ? estimatedPlLocal : (sellPreview?.estimated_pl ?? null);
        const displayPlPct = estimatedPlPctLocal != null ? estimatedPlPctLocal : (sellPreview?.estimated_pl_pct ?? null);
        
        return (
          <div className="w-96 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 flex flex-col h-screen overflow-y-auto">
            {/* Header */}
            <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <InstrumentLogo symbol={orderToSell.instrument_symbol} fallbackIcon="🔴" />
                <div>
                  <div className="font-semibold text-gray-900 dark:text-gray-100">{orderToSell.instrument_symbol}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">{t.sellOrder || 'Sell Order'}</div>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowSellPanel(false);
                  setSellOrderId(null);
                }}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Entry price */}
            <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
              <div className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">
                {t.entryPrice || 'Entry price'}
              </div>
              <div className="text-lg font-bold text-gray-900 dark:text-gray-100">
                ${formatPrice(typeof orderToSell.price === 'number' ? orderToSell.price : parseFloat(String(orderToSell.price || 0)), instrumentData?.category)}
              </div>
            </div>

            {/* Sell Price Display */}
            <div className="px-4 py-4">
              <div className="w-full py-3 px-4 rounded-lg font-semibold bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border-2 border-red-500 text-center">
                {t.sell}
                <div className="text-lg mt-1 text-red-600 dark:text-red-400">${formatPrice(currentPrice, instrumentData?.category)}</div>
              </div>
            </div>

            {/* Quantity */}
            <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t.quantity}
              </label>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setSellQuantity(Math.max(1, sellQuantity - 1))}
                  className="w-8 h-8 flex items-center justify-center border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="number"
                  value={sellQuantity}
                  onChange={(e) => {
                    const val = Math.max(1, Math.min(maxQuantity, parseInt(e.target.value) || 1));
                    setSellQuantity(val);
                  }}
                  onWheel={(e) => e.currentTarget.blur()}
                  className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded text-center bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  min="1"
                  max={maxQuantity}
                />
                <button
                  onClick={() => setSellQuantity(Math.min(maxQuantity, sellQuantity + 1))}
                  className="w-8 h-8 flex items-center justify-center border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              {/* Quick sell quantity buttons */}
              <div className="flex items-center space-x-1 mt-2">
                {maxQuantity > 1 && [0.25, 0.5, 0.75].map((pct) => {
                  const qty = Math.max(1, Math.floor(maxQuantity * pct));
                  return (
                    <button
                      key={pct}
                      onClick={() => setSellQuantity(qty)}
                      className="flex-1 py-1 text-xs font-medium border border-gray-200 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400"
                    >
                      {Math.round(pct * 100)}%
                    </button>
                  );
                })}
                <button
                  onClick={() => setSellQuantity(maxQuantity)}
                  className="flex-1 py-1 text-xs font-medium border border-gray-200 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 text-red-600 dark:text-red-400"
                >
                  {t.quickQtyMax || 'Max'}
                </button>
              </div>
            </div>

            {/* Financial Details */}
            <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700 space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">{t.value}</span>
                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 tabular-nums">
                  ${formatPrice(currentPrice * sellQuantity, instrumentData?.category)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">{t.entryPrice || 'Entry price'}</span>
                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 tabular-nums">
                  ${formatPrice(typeof orderToSell.price === 'number' ? orderToSell.price : parseFloat(String(orderToSell.price || 0)), instrumentData?.category)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">{t.tableHeaders.estimatedPL}</span>
                <span className={`text-sm font-semibold tabular-nums ${displayPl != null ? (displayPl >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400') : 'text-gray-500 dark:text-gray-400'}`}>
                  {displayPl != null
                    ? formatPL(displayPl)
                    + (displayPlPct != null ? ` (${displayPlPct >= 0 ? '+' : ''}${displayPlPct.toFixed(2)}%)` : '')
                    : (loadingSellPreview ? '…' : '—')}
                </span>
              </div>
            </div>

            {/* Place Sell Order Button */}
            <div className="px-4 py-4 border-t border-gray-200 dark:border-gray-700 mt-auto">
              <button
                disabled={isClosingOrder || isSellMarketClosed}
                onClick={() => setShowSellConfirm(true)}
                className="w-full py-3 px-4 bg-red-500 dark:bg-red-600 text-white rounded-lg font-semibold hover:bg-red-600 dark:hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isClosingOrder ? (t.closingOrder || 'Closing order...') : `${t.sell} ${sellQuantity.toFixed(0)}`}
              </button>
              {isSellMarketClosed && (
                <p className="text-xs text-red-500 dark:text-red-400 mt-2 text-center">{t.marketClosedCannotTrade || 'Trading is unavailable while the exchange is closed'}</p>
              )}
            </div>

            {/* Sell Confirmation Dialog */}
            {showSellConfirm && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowSellConfirm(false)}>
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-6 w-80 max-w-[90vw]" onClick={(e) => e.stopPropagation()}>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">{t.confirmSell || 'Confirm Sale'}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{t.confirmSellDesc || 'Review your sell order:'}</p>
                  <div className="space-y-2 mb-5">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500 dark:text-gray-400">{t.orderInstrument || 'Instrument'}</span>
                      <span className="font-semibold text-gray-900 dark:text-gray-100">{orderToSell.instrument_symbol}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500 dark:text-gray-400">{t.orderQuantity || 'Quantity'}</span>
                      <span className="font-semibold text-gray-900 dark:text-gray-100">{sellQuantity}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500 dark:text-gray-400">{t.entryPrice || 'Entry price'}</span>
                      <span className="font-semibold text-gray-900 dark:text-gray-100">${formatPrice(entryPriceNum, instrumentData?.category)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500 dark:text-gray-400">{t.currentPrice || 'Current price'}</span>
                      <span className="font-semibold text-gray-900 dark:text-gray-100">${formatPrice(currentPrice, instrumentData?.category)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500 dark:text-gray-400">{t.tableHeaders.estimatedPL}</span>
                      <span className={`font-semibold ${displayPl != null ? (displayPl >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400') : 'text-gray-500'}`}>
                        {displayPl != null ? formatPL(displayPl) : '—'}
                      </span>
                    </div>
                  </div>
                  <div className="flex space-x-3">
                    <button
                      onClick={() => setShowSellConfirm(false)}
                      className="flex-1 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                      {t.orderCancel || 'Cancel'}
                    </button>
                    <button
                      disabled={isClosingOrder}
                      onClick={async () => {
                        if (isClosingOrder) return;
                        try {
                          const serverUrl = getServerUrl();
                          const token = localStorage.getItem('auth_token');

                          if (!token) {
                            toast.error(t.authError || 'Authorization error', {
                              description: t.notAuthorized || 'Not authorized',
                              duration: 4000,
                            });
                            return;
                          }

                          setIsClosingOrder(true);

                          const response = await fetch(`${serverUrl}/api/orders/${sellOrderId}/sell`, {
                            method: 'POST',
                            headers: {
                              'Authorization': `Bearer ${token}`,
                              'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({ quantity: sellQuantity }),
                          });

                          const result = await response.json();

                          if (!response.ok) {
                            const errorMsg = result.error || t.unknownError || 'Unknown error';
                            toast.error(t.orderError || 'Order error', {
                              description: errorMsg,
                              duration: 5000,
                            });
                            return;
                          }

                          // Обновляем баланс
                          if (result.new_balance !== undefined) {
                            setBalance(result.new_balance);
                          }

                          // Уведомление создается на бэкенде, обновляем через событие
                          window.dispatchEvent(new Event('reloadNotifications'));

                          // Успешный toast
                          toast.success(t.orderClosedSuccess || 'Order closed successfully', {
                            description: (t.orderClosedDesc || 'Sold {quantity} {instrument} at ${price}')
                              .replace('{quantity}', String(sellQuantity))
                              .replace('{instrument}', orderToSell.instrument_symbol)
                              .replace('{price}', currentPrice.toFixed(2)),
                            duration: 4000,
                          });

                          // Закрываем панели
                          setShowSellConfirm(false);
                          setShowSellPanel(false);
                          setSellOrderId(null);
                          setSellQuantity(1);

                          // Обновляем списки
                          loadOrders(true);
                          loadClosedOrders();
                          loadAlerts();
                          window.dispatchEvent(new CustomEvent('reloadAlerts'));

                        } catch (error: any) {
                          if (import.meta.env.DEV) console.error('Error selling order:', error);
                          toast.error(t.orderError || 'Order error', {
                            description: error.message || t.unknownError || 'Unknown error',
                            duration: 5000,
                          });
                        } finally {
                          setIsClosingOrder(false);
                        }
                      }}
                      className="flex-1 py-2.5 bg-red-500 dark:bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-600 dark:hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isClosingOrder ? (t.closingOrder || 'Closing...') : (t.orderConfirm || 'Confirm')}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* Trades Panel - Right Side */}
      {showTradesPanel && (
        <div className="w-96 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 flex flex-col h-screen overflow-y-auto">
          {/* Header */}
          <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowTradesPanel(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 mr-2"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="font-bold text-lg text-gray-900 dark:text-gray-100">{t.sidebar.trades}</h2>
            </div>
          </div>

          {/* Summary */}
          <div className="px-4 py-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">{t.netAmount}</span>
              <span className={`text-sm font-semibold ${netAmount >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                {netAmount >= 0 ? '+' : ''}{netAmount.toFixed(0)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">{t.netPL}</span>
              <span className={`text-sm font-semibold ${netPL >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                {formatPL(netPL)}
                {netPLPct != null && (
                  <span className="ml-1 text-xs font-medium opacity-90">
                    ({netPLPct >= 0 ? '+' : ''}{netPLPct.toFixed(2)}%)
                  </span>
                )}
              </span>
            </div>
          </div>

          {/* Orders List */}
          <div className="flex-1 overflow-y-auto">
            {loadingOrders ? (
              <div className="px-4 py-8 text-center text-gray-400 dark:text-gray-500">
                <p>{t.loading}</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="px-4 py-8 text-center text-gray-400 dark:text-gray-500">
                <p>{t.noOpenOrders}</p>
              </div>
            ) : (
              <div className="px-4 py-2">
                {/* Headers */}
                <div className="grid grid-cols-12 gap-2 text-xs text-gray-500 dark:text-gray-400 font-medium mb-2 pb-2 border-b border-gray-200 dark:border-gray-700">
                  <div className="col-span-3">{t.orderInstrument || 'Instrument'}</div>
                  <div className="col-span-2">{t.amountCol || 'Amount'}</div>
                  <div className="col-span-3">{t.priceCol || 'Price'}</div>
                  <div className="col-span-3">{t.plCol || 'P/L'}</div>
                  <div className="col-span-1"></div>
                </div>

                {/* Separate pending and open orders */}
                {orders.filter((o: any) => o.status === 'pending').length > 0 && (
                  <div className="mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
                    <div className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-2">{t.pendingOrdersTitle || 'Pending Orders'}</div>
                    {orders.filter((o: any) => o.status === 'pending').map((order: any) => (
                      <div key={order.id} className="mb-2 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded text-xs flex justify-between items-center gap-2">
                        <div>
                          <div className="flex justify-between items-center">
                            <span className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-1">
                              <InstrumentLogo symbol={order.instrument_symbol} fallbackIcon="📊" className="w-4 h-4" />
                              {order.instrument_symbol}
                            </span>
                            <span className="text-yellow-600 dark:text-yellow-400 ml-2">{t.pendingLabel || 'Pending'}</span>
                          </div>
                          <div className="text-gray-600 dark:text-gray-400 mt-1">
                            {t.qtyLabel || 'Qty'}: {order.quantity.toFixed(0)} | {t.buyWhenLabel || 'Buy when'}: {order.buy_when_price != null ? formatPrice(Number(order.buy_when_price), instruments.find((i: Instrument) => i.name === order.instrument_symbol)?.category) : 'N/A'}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCancelPending(order.id)}
                          className="flex-shrink-0 px-2 py-1 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-700"
                        >
                          {t.cancelPendingOrder || 'Cancel'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Open Orders */}
                {orders.filter((o: any) => o.status === 'open').map((order) => {
                  const instCat = instruments.find((i: Instrument) => i.name === order.instrument_symbol)?.category;
                  return (
                  <div key={order.id} className="grid grid-cols-12 gap-2 items-center py-2 border-b border-gray-100 dark:border-gray-800">
                    <div className="col-span-3 text-xs font-semibold text-gray-900 dark:text-gray-100 truncate" title={order.instrument_symbol}>
                      {order.instrument_symbol}
                    </div>
                    <div className="col-span-2">
                      <button className="px-2 py-1 bg-blue-500 dark:bg-blue-600 text-white text-xs rounded font-semibold">
                        +{order.quantity.toFixed(0)}
                      </button>
                    </div>
                    <div className="col-span-3 text-sm text-gray-700 dark:text-gray-300">
                      ${formatPrice(Number(order.price), instCat)}
                    </div>
                    <div className={`col-span-3 text-sm font-semibold ${order.pl >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                      {formatPL(Number(order.pl) || 0)}
                    </div>
                    <div className="col-span-1 flex justify-end">
                      <button
                        onClick={() => setCloseConfirmOrderId(order.id)}
                        className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 flex items-center justify-center text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Close Order Confirmation Dialog */}
          {closeConfirmOrderId != null && (() => {
            const orderToClose = orders.find((o: any) => o.id === closeConfirmOrderId);
            if (!orderToClose) return null;
            const closeCat = instruments.find((i: Instrument) => i.name === orderToClose.instrument_symbol)?.category;
            return (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999]" onClick={() => setCloseConfirmOrderId(null)}>
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-6 max-w-sm w-full mx-4" onClick={e => e.stopPropagation()}>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">{t.confirmCloseOrder || 'Close Order?'}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{t.confirmCloseOrderDesc || 'Are you sure you want to close this order?'}</p>
                  <div className="space-y-2 mb-5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-gray-400">{t.orderInstrument || 'Instrument'}</span>
                      <span className="font-semibold text-gray-900 dark:text-gray-100">{orderToClose.instrument_symbol}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-gray-400">{t.orderQuantity || 'Quantity'}</span>
                      <span className="font-semibold text-gray-900 dark:text-gray-100">{orderToClose.quantity.toFixed(0)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-gray-400">{t.priceCol || 'Price'}</span>
                      <span className="font-semibold text-gray-900 dark:text-gray-100">${formatPrice(Number(orderToClose.price), closeCat)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-gray-400">{t.plCol || 'P/L'}</span>
                      <span className={`font-semibold ${orderToClose.pl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatPL(Number(orderToClose.pl) || 0)}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setCloseConfirmOrderId(null)}
                      className="flex-1 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                    >
                      {t.orderCancel || 'Cancel'}
                    </button>
                    <button
                      disabled={isClosingOrder}
                      onClick={async () => {
                        setIsClosingOrder(true);
                        try {
                          const serverUrl = getServerUrl();
                          const token = localStorage.getItem('auth_token');

                          if (!token) {
                            toast.error(t.orderError || 'Order error', {
                              description: t.notAuthorized || 'Authorization required',
                              duration: 4000,
                            });
                            return;
                          }

                          const response = await fetch(`${serverUrl}/api/orders/${closeConfirmOrderId}/close`, {
                            method: 'POST',
                            headers: {
                              'Authorization': `Bearer ${token}`,
                              'Content-Type': 'application/json',
                            },
                          });

                          const result = await response.json();

                          if (!response.ok) {
                            const errorMsg = result.error || (t.unknownError || 'Unknown error');
                            toast.error(t.orderError || 'Order error', {
                              description: errorMsg,
                              duration: 5000,
                            });
                            return;
                          }

                          if (result.new_balance !== undefined) {
                            setBalance(result.new_balance);
                          }

                          window.dispatchEvent(new CustomEvent('reloadNotifications'));
                          loadOrders(true);
                          loadClosedOrders();
                          loadAlerts();
                          window.dispatchEvent(new CustomEvent('reloadAlerts'));
                          setCloseConfirmOrderId(null);

                          toast.success(t.orderClosedSuccess || 'Order closed', {
                            description: (t.orderClosedDesc || 'Order {instrument} closed successfully').replace('{instrument}', orderToClose.instrument_symbol),
                            duration: 3000,
                          });

                        } catch (error: any) {
                          if (import.meta.env.DEV) console.error('Error closing order:', error);
                          toast.error(t.orderError || 'Order error', {
                            description: error.message || (t.unknownError || 'Unknown error'),
                            duration: 5000,
                          });
                        } finally {
                          setIsClosingOrder(false);
                        }
                      }}
                      className="flex-1 py-2.5 bg-red-500 dark:bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-600 dark:hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isClosingOrder ? (t.closingOrder || 'Closing...') : (t.orderConfirm || 'Confirm')}
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Profile Panel - Inline Sidebar */}
      {showProfilePanel && (
        <div className="w-80 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 flex flex-col flex-shrink-0 overflow-hidden h-full">
          {/* Header with modern gradient */}
          <div className="relative bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 dark:from-blue-700 dark:via-indigo-700 dark:to-purple-700 px-4 py-3 flex items-center justify-between overflow-hidden flex-shrink-0">
            <div className="absolute inset-0 bg-black/10"></div>
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full -ml-24 -mb-24"></div>
            <div className="relative z-10 flex items-center space-x-2 flex-1 min-w-0">
              <div className="w-8 h-8 bg-white/20 backdrop-blur-md rounded-lg flex items-center justify-center border border-white/30 shadow-lg flex-shrink-0 overflow-hidden">
                {effectiveUser?.avatar_url ? (
                  <img src={`${getServerUrl()}${effectiveUser.avatar_url}?token=${localStorage.getItem('auth_token') || ''}&t=${avatarTs}`} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-white font-bold text-sm">{(effectiveUser?.username || '?')[0].toUpperCase()}</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-bold text-white truncate">{t.profile?.profileSettings || 'Profile Settings'}</h2>
                <p className="text-[10px] text-white/80 truncate">{t.accountManagement || 'Account management'}</p>
              </div>
            </div>
            <button
              onClick={() => setShowProfilePanel(false)}
              className="relative z-10 text-white/90 hover:text-white hover:bg-white/20 rounded-lg p-1.5 transition-all backdrop-blur-sm border border-white/20 flex-shrink-0 ml-2"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Tabs - Compact Design */}
          <div className="border-b border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/30 backdrop-blur-sm flex-shrink-0">
            <div className="flex space-x-0.5 px-2 py-1.5">
              <button
                onClick={() => setProfileTab('profile')}
                className={`flex-1 px-1.5 py-1.5 text-[10px] font-semibold transition-all rounded-md relative group ${
                  profileTab === 'profile'
                    ? 'bg-blue-500 text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50'
                }`}
              >
                <div className="flex items-center justify-center">
                  <User className={`w-3 h-3 flex-shrink-0 ${profileTab === 'profile' ? 'text-white' : ''}`} />
                </div>
              </button>
              <button
                onClick={() => setProfileTab('deposit')}
                className={`flex-1 px-1.5 py-1.5 text-[10px] font-semibold transition-all rounded-md relative group ${
                  profileTab === 'deposit'
                    ? 'bg-green-500 text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Wallet className={`w-3 h-3 flex-shrink-0 ${profileTab === 'deposit' ? 'text-white' : ''}`} />
                </div>
              </button>
              <button
                onClick={() => setProfileTab('withdrawal')}
                className={`flex-1 px-1.5 py-1.5 text-[10px] font-semibold transition-all rounded-md relative group ${
                  profileTab === 'withdrawal'
                    ? 'bg-orange-500 text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50'
                }`}
              >
                <div className="flex items-center justify-center">
                  <TrendingUp className={`w-3 h-3 rotate-180 flex-shrink-0 ${profileTab === 'withdrawal' ? 'text-white' : ''}`} />
                </div>
              </button>
              <button
                onClick={() => setProfileTab('settings')}
                className={`flex-1 px-1.5 py-1.5 text-[10px] font-semibold transition-all rounded-md relative group ${
                  profileTab === 'settings'
                    ? 'bg-purple-500 text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Globe className={`w-3 h-3 flex-shrink-0 ${profileTab === 'settings' ? 'text-white' : ''}`} />
                </div>
              </button>
              <button
                onClick={() => setProfileTab('support')}
                className={`flex-1 px-1.5 py-1.5 text-[10px] font-semibold transition-all rounded-md relative group flex flex-col items-center justify-center gap-0.5 ${
                  profileTab === 'support'
                    ? 'bg-teal-500 text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50'
                }`}
                title={t.supportChat || 'Support Chat'}
              >
                <MessageCircle className={`w-3 h-3 flex-shrink-0 ${profileTab === 'support' ? 'text-white' : ''}`} />
                <span className="leading-tight">{t.supportChatShort || 'Chat'}</span>
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4">
            {/* Profile Tab */}
            {profileTab === 'profile' && !effectiveUser && (
              <div className="py-8 text-center text-gray-500 dark:text-gray-400">
                <p className="mb-3">{t.loadingProfile || 'Loading profile...'}</p>
                <button
                  type="button"
                  onClick={async () => {
                    const token = localStorage.getItem('auth_token');
                    if (!token) return;
                    try {
                      const res = await fetch(`${getServerUrl()}/api/auth/me`, {
                        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
                      });
                      if (res.ok) {
                        const data = await res.json();
                        setDisplayUser(data);
                        onUserUpdate?.(data);
                      }
                    } catch (_) {}
                  }}
                  className="text-sm text-blue-500 hover:text-blue-600 dark:text-blue-400"
                >
                  {t.retryButton || 'Retry'}
                </button>
              </div>
            )}
            {profileTab === 'profile' && effectiveUser && (
              <div className="space-y-4">
                {/* User Avatar Card */}
                <div className="relative bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 rounded-xl p-4 shadow-lg overflow-hidden">
                    <div className="absolute inset-0 bg-black/10"></div>
                  <div className="relative z-10">
                    <div className="flex items-center space-x-3">
                      <div className="relative group flex-shrink-0">
                        <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border-2 border-white/30 shadow-lg overflow-hidden">
                          {effectiveUser.avatar_url ? (
                            <img src={`${getServerUrl()}${effectiveUser.avatar_url}?token=${localStorage.getItem('auth_token') || ''}&t=${avatarTs}`} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-white font-bold text-lg">{(effectiveUser.username || '?')[0].toUpperCase()}</span>
                          )}
                        </div>
                        <button
                          onClick={() => avatarInputRef.current?.click()}
                          disabled={avatarUploading}
                          className="absolute inset-0 rounded-full bg-black/0 group-hover:bg-black/40 flex items-center justify-center transition-all cursor-pointer"
                        >
                          <Camera className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-bold text-white truncate">{effectiveUser.username}</h3>
                        {effectiveUser.email && (
                          <p className="text-xs text-white/80 truncate flex items-center space-x-1">
                            <Mail className="w-3 h-3 flex-shrink-0" />
                            <span className="truncate">{effectiveUser.email}</span>
                          </p>
                        )}
                        <div className="flex items-center gap-2 mt-1">
                          <button
                            onClick={() => avatarInputRef.current?.click()}
                            disabled={avatarUploading}
                            className="text-[10px] text-white/70 hover:text-white underline"
                          >
                            {avatarUploading ? '...' : (t.profile?.changeAvatar || 'Change avatar')}
                          </button>
                          {effectiveUser.avatar_url && (
                            <button
                              onClick={async () => {
                                const tk = localStorage.getItem('auth_token');
                                if (!tk) return;
                                try {
                                  const res = await fetch(`${getServerUrl()}/api/user/avatar`, { method: 'DELETE', headers: { Authorization: `Bearer ${tk}` } });
                                  if (res.ok) {
                                    setAvatarTs(Date.now());
                                    const meRes = await fetch(`${getServerUrl()}/api/auth/me`, { headers: { Authorization: `Bearer ${tk}` } });
                                    if (meRes.ok) { const d = await meRes.json(); setDisplayUser(d); onUserUpdate?.(d); try { localStorage.setItem('user', JSON.stringify(d)); } catch {} }
                                  }
                                } catch {}
                              }}
                              className="text-[10px] text-red-200 hover:text-white flex items-center gap-0.5"
                            >
                              <Trash2 className="w-2.5 h-2.5" />
                              {t.profile?.removeAvatar || 'Remove'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -ml-12 -mb-12"></div>
                  </div>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      const tk = localStorage.getItem('auth_token');
                      if (!file || !tk) return;
                      if (file.size > 5 * 1024 * 1024) { toast.error(t.profile?.avatarMaxSize || 'Max file size: 5 MB'); return; }
                      setAvatarUploading(true);
                      try {
                        const fd = new FormData();
                        fd.append('file', file);
                        const res = await fetch(`${getServerUrl()}/api/user/avatar`, { method: 'POST', headers: { Authorization: `Bearer ${tk}` }, body: fd });
                        if (res.ok) {
                          setAvatarTs(Date.now());
                          const meRes = await fetch(`${getServerUrl()}/api/auth/me`, { headers: { Authorization: `Bearer ${tk}` } });
                          if (meRes.ok) { const d = await meRes.json(); setDisplayUser(d); onUserUpdate?.(d); try { localStorage.setItem('user', JSON.stringify(d)); } catch {} }
                        } else { toast.error(t.profile?.avatarError || 'Failed to upload avatar'); }
                      } catch { toast.error(t.profile?.avatarError || 'Failed to upload avatar'); }
                      finally { setAvatarUploading(false); if (avatarInputRef.current) avatarInputRef.current.value = ''; }
                    }}
                  />

                {/* Account Info Cards */}
                <div className="space-y-2">
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700 shadow-sm">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                        <User className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-0.5">
                          {t.profile?.username || 'Username'}
                        </p>
                        <p className="text-xs font-bold text-gray-900 dark:text-gray-100 truncate">{effectiveUser.username}</p>
                      </div>
                    </div>
                  </div>

                  {effectiveUser.email && (
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700 shadow-sm">
                      <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Mail className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-0.5">
                            {t.profile?.email || 'Email'}
                          </p>
                          <p className="text-xs font-bold text-gray-900 dark:text-gray-100 truncate">{effectiveUser.email}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Реферальный код и ссылка — только если программа включена в админке */}
                  {effectiveUser?.referral_program_enabled && (effectiveUser.referral_code != null && effectiveUser.referral_code !== '') && (
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700 shadow-sm space-y-2">
                      <div className="flex items-center space-x-2 mb-2">
                        <div className="w-8 h-8 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <p className="text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                          {t.referralYourCode || 'Your referral code'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-mono font-bold text-gray-900 dark:text-gray-100 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">{effectiveUser.referral_code}</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(effectiveUser.referral_code || '');
                            toast.success(t.referralCopied || 'Referral code copied!');
                          }}
                          className="flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-white bg-emerald-500 hover:bg-emerald-600 rounded-lg"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          {t.referralYourCode || 'Copy code'}
                        </button>
                      </div>
                      <div className="pt-1 border-t border-gray-200 dark:border-gray-600">
                        <p className="text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
                          {t.referralYourLink || 'Your referral link'}
                        </p>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[11px] font-mono text-gray-700 dark:text-gray-300 truncate flex-1 min-w-0">
                            {typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname || '/'}?ref=${effectiveUser.referral_code}` : `?ref=${effectiveUser.referral_code}`}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const link = typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname || '/'}?ref=${effectiveUser.referral_code}` : `?ref=${effectiveUser.referral_code}`;
                              navigator.clipboard?.writeText(link);
                              toast.success(t.referralLinkCopied || 'Referral link copied!');
                            }}
                            className="flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-white bg-emerald-500 hover:bg-emerald-600 rounded-lg flex-shrink-0"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            {t.referralYourLink || 'Copy link'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                </div>

                {/* Edit profile: open form by button click */}
                <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700 shadow-sm">
                  {!showEditProfileForm ? (
                    <button
                      type="button"
                      onClick={() => setShowEditProfileForm(true)}
                      className="w-full flex items-center justify-center space-x-2 py-2.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>{t.profile?.editProfile || 'Change login, email or password'}</span>
                    </button>
                  ) : (
                    <>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                          {t.profile?.editProfile || 'Change login, email or password'}
                        </p>
                        <button
                          type="button"
                          onClick={() => setShowEditProfileForm(false)}
                          className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                        >
                          ✕
                        </button>
                      </div>
                      <form
                        className="space-y-2"
                        onSubmit={async (e) => {
                      e.preventDefault();
                      const token = localStorage.getItem('auth_token');
                      if (!token) {
                        toast.error(t.profile?.profileError || 'Not authenticated');
                        return;
                      }
                      setProfileSaving(true);
                      try {
                        const serverUrl = getServerUrl();
                        const body: Record<string, string> = {
                          username: editUsername.trim(),
                          email: editEmail.trim()
                        };
                        if (editNewPassword.trim()) {
                          body.current_password = editCurrentPassword;
                          body.new_password = editNewPassword.trim();
                        }
                        const res = await fetch(`${serverUrl}/api/auth/me`, {
                          method: 'POST',
                          headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                          },
                          body: JSON.stringify(body)
                        });
                        const data = await res.json();
                        if (res.ok && data.success !== false) {
                          toast.success(t.profile?.profileSaved || 'Profile updated');
                          setEditCurrentPassword('');
                          setEditNewPassword('');
                          setDisplayUser(data);
                          if (onUserUpdate) onUserUpdate(data);
                          setShowEditProfileForm(false);
                          try {
                            localStorage.setItem('user', JSON.stringify(data));
                          } catch (_) {}
                        } else {
                          toast.error(data.error || t.profile?.profileError || 'Failed to update profile');
                        }
                      } catch (err) {
                        toast.error(t.profile?.profileError || 'Failed to update profile');
                      } finally {
                        setProfileSaving(false);
                      }
                    }}
                  >
                    <input
                      type="text"
                      value={editUsername}
                      onChange={(e) => setEditUsername(e.target.value)}
                      placeholder={t.profile?.newUsername || 'New username'}
                      className="w-full px-3 py-2 text-xs bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 placeholder-gray-500"
                      required
                    />
                    <input
                      type="email"
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      placeholder={t.profile?.newEmail || 'New email'}
                      className="w-full px-3 py-2 text-xs bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 placeholder-gray-500"
                      required
                    />
                    <input
                      type="password"
                      value={editCurrentPassword}
                      onChange={(e) => setEditCurrentPassword(e.target.value)}
                      placeholder={t.profile?.currentPassword || 'Current password (for change)'}
                      autoComplete="current-password"
                      className="w-full px-3 py-2 text-xs bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 placeholder-gray-500"
                    />
                    <input
                      type="password"
                      value={editNewPassword}
                      onChange={(e) => setEditNewPassword(e.target.value)}
                      placeholder={t.profile?.newPassword || 'New password (leave blank to keep)'}
                      autoComplete="new-password"
                      className="w-full px-3 py-2 text-xs bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 placeholder-gray-500"
                    />
                    <button
                      type="submit"
                      disabled={profileSaving}
                      className="w-full py-2 text-xs font-semibold bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
                    >
                      {profileSaving ? '…' : (t.profile?.saveProfile || 'Save changes')}
                    </button>
                  </form>
                    </>
                  )}
                </div>

                {/* ID Verification Section */}
                <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700 shadow-sm">
                  <div className="flex items-center space-x-2 mb-3">
                    <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Info className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-0.5">
                        {t.idVerification || 'ID Verification'}
                      </p>
                      <p className="text-xs font-bold text-gray-900 dark:text-gray-100">
                        {idVerificationStatus === 'approved'
                          ? `✅ ${t.idVerified || 'Account verified'}`
                          : idVerificationStatus === 'rejected'
                          ? `❌ ${t.idRejected || 'Rejected'}`
                          : idDocumentPath
                          ? `⏳ ${t.idPending || 'Awaiting review'}`
                          : (t.idUploadPrompt || 'Upload a document for verification')}
                      </p>
                    </div>
                  </div>

                  {!idDocumentPath ? (
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                        {t.idUploadHint || 'Upload a document for verification (JPG, PNG, PDF, max 10MB)'}
                      </p>
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.pdf"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;

                          if (file.size > 10 * 1024 * 1024) {
                            toast.error(t.idFileTooLarge || 'File size exceeds 10MB');
                            return;
                          }

                          setUploadingId(true);
                          try {
                            const token = localStorage.getItem('auth_token');
                            if (!token) {
                              toast.error(t.authRequired || 'Authorization required');
                              return;
                            }

                            const formData = new FormData();
                            formData.append('file', file);

                            const serverUrl = getServerUrl();
                            const response = await fetch(`${serverUrl}/api/user/upload-id`, {
                              method: 'POST',
                              headers: {
                                'Authorization': `Bearer ${token}`
                              },
                              body: formData
                            });

                            if (response.ok) {
                              toast.success(t.idUploadSuccess || 'Document uploaded successfully');
                              setIdDocumentPath('uploaded');
                              setIdVerificationStatus('pending');
                              loadIdStatus();
                            } else {
                              const error = await response.json();
                              toast.error(error.error || t.idUploadError || 'Document upload error');
                            }
                          } catch (error) {
                            if (import.meta.env.DEV) console.error('Error uploading ID:', error);
                            toast.error(t.idUploadError || 'Document upload error');
                          } finally {
                            setUploadingId(false);
                            e.target.value = '';
                          }
                        }}
                        disabled={uploadingId}
                        className="w-full text-xs text-gray-600 dark:text-gray-400 file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-blue-900/30 dark:file:text-blue-400"
                      />
                      {uploadingId && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">{t.loadingProfile || 'Loading...'}</p>
                      )}
                    </div>
                  ) : idVerificationStatus === 'approved' ? (
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {t.verifiedAccount || 'Your account is verified.'}
                    </p>
                  ) : idVerificationStatus === 'rejected' ? (
                    <div className="space-y-2">
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {t.idRejectedHint || 'Verification rejected. You can upload a new document.'}
                      </p>
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.pdf"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          if (file.size > 10 * 1024 * 1024) {
                            toast.error(t.idFileTooLarge || 'File size exceeds 10MB');
                            return;
                          }
                          setUploadingId(true);
                          try {
                            const token = localStorage.getItem('auth_token');
                            if (!token) return;
                            const formData = new FormData();
                            formData.append('file', file);
                            const serverUrl = getServerUrl();
                            const response = await fetch(`${serverUrl}/api/user/upload-id`, {
                              method: 'POST',
                              headers: { 'Authorization': `Bearer ${token}` },
                              body: formData
                            });
                            if (response.ok) {
                              toast.success(t.idUploadSuccess || 'Document uploaded');
                              setIdDocumentPath('uploaded');
                              setIdVerificationStatus('pending');
                              loadIdStatus();
                            } else {
                              const err = await response.json();
                              toast.error(err.error || t.idUploadError || 'Upload error');
                            }
                          } catch {
                            toast.error(t.idUploadError || 'Upload error');
                          } finally {
                            setUploadingId(false);
                            e.target.value = '';
                          }
                        }}
                        disabled={uploadingId}
                        className="w-full text-xs text-gray-600 dark:text-gray-400 file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-blue-900/30 dark:file:text-blue-400"
                      />
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {t.idDocUploaded || 'Document uploaded. Awaiting review.'}
                      </p>
                      <button
                        type="button"
                        onClick={async () => {
                          const token = localStorage.getItem('auth_token');
                          if (!token) {
                            toast.error(t.authRequired || 'Authorization required');
                            return;
                          }
                          try {
                            const serverUrl = getServerUrl();
                            const res = await fetch(`${serverUrl}/api/user/id-document`, {
                              headers: { 'Authorization': `Bearer ${token}` }
                            });
                            if (!res.ok) {
                              toast.error(t.idDownloadError || 'Failed to download document');
                              return;
                            }
                            const contentType = res.headers.get('Content-Type') || 'application/pdf';
                            const blob = await res.blob();
                            const blobWithType = new Blob([blob], { type: contentType });
                            const url = URL.createObjectURL(blobWithType);
                            window.open(url, '_blank');
                            setTimeout(() => URL.revokeObjectURL(url), 60000);
                          } catch {
                            toast.error(t.idUploadError || 'Document error');
                          }
                        }}
                        className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center space-x-1 cursor-pointer bg-transparent border-0 p-0"
                      >
                        <span>📄 {t.idViewDoc || 'View document'}</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Personal Information */}
                <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700 shadow-sm">
                  <div className="flex items-center space-x-2 mb-3">
                    <div className="w-8 h-8 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Globe className="w-4 h-4 text-green-600 dark:text-green-400" />
                    </div>
                    <p className="text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                      {t.profile?.personalInfo || 'Personal Information'}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div>
                      <label className="flex items-center space-x-1 text-[10px] text-gray-500 dark:text-gray-400 mb-0.5">
                        <Phone className="w-3 h-3" />
                        <span>{t.profile?.phone || 'Phone'}</span>
                      </label>
                      <input type="tel" value={personalPhone} onChange={(e) => setPersonalPhone(e.target.value)} placeholder="+1 234 567 890" className="w-full px-3 py-1.5 text-xs bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 placeholder-gray-400" />
                    </div>
                    <div>
                      <label className="flex items-center space-x-1 text-[10px] text-gray-500 dark:text-gray-400 mb-0.5">
                        <MapPin className="w-3 h-3" />
                        <span>{t.profile?.city || 'City'}</span>
                      </label>
                      <input type="text" value={personalCity} onChange={(e) => setPersonalCity(e.target.value)} className="w-full px-3 py-1.5 text-xs bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 placeholder-gray-400" />
                    </div>
                    <div>
                      <label className="flex items-center space-x-1 text-[10px] text-gray-500 dark:text-gray-400 mb-0.5">
                        <Globe className="w-3 h-3" />
                        <span>{t.profile?.country || 'Country'}</span>
                      </label>
                      <input type="text" value={personalCountry} onChange={(e) => setPersonalCountry(e.target.value)} className="w-full px-3 py-1.5 text-xs bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 placeholder-gray-400" />
                    </div>
                    <div>
                      <label className="flex items-center space-x-1 text-[10px] text-gray-500 dark:text-gray-400 mb-0.5">
                        <Flag className="w-3 h-3" />
                        <span>{t.profile?.citizenship || 'Citizenship'}</span>
                      </label>
                      <input type="text" value={personalCitizenship} onChange={(e) => setPersonalCitizenship(e.target.value)} className="w-full px-3 py-1.5 text-xs bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 placeholder-gray-400" />
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={personalSaving}
                    onClick={async () => {
                      const tk = localStorage.getItem('auth_token');
                      if (!tk) return;
                      setPersonalSaving(true);
                      try {
                        const res = await fetch(`${getServerUrl()}/api/auth/me`, {
                          method: 'PUT',
                          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tk}` },
                          body: JSON.stringify({ phone: personalPhone, city: personalCity, country: personalCountry, citizenship: personalCitizenship })
                        });
                        if (res.ok) {
                          const d = await res.json();
                          toast.success(t.profile?.personalInfoSaved || 'Personal info saved');
                          setDisplayUser(d);
                          if (onUserUpdate) onUserUpdate(d);
                          try { localStorage.setItem('user', JSON.stringify(d)); } catch {}
                        } else {
                          toast.error(t.profile?.personalInfoError || 'Failed to save');
                        }
                      } catch {
                        toast.error(t.profile?.personalInfoError || 'Failed to save');
                      } finally {
                        setPersonalSaving(false);
                      }
                    }}
                    className="w-full mt-3 flex items-center justify-center space-x-1.5 py-2 text-xs font-semibold bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 transition-colors"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{personalSaving ? (t.profile?.savingPersonalInfo || 'Saving...') : (t.profile?.savePersonalInfo || 'Save')}</span>
                  </button>
                </div>

                {/* Logout Button */}
                {onLogout && (
                  <button
                    onClick={() => {
                      setGeneralConfirm({
                        title: t.profile?.logout || 'Logout',
                        message: t.profile?.logoutConfirm || 'Are you sure you want to logout?',
                        danger: true,
                        confirmLabel: t.profile?.logout || 'Logout',
                        onConfirm: () => { setGeneralConfirm(null); onLogout(); setShowProfilePanel(false); },
                      });
                    }}
                    className="w-full group flex items-center justify-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-red-500 via-rose-500 to-pink-600 text-white rounded-lg text-xs font-semibold hover:from-red-600 hover:via-rose-600 hover:to-pink-700 transition-all shadow-md shadow-red-500/30"
                  >
                    <LogOut className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    <span>{t.profile?.logout || 'Logout'}</span>
                  </button>
                )}
              </div>
            )}

            {/* Deposit Tab */}
            {profileTab === 'deposit' && (
              <DepositPanel 
                language={language} 
                token={localStorage.getItem('auth_token') || ''} 
              />
            )}

            {/* Withdrawal Tab */}
            {profileTab === 'withdrawal' && (
              <WithdrawalSection language={language} user={user} balance={balance || 0} />
            )}

            {/* Settings Tab */}
            {profileTab === 'settings' && (
              <div className="space-y-4">
                {/* Theme Toggle - Compact Card */}
                <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        isDarkMode 
                          ? 'bg-indigo-100 dark:bg-indigo-900/30' 
                          : 'bg-yellow-100 dark:bg-yellow-900/30'
                      }`}>
                        {isDarkMode ? (
                          <Moon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        ) : (
                          <Sun className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                        )}
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-gray-900 dark:text-gray-100">{t.themeLabel || 'Theme'}</h3>
                        <p className="text-[10px] text-gray-500 dark:text-gray-400">{isDarkMode ? (t.themeDark || 'Dark') : (t.themeLight || 'Light')}</p>
                      </div>
                    </div>
                    <div className={`relative w-12 h-6 rounded-full transition-all duration-300 shadow-inner ${
                      isDarkMode ? 'bg-indigo-600' : 'bg-gray-300'
                    }`}>
                      <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-300 ${
                        isDarkMode ? 'translate-x-5.5' : 'translate-x-0'
                      }`}></div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const newDark = !isDarkMode;
                      setIsDarkMode(newDark);
                      savePreferencesToServer({ preferred_theme: newDark ? 'dark' : 'light' });
                    }}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 rounded-lg text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 transition-all"
                  >
                    {t.switchTheme || 'Switch theme'}
                  </button>
                </div>

                {/* Language Selection - Compact Grid */}
                <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700 shadow-sm">
                  <div className="flex items-center space-x-2 mb-3">
                    <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                      <Globe className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-gray-900 dark:text-gray-100">{t.languageLabel || 'Language'}</h3>
                      <p className="text-[10px] text-gray-500 dark:text-gray-400">{t.languageOf || 'Interface'}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { code: 'en' as Language, name: 'English', flag: '🇬🇧' },
                      { code: 'ru' as Language, name: 'Русский', flag: '🇷🇺' },
                      { code: 'es' as Language, name: 'Español', flag: '🇪🇸' },
                      { code: 'pl' as Language, name: 'Polski', flag: '🇵🇱' }
                    ].map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          if (setLanguage) {
                            setLanguage(lang.code);
                            localStorage.setItem('preferred_language', lang.code);
                          }
                        }}
                        className={`relative flex flex-col items-center justify-center space-y-1 px-2 py-2 rounded-lg border-2 transition-all ${
                          language === lang.code
                            ? 'border-purple-500 bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-md'
                            : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 hover:border-purple-300 dark:hover:border-purple-600 text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        <span className="text-xl">{lang.flag}</span>
                        <span className={`text-[10px] font-semibold ${language === lang.code ? 'text-white' : 'text-gray-700 dark:text-gray-300'}`}>
                          {lang.name}
                        </span>
                        {language === lang.code && (
                          <div className="absolute top-1 right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center">
                            <Check className="w-2.5 h-2.5 text-purple-600" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Support Chat Tab */}
            {profileTab === 'support' && (
              <div className="space-y-4 flex flex-col h-full min-h-0">
                <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700 shadow-sm flex-1 flex flex-col min-h-0">
                  <div className="flex items-center space-x-2 mb-3">
                    <div className="w-8 h-8 bg-teal-100 dark:bg-teal-900/30 rounded-lg flex items-center justify-center">
                      <MessageCircle className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-gray-900 dark:text-gray-100">{t.supportChat || 'Support Chat'}</h3>
                      <p className="text-[10px] text-gray-500 dark:text-gray-400">{t.chatWithAdmin || 'Chat with administrator'}</p>
                    </div>
                  </div>
                  <div
                    ref={supportChatListRef}
                    className="flex-1 min-h-[200px] max-h-[280px] overflow-y-auto rounded-lg bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 p-3 mb-3"
                  >
                    {supportChatLoading ? (
                      <p className="text-xs text-gray-500 dark:text-gray-400">{t.loadingProfile || 'Loading...'}</p>
                    ) : supportMessages.length === 0 ? (
                      <p className="text-xs text-gray-500 dark:text-gray-400">{t.chatNoMessages || 'No messages yet. Write to support — we will reply here.'}</p>
                    ) : (
                      <div className="space-y-2">
                        {supportMessages.map((m) => (
                          <div
                            key={m.id}
                            className={`flex ${m.is_from_staff ? 'justify-end' : 'justify-start'}`}
                          >
                            <div className={`max-w-[85%] rounded-lg px-3 py-2 text-left ${
                              m.is_from_staff
                                ? 'bg-teal-100 dark:bg-teal-900/40 text-gray-900 dark:text-gray-100'
                                : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100'
                            }`}>
                              <p className="text-[10px] text-gray-500 dark:text-gray-400 mb-0.5">
                                {m.is_from_staff ? (t.supportStaffName || 'Support') : (m.sender_username || '')}
                                {m.created_at && (
                                  <span className="ml-1">
                                    · {new Date(m.created_at).toLocaleString(language === 'ru' ? 'ru-RU' : language === 'es' ? 'es-ES' : language === 'pl' ? 'pl-PL' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' })}
                                  </span>
                                )}
                              </p>
                              <p className="text-xs whitespace-pre-wrap break-words">{m.message}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  {supportChatError && (
                    <p className="text-xs text-red-500 dark:text-red-400 mb-2">{supportChatError}</p>
                  )}
                  <div className="flex gap-2">
                    <textarea
                      ref={supportChatInputRef}
                      placeholder={t.chatPlaceholder || 'Type a message...'}
                      rows={2}
                      className="flex-1 min-h-[44px] rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-xs p-2 resize-y focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          const el = supportChatInputRef.current;
                          if (el?.value?.trim()) {
                            sendSupportMessage(el.value.trim());
                            el.value = '';
                          }
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const el = supportChatInputRef.current;
                        if (el?.value?.trim()) {
                          sendSupportMessage(el.value.trim());
                          el.value = '';
                        }
                      }}
                      disabled={supportChatSending}
                      className="px-4 py-2 bg-teal-500 hover:bg-teal-600 disabled:opacity-50 text-white text-xs font-semibold rounded-lg self-end transition-colors"
                    >
                      {supportChatSending ? (t.chatSending || 'Sending...') : (t.chatSend || 'Send')}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Плавающая кнопка чата поддержки (можно закрыть) */}
      {!showFloatingSupportButton && (
        <button
          type="button"
          onClick={showFloatingSupport}
          className="fixed left-0 top-1/2 -translate-y-1/2 z-40 w-10 h-14 bg-teal-500 hover:bg-teal-600 text-white rounded-r-xl shadow-lg flex items-center justify-center border border-l-0 border-teal-600/50"
          title={t.supportChat || 'Support Chat'}
        >
          <MessageCircle className="w-5 h-5" />
        </button>
      )}
      {showFloatingSupportButton && (
        <div className="fixed bottom-4 left-4 z-40 flex flex-col items-start gap-2">
          {showFloatingChatPanel ? (
            <div className="w-full max-w-sm bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden flex flex-col max-h-[70vh]">
              <div className="flex items-center justify-between px-3 py-2 bg-teal-500 text-white flex-shrink-0">
                <span className="text-sm font-semibold">{t.supportChat || 'Support Chat'}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setShowFloatingChatPanel(false)}
                    className="p-1.5 rounded hover:bg-white/20"
                    title={t.chatMinimize || 'Minimize'}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={hideFloatingSupport}
                    className="p-1.5 rounded hover:bg-white/20"
                    title={t.chatHide || 'Close and hide button'}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div
                ref={supportChatListRef}
                className="flex-1 min-h-[180px] max-h-[280px] overflow-y-auto p-3 bg-gray-50 dark:bg-gray-900/50"
              >
                {supportChatLoading ? (
                  <p className="text-xs text-gray-500 dark:text-gray-400">{t.loadingProfile || 'Loading...'}</p>
                ) : supportMessages.length === 0 ? (
                  <p className="text-xs text-gray-500 dark:text-gray-400">{t.chatNoMessages || 'No messages yet. Write to support.'}</p>
                ) : (
                  <div className="space-y-2">
                    {supportMessages.map((m) => (
                      <div key={m.id} className={`flex ${m.is_from_staff ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[90%] rounded-lg px-3 py-2 text-left text-xs ${
                          m.is_from_staff ? 'bg-teal-100 dark:bg-teal-900/40' : 'bg-gray-200 dark:bg-gray-700'
                        } text-gray-900 dark:text-gray-100`}>
                          <p className="text-[10px] text-gray-500 dark:text-gray-400 mb-0.5">
                            {m.is_from_staff ? (t.supportStaffName || 'Support') : (m.sender_username || '')}
                            {m.created_at && ` · ${new Date(m.created_at).toLocaleString(language === 'ru' ? 'ru-RU' : language === 'es' ? 'es-ES' : language === 'pl' ? 'pl-PL' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' })}`}
                          </p>
                          <p className="whitespace-pre-wrap break-words">{m.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {supportChatError && (
                <p className="text-xs text-red-500 px-3 pb-1">{supportChatError}</p>
              )}
              <div className="flex gap-2 p-2 border-t border-gray-200 dark:border-gray-700 flex-shrink-0">
                <textarea
                  ref={supportChatInputRef}
                  placeholder={t.chatPlaceholderShort || 'Message...'}
                  rows={2}
                  className="flex-1 min-h-[44px] rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-xs p-2 resize-y"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      const el = supportChatInputRef.current;
                      if (el?.value?.trim()) {
                        sendSupportMessage(el.value.trim());
                        el.value = '';
                      }
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    const el = supportChatInputRef.current;
                    if (el?.value?.trim()) {
                      sendSupportMessage(el.value.trim());
                      el.value = '';
                    }
                  }}
                  disabled={supportChatSending}
                  className="px-3 py-2 bg-teal-500 hover:bg-teal-600 disabled:opacity-50 text-white text-xs font-semibold rounded-lg self-end"
                >
                  {supportChatSending ? '...' : (t.chatSendShort || 'Send')}
                </button>
              </div>
            </div>
          ) : null}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => { setShowFloatingChatPanel(true); }}
              className="flex items-center gap-2 px-4 py-3 bg-teal-500 hover:bg-teal-600 text-white rounded-xl shadow-lg font-medium text-sm"
              title={t.supportChat || 'Support Chat'}
            >
              <MessageCircle className="w-5 h-5" />
              <span>{t.supportChatShort || 'Chat'}</span>
            </button>
            <button
              type="button"
              onClick={hideFloatingSupport}
              className="p-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg shadow-lg"
              title={t.chatHide || 'Hide chat button'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* General Confirm Dialog */}
      <ConfirmDialog
        open={!!generalConfirm}
        title={generalConfirm?.title || ''}
        message={generalConfirm?.message || ''}
        danger={generalConfirm?.danger}
        confirmLabel={generalConfirm?.confirmLabel || t.confirm || 'Confirm'}
        cancelLabel={t.cancel || 'Cancel'}
        onConfirm={() => generalConfirm?.onConfirm()}
        onCancel={() => setGeneralConfirm(null)}
      />

      {/* Notifications Panel */}
      {showNotificationsPanel && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowNotificationsPanel(false)}>
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md mx-4 max-h-[80vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 dark:from-blue-700 dark:via-blue-600 dark:to-indigo-700 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Bell className="w-5 h-5 text-white" />
                <h2 className="text-lg font-bold text-white">{t.notificationsTitle || 'Notifications'}</h2>
                {unreadCount > 0 && (
                  <span className="bg-white/30 text-white text-xs px-2 py-1 rounded-full font-semibold">
                    {unreadCount} {t.notificationsNew || 'new'}
                  </span>
                )}
              </div>
              <div className="flex items-center space-x-2">
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-white/80 hover:text-white text-xs px-2 py-1 hover:bg-white/20 rounded transition-all"
                  >
                    {t.markAllRead || 'Mark all as read'}
                  </button>
                )}
                <button
                  onClick={() => setShowNotificationsPanel(false)}
                  className="text-white/80 hover:text-white hover:bg-white/20 rounded-lg p-2 transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Notifications List */}
            <div className="flex-1 overflow-y-auto p-4">
              {loadingNotifications ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Bell className="w-12 h-12 text-gray-300 dark:text-gray-600 mb-4" />
                  <p className="text-gray-500 dark:text-gray-400 font-medium">{t.noNotifications || 'No notifications'}</p>
                  <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">{t.noNotificationsHint || 'Your notifications will appear here'}</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {notifications.map((notification) => {
                    const getTypeColor = (type: string) => {
                      switch (type) {
                        case 'success':
                          return 'bg-green-100 dark:bg-green-900/30 border-green-300 dark:border-green-700';
                        case 'warning':
                          return 'bg-yellow-100 dark:bg-yellow-900/30 border-yellow-300 dark:border-yellow-700';
                        case 'error':
                          return 'bg-red-100 dark:bg-red-900/30 border-red-300 dark:border-red-700';
                        case 'order':
                          return 'bg-blue-100 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700';
                        case 'balance':
                          return 'bg-purple-100 dark:bg-purple-900/30 border-purple-300 dark:border-purple-700';
                        default:
                          return 'bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600';
                      }
                    };

                    return (
                      <div
                        key={notification.id}
                        onClick={() => !notification.is_read && markAsRead(notification.id)}
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                          notification.is_read 
                            ? 'opacity-60' 
                            : 'opacity-100 shadow-sm hover:shadow-md'
                        } ${getTypeColor(notification.type)}`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-100">
                            {notification.title}
                          </h3>
                          {!notification.is_read && (
                            <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1 ml-2"></div>
                          )}
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                          {notification.message?.replace(/\s+администратором\.?/g, (m: string) => m.endsWith('.') ? '.' : '') ?? notification.message}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {notification.created_at 
                              ? new Date(notification.created_at).toLocaleString('ru-RU', {
                                  day: '2-digit',
                                  month: '2-digit',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })
                              : ''}
                          </span>
                          <span className={`text-xs px-2 py-0.5 rounded ${
                            notification.type === 'success' ? 'bg-green-200 dark:bg-green-800 text-green-800 dark:text-green-200' :
                            notification.type === 'warning' ? 'bg-yellow-200 dark:bg-yellow-800 text-yellow-800 dark:text-yellow-200' :
                            notification.type === 'error' ? 'bg-red-200 dark:bg-red-800 text-red-800 dark:text-red-200' :
                            notification.type === 'order' ? 'bg-blue-200 dark:bg-blue-800 text-blue-800 dark:text-blue-200' :
                            notification.type === 'balance' ? 'bg-purple-200 dark:bg-purple-800 text-purple-800 dark:text-purple-200' :
                            'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
                          }`}>
                            {notification.type}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Модальное окно «Поделиться сделкой» */}
      {shareOrder != null && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShareOrder(null)}>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full p-4 flex flex-col items-center gap-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between w-full">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">{t.shareTrade || 'Share trade'}</h3>
              <button type="button" onClick={() => setShareOrder(null)} className="p-1 text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex justify-center" ref={shareCardRef}>
              <ShareTradeCard order={shareOrder} isClosed={shareOrderClosed} />
            </div>
            <div className="w-full">
              <button
                type="button"
                onClick={async () => {
                  const node = shareCardRef.current;
                  if (!node) {
                    toast.error(t.preparingCard || 'Preparing card... Click again.');
                    return;
                  }
                  try {
                    await new Promise(r => requestAnimationFrame(r));
                    const dataUrl = await toPng(node, { pixelRatio: 2, cacheBust: true });
                    const a = document.createElement('a');
                    a.href = dataUrl;
                    a.download = `trade_${shareOrder.instrument_symbol}_${shareOrderClosed ? 'closed' : 'open'}_${Date.now()}.png`;
                    a.click();
                    toast.success(t.imageDownloaded || 'Image downloaded');
                  } catch (e: any) {
                    toast.error(e?.message || (t.unknownError || 'Error'));
                  }
                }}
                className="w-full py-2.5 text-sm font-medium text-white bg-blue-500 rounded-lg hover:bg-blue-600 active:bg-blue-700 flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <FileDown className="w-4 h-4" />
                {t.downloadImage || 'Download image'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Модальное окно редактирования SL/TP */}
      {editSlTpOrderId != null && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setEditSlTpOrderId(null)}>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-sm w-full p-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">{t.editSlTp}</h3>
              <button type="button" onClick={() => setEditSlTpOrderId(null)} className="p-1 text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">{t.tableHeaders?.stopLoss ?? t.stopLoss}</label>
                <input
                  type="number"
                  step="0.01"
                  value={editSlTpSl}
                  onChange={e => setEditSlTpSl(e.target.value)}
                  placeholder="—"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">{t.tableHeaders?.takeProfit ?? t.takeProfit}</label>
                <input
                  type="number"
                  step="0.01"
                  value={editSlTpTp}
                  onChange={e => setEditSlTpTp(e.target.value)}
                  placeholder="—"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                />
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button
                type="button"
                onClick={() => setEditSlTpOrderId(null)}
                className="flex-1 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-600 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-500"
              >
                {t.orders?.cancel ?? 'Cancel'}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const token = localStorage.getItem('auth_token');
                  if (!token) {
                    toast.error(t.authRequired || 'Authorization required', { duration: 4000 });
                    return;
                  }
                  const body: { stop_loss?: number | null; take_profit?: number | null } = {};
                  if (editSlTpSl.trim() !== '') {
                    const v = parseFloat(editSlTpSl.replace(',', '.'));
                    if (!isNaN(v)) body.stop_loss = v;
                  } else {
                    body.stop_loss = null;
                  }
                  if (editSlTpTp.trim() !== '') {
                    const v = parseFloat(editSlTpTp.replace(',', '.'));
                    if (!isNaN(v)) body.take_profit = v;
                  } else {
                    body.take_profit = null;
                  }
                  if (Object.keys(body).length === 0) {
                    toast.error(t.specifyAtLeastOne || 'Specify at least one value', { duration: 3000 });
                    return;
                  }
                  try {
                    const res = await fetch(`${getServerUrl()}/api/orders/${editSlTpOrderId}/update-sl-tp`, {
                      method: 'POST',
                      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                      body: JSON.stringify(body),
                    });
                    const result = await res.json();
                    if (!res.ok) {
                      toast.error(result.error || (t.saveError || 'Save error'), { duration: 5000 });
                      return;
                    }
                    toast.success(t.slTpUpdated || 'SL/TP updated');
                    setEditSlTpOrderId(null);
                    loadOrders(true);
                  } catch (e: any) {
                    toast.error(e?.message || (t.unknownError || 'Error'), { duration: 5000 });
                  }
                }}
                className="flex-1 py-2 text-sm font-medium text-white bg-blue-500 rounded-lg hover:bg-blue-600"
              >
                {t.save}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}