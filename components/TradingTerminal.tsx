import {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useCallback,
  useMemo,
  memo,
  type Dispatch,
  type MouseEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MutableRefObject,
  type ReactElement,
  type SetStateAction,
} from 'react';
import { createPortal, flushSync } from 'react-dom';
import type { LucideIcon } from 'lucide-react';
import { TrendingUp, Briefcase, Menu, Bell, Star, Search, ChevronDown, X, Settings, Info, ChevronUp, Minus, Plus, ChevronRight, ChevronLeft, LogOut, Copy, Check, User, Mail, Wallet, Globe, Moon, Sun, Pencil, FileDown, Share2, Headphones, RefreshCw, Building2, ExternalLink, Users, Phone, MapPin, FileSignature, Trash2, Flag, Save, Bitcoin, BarChart3, Package, DollarSign, Upload, SendHorizontal, ShieldCheck, ArrowUpRight, ArrowDownLeft, History, FileText, HelpCircle, Lock, Home } from 'lucide-react';
import { SunMoon } from './icons/SunMoon';
import { toPng } from 'html-to-image';
import { ShareTradeCard } from './trading/ShareTradeCard';
import { WatchlistSparklineCell } from './trading/WatchlistSparklineCell';
import { ConfirmDialog } from './trading/ConfirmDialog';
import { Language } from '../App';
import { translations, TradingTranslations } from '../translations';
import { getServerUrl } from '../config';
import { downloadTradesStatisticsPdf } from '../utils/downloadTradesStatisticsPdf';
import { FAQ_NAV_ENABLED } from '../config/siteFeatures';
import { getApiErrorMessage } from '../utils/parseApiError';
import { cn } from './ui/utils';
import {
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
  TooltipContent,
} from './ui/tooltip';
import { useTradingViewWidget } from './trading/useTradingViewWidget';
import { ErrorBoundary } from './ErrorBoundary';
import { toast } from 'sonner';
import { DepositPanel } from './trading/DepositPanel';
import { useTradingContext } from '../contexts/TradingContext';
import { formatPrice } from '../utils/formatPrice';
import { deriveIs247 } from '../utils/priceMapUtils';
import { getIconForSymbol } from '../utils/getIconForSymbol';
import { authFetch } from '../utils/authFetch';
import { savePreferencesToServer } from '../utils/savePreferences';
import { syncThemeColorMeta } from '../utils/syncThemeColorMeta';
import { stabilizeIOSViewportAfterTerminalEnter } from '../utils/stabilizeIOSViewport';
import { forceRepaint, forceRepaintAfterProfilePortalRemoved, forceDocumentElementRepaint } from '../utils/forceRepaint';
import { isDebugMobileTheme, logMobileThemeSnapshot } from '../utils/debugMobileTheme';
import { setSessionKey, clearSessionKey, verifyMessage, hasSessionKey } from '../utils/wsVerify';
import { InstrumentLogo } from './trading/InstrumentLogo';
import { TradingQuantityStepRow } from './trading/TradingQuantityStepRow';
import {
  clampQuantityOnBlur,
  decimalPlacesFromMinQuantity,
  floorQuantityToStep,
  formatQuantityDisplay,
  formatQuantityStringFromNumber,
  quantityStep,
  quantityStringToFloat,
  quantityStringToFloatForCalc,
  roundToQuantityDecimals,
} from '../utils/trading/quantityInput';
import { MarketStatus, getMarketStatus } from './TradingTerminal/utils/marketStatus';
import {
  TT_MOBILE_NAV_ACTIVE_BTN as activeBtn,
  TT_MOBILE_NAV_BASE_BTN as baseBtn,
  TT_MOBILE_NAV_IDLE_BTN as idleBtn,
} from './TradingTerminal/mobileNavButtonClasses';
import { TT_SMALL_ICON_BTN } from './TradingTerminal/smallIconButtonClasses';
import { FavoriteStarButton } from './TradingTerminal/FavoriteStarButton';
import { MobileBottomNav } from './trading/MobileBottomNav';
import { MobileTopBar } from './trading/MobileTopBar';
import { MobileAssetPage } from './trading/MobileAssetPage';
import { useInstrumentProfile } from '../hooks/trading/useInstrumentProfile';
import {
  getPortfolioStyleMockAlerts,
  getPortfolioStyleMockClosedOrders,
  getPortfolioStyleMockInstruments,
  getPortfolioStyleMockOrdersPayload,
  isPortfolioStyleMockEnabled,
} from './TradingTerminal/portfolioPanelStyleMock';

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  favorites: Star,
  forex: DollarSign,
  crypto: Bitcoin,
  stock: TrendingUp,
  commodity: Package,
  etf: BarChart3,
  indices: BarChart3,
  ipo: TrendingUp,
};

declare global {
  interface Window {
    TradingView: {
      widget: any;
    };
  }
}

/** Same-origin marketing paths — must match `App.tsx` `<Route>` (terminal uses `location.assign` → leaves `#terminal`). */

/** Upper clamp for buy quantity inputs (aligned with previous int cap). */
const BUY_QUANTITY_MAX = 999_999;

/**
 * Portfolio open positions: `legacy` (default), `cards` (variant A — card shell per instrument),
 * `rows-b` (variant B — row typography + contrast). Only one active; set in code for A/B review.
 */
const TT_PORTFOLIO_UI_VARIANT: 'legacy' | 'cards' | 'rows-b' = 'legacy';

const MAIN_SITE_PATH = {
  contacts: '/contacts',
  licenses: '/licenses',
  /** FAQ / help center (FaqLayout + FaqIndexPage). */
  faq: '/faq',
} as const;

function navigateToMainSitePath(path: string) {
  if (typeof window === 'undefined') return;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  window.location.assign(`${window.location.origin}${normalized}`);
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
  /** From /api/instruments — used with deriveIs247 for mobile watchlist badge. */
  session?: string;
  high24h?: number;
  low24h?: number;
  volume24h?: number;
  marketStatus?: { isOpen: boolean; statusText: string };
  companyName?: string; // Full display name (e.g. Tesla Inc. for TSLA)
  description?: string;
  minQuantity?: number;
}


// Random walk for instrument price deltas (dev/demo)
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

const formatClosedAtDot = (d: Date): string => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/** DD.MM.YYYY, HH:mm — withdrawal history cards only */
const formatWithdrawalHistoryAt = (d: Date): string => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const formatDateDot = (d: Date): string => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
};


export type WithdrawalDisplayDetails =
  | { kind: 'crypto'; label: string; value: string }
  | { kind: 'card'; label: string; value: string; secondary?: string }
  | { kind: 'raw'; value: string };

const WITHDRAWAL_PIPE_SEGMENT_RE = /\s*\|\s*/;

const trimWithdrawalPaymentDetailsDisplay = (raw: string): string =>
  raw.replace(/(\s*\|)+\s*$/g, '').trim();

const maskWithdrawalCardDigits = (digits: string): string => {
  const d = digits.replace(/\D/g, '');
  if (!d) return digits.trim();
  if (d.length <= 4) return d;
  return `•••• ${d.slice(-4)}`;
};

const splitWithdrawalPaymentDetailsSegments = (raw: string): string[] => {
  const trimmed = trimWithdrawalPaymentDetailsDisplay(raw);
  if (!trimmed) return [];
  return trimmed
    .split(WITHDRAWAL_PIPE_SEGMENT_RE)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
};

const looksLikeWithdrawalCryptoCore = (segment: string): boolean => {
  const idx1 = segment.indexOf(':');
  if (idx1 <= 0) return false;
  const idx2 = segment.indexOf(':', idx1 + 1);
  return idx2 > idx1 + 1 && segment.length > idx2 + 1;
};

const parseWithdrawalCryptoCore = (core: string): WithdrawalDisplayDetails | null => {
  if (!looksLikeWithdrawalCryptoCore(core)) return null;
  const firstColon = core.indexOf(':');
  const secondColon = core.indexOf(':', firstColon + 1);
  const currency = core.slice(0, firstColon).trim();
  const network = core.slice(firstColon + 1, secondColon).trim();
  const address = core.slice(secondColon + 1).trim();
  if (!currency || !network || !address) return null;
  return {
    kind: 'crypto',
    label: `${currency.toUpperCase()} (${network.toUpperCase()})`,
    value: address,
  };
};

const parseWithdrawalCardSegments = (segments: string[]): WithdrawalDisplayDetails | null => {
  if (segments.length === 0) return null;
  const cardCore = segments[0];
  const digitsOnly = cardCore.replace(/\D/g, '');
  if (digitsOnly.length < 4) return null;
  const coreCompact = cardCore.replace(/\s/g, '');
  if (digitsOnly.length !== coreCompact.length) return null;

  const secondary =
    segments.length > 1 && segments[1] !== cardCore ? segments[1] : undefined;

  return {
    kind: 'card',
    label: 'BANK CARD',
    value: maskWithdrawalCardDigits(digitsOnly),
    ...(secondary ? { secondary } : {}),
  };
};

export const parseWithdrawalDisplayDetails = (
  paymentDetails: unknown,
  paymentMethod?: unknown,
): WithdrawalDisplayDetails => {
  const raw =
    paymentDetails == null ? '' : trimWithdrawalPaymentDetailsDisplay(String(paymentDetails));
  if (!raw) return { kind: 'raw', value: '' };

  const method = String(paymentMethod ?? '')
    .trim()
    .toLowerCase();
  const segments = splitWithdrawalPaymentDetailsSegments(raw);

  if (method === 'crypto') {
    const crypto = parseWithdrawalCryptoCore(segments[0] ?? raw);
    if (crypto) return crypto;
  }

  if (method === 'card') {
    const card = parseWithdrawalCardSegments(segments);
    if (card) return card;
  }

  if (segments.length > 0) {
    const cryptoFromFirst = parseWithdrawalCryptoCore(segments[0]);
    if (cryptoFromFirst) return cryptoFromFirst;

    const cardFromSegments = parseWithdrawalCardSegments(segments);
    if (cardFromSegments) return cardFromSegments;
  } else {
    const cryptoFromRaw = parseWithdrawalCryptoCore(raw);
    if (cryptoFromRaw) return cryptoFromRaw;
  }

  return { kind: 'raw', value: raw };
};

const parsePortfolioOrderDate = (raw: unknown): Date | null => {
  if (raw == null || raw === '') return null;
  const d = new Date(String(raw));
  return Number.isFinite(d.getTime()) ? d : null;
};

const isPortfolioDateOnlyRaw = (raw: unknown): boolean =>
  typeof raw === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.trim());


const formatPortfolioOrderDateValue = (raw: unknown): string | null => {
  const d = parsePortfolioOrderDate(raw);
  if (!d) return null;
  return isPortfolioDateOnlyRaw(raw) ? formatDateDot(d) : formatClosedAtDot(d);
};

const isSamePortfolioCalendarDay = (a: Date, b: Date): boolean =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

/** trade_date often mirrors closed or open calendar day — hide when redundant */
const isTradeDateRedundant = (
  trade: Date,
  opened: Date | null,
  closed: Date | null,
): boolean => {
  if (opened && isSamePortfolioCalendarDay(trade, opened)) return true;
  if (closed && isSamePortfolioCalendarDay(trade, closed)) return true;
  return false;
};

interface WatchlistProfileModalProps {
  symbol: string;
  onClose: () => void;
  language?: Language;
}

function WatchlistProfileModal({ symbol, onClose, language = 'en' }: WatchlistProfileModalProps) {
  const t: TradingTranslations = translations[language]?.trading || translations['en'].trading;
  const { profile, available, loading, loadError } = useInstrumentProfile(symbol);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const tr = translations[language]?.trading || translations['en'].trading;
    if (loading) {
      setError(null);
      return;
    }
    if (loadError) {
      setError(tr.instLoadError || 'Failed to load');
      return;
    }
    if (!profile) {
      setError(
        available === false
          ? (tr.instStocksOnly || 'Detailed profile is only available for stocks.')
          : (tr.instNotAvailable || 'Profile not available for this instrument'),
      );
    } else {
      setError(null);
    }
  }, [loading, profile, available, loadError, language]);

  const ip = {
    title: t.instProfileTitle || 'Instrument profile', name: t.instName || 'Name', sector: t.instSector || 'Sector',
    industry: t.instIndustry || 'Industry', employees: t.instEmployees || 'Employees', website: t.instWebsite || 'Website',
    description: t.instDescription || 'Description', ceo: t.instCeo || 'CEO', address: t.instAddress || 'Address',
    country: t.instCountry || 'Country', phone: t.instPhone || 'Phone', exchange: t.instExchange || 'Exchange',
    company: t.instCompany || 'Company', contact: t.instContact || 'Contact',
  };

  const row = (icon: React.ReactNode, label: string, value: React.ReactNode) => (
    <div className="flex gap-3 py-2.5 tt-border-b-subtle last:border-b-0">

      <span className="flex-shrink-0 w-8 h-8 rounded-lg 
                       bg-gray-200/70 
                       text-gray-600
                       dark:bg-white/[0.04] 
                       dark:border dark:border-white/[0.06]
                       dark:text-white/80
                       flex items-center justify-center">
        {icon}
      </span>
  
      <div className="min-w-0 flex-1 overflow-hidden">
        <div className="tt-order-panel-label mb-0">
          {label}
        </div>
  
        <div className="mt-0.5 text-[13px] font-medium leading-snug tracking-tight text-gray-900 dark:text-gray-100 min-w-0 overflow-hidden">
          {value}
        </div>
      </div>
  
    </div>
  );

  return createPortal(
    <div
      className="tt-modal-backdrop tt-modal-backdrop--bottom-sheet"
      onClick={onClose}
    >
      <div
        className="tt-modal-panel tt-modal-panel--bottom-sheet tt-modal-panel--scroll max-w-xl w-full max-h-[88dvh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header — horizontal inset from .tt-modal-panel p-5 */}
        <div className="flex items-center justify-between py-4 mb-4">
          <div className="min-w-0">
            <div className="tt-modal-section-label mb-1">
              {ip.title}
            </div>
            <h3 className="tt-order-dialog-title mb-0 truncate">
              {symbol}
            </h3>
          </div>
  
          <button
            type="button"
            onClick={onClose}
            className="tt-order-panel-close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
  
        <div className="min-h-0 flex-1 overflow-y-auto max-md:overflow-visible max-md:flex-none tt-scrollbar-glass">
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
                <div className="pb-3 border-b border-black/[0.05] dark:border-white/[0.06]">
                  <p className="tt-order-panel-label mb-1">
                    {ip.name}
                  </p>
                  <p className="text-[13px] font-medium leading-snug tracking-tight text-gray-900 dark:text-gray-100">
                    {String(profile.name)}
                  </p>
                </div>
              )}
  
              <div className="space-y-1">
                <p className="tt-modal-section-label px-1">
                  {ip.company}
                </p>
  
                <div className="tt-modal-section-card p-3 space-y-0">
                  {profile.exchange != null && row(<Building2 className="w-4 h-4" />, ip.exchange, String(profile.exchange))}
                  {profile.sector != null && row(<Briefcase className="w-4 h-4" />, ip.sector, String(profile.sector))}
                  {profile.industry != null && row(<TrendingUp className="w-4 h-4" />, ip.industry, String(profile.industry))}
                  {profile.employees != null && row(<Users className="w-4 h-4" />, ip.employees, String(profile.employees))}
                </div>
              </div>
  
              {profile.description != null && (
                <div className="space-y-1">
                  <p className="tt-modal-section-label px-1">
                    {ip.description}
                  </p>
  
                  <div className="tt-modal-section-card p-4">
                    <p className="tt-modal-body-muted text-justify">
                      {String(profile.description)}
                    </p>
                  </div>
                </div>
              )}
  
              <div className="space-y-1">
                <p className="tt-modal-section-label px-1">
                  {ip.contact}
                </p>
  
                <div className="tt-modal-section-card p-3 divide-y divide-black/[0.05] dark:divide-white/[0.06]">

                  {profile.website != null && row(
                    <div className="flex items-center justify-center w-8 h-8 rounded-lg 
                                    bg-gray-200/70 
                                    text-gray-600
                                    dark:bg-white/[0.04] 
                                    dark:border dark:border-white/[0.06]
                                    dark:text-white/80">
                      <Globe className="w-4 h-4" />
                    </div>,
                    ip.website,
                    <a
                      href={String(profile.website)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-start gap-1.5 
                                text-primary/80 dark:text-primary-outline/60
                                hover:text-primary dark:hover:text-white 
                                transition-colors break-all min-w-0"
                    >
                      <span className="break-all min-w-0">{String(profile.website)}</span>
                      <ExternalLink className="w-3.5 h-3.5 opacity-70 flex-shrink-0 mt-0.5" />
                    </a>
                  )}

                  {profile.CEO != null && row(
                    <div className="flex items-center justify-center w-8 h-8 rounded-lg 
                                    bg-gray-200/70 
                                    text-gray-600
                                    dark:bg-white/[0.04] 
                                    dark:border dark:border-white/[0.06]
                                    dark:text-white/80">
                      <User className="w-4 h-4" />
                    </div>,
                    ip.ceo,
                    <span className="text-[13px] font-medium leading-snug tracking-tight text-gray-900 dark:text-gray-100">
                      {String(profile.CEO)}
                    </span>
                  )}

                  {(profile.address != null || profile.address2 != null || profile.city != null) && row(
                    <div className="flex items-center justify-center w-8 h-8 rounded-lg 
                                    bg-gray-200/70 
                                    text-gray-600
                                    dark:bg-white/[0.04] 
                                    dark:border dark:border-white/[0.06]
                                    dark:text-white/80">
                      <MapPin className="w-4 h-4" />
                    </div>,
                    ip.address,
                    <span className="tt-modal-body-muted leading-snug">
                      {[profile.address, profile.address2, profile.city, profile.state, profile.zip]
                        .filter(Boolean)
                        .join(', ')}
                    </span>
                  )}

                  {profile.country != null && !profile.address && !profile.city && row(
                    <div className="flex items-center justify-center w-8 h-8 rounded-lg 
                                    bg-gray-200/70 
                                    text-gray-600
                                    dark:bg-white/[0.04] 
                                    dark:border dark:border-white/[0.06]
                                    dark:text-white/80">
                      <MapPin className="w-4 h-4" />
                    </div>,
                    ip.country,
                    <span className="tt-modal-body-muted">
                      {String(profile.country)}
                    </span>
                  )}

                  {profile.phone != null && row(
                    <div className="flex items-center justify-center w-8 h-8 rounded-lg 
                                    bg-gray-200/70 
                                    text-gray-600
                                    dark:bg-white/[0.04] 
                                    dark:border dark:border-white/[0.06]
                                    dark:text-white/80">
                      <Phone className="w-4 h-4" />
                    </div>,
                    ip.phone,
                    <a
                      href={`tel:${profile.phone}`}
                      className="text-primary/80 
                                dark:text-primary-outline/60 
                                dark:hover:text-white 
                                transition-colors"
                    >
                      {String(profile.phone)}
                    </a>
                  )}

                </div>
              </div>
  
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

function profileFieldString(v: unknown): string | null {
  if (v == null) return null;
  const s = String(v).trim();
  return s.length > 0 ? s : null;
}

/** STEP J — Mobile-only Asset Info; same /profile contract as WatchlistProfileModal; no modal UX. */
function MobileAssetInfoInline({ symbol, language }: { symbol: string; language: Language }) {
  const t: TradingTranslations = translations[language]?.trading || translations['en'].trading;
  const { profile, available, loading, loadError } = useInstrumentProfile(symbol);
  const [descExpanded, setDescExpanded] = useState(false);

  useEffect(() => {
    setDescExpanded(false);
  }, [symbol]);

  if (loading || loadError) return null;
  if (available === false) return null;
  if (!profile) return null;

  const desc = profileFieldString(profile.description);
  const sector = profileFieldString(profile.sector);
  const industry = profileFieldString(profile.industry);
  const exchange = profileFieldString(profile.exchange);

  if (!desc && !sector && !industry && !exchange) return null;

  const descLong = Boolean(desc && desc.length > 220);
  const ip = {
    sector: t.instSector || 'Sector',
    industry: t.instIndustry || 'Industry',
    exchange: t.instExchange || 'Exchange',
    description: t.instDescription || 'Description',
  };

  return (
    <div className="tt-mobile-trade-info-stack">
      <div className="tt-surface-divided">
        <div className="px-3 pt-3 pb-2">
          <h3 className="tt-modal-section-label">{t.assetInfoTitle}</h3>
          <p className="tt-modal-body-muted text-[11px] mt-1 leading-snug">{t.assetInfoSubtitle}</p>
        </div>

        {desc ? (
          <div className="px-3 py-2.5">
            <span className="tt-order-dialog-label block mb-1.5">{ip.description}</span>
            <div
              className={cn(
                'tt-mobile-asset-desc-box',
                descLong &&
                  (descExpanded
                    ? 'tt-mobile-asset-desc-box--expanded'
                    : 'tt-mobile-asset-desc-box--collapsed tt-mobile-asset-desc-box--fade'),
              )}
            >
              <p
                className={cn(
                  'tt-modal-body-muted text-[13px] leading-relaxed',
                  descLong && !descExpanded && 'line-clamp-4',
                )}
              >
                {desc}
              </p>
            </div>
            {descLong ? (
              <button
                type="button"
                className="tt-mobile-asset-read-more"
                onClick={() => setDescExpanded((v) => !v)}
                aria-expanded={descExpanded}
              >
                {descExpanded ? t.showLess : t.readMore}
              </button>
            ) : null}
          </div>
        ) : null}

        {sector ? (
          <div className="px-3 tt-order-dialog-row">
            <span className="tt-order-dialog-label">{ip.sector}</span>
            <span className="tt-order-dialog-value break-words">{sector}</span>
          </div>
        ) : null}
        {industry ? (
          <div className="px-3 tt-order-dialog-row">
            <span className="tt-order-dialog-label">{ip.industry}</span>
            <span className="tt-order-dialog-value break-words">{industry}</span>
          </div>
        ) : null}
        {exchange ? (
          <div className="px-3 tt-order-dialog-row">
            <span className="tt-order-dialog-label">{ip.exchange}</span>
            <span className="tt-order-dialog-value break-words">{exchange}</span>
          </div>
        ) : null}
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
  isDarkMode: boolean;
  setIsDarkMode: Dispatch<SetStateAction<boolean>>;
  onGoHome?: () => void;
  /** Increment to open profile panel from outside (e.g. MobileHomePage burger) */
  profileOpenTrigger?: number;
  /** Increment to open notifications panel from outside */
  notificationsOpenTrigger?: number;
  /** Change seq to switch mobile tab from outside */
  mobileTabTrigger?: { tab: 'trade' | 'portfolio' | 'asset'; seq: number; watchlistCategory?: string };
  /** Open trade tab with this symbol (e.g. Mobile Home market list). */
  instrumentSelectTrigger?: { symbol: string; seq: number };
  /**
   * Mobile Home search field: hand off query into existing watchlist search (single debounce/API path).
   * Increment seq per delegate; viewport-guarded inside TradingTerminal.
   */
  homeSearchDelegateTrigger?: { query: string; seq: number };
  /** Pre-select watchlist category when overlay next opens (set from MobileHome market tabs). */
  homeCategoryTrigger?: { category: string; seq: number };
  /** Highlight (select) an instrument in the watchlist without bypassing the overlay open. */
  watchlistHighlightTrigger?: { symbol: string; seq: number };
  /** When true, MobileHomePage owns the mobile top bar; terminal must not render a second one. */
  mobileHomeOverlayActive?: boolean;
  /** Mirrors `unreadCount` for UI outside the terminal (e.g. Mobile Home header) while terminal stays mounted. */
  onUnreadCountChange?: (count: number) => void;
  /** Push current favorite symbol set to Mobile Home overlay (sibling) for favorite row UI. */
  onHomeFavoriteInstrumentsChange?: (instruments: Set<string>) => void;
  /** Ref receives async toggle handler — same API pattern as FavoriteStarButton (POST/DELETE /api/favorites). */
  homeFavoriteToggleRef?: MutableRefObject<((symbol: string, isFavorite: boolean) => Promise<void>) | null>;
}

function WithdrawalSection({
  language,
  balance,
  withdrawalProfileSection,
  onWithdrawalCompleted,
}: {
  language: Language;
  user: any;
  balance: number;
  withdrawalProfileSection?: 'withdrawal' | 'withdrawal-history';
  onWithdrawalCompleted?: () => void;
}) {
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

  const withdrawalViewFromProfile =
    withdrawalProfileSection === 'withdrawal-history' ? 'history' : 'withdrawal';

  const showWithdrawalForm =
    withdrawalProfileSection === undefined
      ? showForm
      : withdrawalViewFromProfile === 'withdrawal' && showForm;
  const showWithdrawalConfirm =
    withdrawalProfileSection === undefined
      ? pendingConfirmRequestId != null
      : withdrawalViewFromProfile === 'withdrawal' && pendingConfirmRequestId != null;
  const showWithdrawalHistory =
    withdrawalProfileSection === undefined
      ? true
      : withdrawalViewFromProfile === 'history';

  useEffect(() => {
    loadRequests();
    loadAvailableWallets();
  }, []);

  useEffect(() => {
    if (withdrawalProfileSection === 'withdrawal') {
      setShowForm(true);
    }
  }, [withdrawalProfileSection]);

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
   
    const limited = digitsOnly.slice(0, 16);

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
      // Combine currency, network and address for payment_details (crypto — omit payer name)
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
          void loadRequests();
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
          window.dispatchEvent(new CustomEvent('reloadNotifications'));
          if (data.new_balance !== undefined) {
            window.dispatchEvent(new CustomEvent('updateBalance', { detail: { balance: data.new_balance } }));
            setTimeout(() => window.dispatchEvent(new CustomEvent('reloadBalance')), 100);
          } else {
            setTimeout(() => window.dispatchEvent(new CustomEvent('reloadBalance')), 100);
          }
          await loadRequests();
          onWithdrawalCompleted?.();
        }
      } else {
        // Surface detailed API error when present
        const errorMessage = data.error || t.wdUnknownError || 'Unknown error';
        if (import.meta.env.DEV) console.error('Withdrawal request error:', errorMessage);
        
        // toast.warning for account blocks; toast.error otherwise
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
        window.dispatchEvent(new CustomEvent('reloadNotifications'));
        if (data.new_balance !== undefined) {
          window.dispatchEvent(new CustomEvent('updateBalance', { detail: { balance: data.new_balance } }));
          setTimeout(() => window.dispatchEvent(new CustomEvent('reloadBalance')), 100);
        }
        await loadRequests();
        onWithdrawalCompleted?.();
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
    <div className="tt-wd-root">
      {/* Form */}
      {showWithdrawalForm && (
        <div className="tt-wd-form-card">
          <div className="tt-wd-form-header">
            <div className="tt-profile-info-card-icon-wrap tt-profile-info-card-icon-wrap--blue">
              <ArrowUpRight className="tt-profile-info-card-icon--blue" aria-hidden />
            </div>
            <h3 className="tt-wd-form-title">{t.wdTitle || 'Withdrawal request'}</h3>
          </div>

          <form onSubmit={handleSubmit} className="tt-wd-form">
            <div>
              <label className="tt-wd-label">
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
                className="tt-wd-input"
                required
              />
              <p className="tt-wd-hint">
                {t.wdAvailableHint || 'Available for withdrawal:'} <span className="font-semibold">${(balance || 0).toFixed(2)}</span>
              </p>
            </div>

            <div>
              <label className="tt-wd-label">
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
                className="tt-wd-input"
              >
                <option value="crypto">{t.wdMethodCrypto || 'Cryptocurrency'}</option>
                <option value="card">{t.wdMethodCard || 'Bank card'}</option>
              </select>
            </div>

            {paymentMethod === 'crypto' ? (
              <>
                <div>
                  <label className="tt-wd-label">
                    {t.wdMethodCrypto || 'Cryptocurrency'}
                  </label>
                  {loadingWallets ? (
                    <div className="tt-wd-loading-sm">
                      <div className="tt-wd-spinner-sm"></div>
                    </div>
                  ) : (
                    <select
                      value={cryptoCurrency}
                      onChange={(e) => setCryptoCurrency(e.target.value)}
                      className="tt-wd-input"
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
                    <p className="tt-wd-hint">
                      {t.wdNoCrypto || 'No cryptocurrencies available for withdrawal'}
                    </p>
                  )}
                </div>
                <div>
                  <label className="tt-wd-label">
                    {t.wdNetworkLabel || 'Network'}
                  </label>
                  <select
                    value={cryptoNetwork}
                    onChange={(e) => setCryptoNetwork(e.target.value)}
                    className="tt-wd-input"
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
                  <label className="tt-wd-label">
                    {t.wdWalletLabel || 'Wallet address'}
                  </label>
                  <input
                    type="text"
                    value={cryptoAddress}
                    onChange={(e) => setCryptoAddress(e.target.value)}
                    placeholder={t.wdWalletPlaceholder || 'Enter wallet address'}
                    className="tt-wd-input--mono"
                    required
                  />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="tt-wd-label">
                    {t.wdCardLabel || 'Card number'}
                  </label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    placeholder="0000 0000 0000 0000"
                    maxLength={19}
                    className="tt-wd-input--card"
                    required
                  />
                </div>
                <div>
                  <label className="tt-wd-label">
                    {t.wdRecipientLabel || 'Recipient name (Latin letters)'}
                  </label>
                  <input
                    type="text"
                    value={recipientName}
                    onChange={handleRecipientNameChange}
                    placeholder="Ivan Petrov"
                    className="tt-wd-input"
                    required
                  />
                  <p className="tt-wd-hint">
                    {t.wdRecipientHint || 'Latin letters, spaces and hyphens only'}
                  </p>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="tt-panel-accent-cta tt-wd-btn-submit"
            >
              {loading ? (t.wdSubmitting || 'Submitting...') : (t.wdSubmit || 'Create request')}
            </button>
          </form>
        </div>
      )}

      {/* Withdrawal confirm — email OTP */}
      {showWithdrawalConfirm && (
        <div className="tt-wd-confirm-card">
          <h3 className="tt-wd-confirm-title">{t.wdConfirmTitle || 'Withdrawal confirmation'}</h3>
          <p className="tt-wd-confirm-hint">
            {t.wdConfirmHint || 'A code has been sent to your email. Enter it within 15 minutes.'}
          </p>
          <div className="tt-wd-confirm-row">
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={emailConfirmCode}
              onChange={(e) => setEmailConfirmCode(e.target.value.replace(/\D/g, ''))}
              placeholder={t.wdCodePlaceholder || 'Code from email (6 digits)'}
              className="tt-wd-code-input"
            />
            <button
              type="button"
              onClick={handleConfirmWithdrawalCode}
              disabled={confirmingCode || emailConfirmCode.trim().length < 6}
              className="tt-panel-accent-cta tt-wd-btn-confirm"
            >
              {confirmingCode ? (t.wdVerifying || 'Verifying...') : (t.wdVerify || 'Confirm')}
            </button>
            <button
              type="button"
              onClick={() => { setPendingConfirmRequestId(null); setEmailConfirmCode(''); }}
              className="tt-wd-btn-cancel-link"
            >
              {t.wdCancel || 'Cancel'}
            </button>
          </div>
        </div>
      )}

      {/* Requests List */}
      {showWithdrawalHistory && (
      <div className="tt-wd-history-card">
        <div className="tt-wd-history-header">
          <h3 className="tt-wd-history-title">{t.wdHistory || 'Request history'}</h3>
          {!showForm && withdrawalProfileSection !== 'withdrawal-history' && (
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="tt-wd-btn-new"
            >
              {t.wdNewRequest || '+ New request'}
            </button>
          )}
        </div>

        {loadingRequests ? (
          <div className="tt-wd-loading-lg">
            <div className="tt-wd-spinner-lg"></div>
          </div>
        ) : requests.length === 0 ? (
          <div className="tt-wd-empty">
            <ArrowUpRight className="tt-wd-empty-icon" aria-hidden />
            <p>{t.wdNoRequests || 'No withdrawal requests'}</p>
          </div>
        ) : (
          <div className="tt-wd-list">
            {requests.map((request) => {
              const paymentDisplay = parseWithdrawalDisplayDetails(
                request.payment_details,
                request.payment_method,
              );
              const createdAt = parsePortfolioOrderDate(request.created_at);
              const processedAt = parsePortfolioOrderDate(request.processed_at);
              const createdAtLabel = createdAt ? formatWithdrawalHistoryAt(createdAt) : '-';
              const processedAtLabel = processedAt ? formatWithdrawalHistoryAt(processedAt) : null;
              const showMethodLine =
                paymentDisplay.kind === 'raw' ||
                request.payment_method === 'bank' ||
                (request.payment_method !== 'crypto' && request.payment_method !== 'card');

              return (
              <div
                key={request.id}
                className="tt-wd-item"
              >
                <div className="tt-wd-item-top">
                  <div className="w-full">
                    <div className="tt-wd-item-amount-row">
                      <span className="tt-wd-item-amount">
                        ${request.amount.toFixed(2)} {request.currency}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold ${getStatusColor(request.status)}`}>
                        {getStatusText(request.status)}
                      </span>
                    </div>
                    {showMethodLine ? (
                      <p className="tt-wd-item-method">
                        {t.wdMethod || 'Method'}: {request.payment_method === 'bank' ? (t.wdMethodBank || 'Bank transfer') :
                                 request.payment_method === 'crypto' ? (t.wdMethodCrypto || 'Cryptocurrency') :
                                 request.payment_method === 'card' ? (t.wdMethodCard || 'Bank card') : request.payment_method}
                      </p>
                    ) : null}
                  </div>
                  {(request.status === 'pending' || request.status === 'email_pending') && (
                    <button
                      type="button"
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
                      className="tt-wd-btn-cancel-item"
                    >
                      {t.wdCancelRequest || 'Cancel'}
                    </button>
                  )}
                </div>
                <div className="tt-wd-item-footer">
                  {paymentDisplay.kind === 'raw' && !paymentDisplay.value ? null : paymentDisplay.kind === 'crypto' ? (
                        <div className="tt-deposit-history-meta">
                          <div className="tt-deposit-history-meta-label">{paymentDisplay.label}</div>
                          <code className="tt-deposit-history-meta-code">{paymentDisplay.value}</code>
                        </div>
                      ) : paymentDisplay.kind === 'card' ? (
                        <div className="tt-deposit-history-meta">
                          <div className="tt-deposit-history-meta-label">{paymentDisplay.label}</div>
                          <code className="tt-deposit-history-meta-code">{paymentDisplay.value}</code>
                          {paymentDisplay.secondary ? (
                            <code className="tt-deposit-history-meta-code tt-wd-history-meta-secondary">{paymentDisplay.secondary}</code>
                          ) : null}
                        </div>
                      ) : (
                      <div className="tt-deposit-history-meta">
                        <div className="tt-deposit-history-meta-label">{t.wdDetails || 'Details'}</div>
                        <code className="tt-deposit-history-meta-code">{paymentDisplay.value}</code>
                      </div>
                    )}
                  {request.admin_notes && (
                    <p className="tt-wd-item-admin-notes">
                      <strong>{t.wdAdminNotes || 'Admin notes'}:</strong> {request.admin_notes}
                    </p>
                  )}
                  <p className="tt-wd-item-date">
                    {createdAtLabel}
                    {processedAtLabel ? ` • ${processedAtLabel}` : ''}
                  </p>
                </div>
              </div>
              );
            })}
          </div>
        )}
      </div>
      )}
      {createPortal(
        <ConfirmDialog
          open={!!wdConfirmDialog}
          title={wdConfirmDialog?.title || ''}
          message={wdConfirmDialog?.message || ''}
          danger={wdConfirmDialog?.danger}
          confirmLabel={t.confirm || 'Confirm'}
          cancelLabel={t.cancel || 'Cancel'}
          onConfirm={() => wdConfirmDialog?.onConfirm()}
          onCancel={() => setWdConfirmDialog(null)}
        />,
        document.body
      )}
    </div>
  );
}


// Deposit UI lives in ./trading/DepositPanel

function ProfileInfoCards({
  username,
  email,
  t,
}: {
  username: string;
  email?: string;
  t: TradingTranslations;
}) {
  return (
    <>
      <div className="tt-profile-info-card">
        <div className="tt-profile-info-card-row">
          <div className="tt-profile-info-card-icon-wrap tt-profile-info-card-icon-wrap--blue">
            <User className="tt-profile-info-card-icon--blue" />
          </div>
          <div className="tt-profile-info-card-body">
            <p className="tt-profile-info-card-label">
              {t.profile?.username || 'Username'}
            </p>
            <p className="tt-profile-info-card-value">{username}</p>
          </div>
        </div>
      </div>

      {email && (
        <div className="tt-profile-info-card">
          <div className="tt-profile-info-card-row">
            <div className="tt-profile-info-card-icon-wrap tt-profile-info-card-icon-wrap--indigo">
              <Mail className="tt-profile-info-card-icon--indigo" />
            </div>
            <div className="tt-profile-info-card-body">
              <p className="tt-profile-info-card-label">
                {t.profile?.email || 'Email'}
              </p>
              <p className="tt-profile-info-card-value">{email}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function ReferralCard({
  referralCode,
  referralProgramEnabled,
  t,
}: {
  referralCode?: string | null;
  referralProgramEnabled?: boolean;
  t: TradingTranslations;
}) {
  if (!referralProgramEnabled || referralCode == null || referralCode === '') return null;
  return (
    <div className="tt-profile-referral-card flex flex-col gap-2">
      <div className="flex items-center space-x-2 mb-2">
        <div className="tt-profile-info-card-icon-wrap tt-profile-info-card-icon-wrap--accent-emerald flex-shrink-0">
          <Users className="tt-profile-info-card-icon--accent-emerald" aria-hidden />
        </div>
        <p className="tt-profile-section-heading mb-0">
          {t.referralYourCode || 'Your referral code'}
        </p>
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-sm font-mono font-bold text-gray-900 dark:text-gray-100 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">{referralCode}</span>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(referralCode || '');
            toast.success(t.referralCopied || 'Referral code copied!');
          }}
          className="flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-white bg-emerald-500 hover:bg-emerald-600 rounded-lg"
        >
          <Copy className="w-3.5 h-3.5" />
          {t.referralYourCode || 'Copy code'}
        </button>
      </div>
      <div className="pt-1 border-t border-gray-200 dark:border-gray-600">
        <p className="tt-profile-section-heading mb-1">
          {t.referralYourLink || 'Your referral link'}
        </p>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[12px] leading-snug font-mono text-gray-700 dark:text-gray-300 truncate flex-1 min-w-0">
            {typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname || '/'}?ref=${referralCode}` : `?ref=${referralCode}`}
          </span>
          <button
            type="button"
            onClick={() => {
              const link = typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname || '/'}?ref=${referralCode}` : `?ref=${referralCode}`;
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
  );
}

type AddressVerificationUiStatus = 'empty' | 'pending' | 'approved' | 'rejected';

type AddressVerificationUserSlice = {
  address_verified_at?: string | null;
  address_verification_notes?: string | null;
};

function ProfileAddressVerificationCard({
  status,
  user,
  t,
  language = 'en',
  onGoToAddressForm,
}: {
  status: AddressVerificationUiStatus;
  user?: AddressVerificationUserSlice | null;
  t: TradingTranslations;
  language?: string;
  onGoToAddressForm?: () => void;
}) {
  const isEmpty = status === 'empty';
  const isPending = status === 'pending';
  const isApproved = status === 'approved';
  const isRejected = status === 'rejected';
  const rejectionNotes = user?.address_verification_notes?.trim();

  const statusClass = isApproved
    ? 'tt-profile-id-status--approved'
    : isRejected
      ? 'tt-profile-id-status--rejected'
      : isPending
        ? 'tt-profile-id-status--pending'
        : 'tt-profile-id-status--action';

  const addAddressCtaLabel = t.addressVerificationAddAddressCta || 'Add address';
  const editAddressCtaLabel = t.addressVerificationUploadAgainCta || 'Edit address';

  return (
    <div className={cn('tt-profile-id-card', 'tt-profile-address-verification-card')}>
      <div className="tt-profile-id-header">
        <div className="tt-profile-id-icon-wrap tt-profile-info-card-icon-wrap--accent-blue">
          <Home className="tt-profile-info-card-icon--accent-blue" aria-hidden />
        </div>
        <div className="tt-profile-id-heading">
          <p className="tt-profile-id-label">{t.addressVerificationTitle || 'Address verification'}</p>
          <p className={cn('tt-profile-id-status', statusClass)}>
            {isEmpty ? (
              t.addressVerificationSubtitleEmpty || 'Verify your residential address'
            ) : isPending ? (
              `⏳ ${t.addressVerificationPendingStatus || 'Under review'}`
            ) : isApproved ? (
              `✅ ${t.addressVerificationApprovedStatus || 'Address verified'}`
            ) : (
              `❌ ${t.addressVerificationRejectedStatus || 'Declined'}`
            )}
          </p>
          {isApproved &&
          user?.address_verified_at &&
          !Number.isNaN(new Date(user.address_verified_at).getTime()) ? (
            <p className="tt-profile-id-copy">
              {t.addressVerifiedAt || 'Verified'}:{' '}
              {new Date(user.address_verified_at).toLocaleDateString(
                language === 'ru'
                  ? 'ru-RU'
                  : language === 'es'
                    ? 'es-ES'
                    : language === 'pl'
                      ? 'pl-PL'
                      : 'en-US',
              )}
            </p>
          ) : null}
        </div>
      </div>

      {isEmpty ? (
        <button
          type="button"
          className="btn-base tt-profile-address-cta tt-profile-address-cta--neutral"
          onClick={onGoToAddressForm}
        >
          {addAddressCtaLabel}
        </button>
      ) : null}
      {isPending ? (
        <p className="tt-profile-id-copy">{t.addressVerificationPendingHint}</p>
      ) : null}
      {isRejected ? (
        <>
          {rejectionNotes ? (
            <p className="tt-profile-id-copy">{rejectionNotes}</p>
          ) : (
            <p className="tt-profile-id-copy">{t.addressVerificationRejectedHint}</p>
          )}
          <button
            type="button"
            className="btn-base tt-profile-address-cta tt-profile-address-cta--rejected"
            onClick={onGoToAddressForm}
          >
            {editAddressCtaLabel}
          </button>
        </>
      ) : null}
    </div>
  );
}

type ReferralProgramUserSlice = {
  referral_program_enabled?: boolean;
  referral_code?: string | null;
  referral_count?: number;
  referral_earnings?: number;
};

type PersonalInfoUserSlice = {
  phone?: string | null;
  city?: string | null;
  country?: string | null;
  citizenship?: string | null;
  street?: string | null;
  building?: string | null;
  apartment?: string | null;
};


function isProfilePhoneValid(raw: string): boolean {
  const value = raw.trim();
  if (value === '') return true;
  if (value.length > 20) return false;
  if (!/^[\d\s+()-]*$/.test(value)) return false;
  const digitCount = (value.match(/\d/g) ?? []).length;
  return digitCount >= 6 && digitCount <= 20;
}

function isProfileUsernameValid(raw: string): boolean {
  const value = raw.trim();
  if (value.length < 2 || value.length > 32) return false;
  return /^[a-zA-Z0-9_.-]+$/.test(value);
}

function isProfileEmailValid(raw: string): boolean {
  const value = raw.trim();
  if (value === '' || value.length > 254 || /\s/.test(value)) return false;
  if ((value.match(/@/g) ?? []).length !== 1) return false;
  const [local, domain] = value.split('@');
  if (!local || !domain || !domain.includes('.')) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isWrongCurrentPasswordApiMessage(message: string): boolean {
  const err = message.toLowerCase();
  return (
    err.includes('current') ||
    err.includes('incorrect') ||
    err.includes('wrong') ||
    err.includes('invalid') ||
    err.includes('неверн') ||
    err.includes('неправильн') ||
    err.includes('текущ')
  );
}

function isReferralProgramActive(
  effectiveUser?: ReferralProgramUserSlice | null,
): boolean {
  return Boolean(
    effectiveUser?.referral_program_enabled &&
      effectiveUser.referral_code != null &&
      effectiveUser.referral_code !== '',
  );
}


function ReferralProgramPanelCard({
  effectiveUser,
  t,
}: {
  effectiveUser?: ReferralProgramUserSlice | null;
  t: TradingTranslations;
}) {
  return isReferralProgramActive(effectiveUser) ? (
    <ReferralCard
      referralCode={effectiveUser!.referral_code}
      referralProgramEnabled={effectiveUser!.referral_program_enabled}
      t={t}
    />
  ) : (
    <div className="tt-profile-referral-card flex flex-col items-center justify-center py-10 text-center">
      <div className="tt-profile-info-card-icon-wrap tt-profile-info-card-icon-wrap--accent-emerald mb-3 shrink-0">
        <Users className="tt-profile-info-card-icon--accent-emerald" aria-hidden />
      </div>
      <p className="tt-profile-row-title">
        {t.profile?.referralUnavailableTitle ?? 'Referral program is not available yet'}
      </p>
      <p className="tt-profile-text-secondary mt-1">
        {t.profile?.referralUnavailableHint ??
          'Invite friends and earn rewards once the program is enabled'}
      </p>
    </div>
  );
}

function ReferralProgramSectionBody({
  effectiveUser,
  t,
}: {
  effectiveUser?: ReferralProgramUserSlice | null;
  t: TradingTranslations;
}) {
  return (
    <>
      <ReferralProgramPanelCard effectiveUser={effectiveUser} t={t} />
      {isReferralProgramActive(effectiveUser) && (
        <ReferralProgramStatsGrid effectiveUser={effectiveUser} t={t} />
      )}
    </>
  );
}

function ReferralProgramStatsGrid({
  effectiveUser,
  t,
}: {
  effectiveUser?: ReferralProgramUserSlice | null;
  t: TradingTranslations;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-black/[0.04] dark:border-white/[0.06]">
      <div className="tt-sub-card p-3">
        <p className="tt-profile-section-heading">
          {t.referralTotalRefs || 'Referrals'}
        </p>
        <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
          {effectiveUser?.referral_count ?? 0}
        </p>
      </div>
      <div className="tt-sub-card p-3">
        <p className="tt-profile-section-heading">
          {t.referralTotalEarned || 'Earned'}
        </p>
        <p className="text-lg font-bold text-green-600 dark:text-green-400">
          ${Number(effectiveUser?.referral_earnings ?? 0).toFixed(2)}
        </p>
      </div>
    </div>
  );
}

function TerminalSidebarRailTooltip({
  label,
  children,
}: Readonly<{
  label: string;
  children: ReactElement;
}>) {
  return (
    <TooltipRoot>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="right" sideOffset={8}>
        {label}
      </TooltipContent>
    </TooltipRoot>
  );
}

function ThemeToggleCard({
  isDarkMode,
  onToggle,
  t,
  sidebarRail,
}: {
  isDarkMode: boolean;
  onToggle: () => void;
  t: TradingTranslations;
  sidebarRail?: boolean;
}) {
  if (sidebarRail) {
    const themeTooltip = `${isDarkMode ? t.themeDark || 'Dark' : t.themeLight || 'Light'} — ${t.themeLabel || 'Theme'}`;
    return (
      <>
        <div className="w-8 border-t border-gray-200 dark:border-white/10" aria-hidden />
        <TerminalSidebarRailTooltip label={themeTooltip}>
          <button
            type="button"
            onClick={onToggle}
            className={`tt-theme-switch ${isDarkMode ? 'tt-theme-switch--active' : ''}`}
            aria-pressed={isDarkMode}
            aria-label={t.themeLabel || 'Theme'}
          >
            <span className="tt-theme-switch-thumb" />
          </button>
        </TerminalSidebarRailTooltip>
      </>
    );
  }

  return (
    <div className="tt-profile-card tt-profile-card--theme">
      <div className="tt-profile-card-theme-row flex min-h-[48px] items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
        
          <div className="tt-profile-info-card-icon-wrap tt-profile-info-card-icon-wrap--accent-blue shrink-0">
            {isDarkMode ? (
              <Moon className="tt-profile-info-card-icon--accent-blue" aria-hidden />
            ) : (
              <Sun className="tt-profile-info-card-icon--accent-blue" aria-hidden />
            )}
          </div>

          <div className="min-w-0 leading-tight">
            <h3 className="tt-profile-label">{t.themeLabel || 'Theme'}</h3>
            <p className="tt-profile-sub">
              {isDarkMode ? (t.themeDark || 'Dark') : (t.themeLight || 'Light')}
            </p>
          </div>
        </div>

        <button
          onClick={onToggle}
          className={`tt-theme-switch ${isDarkMode ? 'tt-theme-switch--active' : ''}`}
          aria-pressed={isDarkMode}
          type="button"
        >
          <span className="tt-theme-switch-thumb" />
        </button>
      </div>
    </div>
  );
}

const PROFILE_LANGUAGE_OPTIONS: Array<{
  code: Language;
  name: string;
  flag: string;
}> = [
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'pl', name: 'Polski', flag: '🇵🇱' },
];

function LanguageSelectorCard({
  language,
  onSelect,
  t,
}: {
  language: Language;
  onSelect: (code: Language) => void;
  t: TradingTranslations;
}) {
  return (
    <div className="tt-profile-language-card">
      <div className="tt-profile-language-header">
        <div className="tt-profile-language-icon-box tt-profile-info-card-icon-wrap--accent-cyan">
          <Globe className="tt-profile-info-card-icon--accent-cyan" aria-hidden />
        </div>

        <div>
          <h3 className="tt-profile-language-title">
            {t.languageLabel || 'Language'}
          </h3>
          <p className="tt-profile-language-sub">
            {t.languageOf || 'Interface'}
          </p>
        </div>
      </div>

      <label htmlFor="profile-language-select" className="sr-only">
        {t.languageLabel || 'Language'}
      </label>
      <select
        id="profile-language-select"
        value={language}
        onChange={(e) => onSelect(e.target.value as Language)}
        className="h-12 w-full cursor-pointer appearance-none rounded-lg border border-gray-200 bg-white/[0.04] px-3 pr-10 text-sm text-gray-900 shadow-sm backdrop-blur-xl transition-[box-shadow,background-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 dark:border-white/[0.06] dark:bg-white/[0.03] dark:text-gray-100 dark:focus-visible:ring-primary-outline/50"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'right 0.65rem center',
          backgroundSize: '1.15rem',
        }}
      >
        {PROFILE_LANGUAGE_OPTIONS.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {`${lang.flag}\u2003${lang.name}`}
          </option>
        ))}
      </select>
    </div>
  );
}

function ChartLoadingOverlay({ t }: { t: TradingTranslations }) {
  return (
    <div className="tt-chart-loading">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary dark:border-primary-outline mx-auto mb-4"></div>
        <p className="text-gray-600 dark:text-gray-300">{t.loadingChart || 'Loading chart...'}</p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">{t.loadingChartHint || 'This may take a few moments'}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 text-sm bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-300 dark:hover:bg-gray-600"
        >
          {t.reloadIfStuck || 'Reload if stuck'}
        </button>
      </div>
    </div>
  );
}

function ProfileAvatarImage({
  src,
  onDecoded,
  onClick,
}: {
  src: string;
  onDecoded: () => void;
  onClick: () => void;
}) {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(false);
  }, [src]);

  const handleDone = () => {
    setIsLoaded(true);
    onDecoded();
  };

  return (
    <img
      src={src}
      alt=""
      className={cn(
        'tt-avatar transition-opacity duration-200',
        isLoaded ? 'opacity-100' : 'opacity-0',
      )}
      onLoad={handleDone}
      onError={handleDone}
      onClick={onClick}
    />
  );
}

function UnreadCornerBadge({
  count,
  kind,
}: {
  count: number;
  kind: 'notifications' | 'chat';
}) {
  if (count <= 0) return null;
  const ariaLabel =
    kind === 'notifications'
      ? count > 99
        ? '99+ unread notifications'
        : `${count} unread notifications`
      : count > 99
        ? '99+ unread messages'
        : `${count} unread messages`;
  return (
    <span className="tt-unread-badge" aria-label={ariaLabel}>
      {count > 99 ? '99+' : count}
    </span>
  );
}


type ProfileMenuItem = {
  id: string;
  label: string;
  tab: 'profile' | 'deposit' | 'withdrawal' | 'settings' | 'support';
  icon?: LucideIcon;
};
type ProfileMenuGroup = { id: string; label: string; items: ProfileMenuItem[] };

function getProfileMenuGroups(t: Record<string, any>): ProfileMenuGroup[] {
  return [
    {
      id: 'account',
      label: t?.menuGroupAccount || 'Account',
      items: [
        { id: 'my-account', label: t?.menuMyAccount || 'My Account', tab: 'profile', icon: User },
        { id: 'verification', label: t?.menuVerification || 'Verification Center', tab: 'profile', icon: ShieldCheck },
        { id: 'settings', label: t?.profile?.profileSettings || 'Settings', tab: 'settings', icon: Settings },
      ],
    },
    {
      id: 'finance',
      label: t?.menuGroupFinance || 'Finance',
      items: [
        { id: 'deposit-new', label: t?.deposit?.depositTitle || 'Deposit', tab: 'deposit', icon: ArrowDownLeft },
        {
          id: 'deposit-history',
          label: t?.deposit?.depositHistorySectionTitle ?? t?.deposit?.depositHistory ?? 'Deposit History',
          tab: 'deposit',
          icon: History,
        },
        {
          id: 'withdrawal',
          label: t?.profile?.withdrawalMenuLabel ?? t?.wdTitle ?? 'Withdrawal',
          tab: 'withdrawal',
          icon: ArrowUpRight,
        },
        {
          id: 'withdrawal-history',
          label: t?.profile?.withdrawalHistorySectionTitle ?? t?.wdHistory ?? 'Withdrawal History',
          tab: 'withdrawal',
          icon: History,
        },
      ],
    },
    {
      id: 'referral',
      label: t?.profile?.referralTab || 'Referral',
      items: [{ id: 'referral', label: t?.profile?.referralTab || 'Referral', tab: 'profile', icon: Users }],
    },
  ];
}

type ProfilePanelSection =
  | 'account'
  | 'verification'
  | 'referral'
  | 'rewards'
  | 'withdrawal'
  | 'withdrawal-history'
  | 'withdrawal-management'
  | 'deposit'
  | 'deposit-history'
  | 'language'
  | 'theme'
  | 'settings'
  | 'support-menu'
  | 'support-chat'
  | 'leverage'
  | null;

function getProfileInnerTitle(
  profileTab: 'profile' | 'deposit' | 'withdrawal' | 'settings' | 'support',
  profileSection: ProfilePanelSection,
  t: TradingTranslations,
): string {
  const p = t.profile;
  if (profileSection === 'support-menu') {
    return p?.supportMenuTitle ?? t.supportChat ?? 'Support';
  }
  if (profileSection === 'support-chat') {
    return p?.supportLiveChat ?? t.supportChat ?? 'Live Chat';
  }
  if (profileSection != null) {
    switch (profileSection) {
      case 'account':
        return t.menuMyAccount ?? 'My Account';
      case 'verification':
        return t.menuVerification ?? 'Verification Center';
      case 'settings':
      case 'language':
        return p?.profileSettings ?? 'Settings';
      case 'theme':
        return p?.menuTheme ?? 'Theme';
      case 'deposit':
        return t.deposit?.depositTitle ?? 'Deposit';
      case 'deposit-history':
        return t.deposit?.depositHistorySectionTitle ?? t.deposit?.depositHistory ?? 'Deposit History';
      case 'withdrawal':
      case 'withdrawal-management':
        return p?.withdrawalMenuLabel ?? t.wdTitle ?? 'Withdrawal';
      case 'withdrawal-history':
        return p?.withdrawalHistorySectionTitle ?? t.wdHistory ?? 'Withdrawal History';
      case 'referral':
        return p?.referralTab ?? 'Referral';
      case 'rewards':
        return p?.rewardsHubTitle ?? 'Rewards Hub';
      case 'leverage':
        return t.leverage ?? 'Leverage';
      default:
        return p?.profileOverviewTitle ?? 'Profile';
    }
  }
  if (profileTab === 'settings') return p?.profileSettings ?? 'Settings';
  if (profileTab === 'support') {
    return p?.supportMenuTitle ?? t.supportChat ?? 'Support';
  }
  if (profileTab === 'deposit') return t.deposit?.depositTitle ?? 'Deposit';
  if (profileTab === 'withdrawal') return p?.withdrawalMenuLabel ?? t.wdTitle ?? 'Withdrawal';
  return p?.profileOverviewTitle ?? 'Profile';
}


function ProfileSupportMenuHub({
  t,
  onLiveChat,
}: {
  t: TradingTranslations;
  onLiveChat: () => void;
}) {
  const p = t.profile;
  const rows: Array<{
    id: string;
    label: string;
    icon: LucideIcon;
    ariaLabel: string;
    onClick: () => void;
  }> = [
    {
      id: 'contact',
      label: p?.supportContactUs ?? 'Contact Us',
      icon: Phone,
      ariaLabel: p?.supportContactUs ?? 'Contact Us',
      onClick: () => navigateToMainSitePath(MAIN_SITE_PATH.contacts),
    },
    {
      id: 'chat',
      label: p?.supportLiveChat ?? 'Live Chat',
      icon: Headphones,
      ariaLabel: p?.supportLiveChat ?? 'Live Chat',
      onClick: onLiveChat,
    },
    ...(FAQ_NAV_ENABLED
      ? [
          {
            id: 'centre',
            label: p?.supportSupportCentre ?? 'Support Centre',
            icon: HelpCircle,
            ariaLabel: p?.supportSupportCentre ?? 'Support Centre',
            onClick: () => navigateToMainSitePath(MAIN_SITE_PATH.faq),
          },
        ]
      : []),
    {
      id: 'legal',
      label: p?.supportLegalDocuments ?? 'Legal Documents',
      icon: FileText,
      ariaLabel: p?.supportLegalDocuments ?? 'Legal Documents',
      onClick: () => navigateToMainSitePath(MAIN_SITE_PATH.licenses),
    },
  ];
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto tt-scrollbar-glass">
      <div className="tt-profile-menu-groups flex flex-col gap-1 py-3 pb-6 max-md:gap-1.5 max-md:py-4 max-md:pb-6">
        {rows.map((row) => {
          const Icon = row.icon;
          return (
            <div key={row.id} className="tt-profile-menu-item-row">
              <button
                type="button"
                className="tt-profile-menu-item"
                onClick={row.onClick}
                aria-label={row.ariaLabel}
              >
                <Icon className="tt-profile-menu-icon" aria-hidden />
                <span className="min-w-0 flex-1 truncate text-left">{row.label}</span>
                <ChevronRight className="tt-profile-menu-chevron" aria-hidden />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ProfilePanelTabs({
  profileTab,
  setProfileTab,
  setProfileSection,
  setIsMenuView,
  t,
  unreadChatCount = 0,
  onLogoutClick,
}: {
  profileTab: 'profile' | 'deposit' | 'withdrawal' | 'settings' | 'support';
  setProfileTab: (tab: 'profile' | 'deposit' | 'withdrawal' | 'settings' | 'support') => void;
  setProfileSection: React.Dispatch<
    React.SetStateAction<
      | 'account'
      | 'verification'
      | 'referral'
      | 'rewards'
      | 'withdrawal'
      | 'withdrawal-history'
      | 'withdrawal-management'
      | 'deposit'
      | 'deposit-history'
      | 'language'
      | 'theme'
      | 'support-menu'
      | 'support-chat'
      | null
    >
  >;
  setIsMenuView: React.Dispatch<React.SetStateAction<boolean>>;
  t: TradingTranslations;
  unreadChatCount?: number;
  onLogoutClick?: () => void;
}) {
  return (
    <div className="tt-profile-tabs">
      <div className="tt-profile-menu border-b border-gray-200 dark:border-gray-700 py-3 max-md:py-4">
        <div className="tt-profile-menu-groups">
        {getProfileMenuGroups(t as Record<string, any>).map((menuGroup) => {
          if (menuGroup.items.length === 0) return null;
          return (
          <div
            key={menuGroup.id}
            className="flex flex-col gap-2 max-md:gap-3"
          >
            <div className="tt-profile-menu-group px-4 tt-profile-section-heading">
              {menuGroup.label}
            </div>
            <div className="flex min-h-0 flex-col gap-1.5">
              {menuGroup.items.map((item) => {
                /* Overview menu only: do not tie --active to profileSection (it stays set after Back). */
                const ItemIcon = item.icon;
                return (
                  <div key={item.id} className="tt-profile-menu-item-row">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileSection(
                          item.tab === 'support'
                            ? 'support-menu'
                            : item.tab === 'settings'
                              ? 'language'
                              : item.tab === 'profile'
                                ? item.id === 'my-account'
                                  ? 'account'
                                  : item.id === 'verification'
                                    ? 'verification'
                                    : item.id === 'referral'
                                      ? 'referral'
                                      : item.id === 'rewards'
                                        ? 'rewards'
                                        : null
                                : item.tab === 'withdrawal'
                                  ? item.id === 'withdrawal-history'
                                    ? 'withdrawal-history'
                                    : 'withdrawal'
                                  : item.tab === 'deposit'
                                    ? item.id === 'deposit-history'
                                      ? 'deposit-history'
                                      : 'deposit'
                                    : null,
                        );

                        setProfileTab(item.tab);
                        setIsMenuView(false);
                      }}
                      className="tt-profile-menu-item"
                    >
                      {ItemIcon ? <ItemIcon className="tt-profile-menu-icon" aria-hidden /> : null}
                      <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
          );
        })}
        </div>

        <div className="tt-profile-menu-extras border-t border-gray-200 pt-3 max-md:pt-4 dark:border-white/10">
          <div className="flex flex-col gap-1.5">
            <div className="tt-profile-menu-item-row">
              <button
                type="button"
                className="tt-profile-menu-item"
                onClick={() => {
                  setProfileSection('theme');
                  setProfileTab('settings');
                  setIsMenuView(false);
                }}
              >
                <SunMoon className="tt-profile-menu-icon" aria-hidden />
                <span className="min-w-0 flex-1 truncate text-left">{t.profile?.menuTheme ?? 'Theme'}</span>
              </button>
            </div>
            {onLogoutClick ? (
              <div className="tt-profile-menu-item-row tt-profile-menu-logout-row">
                <button
                  type="button"
                  className="tt-profile-menu-item tt-profile-menu-item--logout"
                  onClick={onLogoutClick}
                >
                  <LogOut className="tt-profile-menu-icon" aria-hidden />
                  <span className="min-w-0 flex-1 truncate text-left">
                    {t.profile?.logout || 'Log out'}
                  </span>
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Bottom icon tabs temporarily hidden — navigation via PROFILE_MENU_GROUPS sidebar only; restore after migration */}
      <div className="tt-profile-tabs-inner hidden md:hidden">

        {[
          { key: 'profile', icon: User, title: 'Profile', mobileOnly: false },
          { key: 'deposit', icon: Wallet, title: 'Deposit', mobileOnly: false },
          { key: 'withdrawal', icon: ArrowUpRight, title: 'Withdrawal', mobileOnly: false },
          { key: 'settings', icon: Globe, title: 'Settings', mobileOnly: false },
          { key: 'support', icon: Headphones, label: t.supportChatShort || 'Chat', title: t.supportChat || 'Support Chat', mobileOnly: true, badge: unreadChatCount },
        ].map((entry) => {
          const { key, icon: Icon, title, mobileOnly, badge, label } = entry;
          const rotate = 'rotate' in entry ? entry.rotate : false;
          const active = profileTab === key;

          return (
            <button
              key={key}
              title={title}
              onClick={() => setProfileTab(key as any)}
              className={`tt-profile-tab group ${active ? 'is-active' : ''} ${mobileOnly ? 'md:hidden' : ''}`}
            >
              <Icon
                className={`tt-profile-tab-icon ${rotate ? 'is-rotated' : ''}`}
              />
              {badge != null && badge > 0 && (
                <UnreadCornerBadge count={badge} kind="chat" />
              )}
              {label && (
                <span className="tt-profile-tab-label">
                  {label}
                </span>
              )}
            </button>
          );
        })}

      </div>
    </div>
  );
}

/** GET /api/bars last 24h → last 30 closes for initial sparkline priceHistory. */
async function fetchBarsInitialHistory(symbol: string): Promise<number[]> {
  try {
    if (typeof localStorage === 'undefined') return [];
    const token = localStorage.getItem('auth_token');
    if (!token) return [];

    const serverUrl = getServerUrl();
    const nowSec = Math.floor(Date.now() / 1000);
    const fromSec = nowSec - 24 * 60 * 60;
    const params = new URLSearchParams({
      symbol,
      resolution: '5',
      from_time: String(fromSec),
      to_time: String(nowSec),
    });
    const base = serverUrl ? `${serverUrl}/api/bars` : '/api/bars';
    const res = await fetch(`${base}?${params.toString()}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });
    if (!res.ok) return [];

    const data = (await res.json()) as { s?: string; c?: unknown[] };
    if (data?.s !== 'ok' || !Array.isArray(data.c)) return [];

    const closes = data.c.map((x) => Number(x)).filter((n) => !Number.isNaN(n));
    return closes.slice(-30);
  } catch {
    return [];
  }
}

/** Portfolio trades table — one open-position row (presentation only; no hooks). */
interface PortfolioOpenOrderRowProps {
  order: any;
  formattedDate: string;
  orderPrice: number;
  effectivePrice: number;
  isSellOrder: boolean;
  orderChangePercent: number;
  orderChangePercentStr: string;
  displayPl: number;
  instCategory: string | undefined;
  leverageEnabled: boolean;
  formatPrice: (value: number, category?: string | undefined) => string;
  formatPL: (pl: number) => string;
  directionLabelSell: string;
  directionLabelBought: string;
  shareTradeTitle: string;
  editSlTpTitle: string | undefined;
  sellButtonLabel: string;
  onShareClick: (e: MouseEvent<HTMLButtonElement>) => void;
  onEditSlTpClick: (e: MouseEvent<HTMLButtonElement>) => void;
  onSellClick: (e: MouseEvent<HTMLButtonElement>) => void;
}

function PortfolioOpenOrderRow({
  order,
  formattedDate,
  orderPrice,
  effectivePrice,
  isSellOrder,
  orderChangePercent,
  orderChangePercentStr,
  displayPl,
  instCategory,
  leverageEnabled,
  formatPrice,
  formatPL,
  directionLabelSell,
  directionLabelBought,
  shareTradeTitle,
  editSlTpTitle,
  sellButtonLabel,
  onShareClick,
  onEditSlTpClick,
  onSellClick,
}: PortfolioOpenOrderRowProps) {
  return (
    <tr className="tt-portfolio-tr">
      <td className="tt-portfolio-td">
        <button className="tt-portfolio-qty-badge" type="button">
          +{formatQuantityDisplay(order.quantity)}
        </button>
      </td>
      {leverageEnabled && <td className="tt-portfolio-td-muted">{(order.leverage ?? 1)}x</td>}
      <td className="tt-portfolio-td-muted">{isSellOrder ? directionLabelSell : directionLabelBought}</td>
      <td className="tt-portfolio-td-date">{formattedDate}</td>
      <td className="tt-portfolio-td-muted">${formatPrice(orderPrice, instCategory)}</td>
      <td className="tt-portfolio-td-muted">${formatPrice(effectivePrice, instCategory)}</td>
      <td className={orderChangePercent === 0 ? 'tt-portfolio-chg-zero' : orderChangePercent > 0 ? 'tt-portfolio-chg-pos' : 'tt-portfolio-chg-neg'}>
        {orderChangePercentStr}
      </td>
      <td className={displayPl >= 0 ? 'tt-portfolio-pl-cell-pos' : 'tt-portfolio-pl-cell-neg'}>
        {formatPL(displayPl)}
      </td>
      <td className="tt-portfolio-td-xs">
        {order.stop_loss != null ? `$${formatPrice(Number(order.stop_loss), instCategory)}` : '-'}
      </td>
      <td className="tt-portfolio-td-xs">
        {order.take_profit != null ? `$${formatPrice(Number(order.take_profit), instCategory)}` : '-'}
      </td>
      <td className="tt-portfolio-actions-cell">
        <div className="tt-portfolio-actions-row">
          <button
            type="button"
            onClick={onShareClick}
            className="tt-portfolio-icon-btn-share"
            title={shareTradeTitle}
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onEditSlTpClick}
            className="tt-portfolio-icon-btn-edit"
            title={editSlTpTitle}
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onSellClick}
            className="tt-portfolio-sell-row-btn"
          >
            {sellButtonLabel}
          </button>
        </div>
      </td>
    </tr>
  );
}

/** Portfolio trades tab — mobile open-position card (presentation; row props + symbol nav; metric labels from same translations as thead). */
type PortfolioMobileTradeCardProps = PortfolioOpenOrderRowProps & {
  onSymbolClick: (e: MouseEvent<HTMLButtonElement>) => void;
  language: Language;
};

function PortfolioMobileTradeCard({
  order,
  orderPrice,
  effectivePrice,
  isSellOrder,
  orderChangePercent,
  orderChangePercentStr,
  displayPl,
  instCategory,
  leverageEnabled,
  formatPrice,
  formatPL,
  directionLabelSell,
  directionLabelBought,
  shareTradeTitle,
  editSlTpTitle,
  sellButtonLabel,
  onShareClick,
  onEditSlTpClick,
  onSellClick,
  onSymbolClick,
  language,
}: PortfolioMobileTradeCardProps) {
  const tCard = translations[language]?.trading || translations['en'].trading;
  const openPriceLabel = tCard.tableHeaders.openPrice;
  const currentPriceLabel = tCard.tableHeaders.currentPrice;
  const leverageLabel = tCard.tableHeaders.leverage || 'Leverage';
  const qtyStr = formatQuantityDisplay(order.quantity);
  const pctClass =
    orderChangePercent === 0
      ? 'tt-portfolio-chg-zero'
      : orderChangePercent > 0
        ? 'tt-portfolio-chg-pos'
        : 'tt-portfolio-chg-neg';

  return (
    <div className="tt-portfolio-mobile-card">
      <div className="tt-portfolio-mobile-card-header">
        <div className="tt-portfolio-mobile-card-header-top">
          <button type="button" onClick={onSymbolClick} className="tt-portfolio-mobile-card-symbol">
            {order.instrument_symbol}
          </button>
          <div className="tt-portfolio-mobile-card-badges">
            <span className="tt-portfolio-mobile-card-dir-badge">{isSellOrder ? directionLabelSell : directionLabelBought}</span>
            <span className="tt-portfolio-qty-badge">+{qtyStr}</span>
          </div>
        </div>
      </div>

      <div className="tt-portfolio-mobile-card-body">
        <div className="tt-portfolio-mobile-card-hero">
          <span
            className={cn(
              'tt-portfolio-mobile-card-pl',
              displayPl >= 0 ? 'tt-portfolio-pl-inline-pos' : 'tt-portfolio-pl-inline-neg',
            )}
          >
            {formatPL(displayPl)}
          </span>
          <span className={cn('tt-portfolio-mobile-card-pct', pctClass)}>{orderChangePercentStr}</span>
        </div>

        <div className="tt-portfolio-mobile-card-metrics">
          <div className="tt-portfolio-mobile-card-metric-row">
            <span className="tt-portfolio-muted-k">{openPriceLabel}</span>
            <span className="tt-portfolio-mobile-card-metric-val">${formatPrice(orderPrice, instCategory)}</span>
          </div>
          <div className="tt-portfolio-mobile-card-metric-row">
            <span className="tt-portfolio-muted-k">{currentPriceLabel}</span>
            <span className="tt-portfolio-mobile-card-metric-val">${formatPrice(effectivePrice, instCategory)}</span>
          </div>
          {leverageEnabled && (
            <div className="tt-portfolio-mobile-card-metric-row">
              <span className="tt-portfolio-muted-k">{leverageLabel}</span>
              <span className="tt-portfolio-mobile-card-metric-val">{(order.leverage ?? 1)}x</span>
            </div>
          )}
        </div>
      </div>

      <div className="tt-portfolio-mobile-card-footer">
        <div className="tt-portfolio-mobile-card-footer-actions">
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" onClick={onShareClick} className="tt-portfolio-icon-btn-share" title={shareTradeTitle}>
              <Share2 className="w-3.5 h-3.5" />
            </button>
            <button type="button" onClick={onEditSlTpClick} className="tt-portfolio-icon-btn-edit" title={editSlTpTitle}>
              <Pencil className="w-3.5 h-3.5" />
            </button>
          </div>
          <button type="button" onClick={onSellClick} className="tt-portfolio-sell-row-btn shrink-0">
            {sellButtonLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

type IdVerificationBannerChipProps = {
  bannerPrimary: string;
  daysLeft: number;
  daysLeftLabel: string;
  onOpen: () => void;
  onDismissMobileClick: (e: MouseEvent<HTMLSpanElement>) => void;
  onDismissMobileKeyDown: (e: ReactKeyboardEvent<HTMLSpanElement>) => void;
  disabled?: boolean;
};

/** Memoized so instrument price / header churn does not remount the chevron (avoids transform micro-jitter). */
const IdVerificationBannerChip = memo(function IdVerificationBannerChip({
  bannerPrimary,
  daysLeft,
  daysLeftLabel,
  onOpen,
  onDismissMobileClick,
  onDismissMobileKeyDown,
  disabled = false,
}: IdVerificationBannerChipProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onOpen}
      className="tt-verification-banner-chip group relative flex w-full items-center gap-2 rounded-xl border border-borderSubtle bg-white/75 py-1.5 pl-2.5 pr-2.5 shadow-xs backdrop-blur-sm transition-colors duration-200 dark:border-white/[0.08] dark:bg-white/[0.04] dark:shadow-none hover:bg-white/90 dark:hover:bg-white/[0.07]"
    >
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-borderSubtle bg-base dark:border-white/[0.07] dark:bg-white/[0.05]">
        <ShieldCheck className="h-4 w-4 text-primary dark:text-primary-outline" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col items-start">
        <span className="whitespace-nowrap text-[11px] font-semibold leading-tight text-gray-900 dark:text-gray-100">
          {bannerPrimary}
        </span>
        {daysLeft > 0 ? (
          <span className="whitespace-nowrap text-[10px] leading-tight text-gray-500 dark:text-gray-400">
            {daysLeft} {daysLeftLabel}
          </span>
        ) : null}
      </span>
      <ChevronRight className="lucide lucide-chevron-right hidden h-3.5 w-3.5 shrink-0 text-gray-400 transition-transform duration-150 will-change-transform group-hover:translate-x-0.5 group-hover:text-primary dark:text-gray-500 dark:group-hover:text-primary-outline md:block" />
      <span
        role="button"
        aria-label="Close"
        tabIndex={0}
        className="rounded-md p-1 text-gray-400 transition-colors hover:text-gray-700 dark:text-gray-500 dark:hover:text-gray-200 md:hidden"
        onClick={onDismissMobileClick}
        onKeyDown={onDismissMobileKeyDown}
      >
        <X className="h-3.5 w-3.5" />
      </span>
    </button>
  );
});

export function TradingTerminal({ user, onLogout, onUserUpdate, language = 'en', setLanguage, isDarkMode, setIsDarkMode, onGoHome, profileOpenTrigger, notificationsOpenTrigger, mobileTabTrigger, instrumentSelectTrigger, homeSearchDelegateTrigger, homeCategoryTrigger, watchlistHighlightTrigger, mobileHomeOverlayActive = false, onUnreadCountChange, onHomeFavoriteInstrumentsChange, homeFavoriteToggleRef }: TradingTerminalProps) {
  const t: TradingTranslations = translations[language]?.trading || translations['en'].trading;
  const tNav = translations[language]?.nav || translations['en'].nav;
  
  // Hydrate user from localStorage when props omit it
  const [displayUser, setDisplayUser] = useState<any>(user);
  const [profileTab, setProfileTab] = useState<'profile' | 'deposit' | 'withdrawal' | 'settings' | 'support'>('profile');
  const [profileSection, setProfileSection] = useState<
    | 'account'
    | 'verification'
    | 'referral'
    | 'rewards'
    | 'withdrawal'
    | 'withdrawal-history'
    | 'withdrawal-management'
    | 'deposit'
    | 'deposit-history'
    | 'language'
    | 'theme'
    | 'support-menu'
    | 'support-chat'
    | null
  >(null);
  const [isMenuView, setIsMenuView] = useState(true);
  /** Mobile: back from in-panel chat → hub vs main menu (header shortcut skips hub). */
  const supportChatOpenedFromProfileHubRef = useRef(false);
  // Profile form: login, email, password
  const [editUsername, setEditUsername] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editCurrentPassword, setEditCurrentPassword] = useState('');
  const [editNewPassword, setEditNewPassword] = useState('');
  const [editConfirmNewPassword, setEditConfirmNewPassword] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  /** Profile settings → Security: one of email / password inline editor (exclusive; same API as before). */
  const [settingsCredentialsFocus, setSettingsCredentialsFocus] = useState<'email' | 'password' | null>(null);
  const [personalPhone, setPersonalPhone] = useState('');
  const [personalCity, setPersonalCity] = useState('');
  const [personalCountry, setPersonalCountry] = useState('');
  const [personalStreet, setPersonalStreet] = useState('');
  const [personalBuilding, setPersonalBuilding] = useState('');
  const [personalApartment, setPersonalApartment] = useState('');
  const [personalCitizenship, setPersonalCitizenship] = useState('');
  const [personalSaving, setPersonalSaving] = useState(false);
  const [showNotificationsPanel, setShowNotificationsPanel] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    onUnreadCountChange?.(unreadCount);
  }, [unreadCount, onUnreadCountChange]);

  // Dev-only: iOS viewport diagnostics (see utils/ttViewportDebug.ts)
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    void import('../utils/ttViewportDebug').then((m) => {
      m.ttViewportDebugOnTradingTerminalMount();
    });
  }, []);

  // iOS Safari: stabilize layout/visual viewport after SPA enter so fixed bottom nav aligns with chrome.
  useEffect(() => {
    return stabilizeIOSViewportAfterTerminalEnter();
  }, []);

  /** Last /ws price tick time — crosshair dot alignment */
  const [lastPriceBlinkAt, setLastPriceBlinkAt] = useState(0);
  /** Last-price dot Y position (0–100%) within visible chart range */
  const [lastPriceTopPercent, setLastPriceTopPercent] = useState<number | null>(50);
  /** Tick direction for dot color (up green / down red) */
  const [priceDirection, setPriceDirection] = useState<'up' | 'down' | null>(null);
  const prevPriceRef = useRef<number | null>(null);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [supportMessages, setSupportMessages] = useState<Array<{ id: number; sender_username?: string; is_from_staff: boolean; message: string; created_at: string | null }>>([]);
  const [supportChatLoading, setSupportChatLoading] = useState(false);
  const [supportChatSending, setSupportChatSending] = useState(false);
  const [supportChatError, setSupportChatError] = useState<string | null>(null);
  const [unreadChatCount, setUnreadChatCount] = useState(0);
  const supportChatInputRef = useRef<HTMLTextAreaElement>(null);
  const supportChatListRef = useRef<HTMLDivElement>(null);
  const settingsCredentialUsernameRef = useRef<HTMLInputElement>(null);
  const settingsCredentialEmailRef = useRef<HTMLInputElement>(null);
  const settingsCredentialCurrentPasswordRef = useRef<HTMLInputElement>(null);
  
  // Theme on <html> before paint so Tailwind dark: variants and var(--bg-base) match React state.
  useLayoutEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    syncThemeColorMeta();
    if (isDebugMobileTheme()) {
      logMobileThemeSnapshot('TradingTerminal useLayoutEffect[isDarkMode]', { reactIsDarkMode: isDarkMode });
    }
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

  // Single /api/auth/me on boot — see loadMeOnce effect below after context wiring

  const effectiveUser = user ?? displayUser;

  const revertEditableLoginEmail = () => {
    if (effectiveUser) {
      setEditUsername(String(effectiveUser.username ?? ''));
      setEditEmail(String(effectiveUser.email ?? ''));
    }
  };

  useEffect(() => {
    if (effectiveUser) {
      const u = effectiveUser as PersonalInfoUserSlice & {
        id?: number | string;
        username?: string;
        email?: string;
      };
      setEditUsername(u.username ?? '');
      setEditEmail(u.email ?? '');
      setPersonalPhone(u.phone ?? '');
      setPersonalCity(u.city ?? '');
      setPersonalCountry(u.country ?? '');
      setPersonalStreet(u.street ?? '');
      setPersonalBuilding(u.building ?? '');
      setPersonalApartment(u.apartment ?? '');
      setPersonalCitizenship(u.citizenship ?? '');
    }
  }, [effectiveUser?.id, effectiveUser?.username, effectiveUser?.email]);

  useEffect(() => {
    if (profileTab !== 'settings') {
      setSettingsCredentialsFocus(null);
      setEditCurrentPassword('');
      setEditNewPassword('');
      setEditConfirmNewPassword('');
      revertEditableLoginEmail();
    } else if (profileSection === 'theme') {
      setSettingsCredentialsFocus(null);
      setEditCurrentPassword('');
      setEditNewPassword('');
      setEditConfirmNewPassword('');
      revertEditableLoginEmail();
    }
  }, [profileTab, profileSection]);

  useEffect(() => {
    if (!settingsCredentialsFocus) return;
    const id = window.requestAnimationFrame(() => {
      if (settingsCredentialsFocus === 'password') {
        settingsCredentialCurrentPasswordRef.current?.focus();
      } else {
        settingsCredentialUsernameRef.current?.focus();
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, [settingsCredentialsFocus]);
  
  const [selectedInstrument, setSelectedInstrument] = useState<string | null>(() => sessionStorage.getItem('trading_instrument'));
  const [savedSelectedInstrument, setSavedSelectedInstrument] = useState<string | null>(null); // Stash symbol when switching panels
  /** Mobile custom chart-header Back — intent only (no router); narrow UI reads this in one handler. */
  type MobileChartBackIntent = 'mobileHome' | 'watchlist' | 'portfolio';
  const mobileChartBackIntentRef = useRef<MobileChartBackIntent>('watchlist');
  const mobileWatchlistListScrollRef = useRef<HTMLDivElement | null>(null);
  const mobileWatchlistScrollRestoreRef = useRef(0);

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [watchlistProfileSymbol, setWatchlistProfileSymbol] = useState<string | null>(null);
  const [selectedSidebar, setSelectedSidebar] = useState<string>(() => sessionStorage.getItem('trading_sidebar') || 'trades');
  const [showBanner, setShowBanner] = useState(true);
  
  // ID-upload countdown days
  const [daysLeft, setDaysLeft] = useState<number>(7);
  
  // ID deadline/status from boot /api/auth/me (loadMeOnce)
  
  const [showMobileWatchlist, setShowMobileWatchlist] = useState(false);
  /** Pending category to apply next time the mobile watchlist overlay opens (set from home page tabs). */
  const [mobileWatchlistInitialCategory, setMobileWatchlistInitialCategory] = useState<string | null>(null);
  /** Ref mirror of mobileWatchlistInitialCategory — allows useLayoutEffect to read latest value without being added to deps. */
  const mobileWatchlistInitialCategoryRef = useRef<string | null>(null);
  /** When true, trade tab trigger must not open the watchlist overlay (instrument picked from home same frame). */
  const skipWatchlistOpenRef = useRef(false);
  const [showMobileAssetPage, setShowMobileAssetPage] = useState(false);
  const [watchlistExiting, setWatchlistExiting] = useState(false);
  const watchlistExitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [favoriteInstruments, setFavoriteInstruments] = useState<Set<string>>(new Set());
  const [isUpdatingFavorite, setIsUpdatingFavorite] = useState(false);
  const [instruments, setInstruments] = useState<Instrument[]>([]);
  /** Total instruments for current filter from API; null = no pagination or not loaded */
  const [instrumentsTotal, setInstrumentsTotal] = useState<number | null>(null);
  const [watchlistDisplayedCount, setWatchlistDisplayedCount] = useState(4);
  /** Watchlist list: how many rows to render (infinite scroll); data source unchanged */
  const [visibleCount, setVisibleCount] = useState(20);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const loadMoreMobileRef = useRef<HTMLDivElement | null>(null);
  const WATCHLIST_PAGE_SIZE = 4;
  /** Initial page size for API requests. Set to 8 (MobileHomeMarketTabs.LIST_CAP=6 + 2 buffer)
   *  so all items visible in the Markets row are guaranteed to be in the watchlist on first load. */
  const INSTRUMENTS_API_PAGE_SIZE = 8;
  /** Symbol to scroll into view after watchlist opens and finishes loading (set by watchlistHighlightTrigger). */
  const pendingScrollToSymbolRef = useRef<string | null>(null);
  /** Fetch limit for Favorites tab (no category) so favorite pairs appear in batch */
  const FAVORITES_LOAD_LIMIT = 100;
  const [loadingInstruments, setLoadingInstruments] = useState(true);
  const [loadingMoreInstruments, setLoadingMoreInstruments] = useState(false);
  /** Category key for the current instruments page (pagination) */
  const loadedCategoryRef = useRef<string | null>(null);
  /**
   * Category mirrored in current `instruments` (last successful reload).
   * Stale-while-revalidate: tab switches keep list until API responds.
   */
  const instrumentsDataCategoryRef = useRef<string | null>(null);
  /** Active search query (backend `search` param) */
  const loadedSearchRef = useRef<string | null>(null);
  /** Favorite symbols as returned by API (each fetched via GET /api/instruments/{symbol}) */
  const favoriteSymbolsListRef = useRef<string[]>([]);
  // Watchlist exchange open/closed filter
  const [exchangeFilter, setExchangeFilter] = useState<'all' | 'open' | 'closed'>('all');
  const [watchlistSearch, setWatchlistSearch] = useState('');
  const [showWatchlistSearch, setShowWatchlistSearch] = useState(false);
  const watchlistSearchInputRef = useRef<HTMLInputElement>(null);
  const mobileWatchlistCategoryTabsInnerRef = useRef<HTMLDivElement>(null);
  const mobileWatchlistCategoryTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [mobileWatchlistCategoryIndicator, setMobileWatchlistCategoryIndicator] = useState({ left: 0, width: 0 });
  const [watchlistExchangeFilter, setWatchlistExchangeFilter] = useState<string>('');
  const [refreshInstrumentsTrigger, setRefreshInstrumentsTrigger] = useState(0);
  const [exchangeStatusMap, setExchangeStatusMap] = useState<Record<string, boolean>>({});
  // Refs for exchange filters (accessed inside loadInstrumentsPage callback to avoid stale closures)
  const exchangeFilterRef = useRef<'all' | 'open' | 'closed'>('open');
  exchangeFilterRef.current = exchangeFilter;
  const watchlistExchangeFilterRef = useRef<string>('');
  watchlistExchangeFilterRef.current = watchlistExchangeFilter;
  // Sparkline history (~30 points per symbol)
  const [priceHistory, setPriceHistory] = useState<Map<string, number[]>>(new Map());
  /** Ref mirror of priceHistory for setInstruments callbacks */
  const priceHistoryRef = useRef<Map<string, number[]>>(new Map());
  useEffect(() => {
    priceHistoryRef.current = priceHistory;
  }, [priceHistory]);
  /** One WS price_update batch merged into setPriceHistory */
  const pendingPriceAddsRef = useRef<Map<string, number>>(new Map());

  // Build SVG path from price array
  const generateChartPath = (prices: number[]): string => {
    if (prices.length === 0) return 'M 0,25 L 100,25';
    if (prices.length === 1) {
      return `M 0,25 L 100,25`;
    }

    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const range = max - min || 1;

    const width = 100;
    // Leave 4px padding top & bottom so strokeWidth=2 is never clipped
    const Y_TOP = 4;
    const Y_BOT = 46;

    const points = prices.map((price, index) => {
      const x = (index / (prices.length - 1)) * width;
      const y = Y_BOT - ((price - min) / range) * (Y_BOT - Y_TOP);
      return `${x},${y}`;
    });

    return `M ${points.join(' L ')}`;
  };
  
  // Balance and orders from TradingContext
  const { balance, loadingBalance, setLoadingBalance, creditAmount, creditAccount, setBalance, setCreditAmount, setCreditBalance, setCreditAccount, setCreditEnabled, setLeverageEnabled, setDisabledMarkets, setTotalClosedPL, orders, setOrders, setByInstrument, netPL, setNetPL, netPLPct, setNetPLPct, byInstrument, freeMargin, setFreeMargin, margin, setMargin, usedCredit, setUsedCredit, creditEnabled, leverageEnabled, disabledMarkets, totalClosedPL } = useTradingContext();
  
  // Balance loaded by loadMeOnce effect below (single /api/auth/me fetch)
  
  const [showOrderPanel, setShowOrderPanel] = useState(false);
  /** Mobile trade+chart only: lightweight quick-buy modal (isolated from `showOrderPanel`). */
  const [showMobileQuickTrade, setShowMobileQuickTrade] = useState(false);
  const showOrderPanelRef = useRef(showOrderPanel);
  showOrderPanelRef.current = showOrderPanel;
  const orderPanelExitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [orderPanelExiting, setOrderPanelExiting] = useState(false);
  const [showSellPanel, setShowSellPanel] = useState(false);
  const [sellOrderId, setSellOrderId] = useState<number | null>(null);
  const [sellQuantity, setSellQuantity] = useState<string>('1');
  const sellPanelExitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [sellPanelExiting, setSellPanelExiting] = useState(false);
  const closeOrderPanel = useCallback((immediate?: boolean) => {
    setShowMobileQuickTrade(false);
    const instant =
      immediate ||
      typeof window === 'undefined' ||
      !window.matchMedia('(max-width: 767px)').matches;
    if (instant) {
      if (orderPanelExitTimerRef.current) {
        clearTimeout(orderPanelExitTimerRef.current);
        orderPanelExitTimerRef.current = null;
      }
      setShowOrderPanel(false);
      setOrderPanelExiting(false);
      return;
    }
    setOrderPanelExiting(true);
    if (orderPanelExitTimerRef.current) clearTimeout(orderPanelExitTimerRef.current);
    orderPanelExitTimerRef.current = setTimeout(() => {
      setShowOrderPanel(false);
      setOrderPanelExiting(false);
      orderPanelExitTimerRef.current = null;
    }, 300);
  }, []);

  const closeSellPanel = useCallback((immediate?: boolean) => {
    const done = () => {
      setShowSellPanel(false);
      setSellOrderId(null);
      setSellPanelExiting(false);
      setSellQuantity('1');
    };
    const instant =
      immediate ||
      typeof window === 'undefined' ||
      !window.matchMedia('(max-width: 767px)').matches;
    if (instant) {
      if (sellPanelExitTimerRef.current) {
        clearTimeout(sellPanelExitTimerRef.current);
        sellPanelExitTimerRef.current = null;
      }
      done();
      return;
    }
    setSellPanelExiting(true);
    if (sellPanelExitTimerRef.current) clearTimeout(sellPanelExitTimerRef.current);
    sellPanelExitTimerRef.current = setTimeout(() => {
      done();
      sellPanelExitTimerRef.current = null;
    }, 300);
  }, []);

  const closeWatchlist = useCallback(() => {
    if (watchlistExitTimerRef.current) clearTimeout(watchlistExitTimerRef.current);
    setWatchlistExiting(true);
    watchlistExitTimerRef.current = setTimeout(() => {
      const el = mobileWatchlistListScrollRef.current;
      if (el) mobileWatchlistScrollRestoreRef.current = el.scrollTop;
      setShowMobileWatchlist(false);
      setWatchlistExiting(false);
      watchlistExitTimerRef.current = null;
      if (typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches) {
        setWatchlistSearch('');
        setShowWatchlistSearch(false);
      }
    }, 300);
  }, []);

  /** Restore list scroll when reopening mobile watchlist (Back from chart or bottom nav). */
  useLayoutEffect(() => {
    if (!showMobileWatchlist) return;
    const y = mobileWatchlistScrollRestoreRef.current;
    if (y <= 0) return;
    const el = mobileWatchlistListScrollRef.current;
    if (el) el.scrollTop = y;
  }, [showMobileWatchlist]);

  useEffect(() => {
    return () => {
      if (orderPanelExitTimerRef.current) clearTimeout(orderPanelExitTimerRef.current);
      if (sellPanelExitTimerRef.current) clearTimeout(sellPanelExitTimerRef.current);
      if (watchlistExitTimerRef.current) clearTimeout(watchlistExitTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!showOrderPanel) return;
    setOrderPanelExiting(false);
    if (orderPanelExitTimerRef.current) {
      clearTimeout(orderPanelExitTimerRef.current);
      orderPanelExitTimerRef.current = null;
    }
  }, [showOrderPanel]);

  useEffect(() => {
    setShowMobileQuickTrade(false);
  }, [selectedInstrument]);

  useEffect(() => {
    if (!showSellPanel) return;
    setSellPanelExiting(false);
    if (sellPanelExitTimerRef.current) {
      clearTimeout(sellPanelExitTimerRef.current);
      sellPanelExitTimerRef.current = null;
    }
  }, [showSellPanel]);

  useEffect(() => {
    if (!showMobileWatchlist) return;
    setWatchlistExiting(false);
    if (watchlistExitTimerRef.current) {
      clearTimeout(watchlistExitTimerRef.current);
      watchlistExitTimerRef.current = null;
    }
  }, [showMobileWatchlist]);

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
  const [quantity, setQuantity] = useState<string>('4');
  const [showAdvancedOrders, setShowAdvancedOrders] = useState(true);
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

  const handleMobileChartHeaderBack = useCallback(() => {
    const intent = mobileChartBackIntentRef.current;
    if (intent === 'mobileHome') {
      onGoHome?.();
      return;
    }
    if (intent === 'portfolio') {
      setShowPortfolioPanel(true);
      setPortfolioTab('trades');
      return;
    }
    setWatchlistExiting(false);
    if (watchlistExitTimerRef.current) {
      clearTimeout(watchlistExitTimerRef.current);
      watchlistExitTimerRef.current = null;
    }
    setShowMobileWatchlist(true);
  }, [onGoHome]);

  // Terms & promo panel: lazy-load referral payload once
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
          `${getServerUrl()}/api/orders/${sellOrderId}/sell-preview?quantity=${encodeURIComponent(
            (() => {
              const q = quantityStringToFloat(sellQuantity);
              return Number.isFinite(q) ? String(q) : '0';
            })(),
          )}`,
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
  const [showDesktopPanel, setShowDesktopPanel] = useState(false);
  const [desktopProfilePanelClosing, setDesktopProfilePanelClosing] = useState(false);
  const [desktopProfilePanelPeekOpen, setDesktopProfilePanelPeekOpen] = useState(false);

  /** True while panel should appear fully open (after mount peek); drives CSS + mobile/desktop */
  const profilePanelSlideOpen =
    showDesktopPanel && !desktopProfilePanelClosing && desktopProfilePanelPeekOpen;

  const [isProfileClosing, setIsProfileClosing] = useState(false);
  const [generalConfirm, setGeneralConfirm] = useState<{ title: string; message: string; danger?: boolean; confirmLabel?: string; onConfirm: () => void } | null>(null);
  const [avatarTs, setAvatarTs] = useState(() => Date.now());
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarLoaded, setAvatarLoaded] = useState(() => !effectiveUser?.avatar_url);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setAvatarLoaded(!effectiveUser?.avatar_url);
  }, [effectiveUser?.avatar_url]);

  const isAvatarLoading = avatarUploading || !avatarLoaded;
  const [showFloatingSupportButton, setShowFloatingSupportButton] = useState(() => {
    try { return localStorage.getItem('floating_support_chat') !== 'hidden'; } catch { return true; }
  });
  const [showFloatingChatPanel, setShowFloatingChatPanel] = useState(false);


  const chartDesktopRightPaddingClass = useMemo(() => {
    const hasRightDrawer =
      showFloatingChatPanel ||
      showNotificationsPanel ||
      showOrderPanel ||
      showSellPanel ||
      showTradesPanel;
    if (!hasRightDrawer) return '';

    if (showOrderPanel || showSellPanel) return ' md:pr-96';
    return ' md:pr-80';
  }, [
    showFloatingChatPanel,
    showNotificationsPanel,
    showOrderPanel,
    showSellPanel,
    showTradesPanel,
  ]);

  const isOrderDrawerOpen = showOrderPanel || showSellPanel;

  const closeFloatingPanels = () => {
    setShowFloatingChatPanel(false);
    setShowNotificationsPanel(false);
  };
  // Orders from context
  const [netAmount, setNetAmount] = useState<number>(0);
  const [idVerificationStatus, setIdVerificationStatus] = useState<string>('pending');
  const [idDocumentPath, setIdDocumentPath] = useState<string | null>(null);
  const [uploadingId, setUploadingId] = useState(false);
  const [idVerificationDropActive, setIdVerificationDropActive] = useState(false);
  const [idVerificationSelectedLabel, setIdVerificationSelectedLabel] = useState<string | null>(null);
  const idVerificationFileInputRef = useRef<HTMLInputElement>(null);
  const idVerificationDropDepthRef = useRef(0);
  // netPL from context
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [closedOrders, setClosedOrders] = useState<any[]>([]);
  const [loadingClosedOrders, setLoadingClosedOrders] = useState(false);
  const [portfolioTab, setPortfolioTab] = useState<'trades' | 'orders' | 'alerts' | 'closed'>('trades');
  const portfolioTabsInnerRef = useRef<HTMLDivElement>(null);
  const portfolioTabButtonRefs = useRef<Partial<Record<'trades' | 'orders' | 'alerts' | 'closed', HTMLButtonElement | null>>>({});
  const [portfolioTabIndicator, setPortfolioTabIndicator] = useState({ left: 0, width: 0 });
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

  const forwardIdVerificationFileToInput = useCallback((file: File) => {
    const input = idVerificationFileInputRef.current;
    if (!input || uploadingId) return;
    const dt = new DataTransfer();
    dt.items.add(file);
    input.files = dt.files;
    // label is set in onChange after the event fires
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }, [uploadingId]);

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

  /** Apply /api/auth/me or me_update payload to local dashboard state */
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
    if (d.id_verification_status !== undefined) {
      setIdVerificationStatus(String(d.id_verification_status).toLowerCase());
    }
    if (d.has_document !== undefined) {
      setIdDocumentPath(d.has_document ? 'uploaded' : null);
    } else if (d.id_document_path != null && String(d.id_document_path) !== '') {
      setIdDocumentPath('uploaded');
    }
  }, [setBalance, setCreditAmount, setCreditBalance, setCreditAccount, setFreeMargin, setMargin, setUsedCredit, setNetPL, setNetPLPct, setTotalClosedPL, setCreditEnabled, setLeverageEnabled, setDisabledMarkets, setIdVerificationStatus, setIdDocumentPath]);

  // Boot: /api/auth/me once (user, balances, credit, ID deadline); then me_update over WS.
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
        setIdVerificationStatus(String(data.id_verification_status ?? '').toLowerCase());
        if (data.id_upload_deadline != null) {
          const deadline = new Date(data.id_upload_deadline as string | number);
          setDaysLeft(Math.max(0, Math.ceil((deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24))));
        } else if (data.id_upload_days_left !== undefined) {
          setDaysLeft(Math.max(0, Number(data.id_upload_days_left)));
        }
        // Theme: localStorage wins over server (avoids stale /me after user toggle).
        const localTheme = localStorage.getItem('theme');
        if (localTheme === 'dark' || localTheme === 'light') {
          setIsDarkMode(localTheme === 'dark');
        } else {
          const serverTheme = data.preferred_theme as string | undefined;
          if (serverTheme === 'dark' || serverTheme === 'light') {
            setIsDarkMode(serverTheme === 'dark');
            try {
              localStorage.setItem('theme', serverTheme);
            } catch (_) {}
          }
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

  // Load favorites on boot so Favorites tab is populated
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
        // Accept several API shapes for favorites payload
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
        // Default chart symbol: first favorite when none selected
        if (symbolList.length > 0 && !hasSetDefaultInstrument.current) {
          setSelectedInstrument(symbolList[0]);
          hasSetDefaultInstrument.current = true;
        }
        // On Favorites tab: fetch each symbol row
        if (symbolList.length > 0) setRefreshInstrumentsTrigger(prev => prev + 1);
      } catch (_) {}
    })();
    return () => { cancelled = true; };
  }, []);
  
  // TradingView widget hook
  // Only pass selectedInstrument as defaultSymbol (never first list item).
  // Chart bar_update feeds UI when /ws omits price_update for that symbol.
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
      // Widget ready: defer setSymbol slightly so TV finishes internal init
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

  // Unpack hook return
  const {
    widget: tvWidget,
    widgetReady,
    updateSymbol: updateChartSymbol,
    updateLastBar: updateLastBarFromHook,
  } = hookResult;

  
  useEffect(() => {
    if (!widgetReady || !tvWidget || !chartContainerRef.current) return;
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        try {
          if (typeof (tvWidget as { resize?: () => void }).resize === 'function') {
            (tvWidget as { resize: () => void }).resize();
          }
        } catch {
          /* ignore */
        }
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
    };
  }, [
    chartDesktopRightPaddingClass,
    showOrderPanel,
    showSellPanel,
    showNotificationsPanel,
    showFloatingChatPanel,
    showTradesPanel,
    widgetReady,
    tvWidget,
  ]);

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
    const isStock = cat === 'stock' || cat === 'stocks' || cat === 'etf';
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

  // Change candle resolution (TV API)
  const setChartInterval = useCallback((interval: string) => {
    // Require initialized widget
    if (!tvWidget) {
      return;
    }
    
    if (!widgetReady) {
      return;
    }
    
    try {
      // Prefer activeChart().setResolution
      if (typeof (tvWidget as any).activeChart === 'function') {
        const chart = (tvWidget as any).activeChart();
        if (chart && typeof chart.setResolution === 'function') {
          chart.setResolution(interval, () => {
            setCurrentInterval(interval); // Mirror TV resolution in React state
          });
          return;
        }
      }
      
      // Fallback: chart()
      if (typeof (tvWidget as any).chart === 'function') {
        const chart = (tvWidget as any).chart();
        if (chart && typeof chart.setResolution === 'function') {
          chart.setResolution(interval, () => {
            setCurrentInterval(interval);
          });
          return;
        }
      }
      
      // Fallback: widget.setInterval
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

  // Keep setChartInterval in ref immediately (not only inside effects)
  if (typeof setChartInterval === 'function' && setChartIntervalRef.current !== setChartInterval) {
    setChartIntervalRef.current = setChartInterval;
    if (import.meta.env.DEV) {
      (window as any).__setChartIntervalFn = setChartInterval;
    }
  }

  // ID verification status fetch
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
        setIdVerificationStatus(String(data.verification_status || 'pending').toLowerCase());
        setIdDocumentPath(data.has_document ? 'uploaded' : null);
      }
    } catch (error) {
      if (import.meta.env.DEV) console.error('Error loading ID status:', error);
    }
  };


  // Normalize API row → Instrument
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
        session: typeof inst.session === 'string' && inst.session.trim() ? inst.session.trim() : undefined,
      } as Instrument;
    });
  }, [t.marketStatus]);

  // loadInstruments: append merges pages; replace resets. Backend limit/offset/category/search.
  const loadInstrumentsPage = useCallback(async (category: string | null, offset: number, append: boolean, searchQuery?: string, limitOverride?: number) => {
    const isLoadMore = append;
    if (!isLoadMore) setLoadingInstruments(true);
    else setLoadingMoreInstruments(true);
    try {
      const serverUrl = getServerUrl();
      const limit = limitOverride ?? INSTRUMENTS_API_PAGE_SIZE;
      const authToken = typeof localStorage !== 'undefined' ? localStorage.getItem('auth_token') : null;
      const headers: Record<string, string> = { 'Accept': 'application/json' };
      if (authToken) headers['Authorization'] = `Bearer ${authToken}`;

      const TIMEOUT_MS = 30_000;
      const MAX_RETRIES = 2;

      const fetchInstrumentsUrl = async (requestUrl: string): Promise<Response> => {
        let response!: Response;
        for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);
          try {
            response = await fetch(requestUrl, { method: 'GET', headers, signal: controller.signal });
            clearTimeout(timeoutId);
            break;
          } catch (fetchError: any) {
            clearTimeout(timeoutId);
            if (attempt < MAX_RETRIES && (fetchError.name === 'AbortError' || fetchError.message?.includes('Failed to fetch'))) {
              await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
              continue;
            }
            if (fetchError.name === 'AbortError') throw new Error('Request timeout - server is not responding');
            if (fetchError.message?.includes('Failed to fetch')) throw new Error('Cannot connect to server. Is it running on port 3001?');
            throw fetchError;
          }
        }
        return response;
      };

      const trimmedSearch = (searchQuery ?? '').trim();

      let list: any[] = [];
      let totalFromApi: number | null = null;

      const params = new URLSearchParams();
      params.set('limit', String(limit));
      params.set('offset', String(offset));
      if (category && category !== 'favorites') params.set('category', category);
      if (trimmedSearch) params.set('search', trimmedSearch);
      if (exchangeFilterRef.current !== 'all') {
        params.set('exchange_status', exchangeFilterRef.current);
      }
      if (watchlistExchangeFilterRef.current) {
        params.set('exchange', watchlistExchangeFilterRef.current);
      }

      const url = `${serverUrl}/api/instruments?${params.toString()}`;
      const response = await fetchInstrumentsUrl(url);

      if (!response.ok) {
        await response.text();
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      list = data.instruments || [];
      totalFromApi = typeof data.total === 'number' ? data.total : null;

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

      void (async () => {
        const authTok = typeof localStorage !== 'undefined' ? localStorage.getItem('auth_token') : null;
        if (!authTok || !list.length) return;

        // Run at most CONCURRENCY bars-requests at a time to avoid flooding the server
        const CONCURRENCY = 6;
        const eligible = list.filter((inst: any) => {
          const cat = (inst.category || '').toLowerCase();
          return !['commodity', 'indices', 'etf'].includes(cat) && String(inst.symbol ?? '');
        });

        const results: { symbol: string; closes: number[] }[] = [];
        for (let i = 0; i < eligible.length; i += CONCURRENCY) {
          const batch = eligible.slice(i, i + CONCURRENCY);
          const batchResults = await Promise.all(
            batch.map(async (inst: any) => {
              const symbol = String(inst.symbol ?? '');
              const closes = await fetchBarsInitialHistory(symbol);
              return { symbol, closes };
            })
          );
          results.push(...batchResults);
          // Flush each batch to the chart immediately so early symbols appear fast
          setPriceHistory(prev => {
            const next = new Map(prev);
            for (const { symbol, closes } of batchResults) {
              if (symbol && closes.length > 0) next.set(symbol, closes);
            }
            return next;
          });
        }
        // Final pass: fill any remaining gaps (e.g. skipped categories keep base_price placeholder)
        setPriceHistory(prev => {
          const next = new Map(prev);
          for (const { symbol, closes } of results) {
            if (symbol && closes.length > 0) next.set(symbol, closes);
          }
          return next;
        });
      })();

      const instrumentsData = mapApiInstrumentsToState(list, initialHistory);

      if (append) {
        setInstruments(prev => [...prev, ...instrumentsData]);
      } else {
        instrumentsDataCategoryRef.current = category;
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
      if (!append) {
        instrumentsDataCategoryRef.current = null;
        setInstruments([]);
      }
    } finally {
      setLoadingInstruments(false);
      setLoadingMoreInstruments(false);
    }
  }, [mapApiInstrumentsToState, INSTRUMENTS_API_PAGE_SIZE]);

  // Favorites: per-symbol GET /api/instruments/{symbol} — category-less list may be empty
  const loadFavoritesInstruments = useCallback(async () => {
    const symbols = favoriteSymbolsListRef.current;
    if (!symbols.length) {
      instrumentsDataCategoryRef.current = null;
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
      instrumentsDataCategoryRef.current = 'favorites';
      setInstruments(instrumentsData);
      setInstrumentsTotal(instrumentsData.length);
      setWatchlistDisplayedCount(WATCHLIST_PAGE_SIZE);

      // Fetch real sparkline bars for favorites (same batched logic as loadInstrumentsPage)
      void (async () => {
        const authTok = typeof localStorage !== 'undefined' ? localStorage.getItem('auth_token') : null;
        if (!authTok || !list.length) return;
        const CONCURRENCY = 6;
        const eligible = list.filter((inst: any) => {
          const cat = (inst.category || '').toLowerCase();
          return !['commodity', 'indices', 'etf'].includes(cat) && String(inst.symbol ?? '');
        });
        for (let i = 0; i < eligible.length; i += CONCURRENCY) {
          const batch = eligible.slice(i, i + CONCURRENCY);
          const batchResults = await Promise.all(
            batch.map(async (inst: any) => {
              const symbol = String(inst.symbol ?? '');
              const closes = await fetchBarsInitialHistory(symbol);
              return { symbol, closes };
            })
          );
          setPriceHistory(prev => {
            const next = new Map(prev);
            for (const { symbol, closes } of batchResults) {
              if (symbol && closes.length > 0) next.set(symbol, closes);
            }
            return next;
          });
        }
      })();
    } catch (e: any) {
      if (import.meta.env.DEV) console.error('❌ Error loading favorites instruments:', e?.message ?? e);
      instrumentsDataCategoryRef.current = null;
      setInstruments([]);
      setInstrumentsTotal(0);
    } finally {
      setLoadingInstruments(false);
    }
  }, [mapApiInstrumentsToState]);

  const syncFavoriteSymbolsListRefAfterToggle = useCallback(
    (action: 'add' | 'remove', symbol: string) => {
      if (action === 'add') {
        favoriteSymbolsListRef.current = [...favoriteSymbolsListRef.current, symbol];
      } else {
        favoriteSymbolsListRef.current = favoriteSymbolsListRef.current.filter(
          (s) => s !== symbol && s !== symbol.replace('/', ''),
        );
      }
      // On remove — the local favoriteInstruments Set already triggers filteredInstruments
      // to re-filter, so no API reload is needed; the item disappears immediately.
      // On add — we need to reload to fetch the new instrument's full data from the API.
      if (action === 'add' && selectedCategory === 'favorites') {
        setRefreshInstrumentsTrigger((prev) => prev + 1);
      }
    },
    [selectedCategory],
  );

  const handleToggleFavoriteFromHome = useCallback(
    async (symbol: string, isFavorite: boolean) => {
      if (!localStorage.getItem('auth_token')) {
        toast.error(t.authRequired || 'Authorization required');
        return;
      }
      try {
        if (isFavorite) {
          const response = await authFetch(`/api/favorites/${encodeURIComponent(symbol)}`, {
            method: 'DELETE',
          });
          if (!response || !response.ok) {
            const errorData = response
              ? await response.json().catch(() => ({ error: 'Unknown error' }))
              : { error: 'Unknown error' };
            toast.error((errorData as { error?: string }).error || (t.favoriteError || 'Favorites error'));
            return;
          }
          setFavoriteInstruments((prev) => {
            const normalized = symbol.replace('/', '');
            const next = new Set(prev);
            next.delete(symbol);
            next.delete(normalized);
            return next;
          });
          syncFavoriteSymbolsListRefAfterToggle('remove', symbol);
          toast.success(t.removedFromFavorites || 'Removed from favorites');
        } else {
          const response = await authFetch('/api/favorites', {
            method: 'POST',
            body: JSON.stringify({ instrument_symbol: symbol }),
          });
          if (!response || !response.ok) {
            const errorData = response
              ? await response.json().catch(() => ({ error: 'Unknown error' }))
              : { error: 'Unknown error' };
            toast.error((errorData as { error?: string }).error || (t.favoriteError || 'Favorites error'));
            return;
          }
          setFavoriteInstruments((prev) => new Set(prev).add(symbol));
          syncFavoriteSymbolsListRefAfterToggle('add', symbol);
          toast.success(t.addedToFavorites || 'Added to favorites');
        }
      } catch (err) {
        if (import.meta.env.DEV) console.debug('toggleFavoriteFromHome error:', err);
        toast.error(t.favoriteError || 'Favorites error');
      }
    },
    [t, syncFavoriteSymbolsListRefAfterToggle],
  );

  useEffect(() => {
    onHomeFavoriteInstrumentsChange?.(new Set(favoriteInstruments));
  }, [favoriteInstruments, onHomeFavoriteInstrumentsChange]);

  useEffect(() => {
    if (!homeFavoriteToggleRef) return;
    homeFavoriteToggleRef.current = handleToggleFavoriteFromHome;
    return () => {
      homeFavoriteToggleRef.current = null;
    };
  }, [handleToggleFavoriteFromHome, homeFavoriteToggleRef]);

  // Initial + category change: favorites use per-symbol fetch; else category/search query.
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

  // Instrument search hits backend `search` (400ms debounce).
  useEffect(() => {
    const searchTrim = watchlistSearch.trim();
    const t = setTimeout(() => {
      if (searchTrim) {
        loadedSearchRef.current = searchTrim;
        loadInstrumentsPage(selectedCategory ?? null, 0, false, searchTrim);
      } else if (loadedSearchRef.current != null) {
        // Empty search → reload by category (skip duplicate on first mount)
        loadedSearchRef.current = null;
        loadedCategoryRef.current = selectedCategory;
        if (selectedCategory === 'favorites') loadFavoritesInstruments();
        else loadInstrumentsPage(selectedCategory ?? null, 0, false);
      }
    }, 400);
    return () => clearTimeout(t);
  }, [watchlistSearch, selectedCategory, loadInstrumentsPage, loadFavoritesInstruments]);

  // Pagination: keep current search or category
  const loadMoreInstrumentsFromApi = useCallback(() => {
    const total = instrumentsTotal;
    if (total == null || instruments.length >= total) return;
    const searchQ = loadedSearchRef.current;
    setLoadingMoreInstruments(true);
    if (searchQ) loadInstrumentsPage(loadedCategoryRef.current ?? null, instruments.length, true, searchQ);
    else loadInstrumentsPage(loadedCategoryRef.current ?? null, instruments.length, true);
  }, [instrumentsTotal, instruments.length, loadInstrumentsPage]);

  // Exchange open/close map for watchlist filters (uppercase keys)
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

  // Fetch notifications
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

  // Notifications once on mount; then notifications_update on user WS.
  useEffect(() => {
    loadNotifications();
    const handleReloadNotifications = () => {
      setTimeout(() => loadNotifications(), 500);
    };
    window.addEventListener('reloadNotifications', handleReloadNotifications);
    return () => window.removeEventListener('reloadNotifications', handleReloadNotifications);
  }, []);

  // Mark one notification read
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
        // Patch local list
        setNotifications(prev => prev.map(n => 
          n.id === notificationId ? { ...n, is_read: true } : n
        ));
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      if (import.meta.env.DEV) console.error('Error marking notification as read:', error);
    }
  };

  // Mark all notifications read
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
        // Refresh /api/auth/me → App state + localStorage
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

  // Support chat: fetch thread
  const loadSupportChat = useCallback(async (silent = false) => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      setSupportMessages([]);
      return;
    }
    if (!silent) setSupportChatLoading(true);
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

  // Support chat: send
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
    const inPanelSupportChat =
      profileTab === 'support' &&
      profileSection === 'support-chat' &&
      showDesktopPanel;
    if (inPanelSupportChat) loadSupportChat();
  }, [profileTab, profileSection, showDesktopPanel, loadSupportChat]);

  useEffect(() => {
    if (showFloatingChatPanel) loadSupportChat();
  }, [showFloatingChatPanel, loadSupportChat]);

  // Poll support thread while drawer open
  const supportChatVisible =
    showFloatingChatPanel ||
    (profilePanelSlideOpen && profileTab === 'support' && profileSection === 'support-chat');
  useEffect(() => {
    if (!supportChatVisible) return;
    const interval = setInterval(() => loadSupportChat(true), 5000);
    return () => clearInterval(interval);
  }, [supportChatVisible, loadSupportChat]);

  // Unread chat badge: mark as read when chat is open, count unread when closed
  useEffect(() => {
    if (supportChatVisible && supportMessages.length > 0) {
      const maxId = Math.max(...supportMessages.map(m => m.id));
      try { localStorage.setItem('chat_last_seen_id', String(maxId)); } catch {}
      setUnreadChatCount(0);
    } else if (!supportChatVisible) {
      const raw = localStorage.getItem('chat_last_seen_id');
      if (!raw) return;
      const lastSeenId = parseInt(raw, 10);
      const unread = supportMessages.filter(m => m.is_from_staff && m.id > lastSeenId).length;
      setUnreadChatCount(unread);
    }
  }, [supportMessages, supportChatVisible]);

  /** Slide-in after open: one frame at -translate-x so transition runs (matches mobile). */
  useEffect(() => {
    if (!showDesktopPanel) {
      setDesktopProfilePanelPeekOpen(false);
      return;
    }
    if (desktopProfilePanelClosing) return;
    setDesktopProfilePanelPeekOpen(false);
    const tid = window.setTimeout(() => setDesktopProfilePanelPeekOpen(true), 20);
    return () => clearTimeout(tid);
  }, [showDesktopPanel, desktopProfilePanelClosing]);

  /** Refs to know if a panel was opened from the Home overlay (so closing returns there) */
  const profileFromHomeRef = useRef(false);
  const notifFromHomeRef = useRef(false);

  /** Finish close after slide-out (duration-300). Cleanup cancels if user cancels close. */
  useEffect(() => {
    if (!desktopProfilePanelClosing) return;
    const tid = window.setTimeout(() => {
      setShowDesktopPanel(false);
      setDesktopProfilePanelClosing(false);
      if (profileFromHomeRef.current) {
        profileFromHomeRef.current = false;
        onGoHome?.();
      }
      // Neutralize WebKit ghost :hover after portal unmount
      const _notifBtn = document.querySelector<HTMLElement>('[data-tt-debug-notif-btn]');
      if (_notifBtn) {
        _notifBtn.style.pointerEvents = 'none';
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            _notifBtn.style.pointerEvents = '';
          });
        });
      }
      forceRepaintAfterProfilePortalRemoved();
    }, 300);
    return () => clearTimeout(tid);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [desktopProfilePanelClosing]);

  /** Return to home when notifications panel closes (only when opened from Home overlay) */
  const notifWasOpenRef = useRef(false);
  useEffect(() => {
    if (showNotificationsPanel) {
      notifWasOpenRef.current = true;
      return;
    }
    if (notifWasOpenRef.current && notifFromHomeRef.current) {
      notifWasOpenRef.current = false;
      notifFromHomeRef.current = false;
      onGoHome?.();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showNotificationsPanel]);

  const requestCloseDesktopProfilePanel = useCallback(() => {
    if (!showDesktopPanel) return;
    setDesktopProfilePanelClosing(true);
  }, [showDesktopPanel]);

  /** Matches Tailwind `md` (768px): mobile profile drawer portals to document.body for Safari compositing. */
  const [isTerminalMobileViewport, setIsTerminalMobileViewport] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false,
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsTerminalMobileViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const verificationBannerPrimary = useMemo(() => {
    const tr = translations[language]?.trading || translations['en'].trading;
    return idVerificationStatus === 'rejected'
      ? (tr.banner?.rejected ?? 'Document rejected — please re-upload')
      : idVerificationStatus === 'pending' && idDocumentPath
        ? (tr.banner?.underReview ?? 'Document under review')
        : (idVerificationStatus === 'pending' && !idDocumentPath) || idVerificationStatus === 'under_review'
          ? (tr.banner?.uploadId ?? 'Please upload your ID')
          : (tr.banner?.uploadId ?? 'Please upload your ID');
  }, [idVerificationStatus, idDocumentPath, language]);

  const verificationBannerDaysLeftLabel = useMemo(() => {
    const tr = translations[language]?.trading || translations['en'].trading;
    return tr.banner?.daysLeft || 'days left';
  }, [language]);

  const openVerificationFromBanner = useCallback(() => {
    setDesktopProfilePanelClosing(false);
    setShowDesktopPanel(true);
    setProfileTab('profile');
    setProfileSection('verification');
    setIsMenuView(false);
    if (!isTerminalMobileViewport) forceRepaint();
  }, [isTerminalMobileViewport]);

  const openPersonalAddressForm = useCallback(() => {
    setDesktopProfilePanelClosing(false);
    setShowDesktopPanel(true);
    setProfileTab('profile');
    setProfileSection('account');
    setIsMenuView(false);
    if (!isTerminalMobileViewport) forceRepaint();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document
          .querySelector('.tt-profile-personal-card')
          ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });
  }, [isTerminalMobileViewport]);

  const dismissVerificationBannerMobileClick = useCallback((e: MouseEvent<HTMLSpanElement>) => {
    e.stopPropagation();
    setShowBanner(false);
  }, []);

  const dismissVerificationBannerMobileKeyDown = useCallback((e: ReactKeyboardEvent<HTMLSpanElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.stopPropagation();
      setShowBanner(false);
    }
  }, []);

  useEffect(() => {
    if (showPortfolioPanel) {
      setPortfolioTab('trades');
    }
  }, [showPortfolioPanel]);

  /** Open profile panel when triggered from outside (e.g. MobileHomePage burger) */
  useEffect(() => {
    if (!profileOpenTrigger) return;
    setShowNotificationsPanel(false);
    setShowFloatingChatPanel(false);
    setDesktopProfilePanelClosing(false);
    setIsMenuView(true);
    setShowDesktopPanel(true);
    profileFromHomeRef.current = true;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileOpenTrigger]);

  /** Open notifications panel when triggered from outside */
  useEffect(() => {
    if (!notificationsOpenTrigger) return;
    setShowNotificationsPanel(true);
    loadNotifications();
    setShowFloatingChatPanel(false);
    notifFromHomeRef.current = true;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notificationsOpenTrigger]);

  /**
   * Select instrument from Mobile Home (or similar). Runs in useLayoutEffect so
   * skipWatchlistOpenRef is set before the mobileTabTrigger trade layout effect runs.
   */
  useLayoutEffect(() => {
    if (!instrumentSelectTrigger?.symbol?.trim()) return;
    const sym = instrumentSelectTrigger.symbol.trim();
    skipWatchlistOpenRef.current = true;
    hasSetDefaultInstrument.current = true;
    mobileChartBackIntentRef.current = 'mobileHome';
    setSelectedInstrument(sym);
    try {
      sessionStorage.setItem('trading_instrument', sym);
    } catch (_) {}

    const resetTimer = window.setTimeout(() => {
      skipWatchlistOpenRef.current = false;
    }, 100);
    return () => window.clearTimeout(resetTimer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instrumentSelectTrigger?.seq]);

  /**
   * Switch mobile tab when triggered from outside.
   * useLayoutEffect fires synchronously before the browser paints, so state is
   * applied in the same frame the MobileHomePage overlay is removed — no flash.
   */
  useLayoutEffect(() => {
    if (!mobileTabTrigger) return;
    const { tab } = mobileTabTrigger;
    if (tab === 'asset') {
      setShowMobileAssetPage(true);
      setShowPortfolioPanel(false);
    } else if (tab === 'portfolio') {
      setShowPortfolioPanel(true);
      setPortfolioTab('trades');
      setShowMobileAssetPage(false);
      setShowTradesPanel(false);
      loadOrders(true);
      loadClosedOrders();
    } else {
      setShowPortfolioPanel(false);
      setShowMobileAssetPage(false);

      // Resolve pending category. Two sources are checked in priority order:
      // 1. watchlistCategory bundled directly in this trigger (set when onFavoriteItemOpen
      //    fires from MobileHomeFavoriteRow — avoids the homeCategoryTrigger useEffect
      //    arriving too late since layout effects fire before regular effects).
      // 2. mobileWatchlistInitialCategoryRef set by a prior homeCategoryTrigger effect
      //    (e.g. MobileHomeMarketTabs pre-selects a category then user taps trade).
      const inlineCat = mobileTabTrigger.watchlistCategory;
      const pendingCat = inlineCat !== undefined
        ? (inlineCat === '__all__' ? null : mapHomeTabToWatchlistCategory(inlineCat))
        : null;
      const refCat = mobileWatchlistInitialCategoryRef.current;

      if (!skipWatchlistOpenRef.current) {
        if (inlineCat !== undefined || refCat !== null) {
          // React 18 batches all setState calls inside useLayoutEffect synchronously
          // before paint — flushSync is not needed and triggers a warning here.
          const resolvedCat = inlineCat !== undefined
            ? pendingCat
            : refCat === '__all__' ? null : refCat;
          setSelectedCategory(resolvedCat);
          mobileWatchlistInitialCategoryRef.current = null;
          setMobileWatchlistInitialCategory(null);
        }
        mobileChartBackIntentRef.current = 'watchlist';
        setShowMobileWatchlist(true);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mobileTabTrigger?.seq]);

  /**
   * Mobile Home → reuse watchlist search only (no second API/debounce pipeline).
   * Runs after mobileTabTrigger layout effect when both fire in one gesture (declaration order).
   */
  useLayoutEffect(() => {
    if (!homeSearchDelegateTrigger) return;
    if (!isTerminalMobileViewport) return;
    setShowPortfolioPanel(false);
    setShowMobileAssetPage(false);
    setShowMobileWatchlist(true);
    setSelectedCategory(null);
    setMobileWatchlistInitialCategory(null);
    setShowWatchlistSearch(true);
    setWatchlistSearch(homeSearchDelegateTrigger.query);
    const focusTimer = window.setTimeout(() => {
      watchlistSearchInputRef.current?.focus();
    }, 50);
    return () => window.clearTimeout(focusTimer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [homeSearchDelegateTrigger?.seq]);

  /** Maps MobileHomeMarketTab ids to TradingTerminal selectedCategory values. */
  const mapHomeTabToWatchlistCategory = (tab: string): string => {
    const map: Record<string, string> = {
      stocks: 'stock',
      crypto: 'crypto',
      forex: 'forex',
      commodity: 'commodity',
      etf: 'etf',
      favorites: 'favorites',
    };
    return map[tab] ?? tab;
  };

  /** Store the pending initial category for the next watchlist overlay open. */
  useEffect(() => {
    if (!homeCategoryTrigger) return;
    if (homeCategoryTrigger.category === '__all__') {
      setMobileWatchlistInitialCategory('__all__');
    } else {
      setMobileWatchlistInitialCategory(mapHomeTabToWatchlistCategory(homeCategoryTrigger.category));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [homeCategoryTrigger?.seq]);

  /** Keep ref in sync so useLayoutEffect can read it without becoming a dep. */
  useEffect(() => {
    mobileWatchlistInitialCategoryRef.current = mobileWatchlistInitialCategory;
  }, [mobileWatchlistInitialCategory]);

  /** Highlight (select) instrument in watchlist from Markets list tap. Does NOT set
   *  skipWatchlistOpenRef — watchlist still opens. Does NOT change mobileChartBackIntentRef
   *  so Back from chart returns to watchlist (set by mobileTabTrigger trade branch). */
  useEffect(() => {
    if (!watchlistHighlightTrigger?.symbol?.trim()) return;
    const sym = watchlistHighlightTrigger.symbol.trim();
    pendingScrollToSymbolRef.current = sym;
    setSelectedInstrument(sym);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watchlistHighlightTrigger?.seq]);

  const hideFloatingSupport = () => {
    setShowFloatingSupportButton(false);
    setShowFloatingChatPanel(false);
    try { localStorage.setItem('floating_support_chat', 'hidden'); } catch {}
  };
  const showFloatingSupport = () => {
    setShowFloatingSupportButton(true);
    try { localStorage.setItem('floating_support_chat', 'visible'); } catch {}
  };

  const toggleFloatingSupportChat = useCallback(() => {
    if (showFloatingChatPanel) {
      setShowFloatingChatPanel(false);
    } else {
      setShowNotificationsPanel(false);
      requestCloseDesktopProfilePanel();
      showFloatingSupport();
      setShowFloatingChatPanel(true);
    }
  }, [showFloatingChatPanel, requestCloseDesktopProfilePanel]);

  /** Profile header headphones: mobile → in-panel live chat; desktop → floating drawer (same WS/API chat). */
  const openMobileProfileSupportChat = useCallback(() => {
    setShowNotificationsPanel(false);
    if (typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches) {
      supportChatOpenedFromProfileHubRef.current = false;
      setShowFloatingChatPanel(true);
      return;
    }
    setShowFloatingChatPanel(false);
    supportChatOpenedFromProfileHubRef.current = false;
    setProfileTab('support');
    setProfileSection('support-chat');
    setIsMenuView(false);
  }, []);

  /** From Support hub: mobile → in-panel chat; desktop → same floating chat as before. */
  const openLiveChatFromSupportHub = useCallback(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches) {
      supportChatOpenedFromProfileHubRef.current = false;
      setShowFloatingChatPanel(true);
      return;
    }
    supportChatOpenedFromProfileHubRef.current = true;
    setProfileSection('support-chat');
    setIsMenuView(false);
  }, []);

  useEffect(() => {
    if (supportMessages.length && supportChatListRef.current) {
      supportChatListRef.current.scrollTop = supportChatListRef.current.scrollHeight;
    }
  }, [supportMessages]);

  // Fetch closed orders
  const loadClosedOrders = async () => {
    try {
      if (isPortfolioStyleMockEnabled()) {
        setClosedOrders(getPortfolioStyleMockClosedOrders());
        setLoadingClosedOrders(false);
        setTotalClosedPL(245);
        return;
      }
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

  // Fetch open orders
  const loadOrders = async (showLoading: boolean = false) => {
    try {
      if (isPortfolioStyleMockEnabled()) {
        if (showLoading) setLoadingOrders(false);
        const p = getPortfolioStyleMockOrdersPayload();
        setOrders(p.orders);
        setNetAmount(p.net_amount);
        setNetPL(p.net_pl);
        setNetPLPct(p.net_pl_pct);
        setByInstrument(p.by_instrument);
        setInstruments((prev) => {
          const stubs = getPortfolioStyleMockInstruments();
          const have = new Set(prev.map((i) => i.name));
          const add = stubs.filter((s) => !have.has(s.name));
          return add.length ? [...prev, ...add] : prev;
        });
        setTotalClosedPL(245);
        return;
      }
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
    if (isPortfolioStyleMockEnabled()) {
      const a = getPortfolioStyleMockAlerts();
      setLiquidationAlerts(a.alerts);
      setActiveAlertsCount(a.active_count);
      return;
    }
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

  // Orders on mount; live updates via orders_update on user WS.
  useEffect(() => {
    loadOrders(true);
  }, []);

  // Tell backend selected chart symbol so price_update includes that pair
  useEffect(() => {
    selectedInstrumentRef.current = selectedInstrument ?? null;
    const ws = wsRef.current;
    if (!selectedInstrument || !ws || ws.readyState !== WebSocket.OPEN) return;
    try {
      ws.send(JSON.stringify({ type: 'watch_symbol', symbol: selectedInstrument }));
    } catch (_) {}
  }, [selectedInstrument]);

  // Liquidation alerts when portfolio opens + interval refresh
  useEffect(() => {
    if (!showPortfolioPanel) return;
    loadAlerts();
    const interval = setInterval(loadAlerts, 10000);
    return () => clearInterval(interval);
  }, [showPortfolioPanel]);

  // Closed trades: load once when portfolio opens if list still empty (desktop rail / bottom nav).
  // mobileTabTrigger also calls loadClosedOrders — noop here when length already > 0 after that path.
  useEffect(() => {
    if (!showPortfolioPanel) return;
    if (closedOrders.length > 0) return;
    void loadClosedOrders();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- loadClosedOrders is file-local async; adding it would re-run every render (unstable identity)
  }, [showPortfolioPanel, closedOrders.length]);

  // Refresh alerts after sells / close-all
  useEffect(() => {
    const onReloadAlerts = () => loadAlerts();
    window.addEventListener('reloadAlerts', onReloadAlerts);
    return () => window.removeEventListener('reloadAlerts', onReloadAlerts);
  }, []);

  // balanceUpdated event from other panels (useBalance also polls)
  useEffect(() => {
    const handleUpdateBalance = (event: any) => {
      if (event.detail && event.detail.balance !== undefined) {
        setBalance(event.detail.balance);
      }
    };
    
    const handleReloadBalance = () => {
      // useBalance polls every 15s — this hook can force-refresh
    };
    
    window.addEventListener('updateBalance', handleUpdateBalance);
    window.addEventListener('reloadBalance', handleReloadBalance);
    
    return () => {
      window.removeEventListener('updateBalance', handleUpdateBalance);
      window.removeEventListener('reloadBalance', handleReloadBalance);
    };
  }, [setBalance]);

  // After SellPanel/TradesPanel close — refetch /api/auth/me for balances/margin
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
      
      // Reuse existing WebSocket
      if (wsRef.current && (wsRef.current.readyState === WebSocket.OPEN || wsRef.current.readyState === WebSocket.CONNECTING)) {
        return;
      }
      
      // WS URL same-origin (Vite proxy in dev)
      const serverUrl = getServerUrl();
      let wsUrl: string;
      if (serverUrl === '') {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        wsUrl = `${protocol}//${window.location.host}/ws`;
      } else {
        wsUrl = serverUrl.replace('http://', 'ws://').replace('https://', 'wss://') + '/ws';
      }
      
      // WS subprotocol/auth via JWT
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
          // Cancel scheduled teardown on open
          if ((ws as any)._closeTimeout) {
            clearTimeout((ws as any)._closeTimeout);
            delete (ws as any)._closeTimeout;
          }
          // Resend chart symbol after reconnect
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
        
        // Auto-reconnect unless intentional close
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
            // Instrument prices from user WS (~5s price_update)
            // Single-symbol tick payload supported
            const raw = data.data as Record<string, unknown>;
            if (raw && typeof raw.symbol === 'string' && typeof raw.price === 'number') {
              data.data = { [raw.symbol]: { price: raw.price, change: raw.change, change_percent: raw.change_percent } };
            }


            // Merge ticks + batch sparkline points per message
            setInstruments(prevInstruments => {
              const historyAdds = new Map<string, number>();
              const prevPhForChart = priceHistoryRef.current;
              let updated = false;
              const updatedInstruments = prevInstruments.map(inst => {
                // Match instrument by several naming shapes
                let priceData = data.data[inst.name];
                
                if (!priceData) {
                  const nameWithoutSlash = inst.name.replace('/', '');
                  const nameWithSlash = inst.name.includes('/') ? inst.name : inst.name.replace(/([A-Za-z0-9]+)(USD|EUR|BTC|GBP|JPY)/i, '$1/$2');
                  priceData = data.data[nameWithoutSlash] || data.data[nameWithSlash] ||
                             data.data[inst.name.toUpperCase()] || data.data[inst.name.toLowerCase()];
                }
                // Normalize keys for backend/frontend symbol variants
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
                  
                  // Prefer user-specific modified price when present
                  let basePrice = priceData.price;
                  
                  // Resolve user id from props or storage
                  let userId: string | null = null;
                  
                  // Try props.user first
                  if (user) {
                    // Inspect user object shape
                    if (typeof user === 'object' && user !== null) {
                      // Try common id fields
                      if ('id' in user && user.id != null) {
                        userId = String(user.id);
                      } else if ('user_id' in user && user.user_id != null) {
                        userId = String(user.user_id);
                      } else if ('userId' in user && user.userId != null) {
                        userId = String(user.userId);
                      }
                    }
                  }
                  
                  // Fallback: parse stored user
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
                  
                  // Per-user modifier map
                  let modifiedData = null;
                  if (userId && priceData.modified_prices && priceData.modified_prices[userId]) {
                    const modPrice = priceData.modified_prices[userId];
                    // Modifier may be number or rich object
                    if (typeof modPrice === 'object' && modPrice !== null && 'price' in modPrice) {
                      modifiedData = modPrice;
                      const modPriceValue = typeof modifiedData.price === 'number' 
                        ? modifiedData.price 
                        : parseFloat(String(modifiedData.price));
                      basePrice = isNaN(modPriceValue) ? basePrice : modPriceValue;
                    } else if (typeof modPrice === 'number') {
                      // Legacy: numeric modifier only
                      basePrice = modPrice;
                    } else {
                      // Coerce string/other to number
                      const parsed = parseFloat(String(modPrice));
                      if (!isNaN(parsed)) {
                        basePrice = parsed;
                      }
                    }
                  }
                  
                  // Clamp base price to finite number
                  if (typeof basePrice !== 'number' || isNaN(basePrice)) {
                    basePrice = parseFloat(String(priceData.price)) || 0;
                  }
                  
                  const displayPrice = basePrice;
                  
                  // Apply modified change / change_percent when provided
                  const change = modifiedData?.change !== undefined ? modifiedData.change : priceData.change;
                  const changePercent = modifiedData?.change_percent !== undefined ? modifiedData.change_percent : priceData.change_percent;
                  
                  historyAdds.set(inst.name, displayPrice);
                  const histBase = prevPhForChart.get(inst.name) || [];
                  let mergedHistory: number[];
                  if (histBase.length === 0) {
                    mergedHistory = [displayPrice];
                  } else {
                    const last = histBase[histBase.length - 1];
                    if (Math.abs(last - displayPrice) < 1e-8) {
                      mergedHistory = histBase;
                    } else {
                      mergedHistory = [...histBase, displayPrice].slice(-30);
                    }
                  }
                  if (import.meta.env.DEV) {
                  }
                  
                  const chartPath = generateChartPath(mergedHistory);
                  
                  // Pulse chart + last bar for active symbol on /ws tick
                  // Uses refs to avoid stale closure (this effect has [] deps)
                  // Pass RAW price — Datafeed applies its own coefficient ratio from bar_update
                  // to match the chart resolution's smoothing window (not the /ws 300s default)
                  if (inst.name === selectedInstrumentRef.current && tvWidgetRef.current && widgetReadyRef.current) {
                    const rawPriceForChart = typeof priceData.price === 'number' ? priceData.price : parseFloat(String(priceData.price)) || 0;
                    const instCat = (inst.category || '').toLowerCase();
                    const isStockInst =
                      instCat === 'stock' || instCat === 'stocks' || instCat === 'etf';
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
                    // Merge 24h stats when API sends them
                    high24h: priceData.high_24h !== undefined ? priceData.high_24h : inst.high24h,
                    low24h: priceData.low_24h !== undefined ? priceData.low_24h : inst.low24h,
                    volume24h: priceData.volume_24h !== undefined ? priceData.volume_24h : inst.volume24h
                  };
                }
                return inst;
              });
              

              if (updated) {
                // Re-render when selected row price moves
              } else {
              }
              
              pendingPriceAddsRef.current = historyAdds;
              return updatedInstruments;
            });
            setPriceHistory(prevPh => {
              const adds = pendingPriceAddsRef.current;
              if (!adds || adds.size === 0) return prevPh;
              const next = new Map(prevPh);
              for (const [sym, price] of adds) {
                const cur = next.get(sym) || [];

                if (cur.length === 0) {
                  next.set(sym, [price]);
                } else {
                  const last = cur[cur.length - 1];

                  // If price didn't change — keep array as-is (no duplicates)
                  if (Math.abs(last - price) < 1e-8) {
                    next.set(sym, cur);
                  } else {
                    // Append new value and keep max 30 points
                    const updated = [...cur, price].slice(-30);
                    next.set(sym, updated);
                  }
                }
              }
              return next;
            });
            if (priceUpdateBlinkRequestedRef.current) {
              priceUpdateBlinkRequestedRef.current = false;
              setLastPriceBlinkAt(Date.now());
            }
          } else if (data.type === 'orders_update' && data.data) {
            // orders_update on WS — skip REST poll while connected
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
        // Clear socket ref on constructor failure
        wsRef.current = null;
        if (isMounted) {
          // Retry connect in 3s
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


  // Watchlist exchange picklist from exchangeStatusMap (/api/market/exchange-status), not current page chunk.
  const watchlistExchangeOptions = useMemo(() => {
    const options: { value: string; label: string }[] = [];
    for (const key of Object.keys(exchangeStatusMap)) {
      options.push({ value: key, label: key });
    }
    options.sort((a, b) => a.label.localeCompare(b.label));
    return options;
  }, [exchangeStatusMap]);

  // Apply category, exchange, session, and text filters
  const filteredInstruments = useMemo(() => {
    const disabledSet = new Set((disabledMarkets || []).map((m) => m.toLowerCase()));
    const filterByCategory = (cat: string | null): Instrument[] => {
      if (!cat) return instruments;
      if (cat === 'favorites') {
        return instruments.filter((instrument) => {
          const name = instrument.name || '';
          return (
            favoriteInstruments.has(name) ||
            favoriteInstruments.has(name.replace(/\//g, '').toUpperCase())
          );
        });
      }
      return instruments.filter((instrument) => {
        const c = (instrument.category || '').toLowerCase();
        const sel = cat.toLowerCase();
        if (sel === 'stock') {
          return c === 'stock' || c === 'stocks';
        }
        if (sel === 'etf') {
          if (disabledSet.has('etf')) return false;
          return c === 'etf';
        }
        if (sel === 'crypto') return c === 'crypto' || c === 'cryptocurrency';
        return c === sel;
      });
    };

    let categoryForFilter: string | null = selectedCategory;
    const searchTrim = watchlistSearch.trim().toLowerCase();
    const dataCat = instrumentsDataCategoryRef.current;

    // Stale-while-revalidate: show previous category's instruments (dimmed) while next
    // category loads to avoid layout shift. Intentionally excluded for 'favorites' —
    // showing a different category's instruments on the favorites tab is misleading.
    if (
      !searchTrim &&
      instruments.length > 0 &&
      dataCat != null &&
      selectedCategory !== dataCat &&
      selectedCategory !== 'favorites' &&
      dataCat !== 'favorites'
    ) {
      if (
        filterByCategory(selectedCategory).length === 0 &&
        filterByCategory(dataCat).length > 0
      ) {
        categoryForFilter = dataCat;
      }
    }

    let filtered = filterByCategory(categoryForFilter);

    if (searchTrim) {
      filtered = filtered.filter((instrument) => {
        const name = (instrument.name || '').toLowerCase();
        const desc = (instrument.description || instrument.companyName || '').toLowerCase();
        return name.includes(searchTrim) || desc.includes(searchTrim);
      });
    }
    const seen = new Set<string>();
    filtered = filtered.filter((item) => {
      const key = (item.name || '').replace(/\//g, '').toUpperCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    return filtered;
  }, [selectedCategory, instruments, favoriteInstruments, watchlistSearch, disabledMarkets]);

  // Watchlist slice: full server page when paginated; else cap by watchlistDisplayedCount
  const watchlistInstruments = useMemo(() => {
    if (instrumentsTotal != null) return filteredInstruments;
    return filteredInstruments.slice(0, watchlistDisplayedCount);
  }, [filteredInstruments, watchlistDisplayedCount, instrumentsTotal]);

  const visibleInstruments = useMemo(
    () => watchlistInstruments.slice(0, Math.min(visibleCount, watchlistInstruments.length)),
    [watchlistInstruments, visibleCount]
  );

  useEffect(() => {
  }, [watchlistInstruments]);

  // Load more: next API page or expand local window
  const loadMoreWatchlist = useCallback(() => {
    if (instrumentsTotal != null && instruments.length < instrumentsTotal) {
      loadMoreInstrumentsFromApi();
    } else if (watchlistDisplayedCount < filteredInstruments.length) {
      setWatchlistDisplayedCount(prev => Math.min(prev + WATCHLIST_PAGE_SIZE, filteredInstruments.length));
    }
  }, [instrumentsTotal, instruments.length, filteredInstruments.length, watchlistDisplayedCount, loadMoreInstrumentsFromApi]);

  const watchlistLenRef = useRef(0);
  const visibleCountRef = useRef(visibleCount);
  const loadingMoreInstrumentsRef = useRef(loadingMoreInstruments);
  const loadMoreWatchlistRef = useRef(loadMoreWatchlist);
  const canLoadMoreDataRef = useRef(false);

  watchlistLenRef.current = watchlistInstruments.length;
  visibleCountRef.current = visibleCount;
  loadingMoreInstrumentsRef.current = loadingMoreInstruments;
  loadMoreWatchlistRef.current = loadMoreWatchlist;
  canLoadMoreDataRef.current =
    (instrumentsTotal != null && instruments.length < instrumentsTotal) ||
    (instrumentsTotal === null && watchlistDisplayedCount < filteredInstruments.length);

  // Infinite scroll: reveal more rows + invoke existing loadMore when user reaches end of loaded data
  useEffect(() => {
    if (loadingInstruments) return;
    const targets = [loadMoreRef.current, loadMoreMobileRef.current].filter(
      (n): n is HTMLDivElement => n != null
    );
    if (targets.length === 0) return;

    let debounceId: ReturnType<typeof setTimeout> | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.some((e) => e.isIntersecting);
        if (!hit) return;

        setVisibleCount((prev) => {
          const max = watchlistLenRef.current;
          if (prev >= max) return prev;
          return Math.min(prev + 20, max);
        });

        if (debounceId) clearTimeout(debounceId);
        debounceId = setTimeout(() => {
          debounceId = null;
          if (!canLoadMoreDataRef.current || loadingMoreInstrumentsRef.current) return;
          if (visibleCountRef.current < watchlistLenRef.current - 5) return;
          loadMoreWatchlistRef.current();
        }, 200);
      },
      { root: null, rootMargin: '300px', threshold: 0 }
    );

    targets.forEach((t) => observer.observe(t));
    return () => {
      if (debounceId) clearTimeout(debounceId);
      targets.forEach((t) => observer.unobserve(t));
      observer.disconnect();
    };
  }, [loadingInstruments, showMobileWatchlist]);

  // Reset visible count on filter change
  useEffect(() => {
    setWatchlistDisplayedCount(WATCHLIST_PAGE_SIZE);
    setVisibleCount(20);
  }, [selectedCategory, watchlistSearch, watchlistExchangeFilter]);

  // Scroll the highlighted instrument into view after watchlist opens and load completes.
  // Clears pendingScrollToSymbolRef on close to avoid stale scroll on next open.
  useEffect(() => {
    if (!showMobileWatchlist) {
      pendingScrollToSymbolRef.current = null;
      return;
    }
    const sym = pendingScrollToSymbolRef.current;
    if (!sym || loadingInstruments) return;
    const rafId = requestAnimationFrame(() => {
      const container = mobileWatchlistListScrollRef.current;
      if (!container) return;
      const row = container.querySelector<HTMLElement>(`[data-symbol="${CSS.escape(sym)}"]`);
      if (row) {
        // Position the row so it sits ~15% from the bottom of the visible area
        // (avoids it being hidden behind the bottom nav).
        const offset = container.clientHeight * 0.15;
        const targetTop = row.offsetTop - container.clientHeight + row.offsetHeight + offset;
        container.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
        pendingScrollToSymbolRef.current = null;
      }
    });
    return () => cancelAnimationFrame(rafId);
  }, [showMobileWatchlist, loadingInstruments]);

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

  // Category tabs from backend catalog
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

  /** Desktop sidebar: forex first (primary). Mobile overlay: crypto before forex (matches MobileHomeMarketTabs). */
  const { watchlistCategoriesDesktop, watchlistCategoriesMobile } = useMemo(() => {
    const desktopOrder = [
      { id: 'favorites', label: t.categories.favorites },
      { id: 'forex', label: t.categories.currencies },
      { id: 'crypto', label: t.categories.crypto },
      { id: 'stock', label: t.stocksCategory || 'Stocks' },
      { id: 'etf', label: t.categoryEtf || 'ETF' },
      { id: 'commodity', label: t.categories.commodity || 'Commodities' },
      { id: 'indices', label: t.categories.indices },
      { id: 'ipo', label: 'IPO' },
    ];
    const mobileOrder = [
      { id: 'favorites', label: t.categories.favorites },
      { id: 'crypto', label: t.categories.crypto },
      { id: 'forex', label: t.categories.currencies },
      { id: 'stock', label: t.stocksCategory || 'Stocks' },
      { id: 'etf', label: t.categoryEtf || 'ETF' },
      { id: 'commodity', label: t.categories.commodity || 'Commodities' },
      { id: 'indices', label: t.categories.indices },
      { id: 'ipo', label: 'IPO' },
    ];

    // Hide empty/disabled categories (always keep favorites)
    // Alias backend labels stocks/crypto ↔ stock/crypto tabs
    const categoryAliases: Record<string, string[]> = {
      stock: ['stock', 'stocks'],
      crypto: ['crypto', 'cryptocurrency'],
    };
    const hasCategory = (id: string) => {
      const aliases = categoryAliases[id] || [id];
      return aliases.some(a => availableCategories.has(a));
    };
    const disabledSet = new Set((disabledMarkets || []).map(m => m.toLowerCase()));
    const filterCats = (all: typeof desktopOrder) =>
      all.filter(cat =>
        cat.id === 'favorites' || (hasCategory(cat.id) && !disabledSet.has(cat.id))
      );
    return {
      watchlistCategoriesDesktop: filterCats(desktopOrder),
      watchlistCategoriesMobile: filterCats(mobileOrder),
    };
  }, [availableCategories, disabledMarkets, t.categories, t.stocksCategory, t.categoryEtf]);

  const syncMobileWatchlistCategoryIndicator = useCallback(() => {
    if (!selectedCategory) {
      setMobileWatchlistCategoryIndicator({ left: 0, width: 0 });
      return;
    }
    const row = mobileWatchlistCategoryTabsInnerRef.current;
    const btn = mobileWatchlistCategoryTabRefs.current[selectedCategory];
    if (!row || !btn) {
      setMobileWatchlistCategoryIndicator({ left: 0, width: 0 });
      return;
    }
    setMobileWatchlistCategoryIndicator({
      left: btn.offsetLeft,
      width: btn.offsetWidth,
    });
    const activeBtn = mobileWatchlistCategoryTabRefs.current[selectedCategory ?? ''];
    if (activeBtn) {
      activeBtn.scrollIntoView({
        behavior: 'instant',
        block: 'nearest',
        inline: 'nearest',
      });
    }
  }, [selectedCategory]);

  useLayoutEffect(() => {
    syncMobileWatchlistCategoryIndicator();
  }, [syncMobileWatchlistCategoryIndicator, watchlistCategoriesMobile, showMobileWatchlist]);

  useEffect(() => {
    const row = mobileWatchlistCategoryTabsInnerRef.current;
    if (!row || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => syncMobileWatchlistCategoryIndicator());
    ro.observe(row);
    return () => ro.disconnect();
  }, [syncMobileWatchlistCategoryIndicator]);

  useEffect(() => {
    const onResize = () => syncMobileWatchlistCategoryIndicator();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [syncMobileWatchlistCategoryIndicator]);

  /** Mobile portfolio tabs — sliding underline (same geometry / style as watchlist category tabs). */
  const syncPortfolioTabIndicator = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (!showPortfolioPanel) {
      setPortfolioTabIndicator({ left: 0, width: 0 });
      return;
    }
    const row = portfolioTabsInnerRef.current;
    const btn = portfolioTabButtonRefs.current[portfolioTab];
    if (!row || !btn) {
      setPortfolioTabIndicator({ left: 0, width: 0 });
      return;
    }
    setPortfolioTabIndicator({
      left: btn.offsetLeft,
      width: btn.offsetWidth,
    });
    const activeBtn = portfolioTabButtonRefs.current[portfolioTab];
    if (activeBtn) {
      activeBtn.scrollIntoView({
        behavior: 'instant',
        block: 'nearest',
        inline: 'nearest',
      });
    }
  }, [portfolioTab, showPortfolioPanel]);

  useLayoutEffect(() => {
    syncPortfolioTabIndicator();
  }, [syncPortfolioTabIndicator]);

  useEffect(() => {
    const row = portfolioTabsInnerRef.current;
    if (!row || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => syncPortfolioTabIndicator());
    ro.observe(row);
    return () => ro.disconnect();
  }, [syncPortfolioTabIndicator]);

  useEffect(() => {
    const onResize = () => syncPortfolioTabIndicator();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [syncPortfolioTabIndicator]);

  // selectedData tracks instruments[] updates.
  // If symbol missing (e.g. opened from Sell), show stable header until reload.
  // Prevents stale pair label above chart.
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

  /** Mobile Trade: data-only rows for lightweight Trading conditions (STEP H). */
  const mobileTradingConditionsRows = useMemo(() => {
    if (!selectedData) return [] as { key: string; label: string; value: string }[];
    const rows: { key: string; label: string; value: string }[] = [];

    const ms =
      selectedData.marketStatus ??
      (() => {
        const raw = getMarketStatus(selectedData.category, selectedData.exchange);
        return {
          isOpen: raw.isOpen,
          statusText: raw.isOpen ? t.marketStatus.open : t.marketStatus.closed,
        };
      })();
    rows.push({
      key: 'market',
      label: t.tradingConditionsMarketStatus,
      value: ms.statusText,
    });

    const sym = selectedData.name?.trim();
    if (sym) {
      rows.push({
        key: 'symbol',
        label: t.tradingConditionsSymbol,
        value: sym,
      });
    }

    const dn = selectedData.companyName?.trim();
    if (dn && dn !== sym) {
      rows.push({
        key: 'displayName',
        label: t.instName,
        value: dn,
      });
    }

    const cat = selectedData.category?.trim();
    if (cat) {
      const categoryMap: Record<string, string> = {
        crypto: t.categoryCrypto || 'Crypto',
        forex: t.categoryForex || 'Forex',
        stock: t.categoryStock || 'Stocks',
        etf: t.categoryEtf || 'ETF',
        commodity: t.categoryCommodity || 'Commodities',
        indices: t.categoryIndices || 'Indices',
        bonds: t.categoryBonds || 'Bonds',
      };
      rows.push({
        key: 'category',
        label: t.tradingConditionsCategory,
        value: categoryMap[cat] ?? cat,
      });
    }

    const ex = selectedData.exchange?.trim();
    if (ex) {
      rows.push({
        key: 'exchange',
        label: t.tradingConditionsExchange,
        value: ex,
      });
    }

    const minQ = selectedData.minQuantity;
    if (minQ != null && Number.isFinite(Number(minQ))) {
      rows.push({
        key: 'minQty',
        label: t.tradingConditionsMinSize,
        value: String(minQ),
      });
    }

    const sess = selectedData.session?.trim();
    if (sess) {
      rows.push({
        key: 'session',
        label: t.tradingConditionsSession,
        value: sess,
      });
    }

    return rows;
  }, [selectedData, t]);

  /** Display price for selection (crypto / small-notional formatting) */
  const selectedPriceNum = useMemo(() => {
    if (!selectedData) return NaN;
    const n = (parseFloat(selectedData.sellPrice) + parseFloat(selectedData.buyPrice)) / 2;
    return Number.isFinite(n) ? n : NaN;
  }, [selectedData]);
  const selectedPriceStr = Number.isFinite(selectedPriceNum) ? formatPrice(selectedPriceNum, selectedData?.category) : '—';

  // Default quantity when order panel opens; Advanced orders section expanded (inner SL/TP/Buy-when toggles stay false by default).
  const prevShowOrderPanelRef = useRef(false);
  useEffect(() => {
    const opened = showOrderPanel && !prevShowOrderPanelRef.current;
    if (opened) {
      setShowAdvancedOrders(true);
      if (selectedData?.minQuantity != null) {
        const mq = quantityStep(selectedData.minQuantity);
        const decimals = decimalPlacesFromMinQuantity(mq);
        setQuantity(formatQuantityStringFromNumber(mq, decimals));
      }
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
        if (showOrderPanel) { closeOrderPanel(); return; }
        if (showSellPanel) { closeSellPanel(); return; }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeAllInstrument, closeConfirmOrderId, showOrderConfirm, showSellConfirm, showOrderPanel, showSellPanel, closeOrderPanel, closeSellPanel]);

  // updateLastBar from TV hook
  const updateLastBar = useCallback((symbol: string, price: number) => {
    updateLastBarFromHook(symbol, price);
  }, [updateLastBarFromHook]);


  // Expose updateLastBar via ref + window for deep children
  useEffect(() => {
    if (typeof setChartInterval === 'function') {
      setChartIntervalRef.current = setChartInterval;
      // Mirror on window for legacy call sites
      if (import.meta.env.DEV) {
        (window as any).__setChartIntervalFn = setChartInterval;
      }
    } else {
      // Clear globals on teardown
      setChartIntervalRef.current = null;
      if (import.meta.env.DEV) {
        delete (window as any).__setChartIntervalFn;
      }
    }
  }, [setChartInterval, widgetReady]);

  // Dev-only: expose setChartInterval on window
  useEffect(() => {
    if (import.meta.env.DEV) {
      // Proxy reads latest ref (avoids stale closures)
      (window as any).setChartInterval = (interval: string) => {
        // Resolve implementation ref → window
        const fn = setChartIntervalRef.current || (window as any).__setChartIntervalFn;
        
        // Guard callable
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

  // Map last price to Y% inside visible plot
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

  // TradingView order line for working price
  // Color by tick direction
  useEffect(() => {
    if (!Number.isFinite(selectedPriceNum)) return;
    const prev = prevPriceRef.current;
    if (prev !== null && prev !== selectedPriceNum) {
      setPriceDirection(selectedPriceNum > prev ? 'up' : 'down');
    }
    prevPriceRef.current = selectedPriceNum;
  }, [selectedPriceNum, lastPriceBlinkAt]);

  // Reset tick color on symbol change
  useEffect(() => {
    prevPriceRef.current = null;
    setPriceDirection(null);
  }, [selectedInstrument]);

  // Push selectedInstrument into TV
  useEffect(() => {
    if (!selectedInstrument) {
      return;
    }
    
    
    // Immediate update when widget ready
    if (widgetReady && tvWidget) {
      try {

        void updateChartSymbol(selectedInstrument);

        
        const inst = instruments.find(i => i.name === selectedInstrument);
        const cat = (inst?.category || '').toLowerCase();
        const isStock = cat === 'stock' || cat === 'stocks' || cat === 'etf';
        try {
          const w = tvWidget as any;
          if (isStock && typeof w.activeChart === 'function') {
            const chart = w.activeChart();
            const res = chart.resolution?.() || '';
            if (res === '1' || res === '5') {
              chart.setResolution('60');
            }
          }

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
              ? `[data-value="1"][aria-disabled="true"],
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
    // Widget pending — effect above will replay
  }, [selectedInstrument, widgetReady, updateChartSymbol, tvWidget]);

  // Sell panel forces 1D resolution.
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

  useEffect(() => {
    if (!showPortfolioPanel && selectedInstrument && widgetReady && tvWidget && chartContainerRef.current) {
      const timer = setTimeout(() => {
        if (tvWidget && chartContainerRef.current && !showPortfolioPanel && selectedInstrument) {
          updateChartSymbol(selectedInstrument);
        }
      }, 300);
      
      return () => clearTimeout(timer);
    } else if (!showPortfolioPanel && !selectedInstrument && instruments.length > 0) {
      const instrumentToSelect = savedSelectedInstrument || instruments[0]?.name;
      if (instrumentToSelect) {
        setSelectedInstrument(instrumentToSelect);
      }
    }
  }, [showPortfolioPanel, selectedInstrument, widgetReady, updateChartSymbol, tvWidget, instruments, savedSelectedInstrument]);

  const handleBackToMenu = () => {
    if (profileTab === 'support' && profileSection === 'support-chat') {
      if (supportChatOpenedFromProfileHubRef.current) {
        setProfileSection('support-menu');
      } else {
        setProfileSection(null);
        setProfileTab('profile');
        setIsMenuView(true);
      }
      supportChatOpenedFromProfileHubRef.current = false;
      return;
    }
    if (profileTab === 'support' && profileSection === 'support-menu') {
      setProfileSection(null);
      setProfileTab('profile');
      setIsMenuView(true);
      return;
    }
    setIsMenuView(true);
  };

  const onToggleTheme = (closeProfileDrawer?: boolean) => {
    const newDark = !isDarkMode;

    document.documentElement.style.colorScheme = newDark ? 'dark' : 'light';

    localStorage.setItem('theme', newDark ? 'dark' : 'light');

    if (newDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    /**
     * CRITICAL iOS FIX: syncThemeColorMeta takes ~60ms (forceRepaintHard calls
     * void offsetHeight). In that window, CSS vars are already updated but
     * html/body inline styles are still the OLD colour — iOS can composite
     * a frame with conflicting state, leaving a stale stripe.
     * Solution: pre-set inline styles synchronously HERE, before syncThemeColorMeta.
     */
    const _mobile = window.matchMedia('(max-width:767px)').matches;
    const _immBg = newDark ? (_mobile ? '#0f1419' : '#1c2532') : '#f8fafc';

    {
      document.documentElement.style.backgroundColor = _immBg;
      document.body.style.backgroundColor = _immBg;
      const _rootEl = document.getElementById('root');
      if (_rootEl) _rootEl.style.backgroundColor = _immBg;
      if (_mobile) {
        const _selector = '.trading-terminal-root, .tt-safe-area-strip, .tt-terminal-mobile-topbar, .tt-mobile-watchlist-header, .tt-mobile-home-overlay, .tt-profile-header, .tt-mobile-profile-drawer, .tt-profile-panel';
        const _els = Array.from(document.querySelectorAll<HTMLElement>(_selector));
        _els.forEach(el => {
          el.style.setProperty('background-color', _immBg, 'important');
          void el.offsetHeight;
        });
      }
    }

    syncThemeColorMeta();

    forceDocumentElementRepaint();

    setIsDarkMode(newDark);

    void savePreferencesToServer({ preferred_theme: newDark ? 'dark' : 'light' });
    if (closeProfileDrawer) {
      requestCloseDesktopProfilePanel();
    }
  };

  const currentTitle = getProfileInnerTitle(profileTab, profileSection, t);
  const showProfileOverviewSubtitle = profileSection === null && profileTab === 'profile';

  const showProfileHeaderChatShortcut = !(
    profileTab === 'support' && profileSection === 'support-chat'
  );

  const handleProfileCredentialsSubmit = async (
    e: React.FormEvent,
    mode: 'email' | 'password',
  ) => {
    e.preventDefault();
    const token = localStorage.getItem('auth_token');
    if (!token) {
      toast.error(t.profile?.profileError || 'Not authenticated');
      return;
    }
    if (mode === 'password') {
      const nextPassword = editNewPassword.trim();
      if (nextPassword !== editConfirmNewPassword.trim()) {
        toast.error(t.profile?.passwordMismatch || 'New passwords do not match');
        return;
      }
    }
    if (mode === 'email') {
      if (!isProfileUsernameValid(editUsername)) {
        toast.error(t.profile?.invalidUsername || 'Please enter a valid username');
        return;
      }
      if (!isProfileEmailValid(editEmail)) {
        toast.error(t.profile?.invalidEmail || 'Please enter a valid email');
        return;
      }
    }
    const trimmedUsername = editUsername.trim();
    const trimmedEmail = editEmail.trim();
    setProfileSaving(true);
    try {
      const serverUrl = getServerUrl();
      const body: Record<string, string> = {
        username: trimmedUsername,
        email: trimmedEmail,
      };
      if (mode === 'password') {
        body.current_password = editCurrentPassword;
        body.new_password = editNewPassword.trim();
      }
      const res = await fetch(`${serverUrl}/api/auth/me`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (res.ok && data.success !== false) {
        toast.success(t.profile?.profileSaved || 'Profile updated');
        setEditCurrentPassword('');
        setEditNewPassword('');
        setEditConfirmNewPassword('');
        setDisplayUser(data);
        if (onUserUpdate) onUserUpdate(data);
        setSettingsCredentialsFocus(null);
        try {
          localStorage.setItem('user', JSON.stringify(data));
        } catch (_) {}
      } else {
        const apiMessage = getApiErrorMessage(
          data as { error?: string; errmsg?: string; detail?: unknown },
          '',
        );
        const fallback = t.profile?.profileError || 'Failed to update profile';
        if (mode === 'password' && apiMessage) {
          if (isWrongCurrentPasswordApiMessage(apiMessage)) {
            toast.error(t.profile?.wrongCurrentPassword || 'Incorrect current password');
          } else {
            toast.error(apiMessage || fallback);
          }
        } else {
          toast.error(apiMessage || fallback);
        }
      }
    } catch {
      toast.error(t.profile?.profileError || 'Failed to update profile');
    } finally {
      setProfileSaving(false);
    }
  };

  const profileContent = (
    <div className="tt-profile-panel">

          <div className="tt-profile-header">
            <div className="relative z-10 flex w-full items-center justify-between gap-2 md:hidden">
              {isMenuView ? (
                <div className="flex min-h-[44px] w-full items-center gap-2">
  
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    <div className="tt-profile-avatar shrink-0">
                      {effectiveUser?.avatar_url ? (
                        <img
                          src={`${getServerUrl()}${effectiveUser.avatar_url}?token=${localStorage.getItem('auth_token') || ''}&t=${avatarTs}`}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span>
                          {(effectiveUser?.username || '?')[0].toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="tt-profile-header-text min-w-0">
                      <h2>{effectiveUser?.username ?? '?'}</h2>
                      <p>
                        {effectiveUser?.email?.trim()
                          ? effectiveUser.email
                          : (t.accountManagement || 'Account management')}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    {showProfileHeaderChatShortcut && (
                      <button
                        type="button"
                        onClick={openMobileProfileSupportChat}
                        className="tt-profile-chat-btn"
                        title={t.supportChat || 'Support Chat'}
                        aria-label={t.supportChat || 'Support Chat'}
                      >
                        <Headphones className="h-5 w-5 shrink-0" />
                        <UnreadCornerBadge count={unreadChatCount} kind="chat" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => requestCloseDesktopProfilePanel()}
                      className="tt-profile-header-close"
                    >
                      <X className="h-5 w-5 shrink-0" />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="tt-profile-header-inner-leading">
                    <button
                      type="button"
                      onClick={handleBackToMenu}
                      className="tt-profile-back-btn shrink-0"
                      aria-label={t.backButton || 'Back'}
                    >
                      <ChevronLeft className="h-5 w-5 shrink-0" />
                    </button>
                    <div className="tt-profile-header-inner-text">
                      {profileTab === 'support' && profileSection === 'support-chat' ? (
                        <h2 className="tt-profile-header-title">
                          <span className="inline-flex min-w-0 max-w-full items-center gap-2">
                            <span className="tt-chat-header-section-icon shrink-0" aria-hidden>
                              <Headphones className="h-[18px] w-[18px]" />
                            </span>
                            <span className="min-w-0 truncate">{currentTitle}</span>
                            {unreadChatCount > 0 ? (
                              <span className="tt-notifications-count shrink-0">{unreadChatCount}</span>
                            ) : null}
                          </span>
                        </h2>
                      ) : (
                        <>
                          <h2 className="tt-profile-header-title">{currentTitle}</h2>
                          {showProfileOverviewSubtitle && (
                            <p className="tt-profile-header-subtitle">
                              {t.accountManagement || 'Account management'}
                            </p>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center justify-end gap-1">
                    {showProfileHeaderChatShortcut && (
                      <button
                        type="button"
                        onClick={openMobileProfileSupportChat}
                        className="tt-profile-chat-btn"
                        title={t.supportChat || 'Support Chat'}
                        aria-label={t.supportChat || 'Support Chat'}
                      >
                        <Headphones className="h-5 w-5 shrink-0" />
                        <UnreadCornerBadge count={unreadChatCount} kind="chat" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => requestCloseDesktopProfilePanel()}
                      className="tt-profile-header-close"
                    >
                      <X className="h-5 w-5 shrink-0" />
                    </button>
                  </div>
                </>
              )}
            </div>

            <div className="relative z-10 hidden w-full items-center justify-between gap-2 md:flex">
              {isMenuView ? (
                <>
                  <div className="tt-profile-header-inner min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <div className="tt-profile-avatar">
                        {effectiveUser?.avatar_url ? (
                          <img
                            src={`${getServerUrl()}${effectiveUser.avatar_url}?token=${localStorage.getItem('auth_token') || ''}&t=${avatarTs}`}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span>
                            {(effectiveUser?.username || '?')[0].toUpperCase()}
                          </span>
                        )}
                      </div>

                      <div className="tt-profile-header-text min-w-0">
                        <h2>{effectiveUser?.username ?? '?'}</h2>
                        <p>
                          {effectiveUser?.email?.trim()
                            ? effectiveUser.email
                            : (t.accountManagement || 'Account management')}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex h-10 w-[5.25rem] shrink-0 items-center justify-end gap-1 md:w-10">
                    {showProfileHeaderChatShortcut && (
                      <button
                        type="button"
                        onClick={openMobileProfileSupportChat}
                        className="tt-profile-chat-btn md:hidden"
                        title={t.supportChat || 'Support Chat'}
                        aria-label={t.supportChat || 'Support Chat'}
                      >
                        <Headphones className="h-5 w-5 shrink-0" />
                        <UnreadCornerBadge count={unreadChatCount} kind="chat" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => requestCloseDesktopProfilePanel()}
                      className="tt-profile-header-close"
                    >
                      <X className="h-5 w-5 shrink-0" />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="tt-profile-header-inner-leading">
                    <button
                      type="button"
                      onClick={handleBackToMenu}
                      className="tt-profile-back-btn shrink-0"
                      aria-label={t.backButton || 'Back'}
                    >
                      <ChevronLeft className="h-5 w-5 shrink-0" />
                    </button>
                    <div className="tt-profile-header-inner-text">
                      <h2 className="tt-profile-header-title">{currentTitle}</h2>
                      {showProfileOverviewSubtitle && (
                        <p className="tt-profile-header-subtitle">
                          {t.accountManagement || 'Account management'}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex h-10 shrink-0 items-center justify-end gap-1 md:min-w-[2.5rem]">
                    {showProfileHeaderChatShortcut && (
                      <button
                        type="button"
                        onClick={openMobileProfileSupportChat}
                        className="tt-profile-chat-btn md:hidden"
                        title={t.supportChat || 'Support Chat'}
                        aria-label={t.supportChat || 'Support Chat'}
                      >
                        <Headphones className="h-5 w-5 shrink-0" />
                        <UnreadCornerBadge count={unreadChatCount} kind="chat" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => requestCloseDesktopProfilePanel()}
                      className="tt-profile-header-close"
                    >
                      <X className="h-5 w-5 shrink-0" />
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {isMenuView ? (
          <div className="tt-profile-panel-content tt-scrollbar-glass">
          <ProfilePanelTabs
            profileTab={profileTab}
            setProfileTab={setProfileTab}
            setProfileSection={setProfileSection}
            setIsMenuView={setIsMenuView}
            t={t}
            unreadChatCount={unreadChatCount}
            onLogoutClick={
              onLogout
                ? () => {
                    setGeneralConfirm({
                      title: t.profile?.logout || 'Logout',
                      message: t.profile?.logoutConfirm || 'Are you sure you want to logout?',
                      danger: true,
                      confirmLabel: t.profile?.logout || 'Logout',
                      onConfirm: () => {
                        setGeneralConfirm(null);
                        onLogout();
                      },
                    });
                  }
                : undefined
            }
          />
          </div>
          ) : (
          <div className="tt-panel-content">
            {profileTab === 'profile' && !effectiveUser && (
              <div className="min-w-0">
                <div className="tt-empty-state">
                  <p className="tt-empty-text">
                    {t.loadingProfile || 'Loading profile...'}
                  </p>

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
                    className="tt-link-btn"
                  >
                    {t.retryButton || 'Retry'}
                  </button>
                </div>
              </div>
            )}
            {profileTab === 'profile' && effectiveUser && (
              <div className="tt-panel-stack">
               
                <div className="tt-profile-card">
                  <div className="tt-profile-card-inner">

                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          'tt-avatar-wrapper group',
                          avatarUploading && 'loading',
                          avatarUploading && 'pointer-events-none',
                        )}
                        aria-busy={isAvatarLoading}
                      >
                        {effectiveUser.avatar_url ? (
                          <div className="tt-avatar-inner">
                            <ProfileAvatarImage
                              src={`${getServerUrl()}${effectiveUser.avatar_url}?token=${localStorage.getItem('auth_token') || ''}&t=${avatarTs}`}
                              onDecoded={() => setAvatarLoaded(true)}
                              onClick={() => avatarInputRef.current?.click()}
                            />
                          </div>
                        ) : (
                          <div className="tt-avatar-inner">
                            <button
                              type="button"
                              className="tt-avatar tt-avatar--placeholder"
                              onClick={() => avatarInputRef.current?.click()}
                              disabled={avatarUploading}
                            >
                              {(effectiveUser.username || '?')[0].toUpperCase()}
                            </button>
                          </div>
                        )}
                        <button
                          type="button"
                          className="tt-avatar-edit"
                          onClick={(e) => {
                            e.stopPropagation();
                            avatarInputRef.current?.click();
                          }}
                          disabled={avatarUploading}
                          title={t.profile?.changeAvatar || 'Change avatar'}
                          aria-label={t.profile?.changeAvatar || 'Change avatar'}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        {effectiveUser.avatar_url ? (
                          <button
                            type="button"
                            className="tt-avatar-remove"
                            onClick={(e) => {
                              e.stopPropagation();
                              setGeneralConfirm({
                                title: 'Delete avatar',
                                message:
                                  'Are you sure you want to remove your profile picture?',
                                danger: true,
                                confirmLabel: 'Delete',
                                onConfirm: () => {
                                  setGeneralConfirm(null);
                                  void (async () => {
                                    const tk = localStorage.getItem('auth_token');
                                    if (!tk) return;
                                    setAvatarUploading(true);
                                    try {
                                      const res = await fetch(
                                        `${getServerUrl()}/api/user/avatar`,
                                        {
                                          method: 'DELETE',
                                          headers: { Authorization: `Bearer ${tk}` },
                                        },
                                      );
                                      if (res.ok) {
                                        setAvatarTs(Date.now());
                                        const meRes = await fetch(
                                          `${getServerUrl()}/api/auth/me`,
                                          {
                                            headers: {
                                              Authorization: `Bearer ${tk}`,
                                              Accept: 'application/json',
                                            },
                                          },
                                        );
                                        if (meRes.ok) {
                                          const d = await meRes.json();
                                          setDisplayUser(d);
                                          onUserUpdate?.(d);
                                          try {
                                            localStorage.setItem(
                                              'user',
                                              JSON.stringify(d),
                                            );
                                          } catch {}
                                        }
                                      }
                                    } catch (_) {}
                                    finally {
                                      setAvatarUploading(false);
                                    }
                                  })();
                                },
                              });
                            }}
                            title={t.profile?.removeAvatar || 'Remove avatar'}
                            aria-label={t.profile?.removeAvatar || 'Remove avatar'}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        ) : null}
                        {isAvatarLoading ? (
                          <div className="tt-avatar-loading" aria-hidden>
                            <div className="tt-avatar-spinner" />
                          </div>
                        ) : null}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="tt-profile-username">
                          {effectiveUser.username}
                        </h3>

                        {effectiveUser.email && (
                          <p className="tt-profile-email">
                            <Mail className="tt-profile-email-icon" />
                            <span className="truncate">{effectiveUser.email}</span>
                          </p>
                        )}
                      </div>

                    </div>

                  </div>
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

                    if (file.size > 5 * 1024 * 1024) {
                      toast.error(t.profile?.avatarMaxSize || 'Max file size: 5 MB');
                      return;
                    }

                    setAvatarUploading(true);

                    try {
                      const fd = new FormData();
                      fd.append('file', file);

                      const res = await fetch(`${getServerUrl()}/api/user/avatar`, {
                        method: 'POST',
                        headers: { Authorization: `Bearer ${tk}` },
                        body: fd
                      });

                      if (res.ok) {
                        setAvatarTs(Date.now());

                        const meRes = await fetch(`${getServerUrl()}/api/auth/me`, {
                          headers: { Authorization: `Bearer ${tk}` }
                        });

                        if (meRes.ok) {
                          const d = await meRes.json();
                          setDisplayUser(d);
                          onUserUpdate?.(d);
                          try { localStorage.setItem('user', JSON.stringify(d)); } catch {}
                        }
                      } else {
                        toast.error(t.profile?.avatarError || 'Failed to upload avatar');
                      }
                    } catch {
                      toast.error(t.profile?.avatarError || 'Failed to upload avatar');
                    } finally {
                      setAvatarUploading(false);
                      if (avatarInputRef.current) avatarInputRef.current.value = '';
                    }
                  }}
                />

                {(profileSection === 'account' || profileSection === null) && (
                  <>
                {/* Account Info Cards */}
                <div className="space-y-2">
                  <ProfileInfoCards username={effectiveUser.username} email={effectiveUser.email} t={t} />
                </div>

                  </>
                )}

                {profileSection === 'verification' && (() => {
                  const isPending = idVerificationStatus === 'pending' || idVerificationStatus === 'under_review';
                  const isApproved = idVerificationStatus === 'approved';
                  const isRejected = idVerificationStatus === 'rejected';

                  const addressVerificationRaw =
                    effectiveUser?.address_verification_status ?? 'empty';
                  const addressVerificationStatus: AddressVerificationUiStatus =
                    addressVerificationRaw === 'pending' ||
                    addressVerificationRaw === 'approved' ||
                    addressVerificationRaw === 'rejected'
                      ? addressVerificationRaw
                      : 'empty';

                  return (
                  <>
                <div className="tt-profile-id-card">
                  <div className="tt-profile-id-header">
                    <div className="tt-profile-id-icon-wrap tt-profile-info-card-icon-wrap--accent-indigo">
                      <Info className="tt-profile-info-card-icon--accent-indigo" aria-hidden />
                    </div>
                    <div className="tt-profile-id-heading">
                      <p className="tt-profile-id-label">
                        {t.idVerification || 'ID Verification'}
                      </p>
                      <p
                        className={[
                          'tt-profile-id-status',
                          isApproved
                            ? 'tt-profile-id-status--approved'
                            : isRejected
                              ? 'tt-profile-id-status--rejected'
                              : isPending || idDocumentPath
                                ? 'tt-profile-id-status--pending'
                                : 'tt-profile-id-status--action',
                        ].join(' ')}
                      >
                        {isApproved
                          ? `✅ ${t.idVerified || 'Account verified'}`
                          : isRejected
                          ? `❌ ${t.idRejected || 'Rejected'}`
                          : idDocumentPath
                          ? `⏳ ${t.idPending || 'Awaiting review'}`
                          : (t.idUploadPrompt || 'Upload a document for verification')}
                      </p>
                    </div>
                  </div>

                  {(!idDocumentPath || isRejected) && (
                    <input
                      ref={idVerificationFileInputRef}
                      type="file"
                      accept=".jpg,.jpeg,.png,.pdf"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;

                        if (file.size > 10 * 1024 * 1024) {
                          toast.error(t.idFileTooLarge || 'File size exceeds 10MB');
                          e.target.value = '';
                          return;
                        }

                        setIdVerificationSelectedLabel(file.name);

                        const isRejectedFlow = isRejected;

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
                            toast.success(t.idUploadSuccess || (isRejectedFlow ? 'Document uploaded' : 'Document uploaded successfully'));
                            setIdDocumentPath('uploaded');
                            setIdVerificationStatus('pending');
                            loadIdStatus();
                          } else {
                            const error = await response.json();
                            toast.error(error.error || t.idUploadError || (isRejectedFlow ? 'Upload error' : 'Document upload error'));
                          }
                        } catch (error) {
                          if (!isRejectedFlow && import.meta.env.DEV) console.error('Error uploading ID:', error);
                          toast.error(t.idUploadError || (isRejectedFlow ? 'Upload error' : 'Document upload error'));
                        } finally {
                          setUploadingId(false);
                          setIdVerificationSelectedLabel(null);
                          e.target.value = '';
                        }
                      }}
                      disabled={uploadingId}
                      className="sr-only"
                    />
                  )}

                  {!idDocumentPath ? (
                    <div>
                      <div
                        role="button"
                        tabIndex={uploadingId ? -1 : 0}
                        aria-disabled={uploadingId}
                        aria-label={t.profile?.verificationUploadDocument ?? 'Upload document'}
                        className={`tt-profile-id-dropzone ${idVerificationDropActive ? 'tt-profile-id-dropzone--active' : ''} ${uploadingId ? 'tt-profile-id-dropzone--disabled pointer-events-none cursor-not-allowed opacity-60' : ''}`}
                        onClick={() => {
                          if (!uploadingId) idVerificationFileInputRef.current?.click();
                        }}
                        onKeyDown={(ev) => {
                          if (uploadingId) return;
                          if (ev.key === 'Enter' || ev.key === ' ') {
                            ev.preventDefault();
                            idVerificationFileInputRef.current?.click();
                          }
                        }}
                        onDragEnter={(ev) => {
                          ev.preventDefault();
                          ev.stopPropagation();
                          idVerificationDropDepthRef.current += 1;
                          setIdVerificationDropActive(true);
                        }}
                        onDragLeave={(ev) => {
                          ev.preventDefault();
                          ev.stopPropagation();
                          idVerificationDropDepthRef.current -= 1;
                          if (idVerificationDropDepthRef.current <= 0) {
                            idVerificationDropDepthRef.current = 0;
                            setIdVerificationDropActive(false);
                          }
                        }}
                        onDragOver={(ev) => {
                          ev.preventDefault();
                          ev.stopPropagation();
                        }}
                        onDrop={(ev) => {
                          ev.preventDefault();
                          ev.stopPropagation();
                          idVerificationDropDepthRef.current = 0;
                          setIdVerificationDropActive(false);
                          const file = ev.dataTransfer.files?.[0];
                          if (!file || uploadingId) return;
                          forwardIdVerificationFileToInput(file);
                        }}
                      >
                        {uploadingId ? (
                          <RefreshCw className="tt-profile-id-dropzone-icon animate-spin" aria-hidden />
                        ) : (
                          <Upload className="tt-profile-id-dropzone-icon" aria-hidden />
                        )}
                        <span className="tt-profile-id-dropzone-text">
                          {t.profile?.verificationUploadDocument ?? 'Upload document'}
                        </span>
                        <span className="tt-profile-id-dropzone-hint">
                          {t.profile?.verificationFileHint ??
                            'JPG, PNG, PDF • max 10MB • drag or click'}
                        </span>
                      </div>
                      {idVerificationSelectedLabel && (
                        <p className="tt-profile-id-file-name">{idVerificationSelectedLabel}</p>
                      )}
                      {uploadingId && (
                        <p className="tt-profile-id-upload-status">{t.loadingProfile || 'Loading...'}</p>
                      )}
                    </div>
                  ) : isApproved ? (
                    <p className="tt-profile-id-copy">
                      {t.verifiedAccount || 'Your account is verified.'}
                    </p>
                  ) : isRejected ? (
                    <div className="tt-profile-id-stack">
                      <p className="tt-profile-id-copy">
                        {t.idRejectedHint || 'Verification rejected. You can upload a new document.'}
                      </p>
                      <div
                        role="button"
                        tabIndex={uploadingId ? -1 : 0}
                        aria-disabled={uploadingId}
                        aria-label={t.profile?.verificationUploadDocument ?? 'Upload document'}
                        className={`tt-profile-id-dropzone ${idVerificationDropActive ? 'tt-profile-id-dropzone--active' : ''} ${uploadingId ? 'tt-profile-id-dropzone--disabled pointer-events-none cursor-not-allowed opacity-60' : ''}`}
                        onClick={() => {
                          if (!uploadingId) idVerificationFileInputRef.current?.click();
                        }}
                        onKeyDown={(ev) => {
                          if (uploadingId) return;
                          if (ev.key === 'Enter' || ev.key === ' ') {
                            ev.preventDefault();
                            idVerificationFileInputRef.current?.click();
                          }
                        }}
                        onDragEnter={(ev) => {
                          ev.preventDefault();
                          ev.stopPropagation();
                          idVerificationDropDepthRef.current += 1;
                          setIdVerificationDropActive(true);
                        }}
                        onDragLeave={(ev) => {
                          ev.preventDefault();
                          ev.stopPropagation();
                          idVerificationDropDepthRef.current -= 1;
                          if (idVerificationDropDepthRef.current <= 0) {
                            idVerificationDropDepthRef.current = 0;
                            setIdVerificationDropActive(false);
                          }
                        }}
                        onDragOver={(ev) => {
                          ev.preventDefault();
                          ev.stopPropagation();
                        }}
                        onDrop={(ev) => {
                          ev.preventDefault();
                          ev.stopPropagation();
                          idVerificationDropDepthRef.current = 0;
                          setIdVerificationDropActive(false);
                          const file = ev.dataTransfer.files?.[0];
                          if (!file || uploadingId) return;
                          forwardIdVerificationFileToInput(file);
                        }}
                      >
                        {uploadingId ? (
                          <RefreshCw className="tt-profile-id-dropzone-icon animate-spin" aria-hidden />
                        ) : (
                          <Upload className="tt-profile-id-dropzone-icon" aria-hidden />
                        )}
                        <span className="tt-profile-id-dropzone-text">
                          {t.profile?.verificationUploadDocument ?? 'Upload document'}
                        </span>
                        <span className="tt-profile-id-dropzone-hint">
                          {t.profile?.verificationFileHint ??
                            'JPG, PNG, PDF • max 10MB • drag or click'}
                        </span>
                      </div>
                      {idVerificationSelectedLabel && (
                        <p className="tt-profile-id-file-name">{idVerificationSelectedLabel}</p>
                      )}
                      {uploadingId && (
                        <p className="tt-profile-id-upload-status">{t.loadingProfile || 'Loading...'}</p>
                      )}
                    </div>
                  ) : (
                    <div className="tt-profile-id-stack">
                      <p className="tt-profile-id-copy">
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
                        className="tt-profile-id-view-btn"
                      >
                        <span>📄 {t.idViewDoc || 'View document'}</span>
                      </button>
                    </div>
                  )}
                </div>
                <ProfileAddressVerificationCard
                  status={addressVerificationStatus}
                  user={effectiveUser}
                  t={t}
                  language={language}
                  onGoToAddressForm={openPersonalAddressForm}
                />
                  </>
                  );
                })()}

                {profileSection === 'referral' && (
                  <div className="space-y-2">
                    <ReferralProgramSectionBody effectiveUser={effectiveUser} t={t} />
                  </div>
                )}

                {(profileSection === 'account' || profileSection === null) && (
                  <>
                {/* Personal Information */}
                <div className="tt-profile-personal-card">
                  <div className="tt-profile-personal-header">
                    <div className="tt-profile-personal-icon-wrap tt-profile-info-card-icon-wrap--accent-emerald">
                      <Globe className="tt-profile-info-card-icon--accent-emerald" aria-hidden />
                    </div>
                    <p className="tt-profile-personal-title">
                      {t.profile?.personalInfo || 'Personal Information'}
                    </p>
                  </div>

                  {/* Grid layout (not single column) */}
                  <div className="tt-profile-personal-grid">

                    <div className="tt-profile-personal-field">
                      <label className="tt-profile-personal-label">
                        <Phone className="tt-profile-personal-label-icon" />
                        <span>{t.profile?.phone || 'Phone'}</span>
                      </label>
                      <input
                        type="tel"
                        value={personalPhone}
                        onChange={(e) => setPersonalPhone(e.target.value)}
                        placeholder="+1 234 567 890"
                        autoComplete="tel"
                        inputMode="tel"
                        className="tt-profile-personal-input"
                      />
                    </div>

                    <div className="tt-profile-personal-field">
                      <label className="tt-profile-personal-label">
                        <Globe className="tt-profile-personal-label-icon" />
                        <span>{t.profile?.country || 'Country'}</span>
                      </label>
                      <input
                        type="text"
                        value={personalCountry}
                        onChange={(e) => setPersonalCountry(e.target.value)}
                        className="tt-profile-personal-input"
                      />
                    </div>

                    <div className="tt-profile-personal-field">
                      <label className="tt-profile-personal-label">
                        <MapPin className="tt-profile-personal-label-icon" />
                        <span>{t.profile?.city || 'City'}</span>
                      </label>
                      <input
                        type="text"
                        value={personalCity}
                        onChange={(e) => setPersonalCity(e.target.value)}
                        className="tt-profile-personal-input"
                      />
                    </div>

                    <div className="tt-profile-personal-field">
                      <label className="tt-profile-personal-label">
                        <Home className="tt-profile-personal-label-icon" />
                        <span>{t.profile?.street || 'Street'}</span>
                      </label>
                      <input
                        type="text"
                        value={personalStreet}
                        onChange={(e) => setPersonalStreet(e.target.value)}
                        className="tt-profile-personal-input"
                      />
                    </div>

                    <div className="tt-profile-personal-field">
                      <label className="tt-profile-personal-label">
                        <Building2 className="tt-profile-personal-label-icon" />
                        <span>{t.profile?.house || 'House'}</span>
                      </label>
                      <input
                        type="text"
                        value={personalBuilding}
                        onChange={(e) => setPersonalBuilding(e.target.value)}
                        className="tt-profile-personal-input"
                      />
                    </div>

                    <div className="tt-profile-personal-field">
                      <label className="tt-profile-personal-label">
                        <Package className="tt-profile-personal-label-icon" />
                        <span>{t.profile?.apartment || 'Apartment'}</span>
                      </label>
                      <input
                        type="text"
                        value={personalApartment}
                        onChange={(e) => setPersonalApartment(e.target.value)}
                        className="tt-profile-personal-input"
                      />
                    </div>

                    <div className="tt-profile-personal-field">
                      <label className="tt-profile-personal-label">
                        <Flag className="tt-profile-personal-label-icon" />
                        <span>{t.profile?.citizenship || 'Citizenship'}</span>
                      </label>
                      <input
                        type="text"
                        value={personalCitizenship}
                        onChange={(e) => setPersonalCitizenship(e.target.value)}
                        className="tt-profile-personal-input"
                      />
                    </div>

                  </div>

  
                  <div className="tt-profile-personal-actions">
                    <button
                      type="button"
                      disabled={personalSaving}
                      onClick={async () => {
                        const tk = localStorage.getItem('auth_token');
                        if (!tk) return;
                        const trimmedPhone = personalPhone.trim();
                        if (!isProfilePhoneValid(personalPhone)) {
                          toast.error(t.profile?.invalidPhone || 'Please enter a valid phone number');
                          return;
                        }
                        setPersonalSaving(true);
                        try {
                          const res = await fetch(`${getServerUrl()}/api/auth/me`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tk}` },
                            body: JSON.stringify({
                              phone: trimmedPhone,
                              city: personalCity,
                              country: personalCountry,
                              street: personalStreet,
                              building: personalBuilding,
                              apartment: personalApartment,
                              citizenship: personalCitizenship,
                            })
                          });
                          if (res.ok) {
                            const d = await res.json();
                            toast.success(t.profile?.personalInfoSaved || 'Personal info saved');
                            setDisplayUser(d);
                            onUserUpdate?.(d);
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
                      className="tt-panel-accent-cta tt-profile-personal-save-btn"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>
                        {personalSaving
                          ? (t.profile?.savingPersonalInfo || 'Saving...')
                          : (t.profile?.savePersonalInfo || 'Save')}
                      </span>
                    </button>
                  </div>
                </div>

                  </>
                )}
              </div>
            )}

            {/* Deposit Tab */}
            {profileTab === 'deposit' && (
              <DepositPanel
                language={language}
                token={localStorage.getItem('auth_token') || ''}
                depositProfileSection={
                  profileSection === 'deposit-history' ? 'deposit-history' : 'deposit'
                }
              />
            )}

            {/* Withdrawal Tab */}
            {profileTab === 'withdrawal' && (
              <WithdrawalSection
                language={language}
                user={user}
                balance={balance || 0}
                withdrawalProfileSection={
                  profileSection === 'withdrawal-history' ? 'withdrawal-history' : 'withdrawal'
                }
                onWithdrawalCompleted={() => {
                  setProfileSection('withdrawal-history');
                  setIsMenuView(false);
                }}
              />
            )}

      
            {profileTab === 'settings' &&
              (profileSection === 'language' || profileSection === null) && (
                <div className="flex flex-col gap-6">
                  <section aria-labelledby="settings-language-heading">
                    <h2
                      id="settings-language-heading"
                      className="tt-profile-section-heading mb-3"
                    >
                      {t.profile?.settingsLanguage ?? 'Language'}
                    </h2>
                    <LanguageSelectorCard
                      language={language}
                      onSelect={(code) => {
                        if (setLanguage) {
                          setLanguage(code);
                          localStorage.setItem('preferred_language', code);
                        }
                      }}
                      t={t}
                    />
                  </section>

                  <section aria-labelledby="settings-security-heading">
                    <h2
                      id="settings-security-heading"
                      className="tt-profile-section-heading mb-3"
                    >
                      {t.profile?.settingsSecurity ?? 'Security'}
                    </h2>
                    <div className="tt-profile-security-card flex flex-col gap-1.5">
                      <div className="tt-profile-menu-item-row">
                        <button
                          type="button"
                          aria-expanded={settingsCredentialsFocus === 'email'}
                          className={cn(
                            'tt-profile-menu-item tt-profile-menu-item--settings-accordion',
                            settingsCredentialsFocus === 'email' && 'tt-profile-menu-item--settings-expanded',
                          )}
                          onClick={() => {
                            if (settingsCredentialsFocus === 'email') {
                              revertEditableLoginEmail();
                              setEditCurrentPassword('');
                              setEditNewPassword('');
                              setEditConfirmNewPassword('');
                              setSettingsCredentialsFocus(null);
                              return;
                            }
                            setEditCurrentPassword('');
                            setEditNewPassword('');
                            setEditConfirmNewPassword('');
                            setSettingsCredentialsFocus('email');
                          }}
                        >
                          <Mail className="tt-profile-menu-icon" aria-hidden />
                          <span className="min-w-0 flex-1 truncate text-left">
                            {t.profile?.settingsChangeEmail ?? 'Change email'}
                          </span>
                          <ChevronDown
                            className={cn(
                              'tt-profile-menu-chevron transition-transform duration-200 ease-out',
                              settingsCredentialsFocus === 'email' && 'rotate-180',
                            )}
                            aria-hidden
                          />
                        </button>
                      </div>
                      {settingsCredentialsFocus === 'email' ? (
                        <div className="tt-profile-edit-section mt-2 tt-profile-credentials-appear">
                          <div className="tt-profile-edit-form-header">
                            <p className="tt-profile-edit-form-title">
                              {t.profile?.settingsChangeEmail ?? 'Change email'}
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                revertEditableLoginEmail();
                                setEditCurrentPassword('');
                                setEditNewPassword('');
                                setEditConfirmNewPassword('');
                                setSettingsCredentialsFocus(null);
                              }}
                              className="tt-profile-edit-form-dismiss"
                            >
                              ✕
                            </button>
                          </div>
                          <form
                            className="tt-profile-edit-form"
                            onSubmit={(ev) => {
                              void handleProfileCredentialsSubmit(ev, 'email');
                            }}
                          >
                            <input
                              ref={settingsCredentialUsernameRef}
                              type="text"
                              value={editUsername}
                              onChange={(e) => setEditUsername(e.target.value)}
                              placeholder={t.profile?.newUsername || 'New username'}
                              autoComplete="username"
                              autoCapitalize="none"
                              spellCheck={false}
                              className="tt-profile-edit-field"
                            />
                            <input
                              ref={settingsCredentialEmailRef}
                              type="email"
                              value={editEmail}
                              onChange={(e) => setEditEmail(e.target.value)}
                              placeholder={t.profile?.newEmail || 'New email'}
                              autoComplete="email"
                              inputMode="email"
                              className="tt-profile-edit-field"
                            />
                            <button
                              type="submit"
                              disabled={profileSaving}
                              className="tt-panel-accent-cta tt-profile-edit-submit"
                            >
                              {profileSaving ? '…' : (t.profile?.saveProfile || 'Save changes')}
                            </button>
                          </form>
                        </div>
                      ) : null}

                      <div className="tt-profile-menu-item-row">
                        <button
                          type="button"
                          aria-expanded={settingsCredentialsFocus === 'password'}
                          className={cn(
                            'tt-profile-menu-item tt-profile-menu-item--settings-accordion',
                            settingsCredentialsFocus === 'password' && 'tt-profile-menu-item--settings-expanded',
                          )}
                          onClick={() => {
                            if (settingsCredentialsFocus === 'password') {
                              setEditCurrentPassword('');
                              setEditNewPassword('');
                              setEditConfirmNewPassword('');
                              setSettingsCredentialsFocus(null);
                              return;
                            }
                            setEditCurrentPassword('');
                            setEditNewPassword('');
                            setEditConfirmNewPassword('');
                            setSettingsCredentialsFocus('password');
                          }}
                        >
                          <Lock className="tt-profile-menu-icon" aria-hidden />
                          <span className="min-w-0 flex-1 truncate text-left">
                            {t.profile?.settingsChangePassword ?? 'Change password'}
                          </span>
                          <ChevronDown
                            className={cn(
                              'tt-profile-menu-chevron transition-transform duration-200 ease-out',
                              settingsCredentialsFocus === 'password' && 'rotate-180',
                            )}
                            aria-hidden
                          />
                        </button>
                      </div>
                      {settingsCredentialsFocus === 'password' ? (
                        <div className="tt-profile-edit-section mt-2 tt-profile-credentials-appear">
                          <div className="tt-profile-edit-form-header">
                            <p className="tt-profile-edit-form-title">
                              {t.profile?.settingsChangePassword ?? 'Change password'}
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setEditCurrentPassword('');
                                setEditNewPassword('');
                                setEditConfirmNewPassword('');
                                setSettingsCredentialsFocus(null);
                              }}
                              className="tt-profile-edit-form-dismiss"
                            >
                              ✕
                            </button>
                          </div>
                          <form
                            className="tt-profile-edit-form"
                            onSubmit={(ev) => {
                              void handleProfileCredentialsSubmit(ev, 'password');
                            }}
                          >
                            <input
                              ref={settingsCredentialCurrentPasswordRef}
                              type="password"
                              value={editCurrentPassword}
                              onChange={(e) => setEditCurrentPassword(e.target.value)}
                              placeholder={t.profile?.currentPassword || 'Current password'}
                              autoComplete="current-password"
                              className="tt-profile-edit-field"
                              required
                            />
                            <input
                              type="password"
                              value={editNewPassword}
                              onChange={(e) => setEditNewPassword(e.target.value)}
                              placeholder={t.profile?.newPassword || 'New password'}
                              autoComplete="new-password"
                              className="tt-profile-edit-field"
                              required
                            />
                            <input
                              type="password"
                              value={editConfirmNewPassword}
                              onChange={(e) => setEditConfirmNewPassword(e.target.value)}
                              placeholder={t.profile?.confirmNewPassword || 'Confirm new password'}
                              autoComplete="new-password"
                              className="tt-profile-edit-field"
                              required
                            />
                            <button
                              type="submit"
                              disabled={profileSaving}
                              className="tt-panel-accent-cta tt-profile-edit-submit"
                            >
                              {profileSaving ? '…' : (t.profile?.saveProfile || 'Save changes')}
                            </button>
                          </form>
                        </div>
                      ) : null}
                    </div>
                  </section>
                </div>
              )}

            {/* Theme (same tab, separate section) */}
            {profileTab === 'settings' && profileSection === 'theme' && (
              <div className="space-y-4">
                <ThemeToggleCard
                  isDarkMode={isDarkMode}
                  onToggle={() => onToggleTheme(true)}
                  t={t}
                />
              </div>
            )}

            {/* Support: Markets-style hub + in-panel live chat on mobile (desktop → floating drawer from hub). */}
            {profileTab === 'support' && profileSection === 'support-menu' && (
              <ProfileSupportMenuHub t={t} onLiveChat={openLiveChatFromSupportHub} />
            )}
            {profileTab === 'support' && profileSection === 'support-chat' && (
              <div className="flex md:hidden min-h-0 flex-1 flex-col">
                <div className="tt-chat tt-chat--embed flex-1 min-h-0 overflow-hidden border border-[var(--border-subtle)]">
                  <div ref={supportChatListRef} className="tt-chat-body tt-scrollbar-glass">
                    {supportChatLoading ? (
                      <p className="tt-chat-meta">{t.loadingProfile || 'Loading...'}</p>
                    ) : supportMessages.length === 0 ? (
                      <p className="tt-chat-meta">{t.chatNoMessages || 'No messages yet. Write to support — we will reply here.'}</p>
                    ) : (
                      <div className="tt-chat-stack">
                        {supportMessages.map((m) => (
                          <div key={m.id} className={`flex ${m.is_from_staff ? 'justify-end' : 'justify-start'}`}>
                            <div className={m.is_from_staff ? 'tt-chat-msg--staff' : 'tt-chat-msg--user'}>
                              <p className="tt-chat-meta">
                                {m.is_from_staff ? (t.supportStaffName || 'Support') : (m.sender_username || '')}
                                {m.created_at && (
                                  <span className="ml-1">
                                    · {new Date(m.created_at).toLocaleString(language === 'ru' ? 'ru-RU' : language === 'es' ? 'es-ES' : language === 'pl' ? 'pl-PL' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' })}
                                  </span>
                                )}
                              </p>
                              <p className="tt-chat-msg-body">{m.message}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  {supportChatError && (
                    <p className="text-xs text-red-500 dark:text-red-400 px-3 pb-1">{supportChatError}</p>
                  )}
                  <div className="tt-chat-input-wrap">
                    <div className="tt-chat-input-row">
                      <textarea
                        ref={supportChatInputRef}
                        placeholder={t.chatPlaceholder || 'Type a message...'}
                        rows={1}
                        className="tt-chat-input tt-scrollbar-glass"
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
                        className="tt-chat-send"
                        title={t.chatSend || 'Send'}
                      >
                        {supportChatSending
                          ? <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          : <SendHorizontal className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          )}
    </div>
  );

  const isDrawerOpen = showDesktopPanel || desktopProfilePanelClosing;

  /** Mobile trade + chart: compact instrument top bar and duplicated header row hidden (buy only). */
  const showMobileTradeChartHeader =
    !mobileHomeOverlayActive &&
    !showPortfolioPanel &&
    !showCreditConditionsPanel &&
    !showReferralPanel &&
    !showMobileAssetPage &&
    selectedData != null;

  /** STEP I: true when chart+inline layout is visible but instrument list not hydrated yet (skeleton). */
  const mobileTradePageInitialLoad =
    showMobileTradeChartHeader && loadingInstruments && instruments.length === 0;

  const _mobileTradeHeaderBg = isDarkMode ? '#0f1419' : '#f8fafc';

  /* Portfolio panel — local render helpers (closure over state/refs; no behavior change). */
  function renderPortfolioTabs() {
    return (
            <div className="tt-portfolio-tabs scrollbar-hide">
              <div ref={portfolioTabsInnerRef} className="tt-portfolio-tabs-inner">
                <div
                  className="tt-mobile-tab-indicator"
                  style={{
                    width: Math.max(0, portfolioTabIndicator.width),
                    transform: `translateX(${portfolioTabIndicator.left}px)`,
                  }}
                  aria-hidden
                />
                {([
                  { id: 'trades' as const, label: t.portfolioTabs.trades, count: orders.filter((o: any) => o.status === 'open').length },
                  { id: 'orders' as const, label: t.portfolioTabs.orders, count: orders.filter((o: any) => o.status === 'pending').length },
                  { id: 'alerts' as const, label: t.portfolioTabs.alerts, count: activeAlertsCount },
                  { id: 'closed' as const, label: t.portfolioTabs.closedTrades, count: closedOrders.length }
                ]).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    ref={(el) => {
                      portfolioTabButtonRefs.current[tab.id] = el;
                    }}
                    onClick={() => setPortfolioTab(tab.id)}
                    className={`tt-portfolio-tab ${portfolioTab === tab.id ? 'tt-portfolio-tab--active' : 'tt-portfolio-tab--inactive'}`}
                  >
                    {tab.label}
                    {tab.id !== 'closed' && tab.count > 0 && (
                      <span className="tt-portfolio-tab-badge">
                        {tab.count}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
    );
  }

  function renderPortfolioToolbar() {
    return (
            <div className="tt-portfolio-toolbar">
              <div className="tt-portfolio-toolbar-summary">
                {portfolioTab === 'closed' ? (
                  <span className={`tt-portfolio-pl-summary ${totalClosedPL != null ? (totalClosedPL >= 0 ? 'tt-portfolio-pl-summary--green' : 'tt-portfolio-pl-summary--red') : ''}`}>
                    {t.totalClosedPL || 'Total closed deals P/L:'}{' '}
                    {totalClosedPL != null ? formatPL(totalClosedPL) : '—'}
                  </span>
                ) : (
                  <span className={`tt-portfolio-pl-summary ${netPL >= 0 ? 'tt-portfolio-pl-summary--green' : 'tt-portfolio-pl-summary--red'}`}>
                    Net P/L: {formatPL(netPL)}
                    {netPLPct != null && (
                      <span className="tt-portfolio-net-pl-sub">
                        ({netPLPct >= 0 ? '+' : ''}{netPLPct.toFixed(2)}%)
                      </span>
                    )}
                  </span>
                )}
              </div>
              {portfolioTab === 'trades' && (
              <div className="tt-portfolio-toolbar-actions">
                <div className="tt-portfolio-toolbar-expand-wrap">
                  <label className="tt-portfolio-expand-label">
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
                      className="tt-portfolio-checkbox"
                    />
                    <span>{t.expandAll}</span>
                  </label>
                </div>
              </div>
              )}
              <div className="tt-portfolio-toolbar-filters">
                <div className="tt-portfolio-filter-row">
                  <span className="tt-portfolio-filter-label">
                    {t.categoryInstrumentFilter ?? t.categoryFilter}:
                  </span>
                  <div className="tt-portfolio-filter-select-pdf">
                  <select
                    value={portfolioCategoryFilter ?? ''}
                    onChange={(e) => setPortfolioCategoryFilter(e.target.value || null)}
                    className="tt-portfolio-filter-select"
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
                  <button
                    type="button"
                    onClick={async () => {
                      const token = localStorage.getItem('auth_token');
                      if (!token) return;
                      try {
                        await downloadTradesStatisticsPdf({ language: language ?? 'en', token });
                      } catch (_) {}
                    }}
                    className="tt-portfolio-pdf-btn"
                    title={t.downloadTradesPdf || 'Download trades PDF'}
                  >
                    <FileDown className="w-4 h-4" />
                    <span className="tt-portfolio-pdf-btn-label">{t.downloadPdfShort || 'Download PDF'}</span>
                  </button>
                  </div>
                </div>
              </div>
            </div>
    );
  }

  function renderPortfolioTradesTab() {
    return (
                <div>
                  {loadingOrders ? (
                    <div className="tt-portfolio-empty">
                      <p>{t.loading}</p>
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="tt-portfolio-empty">
                      <p>{t.noOpenOrders}</p>
                    </div>
                  ) : (() => {
                    const getCategoryForSymbol = (sym: string) => instruments.find((i: Instrument) => i.name === sym)?.category;
                    const matchesCategory = (sym: string) => !portfolioCategoryFilter || getCategoryForSymbol(sym) === portfolioCategoryFilter;
                    const openOrdersAll = orders.filter((o: any) => o.status === 'open');
                    const openOrders = openOrdersAll.filter((o: any) => matchesCategory(o.instrument_symbol));
                    if (openOrders.length === 0) {
                      return (
                        <div className="tt-portfolio-empty">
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
                        <div key={instrument} className="tt-portfolio-instrument-block">
                          <div className="tt-portfolio-instrument-card">
                          {/* Instrument Header */}
                          <div
                            className="tt-portfolio-instrument-header"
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
                              <ChevronRight className={`tt-portfolio-chevron ${isExpanded ? 'rotate-90' : ''}`} />
                              <InstrumentLogo
                                symbol={instrument}
                                category={instCategory}
                                letterBadgeVariant="marketList"
                                className="flex h-5 w-5 shrink-0 items-center justify-center text-[10px] leading-none"
                                imgClassName="h-5 w-5 object-cover rounded-full"
                              />
                              <span className="tt-portfolio-instrument-title">{instrument}</span>
                            </div>
                            <div className="tt-portfolio-instrument-stats">
                              <span className="tt-portfolio-stat-muted hidden md:inline">
                                {t.netAmount} <span className="tt-portfolio-stat-val">{stats != null ? stats.net_amount.toFixed(0) : '—'}</span>
                              </span>
                              <span
                                className={cn(
                                  stats != null ? (stats.net_pl >= 0 ? 'tt-portfolio-pl-pos' : 'tt-portfolio-pl-neg') : 'tt-portfolio-pl-muted',
                                  'tt-portfolio-instrument-header-pl',
                                )}
                              >
                                <span className="md:hidden">{stats != null ? formatPL(stats.net_pl) : '—'}</span>
                                <span className="hidden md:inline">
                                  {t.totalNetPL} {stats != null ? formatPL(stats.net_pl) : '—'}
                                </span>
                              </span>
                              <span className="tt-portfolio-stat-muted hidden md:inline">
                                {t.avgEntryPrice} <span className="tt-portfolio-stat-val">{stats != null ? `$${formatPrice(stats.avg_entry_price, instCategory)}` : '—'}</span>
                              </span>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                closeFloatingPanels();
                                mobileChartBackIntentRef.current = 'portfolio';
                                setSelectedInstrument(instrument);
                                closeSellPanel(true);
                                setShowOrderPanel(true);
                                setShowPortfolioPanel(false);
                                setIsSidebarCollapsed(true);
                              }}
                              className="tt-portfolio-new-trade-btn"
                            >
                              <Plus className="w-3 h-3" />
                              <span>{t.newTrade}</span>
                            </button>
                          </div>

                          {/* Summary + trades: mount together so open animation runs once */}
                          {isExpanded && (
                          <div className="tt-portfolio-instrument-expanded tt-portfolio-instrument-reveal">
                            <div className="tt-portfolio-summary-band">
                              <div className="tt-portfolio-summary-grid">
                                <div>
                                  <span className="tt-portfolio-summary-label">{t.netAmount} </span>
                                  <span className="tt-portfolio-stat-val">{stats != null ? stats.net_amount.toFixed(0) : '—'}</span>
                                </div>
                                <div>
                                  <span className="tt-portfolio-summary-label">{t.totalNetPL} </span>
                                  <span className={stats != null ? (stats.net_pl >= 0 ? 'tt-portfolio-summary-pl-pos' : 'tt-portfolio-summary-pl-neg') : ''}>
                                    {stats != null ? formatPL(stats.net_pl) : '—'}
                                  </span>
                                </div>
                                <div>
                                  <span className="tt-portfolio-summary-label">{t.avgEntryPrice} </span>
                                  <span className="tt-portfolio-stat-val">{stats != null ? `$${formatPrice(stats.avg_entry_price, instCategory)}` : '—'}</span>
                                </div>
                              </div>
                            </div>

                          {/* Trades: mobile cards + desktop table (one pass over orders) */}
                          {(() => {
                            const openTradeRows: { key: string | number; rowProps: PortfolioOpenOrderRowProps }[] = instrumentOrders.map((order: any) => {
                              const orderDate = order.opened_at ? new Date(order.opened_at) : new Date();
                              const formattedDate = `${String(orderDate.getDate()).padStart(2, '0')}/${String(orderDate.getMonth() + 1).padStart(2, '0')}/${orderDate.getFullYear()} ${String(orderDate.getHours()).padStart(2, '0')}:${String(orderDate.getMinutes()).padStart(2, '0')}`;
                              const orderPrice = parseFloat(String(order.price));
                              // Priority: order.current_price (orders_update) > instrumentData.sellPrice > entry
                              const currentOrderPrice = (order.current_price != null ? parseFloat(String(order.current_price)) : NaN);
                              const instData = instruments.find((i: Instrument) => i.name === order.instrument_symbol);
                              const instLivePrice = instData?.sellPrice != null && instData.sellPrice !== '' && instData.sellPrice !== '—'
                                ? parseFloat(String(instData.sellPrice)) : NaN;
                              let effectivePrice = orderPrice;
                              if (Number.isFinite(currentOrderPrice) && currentOrderPrice > 0) {
                                effectivePrice = currentOrderPrice;
                              } else if (Number.isFinite(instLivePrice) && instLivePrice > 0) {
                                effectivePrice = instLivePrice;
                              }
                              const isSellOrder = (order.order_type || '').toLowerCase() === 'sell';
                              let displayPl = 0;
                              if (Number.isFinite(effectivePrice) && effectivePrice > 0) {
                                const priceDiff = isSellOrder
                                  ? orderPrice - effectivePrice
                                  : effectivePrice - orderPrice;
                                displayPl = priceDiff * (Number(order.quantity) || 0);
                              } else if (typeof order.pl === 'number') {
                                displayPl = order.pl;
                              } else if (order.pl != null) {
                                displayPl = parseFloat(String(order.pl));
                              }
                              let orderChangePercent = 0;
                              if (orderPrice > 0 && effectivePrice != null) {
                                const priceDiff = isSellOrder
                                  ? orderPrice - effectivePrice
                                  : effectivePrice - orderPrice;
                                orderChangePercent = (priceDiff / orderPrice) * 100;
                              }
                              const orderChangePercentStr = orderChangePercent >= 0
                                ? `+${orderChangePercent.toFixed(2)}%`
                                : `${orderChangePercent.toFixed(2)}%`;

                              const rowProps: PortfolioOpenOrderRowProps = {
                                order,
                                formattedDate,
                                orderPrice,
                                effectivePrice,
                                isSellOrder,
                                orderChangePercent,
                                orderChangePercentStr,
                                displayPl,
                                instCategory,
                                leverageEnabled,
                                formatPrice,
                                formatPL,
                                directionLabelSell: t.sell || 'Sell',
                                directionLabelBought: t.bought,
                                shareTradeTitle: t.shareTrade || 'Share trade',
                                editSlTpTitle: t.editSlTp,
                                sellButtonLabel: t.sell,
                                onShareClick: (e) => {
                                  e.stopPropagation();
                                  setShareOrder(order);
                                  setShareOrderClosed(false);
                                },
                                onEditSlTpClick: (e) => {
                                  e.stopPropagation();
                                  setEditSlTpOrderId(order.id);
                                  setEditSlTpSl(order.stop_loss != null ? String(order.stop_loss) : '');
                                  setEditSlTpTp(order.take_profit != null ? String(order.take_profit) : '');
                                },
                                onSellClick: (e) => {
                                  e.stopPropagation();
                                  closeFloatingPanels();
                                  const symbol = order.instrument_symbol;
                                  if (symbol) setSelectedInstrument(symbol);
                                  setSellOrderId(order.id);
                                  const instForSell = symbol
                                    ? instruments.find((i: Instrument) => i.name === symbol)
                                    : undefined;
                                  const sellMin = quantityStep(instForSell?.minQuantity ?? 1);
                                  const dec = decimalPlacesFromMinQuantity(sellMin);
                                  const maxPos = Number(order.quantity) || 0;
                                  const initialSellQtyNum = Math.min(maxPos, instForSell?.minQuantity ?? 1);
                                  setSellQuantity(formatQuantityStringFromNumber(initialSellQtyNum, dec));
                                  setShowSellPanel(true);
                                  closeOrderPanel(true);
                                  setShowPortfolioPanel(false);
                                  if (globalThis.matchMedia('(min-width: 768px)').matches) {
                                    setIsSidebarCollapsed(true);
                                  }
  
                                  const setIntervalFn = setChartIntervalRef.current || setChartInterval;
                                  if (typeof setIntervalFn === 'function') setIntervalFn('1');
                                },
                              };
                              return { key: order.id, rowProps };
                            });

                            return (
                              <>
                                <div className="tt-portfolio-mobile-trades-expanded md:hidden">
                                  <div className="tt-portfolio-mobile-cards-stack">
                                    {openTradeRows.map(({ key, rowProps }) => (
                                      <PortfolioMobileTradeCard
                                        key={key}
                                        {...rowProps}
                                        onSymbolClick={(e) => {
                                          e.stopPropagation();
                                          closeFloatingPanels();
                                          mobileChartBackIntentRef.current = 'portfolio';
                                          setSelectedInstrument(instrument);
                                          closeSellPanel(true);
                                          closeOrderPanel(true);
                                          setShowPortfolioPanel(false);
                                          setIsSidebarCollapsed(true);
                                        }}
                                        language={language}
                                      />
                                    ))}
                                  </div>
                                  <p className="tt-portfolio-pl-note">{t.plNote}</p>
                                  <div className="tt-portfolio-close-all-row">
                                    <button
                                      type="button"
                                      onClick={() => setCloseAllInstrument(instrument)}
                                      className="tt-portfolio-close-all-btn"
                                    >
                                      {t.closeAll}
                                    </button>
                                  </div>
                                </div>
                                <div className="hidden md:block">
                                  <div className="tt-portfolio-table-wrap">
                                    <table className="tt-portfolio-table">
                                      <thead>
                                        <tr className="tt-portfolio-thead-row">
                                          <th className="tt-portfolio-th">{t.tableHeaders.amount}</th>
                                          {leverageEnabled && <th className="tt-portfolio-th">{t.tableHeaders.leverage || 'Leverage'}</th>}
                                          <th className="tt-portfolio-th">{t.tableHeaders.direction}</th>
                                          <th className="tt-portfolio-th">{t.tableHeaders.openTime}</th>
                                          <th className="tt-portfolio-th">{t.tableHeaders.openPrice}</th>
                                          <th className="tt-portfolio-th">{t.tableHeaders.currentPrice}</th>
                                          <th className="tt-portfolio-th">{t.tableHeaders.dayChg}</th>
                                          <th className="tt-portfolio-th">{t.tableHeaders.pl}</th>
                                          <th className="tt-portfolio-th">{t.tableHeaders.stopLoss}</th>
                                          <th className="tt-portfolio-th">{t.tableHeaders.takeProfit}</th>
                                          <th className="tt-portfolio-th-right"></th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {openTradeRows.map(({ key, rowProps }) => (
                                          <PortfolioOpenOrderRow key={key} {...rowProps} />
                                        ))}
                                      </tbody>
                                    </table>
                                    <p className="tt-portfolio-pl-note">{t.plNote}</p>
                                    <div className="tt-portfolio-close-all-row">
                                      <button
                                        type="button"
                                        onClick={() => setCloseAllInstrument(instrument)}
                                        className="tt-portfolio-close-all-btn"
                                      >
                                        {t.closeAll}
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </>
                            );
                          })()}
                          </div>
                          )}
                          </div>
                        </div>
                      );
                    })}
                      </>
                    );
                  })()}
                </div>
    );
  }

  function renderPortfolioClosedTab() {
    return (
                <div className="tt-portfolio-section-pad">
                  {loadingClosedOrders ? (
                    <div className="tt-portfolio-empty">
                      <p>{t.loading}</p>
                    </div>
                  ) : (() => {
                    const getCat = (sym: string) => instruments.find((i: Instrument) => i.name === sym)?.category;
                    const closedFiltered = !portfolioCategoryFilter ? closedOrders : closedOrders.filter((o: any) => getCat(o.instrument_symbol) === portfolioCategoryFilter);
                    return closedFiltered.length === 0 ? (
                      <div className="tt-portfolio-empty">
                        <p>{t.noClosedTrades}</p>
                      </div>
                    ) : (
                    <div className="tt-portfolio-closed-stack">
                      {closedFiltered.map((order) => {
                        const closedRaw = order.closed_at ?? order.closedAt;
                        const closedParsed = closedRaw != null ? new Date(closedRaw) : null;
                        const closedDate =
                          closedParsed != null && Number.isFinite(closedParsed.getTime())
                            ? closedParsed
                            : null;
                        const openedParsed = parsePortfolioOrderDate(order.opened_at ?? order.created_at);
                        const openedDate =
                          openedParsed != null && Number.isFinite(openedParsed.getTime())
                            ? openedParsed
                            : null;
                        const tradeDateParsed = parsePortfolioOrderDate(order.trade_date);
                        const showTradeDate =
                          tradeDateParsed != null &&
                          !isTradeDateRedundant(tradeDateParsed, openedDate, closedDate);
                        const tradeDateFormatted = showTradeDate
                          ? formatPortfolioOrderDateValue(order.trade_date)
                          : null;
                        const settleDateFormatted =
                          order.settle_date != null
                            ? formatPortfolioOrderDateValue(order.settle_date)
                            : null;
                        const typeLabel = (order.order_type || '').toLowerCase() === 'sell' ? (t.sell || 'Sell') : (t.bought || t.buy || 'Buy');
                        const qty = Number(order.quantity ?? order.qty) || 1;
                        const entryPrice = Number(order.entry_price ?? order.price) || 0;
                        const pl = order.pl != null ? Number(order.pl) : 0;
                        const closePrice = order.close_price != null ? Number(order.close_price) : (order.price != null ? Number(order.price) : (qty ? entryPrice + pl / qty : entryPrice));
                        return (
                          <div key={order.id} className="tt-portfolio-closed-card">
                            <div className="tt-portfolio-closed-card-head">
                              <div>
                                <div className="tt-portfolio-closed-symbol">
                                  <InstrumentLogo
                                    symbol={order.instrument_symbol}
                                    category={getCat(order.instrument_symbol)}
                                    letterBadgeVariant="marketList"
                                    className="flex h-5 w-5 shrink-0 items-center justify-center text-[10px] leading-none"
                                    imgClassName="h-5 w-5 object-cover rounded-full"
                                  />
                                  {order.instrument_symbol}
                                </div>
                                <div className="tt-portfolio-closed-meta">
                                  {t.orderId ?? 'ID'}: {order.id}
                                  {closedDate && (
                                    <span className="max-md:hidden">
                                      {` · ${formatClosedAtDot(closedDate)}`}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="tt-portfolio-closed-actions">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setShareOrder(order);
                                    setShareOrderClosed(true);
                                  }}
                                  className="tt-portfolio-share-btn-closed"
                                  title={t.shareTrade || 'Share trade'}
                                >
                                  <Share2 className="w-4 h-4" />
                                </button>
                                <div className={order.pl >= 0 ? 'tt-portfolio-pl-inline-pos' : 'tt-portfolio-pl-inline-neg'}>
                                  {formatPL(order.pl != null ? Number(order.pl) : 0)}
                                </div>
                              </div>
                            </div>
                            <div className="tt-portfolio-closed-grid">
                              <span className="tt-portfolio-closed-grid-field tt-portfolio-closed-grid-field--type">
                                <span className="tt-portfolio-muted-k">{t.orderType ?? 'Type'}:</span> {typeLabel}
                              </span>
                              {openedDate ? (
                                <span className="tt-portfolio-closed-grid-field tt-portfolio-closed-grid-field--opened">
                                  <span className="tt-portfolio-muted-k">{t.openedAt ?? 'Opened'}:</span>{' '}
                                  {formatClosedAtDot(openedDate)}
                                </span>
                              ) : null}
                              <span className="tt-portfolio-closed-grid-field tt-portfolio-closed-grid-field--entry">
                                <span className="tt-portfolio-muted-k">{t.entryPrice ?? 'Entry'}:</span> ${formatPrice(entryPrice, getCat(order.instrument_symbol))}
                              </span>
                              <span className="tt-portfolio-closed-grid-field tt-portfolio-closed-grid-field--close">
                                <span className="tt-portfolio-muted-k">{t.closePrice ?? 'Close'}:</span> ${formatPrice(closePrice, getCat(order.instrument_symbol))}
                              </span>
                              <span className="tt-portfolio-closed-grid-field tt-portfolio-closed-grid-field--qty">
                                <span className="tt-portfolio-muted-k">{t.qtyLabel || 'Qty'}:</span> {formatQuantityDisplay(order.quantity ?? order.qty)}
                              </span>
                              <span className="tt-portfolio-closed-grid-field tt-portfolio-closed-grid-field--closed">
                                <span className="tt-portfolio-muted-k">
                                  {order.status === 'cancelled' ? (t.orders?.cancel ?? 'Cancelled') : (t.closedAt ?? 'Closed')}:
                                </span>{' '}
                                {closedDate ? formatClosedAtDot(closedDate) : '—'}
                              </span>
                            </div>
                            {(showTradeDate || settleDateFormatted != null || order.exchange != null || order.commission != null || order.fees != null || order.exec_id != null) && (
                              <div className="tt-portfolio-closed-extra">
                                {showTradeDate && tradeDateFormatted != null && (
                                  <span>
                                    <span className="tt-portfolio-meta-k">{t.tradeDate ?? 'Trade date'}:</span> {tradeDateFormatted}
                                  </span>
                                )}
                                {settleDateFormatted != null && (
                                  <span><span className="tt-portfolio-meta-k">{t.settleDate ?? 'Settle date'}:</span> {settleDateFormatted}</span>
                                )}
                                {order.exchange != null && <span><span className="tt-portfolio-meta-k">Exchange:</span> {String(order.exchange)}</span>}
                                {order.commission != null && <span><span className="tt-portfolio-meta-k">Commission:</span> ${Number(order.commission).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>}
                                {order.fees != null && <span><span className="tt-portfolio-meta-k">Fees:</span> ${Number(order.fees).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>}
                                {order.exec_id != null && <span><span className="tt-portfolio-meta-k">Exec ID:</span> {String(order.exec_id)}</span>}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                  })()}
                </div>
    );
  }

  function renderPortfolioOrdersTab() {
    return (
                <div className="tt-portfolio-section-pad">
                  {loadingOrders ? (
                    <div className="tt-portfolio-empty">
                      <p>{t.loading}</p>
                    </div>
                  ) : (() => {
                    const getCat = (sym: string) => instruments.find((i: Instrument) => i.name === sym)?.category;
                    const pendingAll = orders.filter((o: any) => o.status === 'pending');
                    const pendingOrders = !portfolioCategoryFilter ? pendingAll : pendingAll.filter((o: any) => getCat(o.instrument_symbol) === portfolioCategoryFilter);
                    return pendingOrders.length === 0 ? (
                      <div className="tt-portfolio-empty">
                        <p>{t.noPendingOrders}</p>
                      </div>
                    ) : (
                      <div className="tt-portfolio-pending-stack">
                        <p className="tt-portfolio-pending-hint">
                          {t.pendingOrdersDescription}
                        </p>
                        {pendingOrders.map((order: any) => (
                          <div
                            key={order.id}
                            className="tt-portfolio-pending-card"
                          >
                            <div className="tt-portfolio-pending-body">
                              <div className="tt-portfolio-pending-symbol">
                                <InstrumentLogo
                                  symbol={order.instrument_symbol}
                                  category={instruments.find((i: Instrument) => i.name === order.instrument_symbol)?.category}
                                  letterBadgeVariant="marketList"
                                  className="flex h-4 w-4 shrink-0 items-center justify-center text-[10px] leading-none"
                                  imgClassName="h-4 w-4 object-cover rounded-full"
                                />
                                {order.instrument_symbol}
                              </div>
                              <div className="tt-portfolio-pending-detail">
                                {t.qtyLabel || 'Qty'}: {formatQuantityDisplay(order.quantity)} | {t.buyWhenPrice}: {order.buy_when_price != null ? formatPrice(Number(order.buy_when_price), instruments.find((i: Instrument) => i.name === order.instrument_symbol)?.category) : '—'}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleCancelPending(order.id)}
                              className="tt-portfolio-cancel-pending-btn"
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
    );
  }

  function renderPortfolioAlertsTab() {
    return (
                <div className="tt-portfolio-alerts-section">
                  <p className="tt-portfolio-alerts-intro">
                    {t.liquidationAlertsDesc || 'Trades close to liquidation (low free margin) are shown here. When margin recovers, the alert is removed.'}
                  </p>
                  {liquidationAlerts.length === 0 ? (
                    <div className="tt-portfolio-alerts-empty">
                      <p>{t.noAlerts || 'No alerts'}</p>
                    </div>
                  ) : (
                    <div className="tt-portfolio-alerts-stack">
                      {liquidationAlerts.map((alert: any) => {
                        const isSl = alert.alert_type === 'stop_loss_warning';
                        const title = isSl
                          ? (alert.active ? (t.approachingStopLoss || 'Approaching stop loss') : (t.approachingStopLossResolved || 'Stop loss: risk cleared'))
                          : (alert.active ? (t.liquidationRisk || 'Liquidation risk') : (t.liquidationRiskResolved || 'Risk cleared'));
                        return (
                          <div
                            key={alert.id}
                            className={`tt-portfolio-alert-card ${alert.active ? 'tt-portfolio-alert-card--active' : 'tt-portfolio-alert-card--inactive'}`}
                          >
                            <div className="tt-portfolio-alert-inner">
                              <div className="tt-portfolio-alert-body">
                                {isSl && alert.instrument_symbol && (
                                  <div className="tt-portfolio-alert-symbol">{alert.instrument_symbol}</div>
                                )}
                                <div className={alert.active ? 'tt-portfolio-alert-title-active' : 'tt-portfolio-alert-title-inactive'}>
                                  {title}
                                </div>
                                {alert.message && <p className="tt-portfolio-alert-msg">{alert.message}</p>}
                                {(alert.free_margin != null || alert.margin != null) && (
                                  <div className="tt-portfolio-alert-metrics">
                                    {alert.free_margin != null && <span>{t.freeMargin || 'Free margin'}: ${Number(alert.free_margin).toFixed(2)}</span>}
                                    {alert.free_margin != null && alert.margin != null && ' · '}
                                    {alert.margin != null && <span>{t.marginLabel || 'Margin'}: ${Number(alert.margin).toFixed(2)}</span>}
                                  </div>
                                )}
                                {alert.resolved_at && (
                                  <div className="tt-portfolio-alert-resolved">{t.resolvedAt || 'Resolved'}: {new Date(alert.resolved_at).toLocaleString()}</div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
    );
  }

  return (
    <>
    <div
      className={cn(
        'trading-terminal-root flex flex-col md:flex-row h-dvh w-full overflow-x-hidden overflow-y-auto tt-scrollbar-glass md:overflow-hidden relative bg-base pb-[calc(3.5rem_+_env(safe-area-inset-bottom))] md:pb-0',
        showMobileTradeChartHeader && 'tt-terminal-mobile-trade-page-scroll',
        isDrawerOpen && 'drawer-open',
      )}
    >
      {/* Mobile header: default bar, or instrument header on trade+chart (same shell as MobileTopBar). */}
      {!mobileHomeOverlayActive ? (
        showMobileTradeChartHeader ? (
          <div
            className="tt-terminal-mobile-topbar md:hidden w-full shrink-0 z-50"
            style={{ backgroundColor: _mobileTradeHeaderBg }}
          >
            <div
              className="flex min-h-0 w-full flex-1 items-center gap-2 px-3 py-2
                border-b border-gray-200/60 dark:border-white/[0.06]"
              style={{ backgroundColor: _mobileTradeHeaderBg }}
            >
              <button
                type="button"
                onClick={() => handleMobileChartHeaderBack()}
                className={cn(
                  TT_SMALL_ICON_BTN,
                  'shrink-0 touch-manipulation active:scale-[var(--tt-press-scale)]',
                )}
                title={t.backButton}
                aria-label={t.backButton}
              >
                <ChevronLeft className="h-6 w-6" aria-hidden />
              </button>
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <InstrumentLogo
                  symbol={selectedData.name}
                  category={selectedData.category}
                  letterBadgeVariant="featuredCard"
                  className="flex h-7 w-7 shrink-0 items-center justify-center text-[11px] leading-none"
                  imgClassName="h-7 w-7 object-cover rounded-full"
                />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="text-[14px] font-semibold text-gray-900 dark:text-white truncate">
                    {selectedData.name}
                  </span>
                  {selectedData.companyName && (
                    <span className="text-[11px] text-gray-500 dark:text-white/50 truncate">
                      {selectedData.companyName}
                    </span>
                  )}
                </div>
                <span
                  className={cn(
                    'shrink-0 text-[12px] whitespace-nowrap',
                    selectedData.changePercent.startsWith('-') ? 'tt-terminal-chg-down' : 'tt-terminal-chg-up',
                  )}
                >
                  {selectedData.changePercent.startsWith('-') ? '▼' : '▲'}{' '}
                  {selectedData.changePercent}
                </span>
              </div>
              <FavoriteStarButton
                symbol={selectedData.name}
                isFavorite={favoriteInstruments.has(selectedData.name)}
                disabled={isUpdatingFavorite}
                setFavoriteInstruments={setFavoriteInstruments}
                setIsUpdatingFavorite={setIsUpdatingFavorite}
                onFavoriteSymbolsListSynced={syncFavoriteSymbolsListRefAfterToggle}
                t={t}
                extraButtonClass="p-2.5 [&_.tt-watchlist-star-icon]:!h-5 [&_.tt-watchlist-star-icon]:!w-5"
              />
            </div>
          </div>
        ) : (
      <MobileTopBar
        isDarkMode={isDarkMode}
        menuOpen={showDesktopPanel}
        notificationsOpen={showNotificationsPanel}
        unreadCount={unreadCount}
        avatarUrl={
          effectiveUser?.avatar_url
            ? `${getServerUrl()}${effectiveUser.avatar_url}?token=${localStorage.getItem('auth_token') || ''}&t=${avatarTs}`
            : null
        }
        userInitials={(effectiveUser?.username || '?')[0].toUpperCase()}
        onMenuClick={() => {
          if (!showDesktopPanel) {
            setShowNotificationsPanel(false);
            setShowFloatingChatPanel(false);
            setDesktopProfilePanelClosing(false);
            setIsMenuView(true);
            setShowDesktopPanel(true);
            return;
          }
          if (desktopProfilePanelClosing) {
            setDesktopProfilePanelClosing(false);
            return;
          }
          requestCloseDesktopProfilePanel();
        }}
        onNotificationsClick={() => {
          setShowNotificationsPanel((wasOpen) => {
            if (!wasOpen) {
              loadNotifications();
              requestCloseDesktopProfilePanel();
              setShowFloatingChatPanel(false);
            }
            return !wasOpen;
          });
        }}
      />
        )
      ) : null}

    
      <TooltipProvider delayDuration={0} skipDelayDuration={0}>
      <div className="tt-terminal-sidebar-rail">

  {/* Menu Button */}
  <TerminalSidebarRailTooltip
    label={
      showDesktopPanel
        ? (t.sidebarRail?.close ?? 'Close')
        : (t.sidebarRail?.menu ?? 'Menu')
    }
  >
  <button
    type="button"
    onClick={() => {
      if (!showDesktopPanel) {
        setShowNotificationsPanel(false);
        setShowFloatingChatPanel(false);
        setDesktopProfilePanelClosing(false);
        setIsMenuView(true);
        setShowDesktopPanel(true);
        return;
      }
      if (desktopProfilePanelClosing) {
        setDesktopProfilePanelClosing(false);
        return;
      }
      requestCloseDesktopProfilePanel();
    }}
    className="group p-2.5 rounded-lg
      text-gray-500 dark:text-gray-400
      hover:text-primary dark:hover:text-primary-outline
      hover:bg-primary/8 dark:hover:bg-[var(--tt-hover-bg)]
      hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]
      dark:hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_2px_8px_rgba(0,0,0,0.35)]
      hover:ring-1 hover:ring-primary/20 dark:hover:ring-white/10
      active:scale-[var(--tt-press-scale)]
      transition-all duration-200"
    aria-label={
      showDesktopPanel
        ? (t.sidebarRail?.close ?? 'Close')
        : (t.sidebarRail?.menu ?? 'Menu')
    }
  >
    {showDesktopPanel 
      ? <X className="w-5 h-5 transition-transform duration-200 group-hover:scale-105" /> 
      : <Menu className="w-5 h-5 transition-transform duration-200 group-hover:scale-105" />}
  </button>
  </TerminalSidebarRailTooltip>

  <div className="w-8 border-t border-gray-200 dark:border-white/10 my-1" />

  {/* Trade Button */}
  <TerminalSidebarRailTooltip label={t.sidebarRail?.trade ?? 'Trade'}>
  <button
    type="button"
    onClick={() => {
      setShowNotificationsPanel(false);
      setShowFloatingChatPanel(false);
      requestCloseDesktopProfilePanel();

      const inTradeView =
        !showPortfolioPanel &&
        !showCreditConditionsPanel &&
        !showReferralPanel;

      if (!inTradeView) {
        setShowPortfolioPanel(false);
        setShowCreditConditionsPanel(false);
        setShowReferralPanel(false);
        setIsSidebarCollapsed(false);
        return;
      }
      setIsSidebarCollapsed((c) => !c);
    }}
    className={`group p-2.5 rounded-lg transition-all duration-200 active:scale-[var(--tt-press-scale)] ${
      !showPortfolioPanel &&
      !showCreditConditionsPanel &&
      !showReferralPanel
        ? 'text-primary dark:text-primary-outline bg-primary/10 dark:bg-[var(--tt-active-bg)] ring-1 ring-primary/20 dark:ring-[var(--tt-active-border)] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_1px_5px_rgba(0,0,0,0.28)]'
        : 'text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-primary-outline hover:bg-primary/8 dark:hover:bg-[var(--tt-hover-bg)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] dark:hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_2px_8px_rgba(0,0,0,0.35)] hover:ring-1 hover:ring-primary/20 dark:hover:ring-white/10'
    }`}
    aria-label={t.sidebarRail?.trade ?? 'Trade'}
  >
    <TrendingUp className="w-5 h-5 transition-transform duration-200 group-hover:scale-105" />
  </button>
  </TerminalSidebarRailTooltip>

  {/* Portfolio Button */}
  <TerminalSidebarRailTooltip label={t.sidebarRail?.portfolio ?? t.sidebar?.portfolio ?? 'Portfolio'}>
  <button
    type="button"
    onClick={() => { closeOrderPanel(true); closeSellPanel(true); setShowNotificationsPanel(false); setShowFloatingChatPanel(false); setShowPortfolioPanel(true); setShowTradesPanel(false); requestCloseDesktopProfilePanel(); }}
    className={`group p-2.5 rounded-lg transition-all duration-200 active:scale-[var(--tt-press-scale)] ${
      showPortfolioPanel
        ? 'text-primary dark:text-primary-outline bg-primary/10 dark:bg-[var(--tt-active-bg)] ring-1 ring-primary/20 dark:ring-[var(--tt-active-border)] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_1px_5px_rgba(0,0,0,0.28)]'
        : 'text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-primary-outline hover:bg-primary/8 dark:hover:bg-[var(--tt-hover-bg)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] dark:hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_2px_8px_rgba(0,0,0,0.35)] hover:ring-1 hover:ring-primary/20 dark:hover:ring-white/10'
    }`}
    aria-label={t.sidebarRail?.portfolio ?? t.sidebar?.portfolio ?? 'Portfolio'}
  >
    <Briefcase className="w-9 h-5 transition-transform duration-200 group-hover:scale-105" />
  </button>
  </TerminalSidebarRailTooltip>

  {/* Support Chat Button */}
  <TerminalSidebarRailTooltip label={t.supportChat || 'Support Chat'}>
  <button
    type="button"
    onClick={toggleFloatingSupportChat}
    className={`relative group p-2.5 rounded-lg transition-all duration-200 active:scale-[var(--tt-press-scale)] ${
      showFloatingChatPanel
        ? 'text-primary dark:text-primary-outline bg-primary/10 dark:bg-[var(--tt-active-bg)] ring-1 ring-primary/20 dark:ring-[var(--tt-active-border)] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_1px_5px_rgba(0,0,0,0.28)]'
        : 'text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-primary-outline hover:bg-primary/8 dark:hover:bg-[var(--tt-hover-bg)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] dark:hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_2px_8px_rgba(0,0,0,0.35)] hover:ring-1 hover:ring-primary/20 dark:hover:ring-white/10'
    }`}
    aria-label={t.supportChat || 'Support Chat'}
  >
    <Headphones className="w-5 h-5 transition-transform duration-200 group-hover:scale-105" />
    <UnreadCornerBadge count={unreadChatCount} kind="chat" />
  </button>
  </TerminalSidebarRailTooltip>

  <div className="flex w-full flex-col items-center gap-4 pt-2">
    <ThemeToggleCard
      sidebarRail
      isDarkMode={isDarkMode}
      onToggle={() => onToggleTheme()}
      t={t}
    />
  </div>

</div>
      </TooltipProvider>

      {/* Desktop profile panel — slide open/close (duration-300, sync with closing timeout) */}
      {showDesktopPanel && (
        <div
          className={`hidden md:flex absolute top-0 h-full min-h-0 w-[360px] z-40 flex-col bg-white dark:bg-base border-r border-gray-200 dark:border-gray-700 shadow-xl overflow-hidden transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            profilePanelSlideOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
          style={{ left: '64px' }}
        >
          {profileContent}
        </div>
      )}

      {/* Overlay — desktop only */}
      {showDesktopPanel && (
        <div
          role="presentation"
          className={`hidden md:block fixed inset-0 z-30 bg-black/40 transition-opacity duration-300 ease-out motion-reduce:transition-none ${
            profilePanelSlideOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
          style={{ left: '64px' }}
          onClick={() => requestCloseDesktopProfilePanel()}
        />
      )}

      {/* Main content */}
      <div
        className={cn(
          `flex-1 min-h-0 min-w-0 flex flex-col bg-base text-gray-900 dark:text-gray-100 overflow-hidden${
            showProfilePanel && !isProfileClosing
              ? ' md:scale-[0.98] md:transition-transform md:duration-300'
              : ' md:scale-100 md:transition-transform md:duration-300'
          }`,
          showMobileTradeChartHeader && 'max-md:flex-none max-md:h-auto max-md:min-h-0 max-md:overflow-visible',
        )}
      >

      {/* Top Header Bar */}
      <div className="w-full shrink-0 dark:bg-elevated">
      <div className="tt-main-header hidden md:flex px-3 md:px-6 py-2 md:py-3 gap-2 md:items-center
  bg-white/[0.04] dark:bg-glass
  backdrop-blur-md
  border-b border-borderSubtle">
          <div className="flex items-center space-x-2 md:space-x-3 w-full md:w-auto min-w-0">
          <div className="hidden md:flex items-center gap-3 min-w-[140px]">
            <a href="/" className="flex items-center">
              
              {/* Light theme */}
              <img
                src={`${import.meta.env.BASE_URL}icons/logo-light-theme.svg`}
                alt="Logo"
                className="h-7 md:h-8 2xl:h-12 w-auto object-contain dark:hidden opacity-90 brightness-95"
              />

              {/* Dark theme */}
              <img
                src={`${import.meta.env.BASE_URL}icons/logo-dark-theme.svg`}
                alt="Logo"
                className="h-8 w-auto object-contain hidden dark:block
opacity-100
brightness-110 contrast-105
drop-shadow-[0_0_10px_rgba(120,180,120,0.18)]"
              />

            </a>
          </div>

          {/* Banner - desktop only, near logo */}
          {showBanner && idVerificationStatus !== 'approved' ? (
            <div className="hidden min-w-0 max-w-[min(100%,20rem)] shrink md:block md:pl-1">
              <IdVerificationBannerChip
                bannerPrimary={verificationBannerPrimary}
                daysLeft={daysLeft}
                daysLeftLabel={verificationBannerDaysLeftLabel}
                onOpen={openVerificationFromBanner}
                onDismissMobileClick={dismissVerificationBannerMobileClick}
                onDismissMobileKeyDown={dismissVerificationBannerMobileKeyDown}
                disabled={isOrderDrawerOpen}
              />
            </div>
          ) : null}

            {/* Mobile: Show instrument name */}
            {selectedInstrument && (
              <div className="md:hidden">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{selectedInstrument}</h2>
              </div>
            )}
          </div>

          <div className="flex min-w-0 flex-1 flex-col md:flex-row md:items-center md:justify-end gap-2 md:gap-6 w-full">

  {/* TOP ROW (user + actions) */}
  <div className="tt-main-header-actions-row flex items-center justify-between md:justify-end gap-3 flex-wrap">

    {/* USER */}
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
          if (import.meta.env.DEV) console.error(e);
          localStorage.removeItem('user');
        }
      }

      return username ? (
        <div className="tt-main-header-user text-xs text-gray-500 dark:text-gray-400">
          {t.user || 'User'}:{' '}
          <span className="font-semibold text-gray-900 dark:text-gray-100">
            {username}
          </span>
        </div>
      ) : null;
    })()}

    {/* ACTIONS */}
    <div className="tt-main-header-action-buttons flex items-center gap-2">

    <button
      type="button"
      disabled={isOrderDrawerOpen}
      onClick={() => {
        setDesktopProfilePanelClosing(false);
        setShowDesktopPanel(true);
        setProfileTab('deposit');
        setIsMenuView(false);
      }}
      className="tt-panel-accent-cta"
    >
      {t.addFunds}
    </button>

    <button
      onClick={() => {
        if (onLogout) onLogout();
        else {
          localStorage.removeItem('auth_token');
          localStorage.removeItem('user');
          window.location.href = '/';
        }
      }}
      className="
      p-2 rounded-lg transition-colors
      text-gray-500 dark:text-gray-400

      hover:text-primary hover:bg-primary/5
      dark:hover:text-primary-outline dark:hover:bg-primary/10
    "
    >
      <LogOut className="w-4 h-4" />
    </button>
    </div>
  </div>

  {/* BOTTOM ROW (metrics) */}
  <div className="flex items-center gap-4 flex-wrap text-xs">

    {/* BALANCE */}
    <div>
      <div className="text-gray-400">{t.balance}</div>
      <div className="font-semibold text-gray-900 dark:text-gray-100">
        {loadingBalance ? '...' : `$${balance?.toFixed(2) ?? '0.00'}`}
      </div>
    </div>

    {/* MARGIN */}
    {(creditEnabled || leverageEnabled) && (
      <div>
        <div className="text-gray-400">{t.marginLabel}</div>
        <div className="font-semibold text-gray-900 dark:text-gray-100">
          ${margin?.toFixed(2) ?? '0.00'}
        </div>
      </div>
    )}

    {/* FREE MARGIN */}
    {(creditEnabled || leverageEnabled) && (
      <div>
        <div className="text-gray-400">{t.freeMargin}</div>
        <div className="font-semibold text-green-600">
          {freeMargin != null ? `$${freeMargin.toFixed(2)}` : '—'}
        </div>
      </div>
    )}

    {/* PNL */}
    <div>
      <div className="text-gray-400">PnL</div>
      <div className={netPL >= 0 ? 'tt-margin-panel-pl--pos' : 'tt-margin-panel-pl--neg'}>
        {netPL >= 0 ? '+' : ''}${netPL.toFixed(2)}
        <span className="tt-margin-panel-pl-pct">
          ({netPLPct != null ? `${netPLPct >= 0 ? '+' : ''}${netPLPct.toFixed(2)}%` : '—'})
        </span>
      </div>
    </div>

  </div>
</div>

      <div className="hidden md:flex shrink-0 items-center self-start md:self-center">
        <TooltipProvider delayDuration={0} skipDelayDuration={0}>
          <TerminalSidebarRailTooltip label={t.notificationsTitle ?? 'Notifications'}>
            <button
              type="button"
              onClick={() => {
                setShowNotificationsPanel((wasOpen) => {
                  if (!wasOpen) {
                    loadNotifications();
                    requestCloseDesktopProfilePanel();
                    setShowFloatingChatPanel(false);
                  }
                  return !wasOpen;
                });
              }}
              className={`group relative rounded-lg p-2.5 transition-all duration-200 active:scale-[var(--tt-press-scale)] ${
                showNotificationsPanel
                  ? 'text-primary dark:text-primary-outline bg-primary/10 dark:bg-[var(--tt-active-bg)] ring-1 ring-primary/20 dark:ring-[var(--tt-active-border)] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_1px_5px_rgba(0,0,0,0.28)]'
                  : 'text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-primary-outline hover:bg-primary/8 dark:hover:bg-[var(--tt-hover-bg)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] dark:hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_2px_8px_rgba(0,0,0,0.35)] hover:ring-1 hover:ring-primary/20 dark:hover:ring-white/10'
              }`}
              aria-label={t.notificationsTitle ?? 'Notifications'}
            >
              <Bell className="w-6 h-6 transition-transform duration-200 group-hover:scale-105" />
              <UnreadCornerBadge count={unreadCount} kind="notifications" />
            </button>
          </TerminalSidebarRailTooltip>
        </TooltipProvider>
      </div>
      </div>
      </div>

      {/* Inner row: sidebar + main trading area */}
      <div
        className={cn(
          'flex-1 min-h-0 min-w-0 flex flex-col md:flex-row overflow-hidden',
          showMobileTradeChartHeader && 'max-md:flex-none max-md:h-auto max-md:overflow-visible',
        )}
      >

      {/* Sidebar Panels Container - Categories and Watchlist (row + single collapse) */}
      {!showPortfolioPanel && !showCreditConditionsPanel && !showReferralPanel && (
        <div
          className={`relative hidden md:flex h-full min-h-0 shrink-0 border-r border-gray-200 dark:border-gray-700 ${
            isSidebarCollapsed ? 'w-0' : 'w-[min(560px,42vw)]'
          }`}
        >
          <TooltipProvider delayDuration={0} skipDelayDuration={0}>
            <TerminalSidebarRailTooltip
              label={
                isSidebarCollapsed
                  ? (t.sidebarRail?.showWatchlist ?? 'Show watchlist')
                  : (t.sidebarRail?.hideWatchlist ?? 'Hide watchlist')
              }
            >
              <button
                type="button"
                onClick={() => setIsSidebarCollapsed((p) => !p)}
                className={`tt-sidebar-toggle ${
                  isSidebarCollapsed
                    ? 'tt-sidebar-toggle--collapsed'
                    : 'tt-sidebar-toggle--expanded'
                }`}
                aria-label={
                  isSidebarCollapsed
                    ? (t.sidebarRail?.showWatchlist ?? 'Show watchlist')
                    : (t.sidebarRail?.hideWatchlist ?? 'Hide watchlist')
                }
              >
                <div className="tt-sidebar-toggle-icon-wrap">
                  {isSidebarCollapsed ? (
                    <ChevronRight className="tt-sidebar-toggle-icon tt-sidebar-toggle-icon--collapsed" />
                  ) : (
                    <ChevronLeft className="tt-sidebar-toggle-icon" />
                  )}
                </div>
              </button>
            </TerminalSidebarRailTooltip>
          </TooltipProvider>

          {/* Inner content — fade + slide when expanding/collapsing (aligned with panel timing) */}
          <div
            className={`flex h-full w-full min-w-0 overflow-hidden transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${
              isSidebarCollapsed
                ? 'pointer-events-none opacity-0 -translate-x-4'
                : 'translate-x-0 opacity-100'
            }`}
          >
            <div className="flex h-full flex-1 min-h-0 min-w-0">
              {/* Categories */}
              <div className="tt-categories-column">
                <div className="tt-categories-header">
                  <h2 className="tt-categories-title">{t.watchlist}</h2>
                </div>
                <div className="tt-categories-scroll">
                  {watchlistCategoriesDesktop.map((category) => {
                    const CategoryIcon = CATEGORY_ICONS[category.id] || BarChart3;
                    return (
                  <button
                    key={category.id}
                    data-category={category.id}
                    onClick={() => {
                      const newCat = selectedCategory === category.id ? null : category.id;
                      if (
                        (selectedCategory === 'stock' || selectedCategory === 'etf') &&
                        newCat !== 'stock' &&
                        newCat !== 'etf'
                      ) {
                        setExchangeFilter('all');
                        setWatchlistExchangeFilter('');
                      }
                      setWatchlistSearch('');
                      setSelectedCategory(newCat);
                    }}
                    className={`group tt-category-btn ${
                      selectedCategory === category.id
                        ? 'tt-category-btn--selected'
                        : 'tt-category-btn--inactive'
                    }`}
                  >
                    <span className="tt-category-icon-wrap">
                      <CategoryIcon className="tt-category-icon" />
                    </span>
                    <span>{category.label}</span>
                  </button>
                    );
                  })}
                </div>
              </div>

              {/* Watchlist */}
              <div className="tt-desktop-watchlist-column">
        <div className="tt-desktop-watchlist-header-sheet">
              <div className="mt-2 flex min-w-0 items-center justify-between gap-2 md:gap-3">
                <div className="tt-mobile-watchlist-search-wrap min-w-0 flex-1">
                  <Search className="tt-mobile-watchlist-search-icon" />
                  <input
                    type="text"
                    placeholder="Search"
                    value={watchlistSearch}
                    onChange={(e) => setWatchlistSearch(e.target.value)}
                    className="tt-mobile-watchlist-search-input"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setRefreshInstrumentsTrigger((k) => k + 1)}
                  disabled={loadingInstruments}
                  className="tt-desktop-watchlist-refresh-btn shrink-0"
                  title={t.refreshList || 'Refresh list'}
                >
                  <RefreshCw className={`tt-desktop-watchlist-refresh-icon ${loadingInstruments ? 'animate-spin' : ''}`} />
                </button>
              </div>
              {(selectedCategory === 'stock' || selectedCategory === 'etf') && (
                <>
                  {!watchlistExchangeFilter && (
                    <div className="tt-mobile-watchlist-exchange-row my-2">
                      <button
                        onClick={() => setExchangeFilter('open')}
                        className={`tt-mobile-watchlist-exchange-btn ${exchangeFilter === 'open' ? 'tt-mobile-watchlist-exchange-btn--active' : ''}`}
                        title={t.openExchangesOnly || 'Open exchanges only'}
                      >
                        {t.filterOpen || 'Open'}
                      </button>
                      <button
                        onClick={() => setExchangeFilter('closed')}
                        className={`tt-mobile-watchlist-exchange-btn ${exchangeFilter === 'closed' ? 'tt-mobile-watchlist-exchange-btn--active' : ''}`}
                        title={t.closedExchangesOnly || 'Closed exchanges only'}
                      >
                        {t.filterClosed || 'Closed'}
                      </button>
                      <button
                        onClick={() => setExchangeFilter('all')}
                        className={`tt-mobile-watchlist-exchange-btn ${exchangeFilter === 'all' ? 'tt-mobile-watchlist-exchange-btn--active' : ''}`}
                        title={t.allExchanges || 'All exchanges'}
                      >
                        {t.filterAll || 'All'}
                      </button>
                    </div>
                  )}
                  <div className="tt-mobile-watchlist-exchange-select-wrap mb-2">
                    <select
                      value={watchlistExchangeFilter}
                      onChange={(e) => { setWatchlistExchangeFilter(e.target.value); if (e.target.value) setExchangeFilter('all'); }}
                      className="tt-mobile-watchlist-exchange-select"
                      title={t.filterByExchange || 'Filter by exchange'}
                    >
                      <option value="">{t.allExchangesShort || 'All exchanges'}</option>
                      {watchlistExchangeOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                    <ChevronDown className="tt-mobile-watchlist-exchange-select-icon" aria-hidden />
                  </div>
                </>
              )}
        </div>

        {/* Instruments list — compact layout */}
        <div className="tt-desktop-watchlist-instruments-scroll">
          {loadingInstruments && filteredInstruments.length === 0 ? (
            <div className="tt-watchlist-loading-wrap">
              <div className="tt-watchlist-loading-text">{t.loadingInstruments}</div>
            </div>
          ) : !loadingInstruments && filteredInstruments.length === 0 ? (
            <div className="tt-watchlist-empty-wrap">
              <div className="tt-watchlist-empty-text">{t.noInstrumentsFound}</div>
            </div>
          ) : (
            <div
              className={`transition-opacity duration-200 ${
                loadingInstruments ? 'opacity-40 pointer-events-none' : 'opacity-100'
              }`}
            >
            {visibleInstruments.map((instrument, index) => {
              // instrument.sellPrice already formatted
              const currentPriceStr = instrument.sellPrice !== '—' && instrument.sellPrice ? instrument.sellPrice : '—';
              const marketStatus = instrument.marketStatus || getMarketStatus(instrument.category, instrument.exchange);
              const statusText = marketStatus.isOpen ? t.marketStatus.open : t.marketStatus.closed;
              const histSeries = priceHistory.get(instrument.name);

              // Category label for row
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

              const pctNumChange = parseFloat(instrument.changePercent);
              const isZeroChange = pctNumChange === 0 || instrument.changePercent === '0.00%';
              const isPositiveChange = pctNumChange > 0;
              const changePillClass = isZeroChange
                ? 'text-gray-400 bg-gray-500/10 transition-all duration-200'
                : isPositiveChange
                  ? 'text-green-400 bg-green-500/10 shadow-[0_0_8px_rgba(34,197,94,0.25)] transition-all duration-200'
                  : 'text-red-400 bg-red-500/10 shadow-[0_0_8px_rgba(239,68,68,0.25)] transition-all duration-200';
              const changeArrow = isZeroChange ? '' : isPositiveChange ? '▲ ' : '▼ ';

              return (
              <div
                key={`${instrument.name}-${index}`}
                onClick={(e) => {
                  const target = e.target as HTMLElement;
                  if (target.closest('button.star-button') || target.closest('.star-icon') || target.closest('.star-wrapper')) {
                    return;
                  }
                  setSelectedInstrument(instrument.name);
                }}
                className={`tt-watchlist-item ${
                  selectedInstrument === instrument.name 
                    ? 'tt-watchlist-item--active'
                    : 'tt-watchlist-item--idle'
                }`}
              >
                <div className="grid grid-cols-[24px_1fr_auto_auto] items-start gap-x-2.5 gap-y-0">
                  <div className="mt-3 h-6 w-6 shrink-0 self-start rounded-full overflow-hidden">
                    <InstrumentLogo
                      symbol={instrument.name}
                      category={instrument.category}
                      letterBadgeVariant="marketList"
                      className="h-full w-full flex items-center justify-center text-[10px] leading-none"
                      imgClassName="h-full w-full object-cover rounded-full"
                    />
                  </div>

                  <div className="flex min-w-0 flex-col justify-center gap-0">
                    <div className="flex min-w-0 flex-col gap-0.5 mb-1">
                      <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <div className="truncate text-[14px] font-bold leading-[14px] text-gray-900 dark:text-gray-100">
                          {instrument.name}
                        </div>
                        {(instrument.exchange || instrument.category) && (
                          <span className="tt-watchlist-item-exchange">
                            {instrument.exchange || getCategoryLabel(instrument.category)}
                          </span>
                        )}
                      </div>
                      {instrument.companyName ? (
                        <div className="truncate text-[11px] leading-tight text-gray-500 dark:text-gray-400">
                          {instrument.companyName.length > 18 ? instrument.companyName.slice(0, 18) + '...' : instrument.companyName}
                        </div>
                      ) : null}
                    </div>
                    <WatchlistSparklineCell
                      symbol={instrument.name}
                      category={instrument.category}
                      changePercent={instrument.changePercent}
                      histSeries={histSeries}
                    />
                    <div className="tt-watchlist-item-meta">
                      {instrument.high24h && instrument.low24h && (
                        <>
                          <span className="tt-watchlist-item-meta-h">H: ${formatPrice(instrument.high24h, instrument.category)}</span>
                          <span className="tt-watchlist-item-meta-l">L: ${formatPrice(instrument.low24h, instrument.category)}</span>
                        </>
                      )}
                      {instrument.volume24h && instrument.volume24h > 0 && (
                        <span className="tt-watchlist-item-meta-vol">
                          Vol: {instrument.volume24h >= 1000000
                            ? `${(instrument.volume24h / 1000000).toFixed(1)}M`
                            : instrument.volume24h >= 1000
                            ? `${(instrument.volume24h / 1000).toFixed(1)}K`
                            : instrument.volume24h.toFixed(0)}
                        </span>
                      )}
                      
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 items-center self-center justify-self-center">
                    <span
                      className={`inline-flex h-4 items-center whitespace-nowrap rounded-md px-2 text-[11px] font-medium leading-[16px] tabular-nums ${changePillClass}`}
                    >
                      {changeArrow}{instrument.changePercent}
                    </span>
                          <span
                            className={cn(
                              'tt-market-badge',
                              marketStatus.isOpen ? 'tt-market-badge--open' : 'tt-market-badge--closed',
                            )}
                          >
                            {statusText}
                          </span>
                  </div>

                  <div className="mt-0.5 flex shrink-0 flex-col items-end gap-1">
                    <div className="text-center self-center text-[14px] font-semibold tabular-nums text-gray-900 dark:text-gray-100">
                      {currentPriceStr}
                    </div>
                    <button
                      type="button"
                      className="tt-buy-btn tt-buy-btn--watchlist"
                      onClick={(e) => {
                        e.stopPropagation();
                        closeFloatingPanels();
                        setSelectedInstrument(instrument.name);
                        setOrderType('buy');
                        closeSellPanel(true);
                        setShowOrderPanel(true);
                        setShowTradesPanel(false);
                        setShowPortfolioPanel(false);
                        setIsSidebarCollapsed(true);
                      }}
                    >
                      {t.buy}
                    </button>
                    <div className="flex items-center gap-2 justify-between">
                      {!['crypto', 'forex'].includes((instrument.category || '').toLowerCase()) && (
                        <button
                          type="button"
                          className="tt-watchlist-info-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            setWatchlistProfileSymbol(instrument.name);
                          }}
                          onMouseDown={(e) => { e.stopPropagation(); e.preventDefault(); }}
                          title={t.instrumentInfo || 'Instrument info'}
                          style={{ pointerEvents: 'auto' }}
                        >
                          <Info className="tt-watchlist-info-icon" />
                        </button>
                      )}
                      <FavoriteStarButton
                        symbol={instrument.name}
                        isFavorite={
                          favoriteInstruments.has(instrument.name) ||
                          favoriteInstruments.has(instrument.name.replace('/', ''))
                        }
                        disabled={isUpdatingFavorite}
                        setFavoriteInstruments={setFavoriteInstruments}
                        setIsUpdatingFavorite={setIsUpdatingFavorite}
                        onFavoriteSymbolsListSynced={syncFavoriteSymbolsListRefAfterToggle}
                        t={t}
                        extraButtonClass="star-button star-wrapper"
                        withStarIconClass
                        withMouseDownGuard
                        withPointerEventsAuto
                      />
                    </div>
                  </div>
                </div>
              </div>
              );
            })}
            {(loadingInstruments || loadingMoreInstruments) && filteredInstruments.length > 0 && (
              <div className="flex flex-col gap-0">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 px-3 py-2.5 animate-pulse"
                  >
                    <div className="h-8 w-8 rounded-full bg-gray-200/60 dark:bg-white/[0.06] shrink-0" />
                    <div className="flex flex-col gap-1.5 flex-1">
                      <div className="h-3 w-24 rounded bg-gray-200/60 dark:bg-white/[0.06]" />
                      <div className="h-2.5 w-16 rounded bg-gray-200/60 dark:bg-white/[0.06]" />
                    </div>
                    <div className="flex flex-col gap-1.5 items-end">
                      <div className="h-3 w-14 rounded bg-gray-200/60 dark:bg-white/[0.06]" />
                      <div className="h-2.5 w-10 rounded bg-gray-200/60 dark:bg-white/[0.06]" />
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div ref={loadMoreRef} className="h-4 shrink-0" aria-hidden />
            </div>
          )}
        </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Instrument profile modal (from watchlist) */}
      {watchlistProfileSymbol && (
        <WatchlistProfileModal
          symbol={watchlistProfileSymbol}
          onClose={() => setWatchlistProfileSymbol(null)}
          language={language}
        />
      )}

      {/* Main Trading Area */}
      <div
        className={cn(
          `flex-1 flex flex-col min-h-0 min-w-0 duration-300 ease-out${chartDesktopRightPaddingClass}`,
          showMobileTradeChartHeader && 'max-md:flex-none max-md:h-auto',
        )}
      >

        {/* Banner — mobile only (desktop banner is in the header near logo) */}
        {showBanner && idVerificationStatus !== 'approved' && (
          <div className="md:hidden shrink-0 border-b border-borderSubtle bg-white/[0.04] px-3 py-2.5 backdrop-blur-md dark:bg-glass">
            <IdVerificationBannerChip
              bannerPrimary={verificationBannerPrimary}
              daysLeft={daysLeft}
              daysLeftLabel={verificationBannerDaysLeftLabel}
              onOpen={openVerificationFromBanner}
              onDismissMobileClick={dismissVerificationBannerMobileClick}
              onDismissMobileKeyDown={dismissVerificationBannerMobileKeyDown}
              disabled={isOrderDrawerOpen}
            />
          </div>
        )}

        {/* Instrument Header — omitted while portfolio panel is open (separate UX). Hidden below md in mobile trade+chart (custom top bar + Buy under chart). */}
        {!showPortfolioPanel && (
        <div
          className={cn(
            'tt-instrument-header bg-transparent border-b border-gray-200 dark:border-gray-700 px-3 md:px-6 py-2 md:py-3 flex flex-col gap-2',
            showMobileTradeChartHeader && 'hidden md:flex md:flex-col',
          )}
        >

          {/* TOP ROW */}
          <div className="tt-instrument-header-row flex flex-col gap-2">

            {/* LEFT SIDE */}
            <div
              className={cn(
                'tt-instrument-header-left flex items-center gap-2 min-w-0',
                showMobileTradeChartHeader && 'hidden lg:flex',
              )}
            >

              {/* Mobile: Watchlist */}
              <button
                onClick={() => {
                  if (showMobileWatchlist) {
                    closeWatchlist();
                  } else {
                    if (mobileWatchlistInitialCategory !== null) {
                      flushSync(() => {
                        if (mobileWatchlistInitialCategory === '__all__') {
                          setSelectedCategory(null);
                        } else {
                          setSelectedCategory(mobileWatchlistInitialCategory);
                        }
                        setMobileWatchlistInitialCategory(null);
                      });
                    }
                    setShowMobileWatchlist(true);
                  }
                }}
                className="lg:hidden p-2 rounded-lg transition-colors
                  text-gray-500 hover:text-gray-900 hover:bg-gray-100
                  dark:text-gray-400 dark:hover:text-white dark:hover:bg-white/10"
                title={t.mobileHome?.watchlist ?? 'Watchlist'}
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Favorite */}
              {selectedData && (
                <FavoriteStarButton
                  symbol={selectedData.name}
                  isFavorite={favoriteInstruments.has(selectedData.name)}
                  disabled={isUpdatingFavorite}
                  setFavoriteInstruments={setFavoriteInstruments}
                  setIsUpdatingFavorite={setIsUpdatingFavorite}
                  onFavoriteSymbolsListSynced={syncFavoriteSymbolsListRefAfterToggle}
                  t={t}
                />
              )}

              {/* Instrument */}
              {selectedData ? (
                <>
                  <InstrumentLogo
                    symbol={selectedData.name}
                    category={selectedData.category}
                    letterBadgeVariant="featuredCard"
                    className="flex h-7 w-7 shrink-0 items-center justify-center text-[11px] leading-none md:h-8 md:w-8"
                    imgClassName="h-7 w-7 object-cover rounded-full md:h-8 md:w-8"
                  />

                  <div className="flex flex-col min-w-0">
                  <span className="text-[14px] font-semibold text-gray-900 dark:text-white truncate">
                      {selectedData.name}
                    </span>

                    {selectedData.companyName && (
                      <span className="text-[11px] text-gray-500 dark:text-white/50 truncate max-w-[180px]">
                        {selectedData.companyName}
                      </span>
                    )}
                  </div>

                  <span
                    className={cn(
                      'ml-auto shrink-0 lg:ml-2 text-[12px] whitespace-nowrap',
                      selectedData.changePercent.startsWith('-') ? 'tt-terminal-chg-down' : 'tt-terminal-chg-up',
                    )}
                  >
                    {selectedData.changePercent.startsWith('-') ? '▼' : '▲'}{' '}
                    {selectedData.changePercent}
                  </span>
                </>
              ) : (
                <span className="text-gray-500 dark:text-gray-400 text-sm">
                  {t.noInstruments || 'No instruments'}
                </span>
              )}
            </div>

            {/* RIGHT SIDE (BUY) */}
            <div
              className={cn(
                'tt-instrument-header-actions flex justify-end mt-1 lg:mt-0',
                showMobileTradeChartHeader && 'w-full lg:w-auto',
              )}
            >

              {/* BUY BUTTON */}
              {selectedData ? (
                <button
                  type="button"
                  disabled={isOrderDrawerOpen}
                  onClick={() => {
                    closeFloatingPanels();
                    setOrderType('buy');
                    closeSellPanel(true);
                    setShowOrderPanel(true);
                    setShowTradesPanel(false);
                    setShowPortfolioPanel(false);
                    setIsSidebarCollapsed(true);
                  }}
                  className="tt-buy-btn tt-buy-btn--toolbar"
                >
                <div className="flex flex-col items-center justify-center">
                  <span className="text-sm">{t.buy || 'Buy'}</span>
                  <span className="text-base leading-tight">
                    {selectedPriceStr}
                  </span>
                </div>
              </button>
              ) : (
                <button
                  disabled
                  className="
                    w-full md:w-auto
                    px-4 md:px-6 py-2 md:py-2.5
                    bg-gray-200 dark:bg-gray-700
                    text-gray-400 dark:text-gray-500
                    rounded-md cursor-not-allowed
                    font-semibold text-sm md:text-base
                  "
                >
                  {t.buy}
                </button>
              )}

            </div>
          </div>
        </div>
        )}

        {/* Mobile Watchlist Overlay */}
        {showMobileWatchlist && (
          <div className="tt-mobile-watchlist-overlay-backdrop" onClick={closeWatchlist}>
            <div className={`tt-mobile-watchlist-panel${watchlistExiting ? ' tt-mobile-watchlist-panel--exiting' : ''}`} onClick={(e) => e.stopPropagation()}>
              <div
                className="tt-mobile-watchlist-header"
                style={{
                  backgroundColor: 'var(--bg-base)',
                  transform: 'translateZ(0)',
                }}
              >
                {/* LEFT: menu — Lucide Menu only (no hover/focus chrome, no X when open) */}
                <button
                  type="button"
                  onClick={() => {
                    if (!showDesktopPanel) {
                      setShowNotificationsPanel(false);
                      setShowFloatingChatPanel(false);
                      setDesktopProfilePanelClosing(false);
                      setIsMenuView(true);
                      setShowDesktopPanel(true);
                      return;
                    }
                    if (desktopProfilePanelClosing) {
                      setDesktopProfilePanelClosing(false);
                      return;
                    }
                    requestCloseDesktopProfilePanel();
                  }}
                  className="touch-manipulation rounded-lg p-2 text-gray-500 dark:text-gray-400 active:scale-[var(--tt-press-scale)] focus-visible:outline-none"
                  aria-label={showDesktopPanel ? 'Close menu' : 'Open menu'}
                  aria-expanded={showDesktopPanel}
                  title={showDesktopPanel ? 'Close' : 'Menu'}
                >
                  <Menu className="h-6 w-6 shrink-0" aria-hidden />
                </button>

                {/* RIGHT: search icon — toggles search bar */}
                <button
                  type="button"
                  className={`tt-mobile-watchlist-icon-btn${showWatchlistSearch ? ' tt-mobile-watchlist-icon-btn--active' : ''}`}
                  title={t.search || 'Search'}
                  onClick={() => {
                    const next = !showWatchlistSearch;
                    setShowWatchlistSearch(next);
                    if (next) {
                      setTimeout(() => watchlistSearchInputRef.current?.focus(), 50);
                    } else {
                      setWatchlistSearch('');
                    }
                  }}
                >
                  <div className="relative h-5 w-5">
                    <Search
                      className={`absolute inset-0 h-5 w-5 transition-all duration-200 ${
                        showWatchlistSearch
                          ? 'scale-75 rotate-90 opacity-0'
                          : 'scale-100 rotate-0 opacity-100'
                      }`}
                      aria-hidden
                    />
                    <X
                      className={`absolute inset-0 h-5 w-5 transition-all duration-200 ${
                        showWatchlistSearch
                          ? 'scale-100 rotate-0 opacity-100'
                          : 'scale-75 -rotate-90 opacity-0'
                      }`}
                      aria-hidden
                    />
                  </div>
                </button>
              </div>

              {/* Animated search bar — slides in below header */}
              <div className={`tt-mobile-watchlist-search-bar${showWatchlistSearch ? ' tt-mobile-watchlist-search-bar--open' : ''}`}>
                <div className="tt-mobile-watchlist-search-bar-inner">
                  <div className="tt-mobile-watchlist-search-wrap">
                    <Search className="tt-mobile-watchlist-search-icon" />
                    <input
                      ref={watchlistSearchInputRef}
                      type="text"
                      placeholder={t.search || 'Search'}
                      value={watchlistSearch}
                      onChange={(e) => setWatchlistSearch(e.target.value)}
                      className="tt-search-input-home"
                    />
                    {watchlistSearch && (
                      <button
                        type="button"
                        onClick={() => setWatchlistSearch('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Mobile category tabs — underline + sliding indicator */}
              <div className="tt-mobile-category-tabs scrollbar-hide">
                <div ref={mobileWatchlistCategoryTabsInnerRef} className="tt-mobile-category-tabs-inner">
                  <div
                    className="tt-mobile-tab-indicator"
                    style={{
                      width: Math.max(0, mobileWatchlistCategoryIndicator.width),
                      transform: `translateX(${mobileWatchlistCategoryIndicator.left}px)`,
                    }}
                    aria-hidden
                  />
                  {watchlistCategoriesMobile.map((category) => (
                    <button
                      key={category.id}
                      type="button"
                      ref={(el) => {
                        mobileWatchlistCategoryTabRefs.current[category.id] = el;
                      }}
                      onClick={() => {
                        const newCat = selectedCategory === category.id ? null : category.id;
                        if (
                          (selectedCategory === 'stock' || selectedCategory === 'etf') &&
                          newCat !== 'stock' &&
                          newCat !== 'etf'
                        ) {
                          setExchangeFilter('all');
                          setWatchlistExchangeFilter('');
                        }
                        setWatchlistSearch('');
                        setSelectedCategory(newCat);
                      }}
                      className={`tt-mobile-category-tab ${
                        selectedCategory === category.id ? 'tt-mobile-category-tab--active' : ''
                      }`}
                      aria-label={category.id === 'favorites' ? category.label : undefined}
                    >
                      {category.id === 'favorites' ? (
                        <Star className="w-[18px] h-[18px] shrink-0" strokeWidth={2.2} aria-hidden />
                      ) : (
                        category.label
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {(selectedCategory === 'stock' || selectedCategory === 'etf') && (
              <div className="tt-mobile-watchlist-filters">
                <>
                    {!watchlistExchangeFilter && (
                      <div className="tt-mobile-watchlist-exchange-row">
                        <button
                          onClick={() => setExchangeFilter('open')}
                          className={`tt-mobile-watchlist-exchange-btn ${exchangeFilter === 'open' ? 'tt-mobile-watchlist-exchange-btn--active' : ''}`}
                          title={t.openExchangesOnly || 'Open exchanges only'}
                        >
                          {t.exchangeFilterOpen || 'Open'}
                        </button>
                        <button
                          onClick={() => setExchangeFilter('closed')}
                          className={`tt-mobile-watchlist-exchange-btn ${exchangeFilter === 'closed' ? 'tt-mobile-watchlist-exchange-btn--active' : ''}`}
                          title={t.closedExchangesOnly || 'Closed exchanges only'}
                        >
                          {t.exchangeFilterClosed || 'Closed'}
                        </button>
                        <button
                          onClick={() => setExchangeFilter('all')}
                          className={`tt-mobile-watchlist-exchange-btn ${exchangeFilter === 'all' ? 'tt-mobile-watchlist-exchange-btn--active' : ''}`}
                          title={t.allExchanges || 'All exchanges'}
                        >
                          {t.exchangeFilterAll || 'All'}
                        </button>
                      </div>
                    )}
                    <div className="tt-mobile-watchlist-exchange-select-wrap">
                      <select
                        value={watchlistExchangeFilter}
                        onChange={(e) => { setWatchlistExchangeFilter(e.target.value); if (e.target.value) setExchangeFilter('all'); }}
                        className="tt-mobile-watchlist-exchange-select"
                        title={t.filterByExchange || 'Filter by exchange'}
                      >
                        <option value="">{t.allExchanges || 'All exchanges'}</option>
                        {watchlistExchangeOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                      <ChevronDown className="tt-mobile-watchlist-exchange-select-icon" aria-hidden />
                    </div>
                </>
              </div>
              )}
              <div ref={mobileWatchlistListScrollRef} className="tt-desktop-watchlist-instruments-scroll">
                {loadingInstruments && filteredInstruments.length === 0 ? (
                  <div className="tt-watchlist-loading-wrap">
                    <div className="tt-watchlist-loading-text">{t.loadingInstruments}</div>
                  </div>
                ) : !loadingInstruments && filteredInstruments.length === 0 ? (
                  <div className="tt-watchlist-empty-wrap">
                    <div className="tt-watchlist-empty-text">{t.noInstrumentsFound}</div>
                  </div>
                ) : (
                  <div
                    className={`transition-opacity duration-200 ${
                      loadingInstruments ? 'opacity-40 pointer-events-none' : 'opacity-100'
                    }`}
                  >
                  {visibleInstruments.map((instrument, index) => {
                    const currentPriceStr = instrument.sellPrice !== '—' && instrument.sellPrice ? instrument.sellPrice : '—';
                    const marketStatus = instrument.marketStatus || getMarketStatus(instrument.category, instrument.exchange);
                    const statusText = marketStatus.isOpen ? t.marketStatus.open : t.marketStatus.closed;
                    const histSeries = priceHistory.get(instrument.name);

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

                    const pctNumChangeMobile = parseFloat(instrument.changePercent);
                    const isZeroChangeMobile = pctNumChangeMobile === 0 || instrument.changePercent === '0.00%';
                    const isPositiveChangeMobile = pctNumChangeMobile > 0;
                    const changePillClassMobile = isZeroChangeMobile
                      ? 'text-gray-400 bg-gray-500/10 transition-all duration-200'
                      : isPositiveChangeMobile
                        ? 'text-green-400 bg-green-500/10 shadow-[0_0_8px_rgba(34,197,94,0.25)] transition-all duration-200'
                        : 'text-red-400 bg-red-500/10 shadow-[0_0_8px_rgba(239,68,68,0.25)] transition-all duration-200';
                    const changeArrowMobile = isZeroChangeMobile ? '' : isPositiveChangeMobile ? '▲ ' : '▼ ';
                    
                    return (
                    <div
                      key={`${instrument.name}-${index}`}
                      data-symbol={instrument.name}
                      onClick={(e) => {
                        const target = e.target as HTMLElement;
                        if (target.closest('button.star-button') || target.closest('.star-icon') || target.closest('.star-wrapper')) {
                          return;
                        }
                        mobileChartBackIntentRef.current = 'watchlist';
                        setSelectedInstrument(instrument.name);
                        closeWatchlist();
                      }}
                      className={`tt-watchlist-item !p-0 ${
                        selectedInstrument === instrument.name
                          ? 'tt-watchlist-item--active'
                          : 'tt-watchlist-item--idle'
                      }`}
                    >
                      <div className="grid grid-cols-[24px_1fr_auto_auto] items-start gap-x-2.5 gap-y-0 pl-3 pr-5 py-5">
                        <div className="mt-3 shrink-0 self-start relative w-6 min-h-[24px]" aria-hidden>
                          <div className="h-6 w-6 rounded-full overflow-hidden">
                            <InstrumentLogo
                              symbol={instrument.name}
                              category={instrument.category}
                              letterBadgeVariant="marketList"
                              className="h-full w-full flex items-center justify-center text-[10px] leading-none"
                              imgClassName="h-full w-full object-cover rounded-full"
                            />
                          </div>
                          {deriveIs247(instrument.session, instrument.category) && (
                            <span
                              className="absolute -bottom-0.5 -right-0.5 z-10 flex items-center justify-center rounded-full px-0.5 py-px text-[6px] font-extrabold leading-none tracking-tight text-white shadow ring-[1px] ring-black/10 dark:ring-black/30"
                              style={{
                                background: 'linear-gradient(135deg, #f59e0b, #ea580c)',
                              }}
                            >
                              24/7
                            </span>
                          )}
                        </div>

                        <div className="flex min-w-0 flex-col justify-center gap-0">
                          <div className="flex min-w-0 flex-col gap-0.5">
                            <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                              <div className="truncate text-[14px] font-bold leading-[14px] text-gray-900 dark:text-gray-100">
                                {instrument.name}
                              </div>
                              {(instrument.exchange || instrument.category) && (
                                <span className="tt-watchlist-item-exchange">
                                  {instrument.exchange || getCategoryLabel(instrument.category)}
                                </span>
                              )}
                            </div>
                            {instrument.companyName ? (
                              <div className="truncate text-[11px] leading-tight text-gray-500 dark:text-gray-400">
                                {instrument.companyName.length > 18 ? instrument.companyName.slice(0, 18) + '...' : instrument.companyName}
                              </div>
                            ) : null}
                          </div>
                          <WatchlistSparklineCell
                            symbol={instrument.name}
                            category={instrument.category}
                            changePercent={instrument.changePercent}
                            histSeries={histSeries}
                          />
                          <div className="tt-watchlist-item-meta">
                            {instrument.high24h && instrument.low24h && (
                              <>
                                <span className="tt-watchlist-item-meta-h">H: ${formatPrice(instrument.high24h, instrument.category)}</span>
                                <span className="tt-watchlist-item-meta-l">L: ${formatPrice(instrument.low24h, instrument.category)}</span>
                              </>
                            )}
                            {instrument.volume24h && instrument.volume24h > 0 && (
                              <span className="tt-watchlist-item-meta-vol">
                                Vol: {instrument.volume24h >= 1000000
                                  ? `${(instrument.volume24h / 1000000).toFixed(1)}M`
                                  : instrument.volume24h >= 1000
                                  ? `${(instrument.volume24h / 1000).toFixed(1)}K`
                                  : instrument.volume24h.toFixed(0)}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-col gap-2 items-center self-center justify-self-center">
                          <span
                            className={`inline-flex h-4 items-center whitespace-nowrap rounded-md px-2 text-[11px] font-medium leading-[16px] tabular-nums ${changePillClassMobile}`}
                          >
                            {changeArrowMobile}{instrument.changePercent}
                          </span>
                          <span
                            className={cn(
                              'tt-market-badge',
                              marketStatus.isOpen ? 'tt-market-badge--open' : 'tt-market-badge--closed',
                            )}
                          >
                            {statusText}
                          </span>
                        </div>

                        <div className="mt-0.5 flex shrink-0 flex-col items-end gap-1">
                          <div className="text-center self-center text-[14px] font-semibold tabular-nums text-gray-900 dark:text-gray-100">
                            {currentPriceStr}
                          </div>
                          <button
                            type="button"
                            className="tt-buy-btn tt-buy-btn--watchlist"
                            onClick={(e) => {
                              e.stopPropagation();
                              mobileChartBackIntentRef.current = 'watchlist';
                              closeFloatingPanels();
                              setSelectedInstrument(instrument.name);
                              setOrderType('buy');
                              closeSellPanel(true);
                              setShowOrderPanel(true);
                              setShowTradesPanel(false);
                              setShowPortfolioPanel(false);
                              closeWatchlist();
                              setIsSidebarCollapsed(true);
                            }}
                          >
                            {t.buy}
                          </button>
                          <div className="flex items-center gap-2">
                            {!['crypto', 'forex'].includes((instrument.category || '').toLowerCase()) && (
                              <button
                                type="button"
                                className="tt-watchlist-info-btn"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  e.preventDefault();
                                  setWatchlistProfileSymbol(instrument.name);
                                }}
                                onMouseDown={(e) => { e.stopPropagation(); e.preventDefault(); }}
                                title={t.instrumentInfo || 'Instrument info'}
                                style={{ pointerEvents: 'auto' }}
                              >
                                <Info className="tt-watchlist-info-icon" />
                              </button>
                            )}
                            <FavoriteStarButton
                              symbol={instrument.name}
                              isFavorite={
                                favoriteInstruments.has(instrument.name) ||
                                favoriteInstruments.has(instrument.name.replace('/', ''))
                              }
                              disabled={isUpdatingFavorite}
                              setFavoriteInstruments={setFavoriteInstruments}
                              setIsUpdatingFavorite={setIsUpdatingFavorite}
                              onFavoriteSymbolsListSynced={syncFavoriteSymbolsListRefAfterToggle}
                              t={t}
                              extraButtonClass="star-button star-wrapper"
                              withStarIconClass
                              withMouseDownGuard
                              withPointerEventsAuto
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    );
                  })}
                  {(loadingInstruments || loadingMoreInstruments) && filteredInstruments.length > 0 && (
                    <div className="flex flex-col gap-0">
                      {Array.from({ length: 3 }).map((_, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-3 px-3 py-2.5 animate-pulse"
                        >
                          <div className="h-8 w-8 rounded-full bg-gray-200/60 dark:bg-white/[0.06] shrink-0" />
                          <div className="flex flex-col gap-1.5 flex-1">
                            <div className="h-3 w-24 rounded bg-gray-200/60 dark:bg-white/[0.06]" />
                            <div className="h-2.5 w-16 rounded bg-gray-200/60 dark:bg-white/[0.06]" />
                          </div>
                          <div className="flex flex-col gap-1.5 items-end">
                            <div className="h-3 w-14 rounded bg-gray-200/60 dark:bg-white/[0.06]" />
                            <div className="h-2.5 w-10 rounded bg-gray-200/60 dark:bg-white/[0.06]" />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <div ref={loadMoreMobileRef} className="h-4 shrink-0" aria-hidden />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Main Chart Area - Show when Portfolio and Credit panels are closed */}
        <div
          className={cn(
            showPortfolioPanel || showCreditConditionsPanel || showReferralPanel
              ? 'hidden'
              : cn(
                  'flex-1 flex flex-col min-h-0',
                  showMobileTradeChartHeader && 'max-md:flex-none max-md:h-auto max-md:min-h-0',
                ),
          )}
        >
          <ErrorBoundary
            fallback={
              <div className="tt-chart-error">
                <div className="text-center p-8">
                  <div className="text-red-500 text-4xl mb-4">⚠️</div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">Chart Error</h2>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">Failed to load TradingView chart</p>
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="tt-chart-error-btn"
                  >
                    Reload Page
                  </button>
                </div>
              </div>
            }
          >
            <div
              key="main-chart-area"
              className={cn(
                'tt-chart-container',
                showMobileTradeChartHeader && 'tt-chart-container--mobile-trade-page-scroll',
              )}
            >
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
                  {/* Chart container + last-price overlay (/ws tick ~5s) */}
                  <div className="w-full h-full" style={{ flex: 1, minHeight: 0, position: 'relative', display: 'flex', flexDirection: 'column' }}>
                    <div
                      ref={chartContainerRef} 
                      className="w-full h-full" 
                      style={{ minHeight: 0, flex: 1, width: '100%', height: '100%', position: 'relative' }}
                    />
            
                  </div>
                  {/* Spinner until TV widget ready */}
                  {!widgetReady && <ChartLoadingOverlay t={t} />}
                </>
              )}
            </div>
          </ErrorBoundary>

          {/* Mobile trade+chart */}
          {showMobileTradeChartHeader ? (
            <>
            {mobileTradePageInitialLoad ? (
              <div
                className="tt-mobile-trade-inline md:hidden shrink-0 bg-base border-t border-gray-200/55 dark:border-white/[0.06]"
                aria-busy="true"
              >
                <div className="tt-mobile-trade-inline__cta">
                  <div className="tt-mobile-trade-skeleton__cta-bar" aria-hidden />
                </div>
                <div className="tt-mobile-trade-inline__body">
                  <div className="tt-mobile-trade-skeleton__shell" aria-hidden>
                    <div className="tt-mobile-trade-skeleton__row">
                      <div className="tt-mobile-trade-skeleton__chip" />
                      <div className="tt-mobile-trade-skeleton__chip tt-mobile-trade-skeleton__chip--short" />
                    </div>
                    <div className="tt-mobile-trade-skeleton__bar" />
                    <div className="tt-mobile-trade-skeleton__quick-row">
                      {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="tt-mobile-trade-skeleton__pill" />
                      ))}
                    </div>
                    <div className="tt-mobile-trade-skeleton__bar tt-mobile-trade-skeleton__bar--sm" />
                  </div>
                  <div className="tt-surface-divided" aria-hidden>
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="tt-mobile-trade-skeleton__line-row">
                        <div className="tt-mobile-trade-skeleton__line-label" />
                        <div className="tt-mobile-trade-skeleton__line-value" />
                      </div>
                    ))}
                  </div>
                  <div
                    className="tt-mobile-trade-skeleton__bar tt-mobile-trade-skeleton__bar--sm max-w-full opacity-70"
                    aria-hidden
                  />
                </div>
              </div>
            ) : (
            <div className="tt-mobile-trade-inline md:hidden shrink-0 bg-base border-t border-gray-200/55 dark:border-white/[0.06]">
              <div className="tt-mobile-trade-inline__cta">
                {selectedData ? (
                  <button
                    type="button"
                    disabled={isOrderDrawerOpen}
                    onClick={() => {
                      closeFloatingPanels();
                      setOrderType('buy');
                      closeSellPanel(true);
                      setShowMobileQuickTrade(true);
                      setShowTradesPanel(false);
                      setShowPortfolioPanel(false);
                      setIsSidebarCollapsed(true);
                    }}
                    className="tt-buy-btn tt-buy-btn--toolbar"
                  >
                    <div className="flex flex-col items-center justify-center">
                      <span className="text-sm">{t.buy || 'Buy'}</span>
                      <span className="text-base leading-tight">
                        {selectedPriceStr}
                      </span>
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="
                      w-full md:w-auto
                      px-4 md:px-6 py-2 md:py-2.5
                      bg-gray-200 dark:bg-gray-700
                      text-gray-400 dark:text-gray-500
                      rounded-md cursor-not-allowed
                      font-semibold text-sm md:text-base
                    "
                  >
                    {t.buy}
                  </button>
                )}
              </div>
              {selectedData
                ? (() => {
                    const minQty = quantityStep(selectedData.minQuantity ?? 1);
                    const qtyDecimals = decimalPlacesFromMinQuantity(minQty);
                    const qtyCalc = quantityStringToFloatForCalc(quantity);
                    const availableFM = freeMargin ?? 0;
                    const orderCost = Number.isFinite(selectedPriceNum)
                      ? (selectedPriceNum * qtyCalc) / (leverageEnabled ? leverage : 1)
                      : 0;
                    const isInsufficientFunds =
                      Number.isFinite(orderCost) && orderCost > 0 && orderCost > availableFM;
                    return (
                      <div className="tt-mobile-trade-inline__body">
                        <div className="tt-mobile-trade-inline__qty-shell">
                          <div className="tt-mobile-trade-inline__qty-head">
                            <label className="tt-mobile-trade-inline__qty-label" htmlFor="tt-mobile-trade-qty-input">
                              {t.quantity}
                            </label>
                            {Math.abs(minQty - 1) > 1e-9 && (
                              <span className="tt-mobile-trade-inline__qty-hint">
                                {t.minQuantityLabel || 'Min:'} {minQty}
                              </span>
                            )}
                          </div>
                          <TradingQuantityStepRow
                            id="tt-mobile-trade-qty-input"
                            value={quantity}
                            onChange={setQuantity}
                            minQuantity={minQty}
                            maxQuantity={BUY_QUANTITY_MAX}
                          />
                          <div className="tt-order-panel-quick-row">
                            {[5, 10, 50].map((mult) => (
                              <button
                                key={mult}
                                type="button"
                                onClick={() => {
                                  const v = Math.min(
                                    BUY_QUANTITY_MAX,
                                    roundToQuantityDecimals(minQty * mult, qtyDecimals),
                                  );
                                  setQuantity(formatQuantityStringFromNumber(v, qtyDecimals));
                                }}
                                className="tt-order-panel-qty-quick"
                              >
                                {formatQuantityStringFromNumber(
                                  Math.min(BUY_QUANTITY_MAX, roundToQuantityDecimals(minQty * mult, qtyDecimals)),
                                  qtyDecimals,
                                )}
                              </button>
                            ))}
                            <button
                              type="button"
                              onClick={() => {
                                if (Number.isFinite(selectedPriceNum) && selectedPriceNum > 0 && availableFM > 0) {
                                  const effectiveLev = leverageEnabled ? leverage : 1;
                                  const rawMax = (availableFM * effectiveLev) / selectedPriceNum;
                                  const v = floorQuantityToStep(rawMax, minQty, qtyDecimals, minQty);
                                  const capped = Math.min(BUY_QUANTITY_MAX, v);
                                  setQuantity(formatQuantityStringFromNumber(capped, qtyDecimals));
                                }
                              }}
                              className="tt-order-panel-qty-quick-max"
                            >
                              {t.quickQtyMax || 'Max'}
                            </button>
                          </div>
                        </div>
                        {leverageEnabled ? (
                          <div className="tt-mobile-trade-inline__leverage">
                            <label className="tt-mobile-trade-inline__leverage-label" htmlFor="tt-mobile-trade-leverage-select">
                              {t.leverage || 'Leverage'}
                            </label>
                            <select
                              id="tt-mobile-trade-leverage-select"
                              value={leverage}
                              onChange={(e) => setLeverage(Number(e.target.value))}
                              className="tt-order-panel-select flex-1 min-w-0 max-w-[10rem]"
                            >
                              {[1, 2, 5, 10, 20, 50].map((x) => (
                                <option key={x} value={x}>
                                  {x}x
                                </option>
                              ))}
                            </select>
                          </div>
                        ) : null}
                        <div className="tt-mobile-trade-inline__info">
                          <div className="tt-mobile-trade-inline__info-row">
                            <span className="tt-mobile-trade-inline__info-label">{t.value}</span>
                            <span className="tt-mobile-trade-inline__info-value">
                              {Number.isFinite(selectedPriceNum)
                                ? `$${formatPrice(selectedPriceNum * qtyCalc, selectedData?.category)}`
                                : '—'}
                            </span>
                          </div>
                          <div className="tt-mobile-trade-inline__info-row">
                            <span className="tt-mobile-trade-inline__info-label">{t.marginReq}</span>
                            <span className="tt-mobile-trade-inline__info-value">
                              {Number.isFinite(selectedPriceNum)
                                ? `$${formatPrice(orderCost, selectedData?.category)}`
                                : '—'}
                            </span>
                          </div>
                          <div className="tt-mobile-trade-inline__info-row">
                            <span className="tt-mobile-trade-inline__info-label">
                              {t.availableFreeMargin || 'Available'}
                            </span>
                            <span
                              className={cn(
                                'tt-mobile-trade-inline__info-value',
                                isInsufficientFunds
                                  ? 'tt-mobile-trade-inline__info-value--danger'
                                  : 'tt-mobile-trade-inline__info-value--ok',
                              )}
                            >
                              $
                              {availableFM.toLocaleString('en-US', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={isOrderDrawerOpen}
                          className="tt-mobile-trade-inline__adv"
                          onClick={() => {
                            setShowMobileQuickTrade(false);
                            closeFloatingPanels();
                            setOrderType('buy');
                            closeSellPanel(true);
                            setShowOrderPanel(true);
                            setShowTradesPanel(false);
                            setShowPortfolioPanel(false);
                            setIsSidebarCollapsed(true);
                          }}
                        >
                          {t.advancedOrders}
                        </button>
                      </div>
                    );
                  })()
                : null}
            </div>
            )}
            {mobileTradePageInitialLoad ? (
              <div className="tt-mobile-trade-info-stack space-y-3">
                <div className="tt-mobile-trade-skeleton__card" aria-hidden>
                  <div className="px-3 pt-3 pb-2">
                    <div className="tt-mobile-trade-skeleton__section-title" />
                  </div>
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="tt-mobile-trade-skeleton__line-row">
                      <div className="tt-mobile-trade-skeleton__line-label" />
                      <div className="tt-mobile-trade-skeleton__line-value" />
                    </div>
                  ))}
                </div>
                <div className="tt-mobile-trade-skeleton__card" aria-hidden>
                  <div className="px-3 pt-3 pb-2">
                    <div className="tt-mobile-trade-skeleton__section-title tt-mobile-trade-skeleton__section-title--narrow" />
                  </div>
                  {[1, 2].map((i) => (
                    <div key={i} className="tt-mobile-trade-skeleton__line-row">
                      <div className="tt-mobile-trade-skeleton__line-label" />
                      <div className="tt-mobile-trade-skeleton__line-value" />
                    </div>
                  ))}
                </div>
              </div>
            ) : selectedData && mobileTradingConditionsRows.length > 0 ? (
              <div className="tt-mobile-trade-info-stack">
                <div className="tt-surface-divided">
                  <div className="px-3 pt-3 pb-1">
                    <h3 className="tt-modal-section-label">{t.tradingConditionsTitle}</h3>
                  </div>
                  {mobileTradingConditionsRows.map((row) => (
                    <div key={row.key} className="px-3 tt-order-dialog-row">
                      <span className="tt-order-dialog-label">{row.label}</span>
                      <span className="tt-order-dialog-value break-words">{row.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : selectedData && mobileTradingConditionsRows.length === 0 ? (
              <div className="tt-mobile-trade-info-stack">
                <p className="tt-modal-body-muted text-center text-[12px] py-1.5 px-1">
                  {t.tradingConditionsEmptyHint}
                </p>
              </div>
            ) : null}
            {showMobileTradeChartHeader && !mobileTradePageInitialLoad && selectedInstrument ? (
              <MobileAssetInfoInline symbol={selectedInstrument} language={language} />
            ) : null}
            </>
          ) : null}
        </div>

        {/* Portfolio Panel - Full Width */}
        <div className={showPortfolioPanel ? 'tt-portfolio-root' : 'hidden'}>
          <div
            className={cn(
              'tt-portfolio-shell',
              TT_PORTFOLIO_UI_VARIANT === 'cards' && 'tt-portfolio-variant-cards',
              TT_PORTFOLIO_UI_VARIANT === 'rows-b' && 'tt-portfolio-variant-rows-b',
            )}
          >
            {/* Portfolio: tabs */}
            {renderPortfolioTabs()}

            {/* Portfolio: toolbar */}
            {renderPortfolioToolbar()}

            {/* Content */}
            <div className="tt-portfolio-scroll tt-scrollbar-glass">
              {/* Portfolio: trades tab */}
              {portfolioTab === 'trades' && renderPortfolioTradesTab()}

              {/* Portfolio: closed tab */}
              {portfolioTab === 'closed' && renderPortfolioClosedTab()}

              {/* Portfolio: orders tab */}
              {portfolioTab === 'orders' && renderPortfolioOrdersTab()}

              {/* Portfolio: alerts tab */}
              {portfolioTab === 'alerts' && renderPortfolioAlertsTab()}
            </div>
          </div>
        </div>
      </div>

      {/* Close All Orders Confirmation Dialog */}
      {closeAllInstrument && createPortal(
        <div className="tt-modal-backdrop" onClick={() => setCloseAllInstrument(null)}>
          <div className="tt-modal-panel" onClick={(e) => e.stopPropagation()}>
            <h3 className="tt-order-dialog-title">{t.closeAllConfirm || 'Close all orders?'}</h3>
            <p className="tt-order-dialog-desc">{t.closeAllConfirmDesc || 'Are you sure you want to close all open orders for this instrument?'}</p>
            <div className="tt-order-dialog-rows">
              <div className="tt-order-dialog-row">
                <span className="tt-order-dialog-label">{t.orderInstrument || 'Instrument'}</span>
                <span className="tt-order-dialog-value">{closeAllInstrument}</span>
              </div>
            </div>
            <div className="tt-order-dialog-actions">
              <button
                type="button"
                onClick={() => setCloseAllInstrument(null)}
                className="tt-order-dialog-cancel"
              >
                {t.orderCancel || 'Cancel'}
              </button>
              <button
                type="button"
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
                className="tt-order-dialog-confirm--danger"
              >
                {isClosingOrder ? (t.closingOrder || 'Closing...') : (t.orderConfirm || 'Confirm')}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

        {/* Credit Conditions Panel - Full Width */}
        <div className={showCreditConditionsPanel ? 'flex-1 flex flex-col min-h-0' : 'hidden'}>
          <div className="flex-1 min-h-0 bg-white dark:bg-dark-primary border-l border-black/[0.04] dark:border-white/[0.06] flex flex-col overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-black/[0.04] dark:border-white/[0.06] bg-white/80 dark:bg-dark-primary/80 backdrop-blur-sm">
              <button
                type="button"
                onClick={() => {
                  setShowCreditConditionsPanel(false);
                  if (!selectedInstrument && instruments.length > 0) {
                    setSelectedInstrument(instruments[0].name);
                  }
                }}
                className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-primary/[0.06] dark:hover:bg-primary-outline/[0.1] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 dark:focus-visible:ring-primary-outline/50"
                title={t.backButton || 'Back'}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h2 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-gray-100">
                {t.creditTerms || 'Credit terms'}
              </h2>
            </div>
            <div className="flex-1 overflow-y-auto min-h-0 p-6 tt-scrollbar-glass">
              {creditEnabled ? (
                <div className="max-w-2xl mx-auto space-y-6">
                  <div className="tt-info-card">
                    <div className="flex items-center space-x-2 mb-4">
                      <FileSignature className="w-5 h-5 text-primary dark:text-primary-outline" />
                      <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">{t.creditConditionsTitle || 'Credit conditions'}</h3>
                    </div>
                    <div className="tt-sub-card p-4 text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line mb-4">
                      {t.creditConditionsText || 'By using credit you agree to repay the borrowed amount according to the terms set by the platform. Interest and fees may apply. Failure to meet obligations may result in position closure and collection measures.'}
                    </div>
                    {(creditSignedAtLocal ?? effectiveUser?.credit_agreement_signed_at) ? (
                      <div className="flex items-center space-x-2 text-green-700 dark:text-green-400 bg-green-500/[0.08] dark:bg-green-400/[0.12] rounded-lg px-3 py-2 text-sm">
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
                            className="mt-1 rounded border-primary/40 text-primary focus:ring-primary/40 dark:focus:ring-primary-outline/50"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300">{t.creditAgreeLabel || 'I have read and agree to the credit terms and conditions'}</span>
                        </label>
                        <button
                          type="button"
                          onClick={handleSignCreditAgreement}
                          disabled={!creditAgreeChecked || creditSigning}
                          className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 dark:focus-visible:ring-primary-outline/50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <FileSignature className="w-5 h-5" />
                          <span>{creditSigning ? (t.creditSigning || 'Signing...') : (t.creditSignButton || 'Sign agreement')}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="max-w-2xl mx-auto tt-sub-card p-5 text-center">
                  <FileSignature className="w-10 h-10 text-primary/45 dark:text-primary-outline/55 mx-auto mb-3" />
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    {t.creditNotEnabled || 'Credit is not enabled for your account. Contact your manager to enable credit.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Terms & promo (referral) — left column */}
        <div className={showReferralPanel ? 'flex-1 flex flex-col min-h-0' : 'hidden'}>
          <div className="flex-1 min-h-0 bg-white dark:bg-dark-primary border-l border-black/[0.04] dark:border-white/[0.06] flex flex-col overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-black/[0.04] dark:border-white/[0.06] bg-white/80 dark:bg-dark-primary/80 backdrop-blur-sm">
              <button
                type="button"
                onClick={() => {
                  setShowReferralPanel(false);
                  if (!selectedInstrument && instruments.length > 0) {
                    setSelectedInstrument(instruments[0].name);
                  }
                }}
                className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-primary/[0.06] dark:hover:bg-primary-outline/[0.1] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 dark:focus-visible:ring-primary-outline/50"
                title={t.backButton || 'Back'}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h2 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-gray-100">
                {t.termsAndReferral || 'Terms & Referral'}
              </h2>
            </div>
            <div className="flex-1 overflow-y-auto min-h-0 p-6 tt-scrollbar-glass">
              <div className="max-w-2xl mx-auto space-y-6">
                {/* Referral program */}
                <div className="tt-info-card">
                  <div className="flex items-center space-x-2 mb-4">
                    <Users className="w-5 h-5 text-primary dark:text-primary-outline" />
                    <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                      {t.referralProgram || 'Referral program'}
                    </h3>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    {t.referralDesc || 'Invite friends with your code or link. You earn a share of their deposits and profits.'}
                  </p>
                  {effectiveUser?.referral_conditions && (
                    <div className="tt-sub-card mb-4 px-3 py-2 text-sm text-gray-700 dark:text-gray-300">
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
                              <p className="font-medium text-primary dark:text-primary-outline">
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
                                    <li key={i} className={isCurrent ? 'font-semibold text-primary dark:text-primary-outline' : ''}>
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
                            {refCount >= 0 && <span className="block mt-1 text-primary dark:text-primary-outline">({t.referralInvited || 'Invited'}: {refCount})</span>}
                          </p>
                        );
                      })()}
                    </div>
                  )}
                  {referralPanelLoading ? (
                    <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin text-primary dark:text-primary-outline" />
                      {t.loadingChart ? `${t.referralProgram || 'Referral'}...` : 'Loading referral code...'}
                    </p>
                  ) : (
                    <ReferralProgramSectionBody effectiveUser={effectiveUser} t={t} />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

      {/* Order Placement Panel - Right Side */}
      {showOrderPanel && selectedData && (() => {
        const minQty = quantityStep(selectedData.minQuantity ?? 1);
        const qtyDecimals = decimalPlacesFromMinQuantity(minQty);
        const qtyCalc = quantityStringToFloatForCalc(quantity);
        const orderCost = Number.isFinite(selectedPriceNum) ? (selectedPriceNum * qtyCalc) / (leverageEnabled ? leverage : 1) : 0;
        const availableFM = freeMargin ?? 0;
        const isInsufficientFunds = Number.isFinite(orderCost) && orderCost > 0 && orderCost > availableFM;
        const isMarketClosed = !(selectedData.marketStatus?.isOpen ?? getMarketStatus(selectedData.category, selectedData.exchange).isOpen);
        const slNum = stopLoss && stopLossValue ? parseFloat(stopLossValue) : NaN;
        const tpNum = takeProfit && takeProfitValue ? parseFloat(takeProfitValue) : NaN;
        const slWarning = Number.isFinite(slNum) && Number.isFinite(selectedPriceNum) && slNum >= selectedPriceNum;
        const tpWarning = Number.isFinite(tpNum) && Number.isFinite(selectedPriceNum) && tpNum <= selectedPriceNum;
        return createPortal(
        <>
          <button
            type="button"
            aria-label={t.orderCancel || 'Close'}
            className="tt-order-panel-backdrop"
            style={{ backdropFilter: 'none', WebkitBackdropFilter: 'none' }}
            onClick={() => {
              closeOrderPanel();
              if (
                !showPortfolioPanel &&
                !showCreditConditionsPanel &&
                !showReferralPanel &&
                window.matchMedia('(min-width: 768px)').matches
              ) {
                setIsSidebarCollapsed(false);
              }
            }}
          />
          <div className={`tt-order-panel tt-scrollbar-glass${orderPanelExiting ? ' tt-order-panel--exiting' : ''}`}>
          {/* Header */}
          <div className="tt-order-panel-header">
            <div className="tt-order-panel-head-left">
              <InstrumentLogo
                symbol={selectedData.name}
                category={selectedData.category}
                letterBadgeVariant="marketList"
                className="h-8 w-8 flex-shrink-0"
                imgClassName="h-8 w-8 object-cover rounded-full"
              />
              <div>
                <div className="tt-order-panel-title">{selectedData.name}</div>
                {selectedData.companyName && selectedData.companyName !== selectedData.name && (
                  <div className="tt-order-panel-meta" title={selectedData.companyName}>{selectedData.companyName}</div>
                )}
                <div className={`text-sm font-medium ${selectedData.changePercent.startsWith('-') ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>{selectedData.changePercent.startsWith('-') ? '▼' : '▲'} {selectedData.changePercent}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                closeOrderPanel();
                if (
                  !showPortfolioPanel &&
                  !showCreditConditionsPanel &&
                  !showReferralPanel &&
                  window.matchMedia('(min-width: 768px)').matches
                ) {
                  setIsSidebarCollapsed(false);
                }
              }}
              className="tt-order-panel-close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Buy Price Display — same structure on desktop, tablet, and mobile (STEP 11). */}
          <div className="tt-order-panel-buy-wrap">
            <div className="tt-order-panel-buy-box">
              {t.buy}
              <div className="tt-order-panel-buy-price">
                {selectedPriceStr}
              </div>
            </div>
          </div>

          {/* Quantity */}
          <div className="tt-order-panel-section">
            <div className="tt-order-panel-qty-head">
              <label className="tt-order-panel-label">
                {t.quantity}
              </label>
              {Math.abs(minQty - 1) > 1e-9 && (
                <span className="tt-order-panel-hint">{t.minQuantityLabel || 'Min:'} {minQty}</span>
              )}
            </div>
            <TradingQuantityStepRow
              value={quantity}
              onChange={setQuantity}
              minQuantity={minQty}
              maxQuantity={BUY_QUANTITY_MAX}
            />
            {/* Quick quantity buttons */}
            <div className="tt-order-panel-quick-row">
              {[5, 10, 50].map((mult) => (
                <button
                  key={mult}
                  onClick={() => {
                    const v = Math.min(
                      BUY_QUANTITY_MAX,
                      roundToQuantityDecimals(minQty * mult, qtyDecimals),
                    );
                    setQuantity(formatQuantityStringFromNumber(v, qtyDecimals));
                  }}
                  className="tt-order-panel-qty-quick"
                >
                  {formatQuantityStringFromNumber(
                    Math.min(BUY_QUANTITY_MAX, roundToQuantityDecimals(minQty * mult, qtyDecimals)),
                    qtyDecimals,
                  )}
                </button>
              ))}
              <button
                onClick={() => {
                  if (Number.isFinite(selectedPriceNum) && selectedPriceNum > 0 && availableFM > 0) {
                    const effectiveLev = leverageEnabled ? leverage : 1;
                    const rawMax = (availableFM * effectiveLev) / selectedPriceNum;
                    const v = floorQuantityToStep(rawMax, minQty, qtyDecimals, minQty);
                    const capped = Math.min(BUY_QUANTITY_MAX, v);
                    setQuantity(formatQuantityStringFromNumber(capped, qtyDecimals));
                  }
                }}
                className="tt-order-panel-qty-quick-max"
              >
                {t.quickQtyMax || 'Max'}
              </button>
            </div>
          </div>

          {leverageEnabled && (
          <>
          {/* Leverage */}
          <div className="tt-order-panel-section tt-order-panel-section--instant">
            <label className="tt-order-panel-label-inline">
              {t.leverage || 'Leverage'}
            </label>
            <select
              value={leverage}
              onChange={(e) => setLeverage(Number(e.target.value))}
              className="tt-order-panel-select"
            >
              {[1, 2, 5, 10, 20, 50].map((x) => (
                <option key={x} value={x}>{x}x</option>
              ))}
            </select>
          </div>

          {/* Financial details — instant when leverage edits */}
          <div className="tt-order-panel-section-fade">
            <div className="tt-order-panel-fin-row">
              <span className="tt-order-panel-fin-label">{t.value}</span>
              <span className="tt-order-panel-fin-value">
                {Number.isFinite(selectedPriceNum) ? `$${formatPrice(selectedPriceNum * qtyCalc, selectedData?.category)}` : '—'}
              </span>
            </div>
            {leverage > 1 && (
              <div className="tt-order-panel-fin-row-sm">
                <span>{t.marginWithLeverage || 'Margin'} ({leverage}x)</span>
                <span>{Number.isFinite(selectedPriceNum) ? `$${formatPrice((selectedPriceNum * qtyCalc) / leverage, selectedData?.category)}` : '—'}</span>
              </div>
            )}
          </div>
          </>
          )}
          {!leverageEnabled && (
          <div className="tt-order-panel-section-space">
            <div className="tt-order-panel-fin-row">
              <span className="tt-order-panel-fin-label">{t.value}</span>
              <span className="tt-order-panel-fin-value">
                {Number.isFinite(selectedPriceNum) ? `$${formatPrice(selectedPriceNum * qtyCalc, selectedData?.category)}` : '—'}
              </span>
            </div>
          </div>
          )}

          {/* Available Free Margin */}
          <div className="tt-order-panel-section-compact">
            <div className="tt-order-panel-available-row">
              <span className="tt-order-panel-available-label">{t.availableFreeMargin || 'Available'}</span>
              <span className={`text-xs font-semibold tabular-nums ${isInsufficientFunds ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                ${availableFM.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Advanced Orders */}
          <div className="tt-order-panel-section">
            <button
              onClick={() => setShowAdvancedOrders(!showAdvancedOrders)}
              className="tt-order-panel-adv-toggle"
            >
              <span>{t.advancedOrders}</span>
              {showAdvancedOrders ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>

            {showAdvancedOrders && (
              <div className="tt-order-panel-adv-stack">
                {/* Buy when price is */}
                <div className="tt-order-panel-adv-group">
                  <div className="tt-order-panel-adv-row">
                    <span className="tt-order-panel-adv-label">{t.buyWhenPrice}</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={buyWhenPrice}
                      aria-label={t.buyWhenPrice}
                      onClick={() => setBuyWhenPrice(!buyWhenPrice)}
                      className={`tt-order-panel-switch shrink-0 ${buyWhenPrice ? 'tt-order-panel-switch--active' : ''}`}
                    >
                      <span className="tt-order-panel-switch-thumb" />
                    </button>
                  </div>
                  {buyWhenPrice && (
                    <div className="tt-order-panel-field-pl">
                      <input
                        type="number"
                        value={buyWhenPriceValue}
                        onChange={(e) => setBuyWhenPriceValue(e.target.value)}
                        placeholder={t.enterPrice}
                        step="0.01"
                        className="tt-order-panel-field"
                      />
                    </div>
                  )}
                </div>

                {/* Stop Loss */}
                <div className="tt-order-panel-adv-group">
                  <div className="tt-order-panel-adv-row">
                    <span className="tt-order-panel-adv-label">{t.stopLoss}</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={stopLoss}
                      aria-label={t.stopLoss}
                      onClick={() => setStopLoss(!stopLoss)}
                      className={`tt-order-panel-switch shrink-0 ${stopLoss ? 'tt-order-panel-switch--active' : ''}`}
                    >
                      <span className="tt-order-panel-switch-thumb" />
                    </button>
                  </div>
                  {stopLoss && (
                    <div className="tt-order-panel-field-pl">
                      <input
                        type="number"
                        value={stopLossValue}
                        onChange={(e) => setStopLossValue(e.target.value)}
                        placeholder={t.enterStopLossPrice}
                        step="0.01"
                        className={`tt-order-panel-field ${slWarning ? 'tt-order-panel-field--warn' : ''}`}
                      />
                      {slWarning && (
                        <p className="tt-order-panel-warn-text">{t.slWarningBuy || 'Stop Loss should be below current price'}</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Take Profit */}
                <div className="tt-order-panel-adv-group">
                  <div className="tt-order-panel-adv-row">
                    <span className="tt-order-panel-adv-label">{t.takeProfit}</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={takeProfit}
                      aria-label={t.takeProfit}
                      onClick={() => setTakeProfit(!takeProfit)}
                      className={`tt-order-panel-switch shrink-0 ${takeProfit ? 'tt-order-panel-switch--active' : ''}`}
                    >
                      <span className="tt-order-panel-switch-thumb" />
                    </button>
                  </div>
                  {takeProfit && (
                    <div className="tt-order-panel-field-pl">
                      <input
                        type="number"
                        value={takeProfitValue}
                        onChange={(e) => setTakeProfitValue(e.target.value)}
                        placeholder={t.enterTakeProfitPrice}
                        step="0.01"
                        className={`tt-order-panel-field ${tpWarning ? 'tt-order-panel-field--warn' : ''}`}
                      />
                      {tpWarning && (
                        <p className="tt-order-panel-warn-text">{t.tpWarningBuy || 'Take Profit should be above current price'}</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Estimated P/L when SL or TP are set */}
          {(Number.isFinite(slNum) || Number.isFinite(tpNum)) && Number.isFinite(selectedPriceNum) && (
            <div className="tt-order-panel-est-block">
              {Number.isFinite(tpNum) && (
                <div className="tt-order-panel-est-row">
                  <span className="tt-order-panel-est-label">{t.estProfit || 'Est. Profit'}</span>
                  <span className="tt-order-panel-est-profit">
                    +${((tpNum - selectedPriceNum) * qtyCalc).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              )}
              {Number.isFinite(slNum) && (
                <div className="tt-order-panel-est-row">
                  <span className="tt-order-panel-est-label">{t.estLoss || 'Est. Loss'}</span>
                  <span className="tt-order-panel-est-loss">
                    -${((selectedPriceNum - slNum) * qtyCalc).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              )}
              {Number.isFinite(slNum) && Number.isFinite(tpNum) && (selectedPriceNum - slNum) > 0 && (
                <div className="tt-order-panel-est-row">
                  <span className="tt-order-panel-est-label">{t.riskReward || 'Risk/Reward'}</span>
                  <span className="tt-order-panel-est-rr">
                    1:{((tpNum - selectedPriceNum) / (selectedPriceNum - slNum)).toFixed(1)}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Place Order Button */}
          <div className="tt-order-panel-section-mt">
            <button
              disabled={isPlacingOrder || isInsufficientFunds || isMarketClosed}
              onClick={() => {
                if (isPlacingOrder || isInsufficientFunds || isMarketClosed) return;
                setShowOrderConfirm(true);
              }}
              className="tt-order-panel-submit"
            >
              {isPlacingOrder ? (t.placingOrder || 'Placing order...') : t.placeNewOrder}
            </button>
            {isMarketClosed && (
              <p className="tt-order-panel-foot-msg">{t.marketClosedCannotTrade || 'Trading is unavailable while the exchange is closed'}</p>
            )}
            {isInsufficientFunds && !isMarketClosed && (
              <p className="tt-order-panel-foot-msg">{t.insufficientFreeMargin || 'Insufficient free margin'}</p>
            )}
          </div>

        </div>
        </>
        , document.body
        );
      })()}

      {/* Mobile quick-buy modal (trade+chart only) — same order state as inline strip; confirm dialog is shared below. */}
      {showMobileQuickTrade &&
        selectedData &&
        createPortal(
          (() => {
            const availableFM = freeMargin ?? 0;
            const qtyCalcQB = quantityStringToFloatForCalc(quantity);
            const orderCost = Number.isFinite(selectedPriceNum)
              ? (selectedPriceNum * qtyCalcQB) / (leverageEnabled ? leverage : 1)
              : 0;
            const isInsufficientFundsQB =
              Number.isFinite(orderCost) && orderCost > 0 && orderCost > availableFM;
            const isMarketClosedQB = !(
              selectedData.marketStatus?.isOpen ??
              getMarketStatus(selectedData.category, selectedData.exchange).isOpen
            );
            return (
              <div className="tt-modal-backdrop tt-modal-backdrop--bottom-sheet" onClick={() => setShowMobileQuickTrade(false)}>
                <div className="tt-modal-panel tt-modal-panel--bottom-sheet" onClick={(e) => e.stopPropagation()}>
                  <div className="tt-mobile-quick-trade-header">
                    <div className="min-w-0 flex-1">
                      <p className="tt-mobile-quick-trade-symbol">{selectedData.name}</p>
                      <p className="tt-mobile-quick-trade-price">
                        {Number.isFinite(selectedPriceNum) ? `$${selectedPriceStr}` : '—'}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="tt-mobile-quick-trade-close"
                      onClick={() => setShowMobileQuickTrade(false)}
                      aria-label={t.orderCancel || 'Close'}
                    >
                      <X className="h-5 w-5" strokeWidth={1.75} />
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={isPlacingOrder || isInsufficientFundsQB || isMarketClosedQB}
                    onClick={() => {
                      if (isPlacingOrder || isInsufficientFundsQB || isMarketClosedQB) return;
                      setShowOrderConfirm(true);
                    }}
                    className="tt-mobile-quick-trade-submit"
                  >
                    {isPlacingOrder ? (t.placingOrder || 'Placing order...') : t.placeNewOrder}
                  </button>

                  <div className="tt-mobile-quick-trade-summary">
                    <p className="tt-mobile-quick-trade-summary-line">
                      {Number.isFinite(selectedPriceNum)
                        ? `${quantity} ${selectedData.name} · $${selectedPriceStr}`
                        : `${quantity} ${selectedData.name}`}
                    </p>
                    <div className="tt-mobile-quick-trade-stats">
                      {leverageEnabled && leverage > 1 && (
                        <div className="tt-mobile-quick-trade-stat-row">
                          <span className="tt-mobile-quick-trade-stat-label">{t.orderLeverage || 'Leverage'}</span>
                          <span className="tt-mobile-quick-trade-stat-value">{leverage}x</span>
                        </div>
                      )}
                      <div className="tt-mobile-quick-trade-stat-row">
                        <span className="tt-mobile-quick-trade-stat-label">{t.value}</span>
                        <span className="tt-mobile-quick-trade-stat-value">
                          {Number.isFinite(selectedPriceNum)
                            ? `$${formatPrice(selectedPriceNum * qtyCalcQB, selectedData?.category)}`
                            : '—'}
                        </span>
                      </div>
                      <div className="tt-mobile-quick-trade-stat-row">
                        <span className="tt-mobile-quick-trade-stat-label">{t.marginReq}</span>
                        <span className="tt-mobile-quick-trade-stat-value">
                          {Number.isFinite(selectedPriceNum) ? `$${formatPrice(orderCost, selectedData?.category)}` : '—'}
                        </span>
                      </div>
                      <div className="tt-mobile-quick-trade-stat-row">
                        <span className="tt-mobile-quick-trade-stat-label">{t.availableFreeMargin || 'Available'}</span>
                        <span
                          className={cn(
                            'tt-mobile-quick-trade-stat-value',
                            isInsufficientFundsQB && 'text-red-600 dark:text-red-400',
                          )}
                        >
                          $
                          {availableFM.toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </span>
                      </div>
                    </div>
                  </div>

                  {isMarketClosedQB && (
                    <p className="tt-mobile-quick-trade-hint">{t.marketClosedCannotTrade || 'Trading is unavailable while the exchange is closed'}</p>
                  )}
                  {isInsufficientFundsQB && !isMarketClosedQB && (
                    <p className="tt-mobile-quick-trade-hint">{t.insufficientFreeMargin || 'Insufficient free margin'}</p>
                  )}

                  <div className="tt-mobile-quick-trade-footer">
                    <button
                      type="button"
                      className="tt-mobile-quick-trade-secondary"
                      onClick={() => {
                        setShowMobileQuickTrade(false);
                        closeFloatingPanels();
                        setOrderType('buy');
                        closeSellPanel(true);
                        setShowOrderPanel(true);
                        setShowTradesPanel(false);
                        setShowPortfolioPanel(false);
                        setIsSidebarCollapsed(true);
                      }}
                    >
                      {t.advancedOrders}
                    </button>
                  </div>
                </div>
              </div>
            );
          })(),
          document.body,
        )}

      {/* Order confirmation — works with full panel or mobile quick-buy (same POST + toasts). */}
      {showOrderConfirm &&
        selectedData &&
        createPortal(
          (() => {
            const qtyCalcConfirm = quantityStringToFloatForCalc(quantity);
            const orderCost = Number.isFinite(selectedPriceNum)
              ? (selectedPriceNum * qtyCalcConfirm) / (leverageEnabled ? leverage : 1)
              : 0;
            return (
              <div className="tt-modal-backdrop tt-modal-backdrop--bottom-sheet" onClick={() => setShowOrderConfirm(false)}>
                <div className="tt-modal-panel tt-modal-panel--bottom-sheet" onClick={(e) => e.stopPropagation()}>
                  <h3 className="tt-order-dialog-title">{t.confirmOrder || 'Confirm Order'}</h3>
                  <p className="tt-order-dialog-desc">{t.confirmOrderDesc || 'Please review your order details:'}</p>
                  <div className="tt-order-dialog-rows">
                    <div className="tt-order-dialog-row">
                      <span className="tt-order-dialog-label">{t.orderInstrument || 'Instrument'}</span>
                      <span className="tt-order-dialog-value">{selectedData.name}</span>
                    </div>
                    <div className="tt-order-dialog-row">
                      <span className="tt-order-dialog-label">{t.orderQuantity || 'Quantity'}</span>
                      <span className="tt-order-dialog-value">{quantity}</span>
                    </div>
                    <div className="tt-order-dialog-row">
                      <span className="tt-order-dialog-label">{t.orderPrice || 'Price'}</span>
                      <span className="tt-order-dialog-value">{selectedPriceStr}</span>
                    </div>
                    {leverageEnabled && leverage > 1 && (
                      <div className="tt-order-dialog-row">
                        <span className="tt-order-dialog-label">{t.orderLeverage || 'Leverage'}</span>
                        <span className="tt-order-dialog-value">{leverage}x</span>
                      </div>
                    )}
                    <div className="tt-order-dialog-row">
                      <span className="tt-order-dialog-label">{t.value}</span>
                      <span className="tt-order-dialog-value-num">
                        ${Number.isFinite(orderCost) ? formatPrice(orderCost, selectedData?.category) : '—'}
                      </span>
                    </div>
                    {stopLoss && stopLossValue && (
                      <div className="tt-order-dialog-row">
                        <span className="tt-order-dialog-label">{t.stopLoss}</span>
                        <span className="tt-order-dialog-value">${stopLossValue}</span>
                      </div>
                    )}
                    {takeProfit && takeProfitValue && (
                      <div className="tt-order-dialog-row">
                        <span className="tt-order-dialog-label">{t.takeProfit}</span>
                        <span className="tt-order-dialog-value">${takeProfitValue}</span>
                      </div>
                    )}
                  </div>
                  <div className="tt-order-dialog-actions">
                    <button
                      type="button"
                      onClick={() => setShowOrderConfirm(false)}
                      className="tt-order-dialog-cancel"
                    >
                      {t.orderCancel || 'Cancel'}
                    </button>
                    <button
                      type="button"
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

                          const qtyNum = quantityStringToFloat(quantity);
                          if (!Number.isFinite(qtyNum)) {
                            toast.error(t.orderError || 'Order error', {
                              description: t.unknownError || 'Invalid quantity',
                              duration: 4000,
                            });
                            return;
                          }

                          setIsPlacingOrder(true);

                          const orderData = {
                            instrument: selectedData.name,
                            quantity: qtyNum,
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

                          if (result.balance !== undefined) {
                            setBalance(result.balance);
                          }

                          loadOrders(false);

                          window.dispatchEvent(new CustomEvent('reloadNotifications'));

                          const priceDisplay = Number.isFinite(orderPrice) ? orderPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—';
                          toast.success(t.orderSuccess || 'Order placed successfully', {
                            description: (t.orderSuccessDesc || 'Bought {quantity} {instrument} at ${price}')
                              .replace('{quantity}', String(quantity))
                              .replace('{instrument}', selectedData.name)
                              .replace('{price}', priceDisplay),
                            duration: 4000,
                          });

                          setShowOrderConfirm(false);
                          closeOrderPanel(!showOrderPanelRef.current);

                          const mq = quantityStep(selectedData?.minQuantity ?? 1);
                          const dec = decimalPlacesFromMinQuantity(mq);
                          setQuantity(formatQuantityStringFromNumber(mq, dec));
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
                      className="tt-order-dialog-confirm"
                    >
                      {isPlacingOrder ? (t.placingOrder || 'Placing order...') : (t.orderConfirm || 'Confirm')}
                    </button>
                  </div>
                </div>
              </div>
            );
          })(),
          document.body,
        )}

      {showSellPanel && sellOrderId && (() => {
        const orderToSell = orders.find((o: any) => o.id === sellOrderId);
        if (!orderToSell) return null;
        const instrumentData = instruments.find(i => i.name === orderToSell.instrument_symbol);
        const isSellMarketClosed = !(instrumentData?.marketStatus?.isOpen ?? getMarketStatus(instrumentData?.category, instrumentData?.exchange ?? orderToSell.exchange).isOpen);
        const orderCurrentPrice = orderToSell.current_price != null ? parseFloat(String(orderToSell.current_price)) : NaN;
        const livePrice = instrumentData?.sellPrice != null && instrumentData.sellPrice !== '' && instrumentData.sellPrice !== '—'
          ? parseFloat(String(instrumentData.sellPrice)) : NaN;
        const currentPriceSrc = (Number.isFinite(orderCurrentPrice) && orderCurrentPrice > 0) ? orderCurrentPrice
          : (Number.isFinite(livePrice) && livePrice > 0) ? livePrice
          : (selectedData && selectedData.name === orderToSell.instrument_symbol ? selectedData.sellPrice : null);
        const currentPrice = currentPriceSrc != null && currentPriceSrc !== '' ? parseFloat(String(currentPriceSrc)) : parseFloat(String(orderToSell.price || 0));
        const entryPriceNum = typeof orderToSell.price === 'number' ? orderToSell.price : parseFloat(String(orderToSell.price || 0));
        const maxQuantity = Number(orderToSell.quantity) || 0;
        const sellMinQty = quantityStep(instrumentData?.minQuantity ?? 1);
        const sellQtyDecimals = decimalPlacesFromMinQuantity(sellMinQty);
        const sellQtyCalc = quantityStringToFloatForCalc(sellQuantity);
        const symKey = orderToSell.instrument_symbol;
        const instrumentSellStats =
          byInstrument[symKey] ?? byInstrument[(symKey || '').replace('/', '')];
        const availableNetAmount = instrumentSellStats?.net_amount;
        const availableToSellDisplay =
          availableNetAmount != null && Number.isFinite(availableNetAmount)
            ? formatQuantityStringFromNumber(availableNetAmount, sellQtyDecimals)
            : '—';
        const exceedsAvailableNet =
          availableNetAmount != null &&
          Number.isFinite(availableNetAmount) &&
          sellQtyCalc > availableNetAmount + 1e-12;
        const maxQtyDisplayStr = formatQuantityStringFromNumber(maxQuantity, sellQtyDecimals);
        const isSellOrder = (orderToSell.order_type || '').toLowerCase() === 'sell';
        // Client-side P/L from mark vs entry when API returns 0
        const estimatedPlLocal = Number.isFinite(currentPrice) && Number.isFinite(entryPriceNum)
          ? (isSellOrder ? (entryPriceNum - currentPrice) : (currentPrice - entryPriceNum)) * sellQtyCalc
          : null;
        const estimatedPlPctLocal = Number.isFinite(entryPriceNum) && entryPriceNum !== 0 && estimatedPlLocal != null && sellQtyCalc > 0
          ? (estimatedPlLocal / (entryPriceNum * sellQtyCalc)) * 100
          : null;
        const displayPl = estimatedPlLocal != null ? estimatedPlLocal : (sellPreview?.estimated_pl ?? null);
        const displayPlPct = estimatedPlPctLocal != null ? estimatedPlPctLocal : (sellPreview?.estimated_pl_pct ?? null);
        
        return createPortal(
          <>
          <button
            type="button"
            aria-label={t.orderCancel || 'Close'}
            className="tt-order-panel-backdrop"
            style={{ backdropFilter: 'none', WebkitBackdropFilter: 'none' }}
            onClick={() => {
              closeSellPanel();
              if (
                !showPortfolioPanel &&
                !showCreditConditionsPanel &&
                !showReferralPanel &&
                window.matchMedia('(min-width: 768px)').matches
              ) {
                setIsSidebarCollapsed(false);
              }
            }}
          />
          <div className={`tt-order-panel tt-scrollbar-glass${sellPanelExiting ? ' tt-order-panel--exiting' : ''}`}>
  
            <div className="tt-order-panel-header">
              <div className="tt-order-panel-head-left">
                <InstrumentLogo
                  symbol={orderToSell.instrument_symbol}
                  category={instruments.find((i: Instrument) => i.name === orderToSell.instrument_symbol)?.category}
                  letterBadgeVariant="marketList"
                  className="h-8 w-8 flex-shrink-0"
                  imgClassName="h-8 w-8 object-cover rounded-full"
                />
                <div>
                  <div className="tt-order-panel-title">{orderToSell.instrument_symbol}</div>
                  <div className="tt-order-panel-meta">{t.sellOrder || 'Sell Order'}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  closeSellPanel();
                  if (
                    !showPortfolioPanel &&
                    !showCreditConditionsPanel &&
                    !showReferralPanel &&
                    window.matchMedia('(min-width: 768px)').matches
                  ) {
                    setIsSidebarCollapsed(false);
                  }
                }}
                className="tt-order-panel-close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="tt-order-panel-sell-entry">
              <div className="tt-order-panel-sell-entry-label">
                {t.entryPrice || 'Entry price'}
              </div>
              <div className="tt-order-panel-sell-entry-value">
                ${formatPrice(typeof orderToSell.price === 'number' ? orderToSell.price : parseFloat(String(orderToSell.price || 0)), instrumentData?.category)}
              </div>
            </div>

    
            <div className="tt-order-panel-sell-wrap">
              <div className="tt-order-panel-sell-box">
                {t.sell}
                <div className="tt-order-panel-sell-price">
                  ${formatPrice(currentPrice, instrumentData?.category)}
                </div>
              </div>
            </div>

            <div className="tt-order-panel-section">
              <div className="tt-order-panel-qty-head">
                <label className="tt-order-panel-label mb-0">
                  {t.quantity}
                </label>
                {Math.abs(sellMinQty - 1) > 1e-9 && (
                  <span className="tt-order-panel-hint">{t.minQuantityLabel || 'Min:'} {sellMinQty}</span>
                )}
              </div>
              <TradingQuantityStepRow
                value={sellQuantity}
                onChange={setSellQuantity}
                minQuantity={sellMinQty}
                maxQuantity={maxQuantity}
              />
              {exceedsAvailableNet && (
                <p className="tt-sell-qty-exceeds-msg">
                  {(t.exceedsAvailableAmountSell || 'Exceeds available amount ({amount})').replace(
                    /\{amount\}/g,
                    availableToSellDisplay,
                  )}
                </p>
              )}
              <div className="tt-order-panel-quick-row">
                {maxQuantity > sellMinQty && [0.25, 0.5, 0.75].map((pct) => {
                  const raw = Math.max(sellMinQty, Math.min(maxQuantity, maxQuantity * pct));
                  const q = roundToQuantityDecimals(raw, sellQtyDecimals);
                  const str = formatQuantityStringFromNumber(Math.min(maxQuantity, Math.max(sellMinQty, q)), sellQtyDecimals);
                  return (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setSellQuantity(str)}
                      className="tt-order-panel-qty-quick"
                    >
                      {Math.round(pct * 100)}%
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setSellQuantity(maxQtyDisplayStr)}
                  className="tt-order-panel-qty-quick-max--sell"
                >
                  {t.quickQtyMax || 'Max'}
                </button>
              </div>
            </div>


            <div className="tt-order-panel-section-space">
              <div className="tt-order-panel-fin-row">
                <span className="tt-order-panel-fin-label">{t.value}</span>
                <span className="tt-order-panel-fin-value">
                  ${formatPrice(currentPrice * sellQtyCalc, instrumentData?.category)}
                </span>
              </div>
              <div className="tt-order-panel-fin-row">
                <span className="tt-order-panel-fin-label">{t.entryPrice || 'Entry price'}</span>
                <span className="tt-order-panel-fin-value">
                  ${formatPrice(typeof orderToSell.price === 'number' ? orderToSell.price : parseFloat(String(orderToSell.price || 0)), instrumentData?.category)}
                </span>
              </div>
              <div className="tt-order-panel-fin-row tt-sell-available-row">
                <span className="tt-order-panel-fin-label">{t.availableToSell || 'Available to sell'}</span>
                <span className="tt-order-panel-fin-value">{availableToSellDisplay}</span>
              </div>
              <div className="tt-order-panel-fin-row">
                <span className="tt-order-panel-fin-label">{t.tableHeaders.estimatedPL}</span>
                <span
                  className={
                    displayPl != null
                      ? displayPl >= 0
                        ? 'tt-order-panel-est-profit text-sm'
                        : 'tt-order-panel-est-loss text-sm'
                      : 'tt-order-panel-fin-value text-sm'
                  }
                >
                  {displayPl != null
                    ? formatPL(displayPl)
                    + (displayPlPct != null ? ` (${displayPlPct >= 0 ? '+' : ''}${displayPlPct.toFixed(2)}%)` : '')
                    : (loadingSellPreview ? '…' : '—')}
                </span>
              </div>
            </div>

            {/* Place sell — footer matches buy submit slot; red CTA */}
            <div className="tt-order-panel-section-mt">
              <button
                type="button"
                disabled={isClosingOrder || isSellMarketClosed || exceedsAvailableNet}
                onClick={() => setShowSellConfirm(true)}
                className="tt-order-panel-sell-submit"
              >
                {isClosingOrder
                  ? (t.closingOrder || 'Closing order...')
                  : `${t.sell} ${clampQuantityOnBlur(sellQuantity, sellMinQty, maxQuantity, sellQtyDecimals)}`}
              </button>
              {isSellMarketClosed && (
                <p className="tt-order-panel-foot-msg">{t.marketClosedCannotTrade || 'Trading is unavailable while the exchange is closed'}</p>
              )}
            </div>

          </div>
          {/* Sell Confirmation Dialog — portal sibling of panel (same shell as close-all) */}
          {showSellConfirm && createPortal(
              <div className="tt-modal-backdrop tt-modal-backdrop--bottom-sheet" onClick={() => setShowSellConfirm(false)}>
                <div className="tt-modal-panel tt-modal-panel--bottom-sheet" onClick={(e) => e.stopPropagation()}>
                  <h3 className="tt-order-dialog-title">{t.confirmSell || 'Confirm Sale'}</h3>
                  <p className="tt-order-dialog-desc">{t.confirmSellDesc || 'Review your sell order:'}</p>
                  <div className="tt-order-dialog-rows">
                    <div className="tt-order-dialog-row">
                      <span className="tt-order-dialog-label">{t.orderInstrument || 'Instrument'}</span>
                      <span className="tt-order-dialog-value">{orderToSell.instrument_symbol}</span>
                    </div>
                    <div className="tt-order-dialog-row">
                      <span className="tt-order-dialog-label">{t.orderQuantity || 'Quantity'}</span>
                      <span className="tt-order-dialog-value">{sellQuantity}</span>
                    </div>
                    <div className="tt-order-dialog-row">
                      <span className="tt-order-dialog-label">{t.entryPrice || 'Entry price'}</span>
                      <span className="tt-order-dialog-value">${formatPrice(entryPriceNum, instrumentData?.category)}</span>
                    </div>
                    <div className="tt-order-dialog-row">
                      <span className="tt-order-dialog-label">{t.currentPrice || 'Current price'}</span>
                      <span className="tt-order-dialog-value">${formatPrice(currentPrice, instrumentData?.category)}</span>
                    </div>
                    <div className="tt-order-dialog-row">
                      <span className="tt-order-dialog-label">{t.tableHeaders.estimatedPL}</span>
                      <span className={`tt-order-dialog-value-num ${displayPl != null ? (displayPl >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400') : 'text-gray-500 dark:text-gray-400'}`}>
                        {displayPl != null ? formatPL(displayPl) : '—'}
                      </span>
                    </div>
                  </div>
                  <div className="tt-order-dialog-actions">
                    <button
                      type="button"
                      onClick={() => setShowSellConfirm(false)}
                      className="tt-order-dialog-cancel"
                    >
                      {t.orderCancel || 'Cancel'}
                    </button>
                    <button
                      type="button"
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

                          const sellQtyNum = quantityStringToFloat(sellQuantity);
                          if (!Number.isFinite(sellQtyNum)) {
                            setIsClosingOrder(false);
                            toast.error(t.orderError || 'Order error', {
                              description: t.unknownError || 'Invalid quantity',
                              duration: 4000,
                            });
                            return;
                          }

                          const response = await fetch(`${serverUrl}/api/orders/${sellOrderId}/sell`, {
                            method: 'POST',
                            headers: {
                              'Authorization': `Bearer ${token}`,
                              'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({ quantity: sellQtyNum }),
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

                          // Refresh balances
                          if (result.new_balance !== undefined) {
                            setBalance(result.new_balance);
                          }

                          // Backend creates notification — dispatch reload
                          window.dispatchEvent(new Event('reloadNotifications'));

                          // Success toast
                          toast.success(t.orderClosedSuccess || 'Order closed successfully', {
                            description: (t.orderClosedDesc || 'Sold {quantity} {instrument} at ${price}')
                              .replace('{quantity}', String(sellQuantity))
                              .replace('{instrument}', orderToSell.instrument_symbol)
                              .replace('{price}', currentPrice.toFixed(2)),
                            duration: 4000,
                          });

                          // Close drawers
                          setShowSellConfirm(false);
                          closeSellPanel();

                          // Reload lists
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
                      className="tt-order-dialog-confirm--danger"
                    >
                      {isClosingOrder ? (t.closingOrder || 'Closing...') : (t.orderConfirm || 'Confirm')}
                    </button>
                  </div>
                </div>
              </div>,
              document.body
            )}
          </>
        , document.body
        );
      })()}

      {/* Trades Panel - Right Side (portal: same stacking as order panel; avoids fixed trapped under transformed ancestors on mobile) */}
      {showTradesPanel &&
        createPortal(
        <div className="fixed right-0 top-0 bottom-0 left-auto h-[100dvh] max-h-[100dvh] min-h-0 w-full md:w-80 md:max-w-[20rem] z-[100] md:z-[35] bg-white dark:bg-base border-l border-black/[0.04] dark:border-white/[0.06] shadow-2xl flex flex-col overflow-y-auto tt-scrollbar-glass">
          {/* Header */}
          <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowTradesPanel(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 mr-2"
              >
                <ChevronLeft className="w-5 h-5" />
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
          <div className="flex-1 overflow-y-auto tt-scrollbar-glass">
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
                              <InstrumentLogo
                                symbol={order.instrument_symbol}
                                category={instruments.find((i: Instrument) => i.name === order.instrument_symbol)?.category}
                                letterBadgeVariant="marketList"
                                className="flex h-4 w-4 shrink-0 items-center justify-center text-[10px] leading-none"
                                imgClassName="h-4 w-4 object-cover rounded-full"
                              />
                              {order.instrument_symbol}
                            </span>
                            <span className="text-yellow-600 dark:text-yellow-400 ml-2">{t.pendingLabel || 'Pending'}</span>
                          </div>
                          <div className="text-gray-600 dark:text-gray-400 mt-1">
                            {t.qtyLabel || 'Qty'}: {formatQuantityDisplay(order.quantity)} | {t.buyWhenLabel || 'Buy when'}: {order.buy_when_price != null ? formatPrice(Number(order.buy_when_price), instruments.find((i: Instrument) => i.name === order.instrument_symbol)?.category) : 'N/A'}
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
                        +{formatQuantityDisplay(order.quantity)}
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
            return createPortal(
              <div className="tt-modal-backdrop" onClick={() => setCloseConfirmOrderId(null)}>
                <div className="tt-modal-panel" onClick={(e) => e.stopPropagation()}>
                  <h3 className="tt-order-dialog-title">{t.confirmCloseOrder || 'Close Order?'}</h3>
                  <p className="tt-order-dialog-desc">{t.confirmCloseOrderDesc || 'Are you sure you want to close this order?'}</p>
                  <div className="tt-order-dialog-rows">
                    <div className="tt-order-dialog-row">
                      <span className="tt-order-dialog-label">{t.orderInstrument || 'Instrument'}</span>
                      <span className="tt-order-dialog-value">{orderToClose.instrument_symbol}</span>
                    </div>
                    <div className="tt-order-dialog-row">
                      <span className="tt-order-dialog-label">{t.orderQuantity || 'Quantity'}</span>
                      <span className="tt-order-dialog-value">{formatQuantityDisplay(orderToClose.quantity)}</span>
                    </div>
                    <div className="tt-order-dialog-row">
                      <span className="tt-order-dialog-label">{t.priceCol || 'Price'}</span>
                      <span className="tt-order-dialog-value">${formatPrice(Number(orderToClose.price), closeCat)}</span>
                    </div>
                    <div className="tt-order-dialog-row">
                      <span className="tt-order-dialog-label">{t.plCol || 'P/L'}</span>
                      <span
                        className={`tt-order-dialog-value-num ${orderToClose.pl >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}
                      >
                        {formatPL(Number(orderToClose.pl) || 0)}
                      </span>
                    </div>
                  </div>
                  <div className="tt-order-dialog-actions">
                    <button
                      onClick={() => setCloseConfirmOrderId(null)}
                      className="tt-order-dialog-cancel"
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
                      className="tt-order-dialog-confirm--danger"
                    >
                      {isClosingOrder ? (t.closingOrder || 'Closing...') : (t.orderConfirm || 'Confirm')}
                    </button>
                  </div>
                </div>
              </div>,
              document.body
            );
          })()}
        </div>,
        document.body
        )}

      {/*
        Notifications + support chat drawer — portal to document.body.
        Without this, on iOS the fixed layer can sit under the chart / get clipped by the
        mobile shell overflow-y-auto + flex stacking; panel state toggles but UI stays hidden
        until a tab change forces a repaint/layout shift.
      */}
      {createPortal(
        <>
      {(showFloatingChatPanel || showNotificationsPanel) && (
        <button
          type="button"
          aria-label={t.cancel || 'Close'}
          className="tt-terminal-transparent-scrim md:hidden fixed inset-0 z-[250] m-0 cursor-pointer appearance-none border-0 p-0"
          onClick={() => {
            setShowNotificationsPanel(false);
            setShowFloatingChatPanel(false);
          }}
        />
      )}

      <div
        className={cn(
          'tt-mobile-notifications-drawer fixed top-0 z-[251] flex h-full min-h-0 w-full flex-col bg-base',
          'border-t border-l border-[var(--border-subtle)]',
          'max-md:bg-base md:z-[70] md:max-w-80 md:bg-base',
          // Mobile: slide via `right` (tokens in trading-terminal.css)
          'max-md:left-auto',
          (showFloatingChatPanel || showNotificationsPanel) ? 'max-md:right-0' : 'max-md:-right-full',
          // Desktop: anchored right + translate (same duration/easing via CSS class)
          'md:right-0 md:left-auto',
          (showFloatingChatPanel || showNotificationsPanel) ? 'md:translate-x-0' : 'md:translate-x-full',
        )}
      >
          {showNotificationsPanel ? (
            /* Notifications */
            <div className="tt-notifications" onClick={(e) => e.stopPropagation()}>

              <div className="tt-notifications-header">
                <div className="tt-notifications-header-leading">
                  <button
                    type="button"
                    className="tt-profile-back-btn shrink-0 md:hidden"
                    onClick={() => setShowNotificationsPanel(false)}
                    aria-label={t.backButton || 'Back'}
                  >
                    <ChevronLeft className="h-5 w-5 shrink-0" />
                  </button>
                  <span className="tt-notifications-header-section-icon" aria-hidden>
                    <Bell className="h-[18px] w-[18px]" />
                  </span>
                  <div className="tt-notifications-header-titles">
                    <span className="tt-notifications-title">
                      {t.notificationsTitle || 'Notifications'}
                    </span>
                    {unreadCount > 0 && (
                      <span className="tt-notifications-count">{unreadCount}</span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowNotificationsPanel(false)}
                  className="tt-notifications-close"
                  title={t.cancel || 'Close'}
                >
                  <X className="shrink-0" aria-hidden />
                </button>
              </div>

              {unreadCount > 0 && (
                <div className="tt-notifications-toolbar">
                  <button
                    type="button"
                    onClick={markAllAsRead}
                    className="tt-notifications-mark-all"
                  >
                    {t.markAllRead || 'Mark all as read'}
                  </button>
                </div>
              )}

              <div className="tt-notifications-list tt-scrollbar-glass">
                {loadingNotifications ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary dark:border-primary-outline"></div>
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="tt-notifications-empty">
                    <Bell className="tt-notifications-empty-icon" />
                    <p className="tt-notifications-empty-text">{t.noNotifications || 'No notifications'}</p>
                    <p className="tt-notifications-empty-text text-xs mt-1">{t.noNotificationsHint || 'Your notifications will appear here'}</p>
                  </div>
                ) : (
                  <div className="tt-notifications-stack">
                    {notifications.map((notification) => (
                      <div
                        key={notification.id}
                        onClick={() => !notification.is_read && markAsRead(notification.id)}
                        className={`tt-notification tt-notification--${notification.type} ${
                          !notification.is_read ? 'tt-notification--unread cursor-pointer' : 'opacity-60'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <h3 className="tt-notification-title">{notification.title}</h3>
                          {!notification.is_read && <span className="tt-notification-dot" />}
                        </div>
                        <p className="tt-notification-text">
                          {notification.message?.replace(/\s+администратором\.?/g, (m: string) => m.endsWith('.') ? '.' : '') ?? notification.message}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <span className="tt-notification-meta">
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
                          <span className="tt-notification-type">{notification.type}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          ) : (
            /* Support chat */
            <div className="tt-chat">
              <div className="tt-chat-header" aria-label={t.supportChat || 'Support chat'}>
                <div className="tt-chat-header-leading">
                  <button
                    type="button"
                    className="tt-profile-back-btn shrink-0 md:hidden"
                    onClick={hideFloatingSupport}
                    aria-label={t.backButton || 'Back'}
                  >
                    <ChevronLeft className="h-5 w-5 shrink-0" />
                  </button>
                  <span className="tt-chat-header-section-icon" aria-hidden>
                    <Headphones className="h-[18px] w-[18px]" />
                  </span>
                  <div className="tt-notifications-header-titles">
                    <span className="tt-notifications-title">
                      {t.profile?.supportLiveChat ?? t.supportChat ?? 'Live Chat'}
                    </span>
                    {unreadChatCount > 0 && (
                      <span className="tt-notifications-count">{unreadChatCount}</span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={hideFloatingSupport}
                  className="tt-chat-header-btn"
                  title={t.chatHide || 'Close'}
                >
                  <X className="shrink-0" aria-hidden />
                </button>
              </div>
              <div ref={supportChatListRef} className="tt-chat-body tt-scrollbar-glass">
                {supportChatLoading ? (
                  <p className="tt-chat-meta">{t.loadingProfile || 'Loading...'}</p>
                ) : supportMessages.length === 0 ? (
                  <p className="tt-chat-meta">{t.chatNoMessages || 'No messages yet. Write to support.'}</p>
                ) : (
                  <div className="tt-chat-stack">
                    {supportMessages.map((m) => (
                      <div key={m.id} className={`flex ${m.is_from_staff ? 'justify-end' : 'justify-start'}`}>
                        <div className={m.is_from_staff ? 'tt-chat-msg--staff' : 'tt-chat-msg--user'}>
                          <p className="tt-chat-meta">
                            {m.is_from_staff ? (t.supportStaffName || 'Support') : (m.sender_username || '')}
                            {m.created_at && ` · ${new Date(m.created_at).toLocaleString(language === 'ru' ? 'ru-RU' : language === 'es' ? 'es-ES' : language === 'pl' ? 'pl-PL' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' })}`}
                          </p>
                          <p className="tt-chat-msg-body">{m.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {supportChatError && (
                <p className="text-xs text-red-400 px-3 pb-1">{supportChatError}</p>
              )}
              <div className="tt-chat-input-wrap">
                <div className="tt-chat-input-row">
                  <textarea
                    ref={supportChatInputRef}
                    placeholder={t.chatPlaceholderShort || 'Message...'}
                    rows={1}
                    className="tt-chat-input tt-scrollbar-glass"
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
                    className="tt-chat-send"
                    title={t.chatSendShort || 'Send'}
                  >
                    {supportChatSending
                      ? <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      : <SendHorizontal className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
        </>,
        document.body
      )}

      {/* General Confirm Dialog */}
      {createPortal(
        <ConfirmDialog
          open={!!generalConfirm}
          title={generalConfirm?.title || ''}
          message={generalConfirm?.message || ''}
          danger={generalConfirm?.danger}
          confirmLabel={generalConfirm?.confirmLabel || t.confirm || 'Confirm'}
          cancelLabel={t.cancel || 'Cancel'}
          onConfirm={() => generalConfirm?.onConfirm()}
          onCancel={() => setGeneralConfirm(null)}
        />,
        document.body
      )}

      {/* Share trade modal */}
      {shareOrder != null && createPortal(
        <div className="tt-modal-backdrop tt-modal-backdrop--bottom-sheet" onClick={() => setShareOrder(null)}>
          <div className="tt-modal-panel tt-modal-panel--bottom-sheet tt-modal-panel--md tt-modal-panel--share flex flex-col gap-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between w-full gap-2">
              <h3 className="tt-order-dialog-title mb-0">{t.shareTrade || 'Share trade'}</h3>
              <button type="button" onClick={() => setShareOrder(null)} className="tt-order-panel-close shrink-0" aria-label={t.orders?.cancel ?? 'Close'}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex justify-center w-full" ref={shareCardRef}>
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
                className="tt-order-dialog-confirm w-full flex items-center justify-center gap-2 !flex-none"
              >
                <FileDown className="w-4 h-4 shrink-0" />
                {t.downloadImage || 'Download image'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Edit SL/TP modal */}
      {editSlTpOrderId != null && createPortal(
        <div className="tt-modal-backdrop tt-modal-backdrop--bottom-sheet" onClick={() => setEditSlTpOrderId(null)}>
          <div className="tt-modal-panel tt-modal-panel--bottom-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between w-full gap-2 mb-4">
              <h3 className="tt-order-dialog-title mb-0">{t.editSlTp}</h3>
              <button type="button" onClick={() => setEditSlTpOrderId(null)} className="tt-order-panel-close shrink-0" aria-label={t.orders?.cancel ?? 'Close'}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="tt-order-panel-label mb-1.5" htmlFor="edit-sl-tp-sl">{t.tableHeaders?.stopLoss ?? t.stopLoss}</label>
                <input
                  id="edit-sl-tp-sl"
                  type="number"
                  step="0.01"
                  value={editSlTpSl}
                  onChange={e => setEditSlTpSl(e.target.value)}
                  placeholder="—"
                  className="tt-order-panel-field w-full"
                />
              </div>
              <div>
                <label className="tt-order-panel-label mb-1.5" htmlFor="edit-sl-tp-tp">{t.tableHeaders?.takeProfit ?? t.takeProfit}</label>
                <input
                  id="edit-sl-tp-tp"
                  type="number"
                  step="0.01"
                  value={editSlTpTp}
                  onChange={e => setEditSlTpTp(e.target.value)}
                  placeholder="—"
                  className="tt-order-panel-field w-full"
                />
              </div>
            </div>
            <div className="tt-order-dialog-actions">
              <button
                type="button"
                onClick={() => setEditSlTpOrderId(null)}
                className="tt-order-dialog-cancel"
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
                className="tt-order-dialog-confirm"
              >
                {t.save}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

    </div>
      </div>
    </div>

      {/* Mobile profile — portal (iOS stacking); transparent tap-catcher like notifications (no opaque scrim). */}
      {(showDesktopPanel || desktopProfilePanelClosing) &&
        (isTerminalMobileViewport
          ? createPortal(
              <div className="fixed inset-0 z-[9999]">
                <button
                  type="button"
                  aria-label={t.cancel || 'Close'}
                  className="tt-profile-portal-scrim tt-terminal-transparent-scrim absolute inset-0 z-0 m-0 cursor-pointer appearance-none border-0 bg-transparent p-0"
                  onClick={() => requestCloseDesktopProfilePanel()}
                />
                <div
                  className={cn(
                    'tt-mobile-profile-drawer fixed top-0 left-0 z-[10] h-full min-h-0 w-full flex flex-col bg-base shadow-2xl overflow-hidden',
                    profilePanelSlideOpen ? 'translate-x-0' : '-translate-x-full',
                  )}
                >
                  {profileContent}
                </div>
              </div>,
              document.body,
            )
          : null)}

      {/* Mobile Asset Page */}
      {showMobileAssetPage && (
        <MobileAssetPage
          language={language ?? 'en'}
          user={displayUser}
          onClose={() => setShowMobileAssetPage(false)}
          onTrade={() => {
            setShowMobileAssetPage(false);
            setShowPortfolioPanel(true);
            setPortfolioTab('trades');
          }}
        />
      )}

      {/* Mobile bottom navigation bar */}
      <MobileBottomNav
        language={language}
        activeTab={
          showMobileAssetPage ? 'asset'
          : showPortfolioPanel ? 'portfolio'
          : 'trade'
        }
        onNavigate={(tab) => {
          if (tab === 'home') {
            setShowMobileAssetPage(false);
            setShowPortfolioPanel(false);
            setShowNotificationsPanel(false);
            setShowFloatingChatPanel(false);
            setShowMobileWatchlist(false);
            onGoHome?.();
            return;
          }
          if (tab === 'trade') {
            setShowPortfolioPanel(false);
            setShowNotificationsPanel(false);
            setShowFloatingChatPanel(false);
            setShowMobileAssetPage(false);
            requestCloseDesktopProfilePanel();
            if (watchlistExitTimerRef.current) {
              clearTimeout(watchlistExitTimerRef.current);
              watchlistExitTimerRef.current = null;
            }
            setWatchlistExiting(false);
            setShowMobileWatchlist(true);
          } else if (tab === 'portfolio') {
            setShowPortfolioPanel(true);
            setPortfolioTab('trades');
            setShowNotificationsPanel(false);
            setShowFloatingChatPanel(false);
            setShowTradesPanel(false);
            setShowMobileWatchlist(false);
            setShowMobileAssetPage(false);
            requestCloseDesktopProfilePanel();
          } else if (tab === 'asset') {
            setShowMobileAssetPage(true);
            setShowMobileWatchlist(false);
            setShowPortfolioPanel(false);
            setShowNotificationsPanel(false);
            setShowFloatingChatPanel(false);
            requestCloseDesktopProfilePanel();
          }
        }}
      />
    </>
  );
}