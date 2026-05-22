import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FileDown,
  FileText,
  History,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { ReceiptText } from '../icons/ReceiptText';
import { toast } from 'sonner';
import { useMobileAccountSummary } from '../../hooks/useMobileAccountSummary';
import { useOrders } from '../../hooks/trading/useOrders';
import { useTradingContext } from '../../contexts/TradingContext';
import { downloadTradesStatisticsPdf } from '../../utils/downloadTradesStatisticsPdf';
import { InstrumentLogo } from './InstrumentLogo';
import { MobileBalanceSummaryCard } from '../MobileBalanceSummaryCard';
import { DepositPanel } from './DepositPanel';
import { Language } from '../../App';
import { getServerUrl } from '../../config';
import { translations } from '../../translations';

interface MobileAssetPageProps {
  language: Language;
  user?: unknown;
  onClose: () => void;
  onTrade?: () => void;
}

type ActivityIconKind = 'instrument' | 'wallet' | 'user';

interface ActivityRowModel {
  id: string;
  ts: number;
  title: string;
  meta: string;
  right: string;
  rightClass: string;
  symbol?: string;
  category?: string;
  icon: ActivityIconKind;
}

interface FundOperation {
  id: number | string;
  amount: number | string;
  currency?: string;
  kind: 'deposit' | 'withdrawal';
  status: 'pending' | 'confirmed' | 'rejected' | 'cancelled';
  created_at?: string;
  admin_notes?: string;
}

function ActivityRowLeadingIcon({ row }: Readonly<{ row: ActivityRowModel }>) {
  if (row.icon === 'instrument' && row.symbol) {
    return (
      <InstrumentLogo
        symbol={row.symbol}
        category={row.category}
        className="h-9 w-9"
        imgClassName="h-9 w-9 rounded-full object-cover"
      />
    );
  }
  if (row.icon === 'wallet') {
    return (
      <div className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200/80 bg-gray-100/80 dark:border-white/[0.1] dark:bg-white/[0.06]">
        <Wallet className="h-4 w-4 text-gray-600 dark:text-white/55" aria-hidden />
      </div>
    );
  }
  return (
    <div className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200/80 bg-gray-100/80 dark:border-white/[0.1] dark:bg-white/[0.06]">
      <User className="h-4 w-4 text-gray-600 dark:text-white/55" aria-hidden />
    </div>
  );
}

export function MobileAssetPage({
  language,
  user,
  onClose: _onClose,
  onTrade,
}: Readonly<MobileAssetPageProps>) {
  const t = translations[language]?.trading || translations['en'].trading;
  const tHome = t.mobileHome ?? translations.en.trading.mobileHome;
  const { netPL, netPLPct, openCount, hasOpenPositions, plPositive, fmt, fmtPct } = useMobileAccountSummary();
  const {
    orders,
    closedOrders,
    loadingOrders,
    loadingClosedOrders,
    instruments,
    creditEnabled,
    creditAmount,
  } = useTradingContext();
  const { loadClosedOrders } = useOrders();

  const [showDeposit, setShowDeposit] = useState(false);
  const [utilityPanelOpen, setUtilityPanelOpen] = useState(false);
  const [statementPanelOpen, setStatementPanelOpen] = useState(false);
  const [fundHistoryPanelOpen, setFundHistoryPanelOpen] = useState(false);
  const [statementDownloading, setStatementDownloading] = useState(false);
  const [fundOperations, setFundOperations] = useState<FundOperation[]>([]);
  const [fundOperationsLoading, setFundOperationsLoading] = useState(true);

  const utilityTriggerRef = useRef<HTMLButtonElement>(null);
  const utilityWasOpenRef = useRef(false);
  const utilityChildPanelOpenRef = useRef(false);
  const firstUtilityItemRef = useRef<HTMLButtonElement>(null);
  const statementDownloadRef = useRef<HTMLButtonElement>(null);
  const fundHistoryScrollRef = useRef<HTMLDivElement>(null);

  const token = localStorage.getItem('auth_token') ?? '';

  const openUtilityPanel = useCallback(() => setUtilityPanelOpen(true), []);
  const closeUtilityPanel = useCallback(() => setUtilityPanelOpen(false), []);
  const closeStatementPanel = useCallback(() => setStatementPanelOpen(false), []);
  const closeFundHistoryPanel = useCallback(() => setFundHistoryPanelOpen(false), []);
  /** Dismiss utility stack (child panel + menu) and return to Asset root — same outcome as closing profile drawer. */
  const closeAssetUtilityFlow = useCallback(() => {
    closeStatementPanel();
    closeFundHistoryPanel();
    closeUtilityPanel();
  }, [closeStatementPanel, closeFundHistoryPanel, closeUtilityPanel]);

  useEffect(() => {
    if (showDeposit) {
      setUtilityPanelOpen(false);
      setStatementPanelOpen(false);
      setFundHistoryPanelOpen(false);
    }
  }, [showDeposit]);

  useEffect(() => {
    if (statementPanelOpen) setFundHistoryPanelOpen(false);
  }, [statementPanelOpen]);

  useEffect(() => {
    if (fundHistoryPanelOpen) setStatementPanelOpen(false);
  }, [fundHistoryPanelOpen]);

  useEffect(() => {
    utilityChildPanelOpenRef.current = statementPanelOpen || fundHistoryPanelOpen;
  }, [statementPanelOpen, fundHistoryPanelOpen]);

  useEffect(() => {
    if (!utilityPanelOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (utilityChildPanelOpenRef.current) return;
      closeUtilityPanel();
    };
    document.addEventListener('keydown', onKeyDown);
    requestAnimationFrame(() => {
      if (!utilityChildPanelOpenRef.current) {
        firstUtilityItemRef.current?.focus();
      }
    });

    return () => {
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [utilityPanelOpen, closeUtilityPanel]);

  useEffect(() => {
    if (utilityPanelOpen) {
      utilityWasOpenRef.current = true;
      return;
    }
    if (!utilityWasOpenRef.current) return;
    utilityWasOpenRef.current = false;
    requestAnimationFrame(() => {
      utilityTriggerRef.current?.focus();
    });
  }, [utilityPanelOpen]);

  useEffect(() => {
    if (!statementPanelOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeStatementPanel();
    };
    document.addEventListener('keydown', onKeyDown);
    requestAnimationFrame(() => {
      statementDownloadRef.current?.focus();
    });

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      requestAnimationFrame(() => {
        firstUtilityItemRef.current?.focus();
      });
    };
  }, [statementPanelOpen, closeStatementPanel]);

  useEffect(() => {
    if (!fundHistoryPanelOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeFundHistoryPanel();
    };
    document.addEventListener('keydown', onKeyDown);
    requestAnimationFrame(() => {
      fundHistoryScrollRef.current?.focus();
    });

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      requestAnimationFrame(() => {
        firstUtilityItemRef.current?.focus();
      });
    };
  }, [fundHistoryPanelOpen, closeFundHistoryPanel]);

  useEffect(() => {
    if (!token) {
      setFundOperationsLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${getServerUrl()}/api/fund-operations`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as { operations?: FundOperation[] };
        if (!cancelled) setFundOperations(data.operations ?? []);
      } catch {
        /* silent */
      } finally {
        if (!cancelled) setFundOperationsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  useEffect(() => {
    if (closedOrders.length > 0) return;
    void loadClosedOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- loadClosedOrders is recreated each render in useOrders
  }, [closedOrders.length]);

  const { rows: activityRows, hasRealActivity } = useMemo(() => {
    const tr = translations[language]?.trading || translations['en'].trading;
    const locale =
      language === 'ru' ? 'ru-RU' : language === 'es' ? 'es-ES' : language === 'pl' ? 'pl-PL' : 'en-GB';

    const fmtTs = (iso: string | null | undefined) => {
      if (!iso) return '—';
      const n = Date.parse(iso);
      if (!Number.isFinite(n)) return '—';
      return new Date(n).toLocaleString(locale, { dateStyle: 'short', timeStyle: 'short' });
    };

    const fmtPl = (pl: number) => {
      const sign = pl >= 0 ? '+' : '';
      return `${sign}$${Math.abs(pl).toFixed(2)}`;
    };

    const getCat = (sym: string) => instruments.find((i) => i.name === sym)?.category;

    const rows: ActivityRowModel[] = [];
    const userRec = user as Record<string, unknown> | null | undefined;

    for (const o of closedOrders) {
      const iso = (o.closed_at ?? o.closedAt) as string | undefined;
      const ts = iso ? Date.parse(iso) : NaN;
      const tss = Number.isFinite(ts) ? ts : 0;
      const plRaw = o.pl ?? o.profit_loss;
      const pl = plRaw != null ? Number(plRaw) : 0;
      rows.push({
        id: `c-${o.id}`,
        ts: tss,
        title: `${tr.fundHistoryTradeClosed} · ${o.instrument_symbol}`,
        meta: fmtTs(iso),
        right: fmtPl(pl),
        rightClass:
          pl >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400',
        symbol: o.instrument_symbol,
        category: getCat(o.instrument_symbol),
        icon: 'instrument',
      });
    }

    for (const o of orders) {
      const iso = (o.opened_at || o.created_at) as string | undefined;
      const ts = iso ? Date.parse(iso) : NaN;
      const tss = Number.isFinite(ts) ? ts : 0;
      rows.push({
        id: `o-${o.id}`,
        ts: tss,
        title: `${tr.fundHistoryOpenPosition} · ${o.instrument_symbol}`,
        meta: fmtTs(iso),
        right: tr.fundHistoryStatusOpen,
        rightClass: 'text-gray-600 dark:text-gray-400',
        symbol: o.instrument_symbol,
        category: getCat(o.instrument_symbol),
        icon: 'instrument',
      });
    }

    for (const op of fundOperations) {
      const isDeposit = op.kind === 'deposit';
      const sign = isDeposit ? '+' : '-';
      const statusLabel =
        {
          confirmed: tr.fundOpStatusConfirmed || 'Confirmed',
          pending: tr.fundOpStatusPending || 'Pending',
          rejected: tr.fundOpStatusRejected || 'Rejected',
          cancelled: tr.fundOpStatusCancelled || 'Cancelled',
        }[op.status] ?? op.status;

      rows.push({
        id: `op-${op.id}`,
        ts: op.created_at ? Date.parse(op.created_at) : 0,
        title:
          (isDeposit
            ? tr.fundHistoryDeposit || 'Deposit'
            : tr.fundHistoryWithdrawal || 'Withdrawal') + ` · ${statusLabel}`,
        meta: fmtTs(op.created_at),
        right: `${sign}$${Number(op.amount).toFixed(2)}`,
        rightClass: isDeposit
          ? 'text-emerald-600 dark:text-emerald-400'
          : 'text-red-600 dark:text-red-400',
        icon: 'wallet',
      });
    }

    rows.sort((a, b) => {
      if (a.ts === 0 && b.ts === 0) return 0;
      if (a.ts === 0) return 1;
      if (b.ts === 0) return -1;
      return b.ts - a.ts;
    });

    const hasRealActivity = rows.length > 0;
    const top = rows;
    const tail: ActivityRowModel[] = [];

    if (creditEnabled && creditAmount != null && creditAmount > 0) {
      tail.push({
        id: 'credit-line',
        ts: -1,
        title: tr.fundHistoryCreditLine,
        meta: tr.fundHistoryCreditMeta,
        right: `$${creditAmount.toFixed(2)}`,
        rightClass: 'text-gray-800 dark:text-gray-100',
        icon: 'wallet',
      });
    }

    const createdRaw = userRec?.created_at ?? userRec?.createdAt;
    if (typeof createdRaw === 'string' && createdRaw.length > 0) {
      tail.push({
        id: 'member-since',
        ts: -2,
        title: tr.fundHistoryMemberSince,
        meta: fmtTs(createdRaw),
        right: '',
        rightClass: 'text-gray-500 dark:text-gray-500',
        icon: 'user',
      });
    }

    return { rows: [...top, ...tail], hasRealActivity };
  }, [language, closedOrders, orders, instruments, creditEnabled, creditAmount, user, fundOperations]);

  const listBootstrapping =
    (loadingClosedOrders || loadingOrders || fundOperationsLoading) &&
    closedOrders.length === 0 &&
    orders.length === 0 &&
    fundOperations.length === 0;

  const handleStatementDownload = useCallback(async () => {
    const auth = localStorage.getItem('auth_token');
    if (!auth) {
      toast.error(t.authError, { description: t.notAuthorized, duration: 4000 });
      return;
    }
    setStatementDownloading(true);
    try {
      const day = new Date().toISOString().slice(0, 10);
      await downloadTradesStatisticsPdf({
        language,
        token: auth,
        filenameBase: `account_statement_${day}`,
      });
      toast.success(t.downloadPdf);
    } catch {
      toast.error(t.orderError, { duration: 4000 });
    } finally {
      setStatementDownloading(false);
    }
  }, [language, t.authError, t.downloadPdf, t.notAuthorized, t.orderError]);

  return (
    <div
      className="fixed inset-x-0 top-0 z-[58] flex flex-col bg-base md:hidden"
      style={{ bottom: 'calc(3.5rem + env(safe-area-inset-bottom))' }}
    >
      {/* ── Header ── */}
      <div
        className="relative z-10 flex items-center justify-end border-b border-gray-200/60 dark:border-white/[0.06] bg-base px-4 shrink-0 shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:shadow-none"
        style={{ height: 'calc(60px + env(safe-area-inset-top))', paddingTop: 'env(safe-area-inset-top)' }}
      >
        <button
          ref={utilityTriggerRef}
          type="button"
          onClick={() => (utilityPanelOpen ? closeUtilityPanel() : openUtilityPanel())}
          aria-label={t.assetUtilityMenuAria}
          aria-expanded={utilityPanelOpen}
          aria-haspopup="dialog"
          aria-controls="mobile-asset-utility-panel"
          className="
            flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px]
            border border-gray-200/80 dark:border-white/[0.08]
            bg-gray-100/80 dark:bg-white/[0.05]
            text-gray-500 dark:text-white/70
            shadow-none
            transition-[background-color,color,transform] duration-150
            hover:bg-gray-200/90 dark:hover:bg-white/[0.08]
            active:scale-[var(--tt-press-scale,0.985)]
          "
        >
          <ReceiptText className="h-[22px] w-[22px]" strokeWidth={2} aria-hidden />
        </button>
      </div>

      <div className="relative z-0 flex-1 min-h-0 overflow-y-auto px-4 py-4 space-y-4">

        {/* ── Section 1: Account Summary ── */}
        <MobileBalanceSummaryCard variant="asset" language={language} />

        {/* ── Section 2: Deposit ── */}
        <button
          type="button"
          onClick={() => setShowDeposit(true)}
          className="tt-buy-btn tt-buy-btn--toolbar w-full md:!w-full"
        >
          <div className="flex flex-col items-center justify-center">
            <span className="text-sm">{t?.deposit?.depositTitle || 'Deposit Funds'}</span>
          </div>
        </button>

        {/* ── Section 3: Open Positions Summary ── */}
        {hasOpenPositions && (
          <div
            className="
              relative overflow-hidden rounded-2xl
              bg-white dark:bg-white/[0.04]
              border border-gray-200/70 dark:border-white/[0.06]
              shadow-[0_8px_24px_rgba(0,0,0,0.08)] dark:shadow-none
              transition-all duration-200
              hover:bg-gray-50/80 dark:hover:bg-[var(--tt-hover-bg)]
              active:scale-[var(--tt-press-scale,0.985)]
            "
          >
            <div className="relative z-10 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-200/60 dark:border-white/[0.06] flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-wide text-gray-500 dark:text-white/50">
                {tHome.openPositions ?? 'Open Positions'}
              </span>
              <span className="text-[11px] font-semibold text-gray-900 dark:text-white">
                {openCount}{' '}
                {openCount === 1
                  ? (tHome.position ?? 'position')
                  : (tHome.positions ?? 'positions')}
              </span>
            </div>

            <div className="px-4 py-3 flex items-center justify-between">
              <span className="text-sm text-gray-500 dark:text-white/50">
                {tHome.unrealisedPL ?? 'Unrealised P/L'}
              </span>
              <span
                className={`text-sm font-bold ${
                  plPositive
                    ? 'text-emerald-500 dark:text-emerald-400'
                    : 'text-red-500 dark:text-red-400'
                }`}
              >
                {plPositive ? '+' : ''}
                {fmt(netPL)}
                {netPLPct != null && (
                  <span className="ml-1.5 font-medium opacity-80">{fmtPct(netPLPct)}</span>
                )}
              </span>
            </div>

            {onTrade && (
              <div className="border-t border-gray-200/60 dark:border-white/[0.06] px-4 py-2.5">
                <button
                  type="button"
                  onClick={onTrade}
                  className="w-full flex items-center justify-center gap-1.5 text-sm font-medium text-primary hover:opacity-80 transition-opacity"
                >
                  {tHome.viewPositions ?? 'View positions'}
                  <ChevronRight className="h-4 w-4 text-gray-500 dark:text-white/50" />
                </button>
              </div>
            )}
            </div>
          </div>
        )}
      </div>

      {/* ── Account utility panel ── */}
      {utilityPanelOpen && (
        <div
          id="mobile-asset-utility-panel"
          className="fixed inset-x-0 top-0 z-[72] flex flex-col bg-base"
          style={{ bottom: 'calc(3.5rem + env(safe-area-inset-bottom))' }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-asset-utility-panel-title"
        >
          <div
            className="relative z-10 flex w-full min-h-[calc(60px+env(safe-area-inset-top))] items-center justify-between gap-2 border-b border-gray-200/60 dark:border-white/[0.06] bg-base px-4 py-0 shrink-0 shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:shadow-none"
            style={{ paddingTop: 'env(safe-area-inset-top)' }}
          >
            <div className="tt-profile-header-inner-leading min-w-0 flex-1">
              <button
                type="button"
                onClick={closeUtilityPanel}
                className="tt-profile-back-btn shrink-0"
                aria-label={t.backButton}
              >
                <ChevronLeft className="h-5 w-5 shrink-0" aria-hidden />
              </button>
              <div className="tt-profile-header-inner-text">
                <h2 id="mobile-asset-utility-panel-title" className="tt-profile-header-title">
                  {t.menuGroupAccount}
                </h2>
              </div>
            </div>
            <div className="flex shrink-0 items-center justify-end gap-1">
              <button
                type="button"
                onClick={closeAssetUtilityFlow}
                className="tt-profile-header-close"
                aria-label={t.cancel || 'Close'}
              >
                <X className="h-5 w-5 shrink-0" aria-hidden />
              </button>
            </div>
          </div>
          <div className="relative z-0 flex min-h-0 flex-1 flex-col overflow-y-auto tt-scrollbar-glass">
            <div className="tt-profile-menu-groups flex flex-col gap-1 py-3 pb-6 max-md:gap-1.5 max-md:py-4 max-md:pb-6">
              <div className="tt-profile-menu-item-row">
                <button
                  ref={firstUtilityItemRef}
                  type="button"
                  className="tt-profile-menu-item"
                  aria-label={t.accountStatement}
                  onClick={() => {
                    setFundHistoryPanelOpen(false);
                    setStatementPanelOpen(true);
                  }}
                >
                  <FileText className="tt-profile-menu-icon" aria-hidden />
                  <span className="min-w-0 flex-1 truncate text-left">{t.accountStatement}</span>
                  <ChevronRight className="tt-profile-menu-chevron" aria-hidden />
                </button>
              </div>
              <div className="tt-profile-menu-item-row">
                <button
                  type="button"
                  className="tt-profile-menu-item"
                  aria-label={t.fundHistory}
                  onClick={() => {
                    setStatementPanelOpen(false);
                    setFundHistoryPanelOpen(true);
                  }}
                >
                  <History className="tt-profile-menu-icon" aria-hidden />
                  <span className="min-w-0 flex-1 truncate text-left">{t.fundHistory}</span>
                  <ChevronRight className="tt-profile-menu-chevron" aria-hidden />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Account statement ── */}
      {statementPanelOpen && (
        <div
          id="mobile-asset-statement-panel"
          className="fixed inset-x-0 top-0 z-[74] flex flex-col bg-base"
          style={{ bottom: 'calc(3.5rem + env(safe-area-inset-bottom))' }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-asset-statement-title"
        >
          <div
            className="relative z-10 flex w-full min-h-[calc(60px+env(safe-area-inset-top))] items-center justify-between gap-2 border-b border-gray-200/60 dark:border-white/[0.06] bg-base px-4 py-0 shrink-0 shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:shadow-none"
            style={{ paddingTop: 'env(safe-area-inset-top)' }}
          >
            <div className="tt-profile-header-inner-leading min-w-0 flex-1">
              <button
                type="button"
                onClick={closeStatementPanel}
                className="tt-profile-back-btn shrink-0"
                aria-label={t.backButton}
              >
                <ChevronLeft className="h-5 w-5 shrink-0" aria-hidden />
              </button>
              <div className="tt-profile-header-inner-text">
                <h2 id="mobile-asset-statement-title" className="tt-profile-header-title">
                  {t.accountStatement}
                </h2>
              </div>
            </div>
            <div className="flex shrink-0 items-center justify-end gap-1">
              <button
                type="button"
                onClick={closeAssetUtilityFlow}
                className="tt-profile-header-close"
                aria-label={t.cancel || 'Close'}
              >
                <X className="h-5 w-5 shrink-0" aria-hidden />
              </button>
            </div>
          </div>

          <div className="relative z-0 min-h-0 flex-1 overflow-y-auto tt-scrollbar-glass px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <div
              className="rounded-xl border px-4 py-3.5 shadow-none"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'color-mix(in srgb, var(--bg-glass) 38%, transparent)',
              }}
            >
              <p className="text-[14px] leading-snug text-gray-800 dark:text-gray-100">
                {t.accountStatementDescription}
              </p>
              <p className="mt-2 text-[12px] leading-snug text-gray-500 dark:text-white/42">
                {t.accountStatementServerNote}
              </p>
            </div>

            <button
              ref={statementDownloadRef}
              type="button"
              disabled={statementDownloading}
              aria-busy={statementDownloading}
              onClick={() => void handleStatementDownload()}
              className="tt-buy-btn tt-buy-btn--toolbar mt-6 flex w-full items-center justify-center gap-2.5 py-3.5 md:!w-full disabled:pointer-events-none disabled:opacity-55"
            >
              <FileDown className="h-5 w-5 shrink-0 opacity-95" strokeWidth={2.25} aria-hidden />
              <span className="text-[15px] font-semibold leading-tight">
                {t.accountStatementDownloadReport}
              </span>
            </button>

            <p className="mx-auto mt-3 max-w-[19rem] text-center text-[11px] leading-snug text-gray-500 dark:text-white/35">
              {t.accountStatementPdfFootnote}
            </p>
          </div>
        </div>
      )}

      {/* ── Fund history / activity (existing trading context + profile fields only) ── */}
      {fundHistoryPanelOpen && (
        <div
          id="mobile-asset-fund-history-panel"
          className="fixed inset-x-0 top-0 z-[74] flex flex-col bg-base"
          style={{ bottom: 'calc(3.5rem + env(safe-area-inset-bottom))' }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-asset-fund-history-title"
        >
          <div
            className="relative z-10 flex w-full min-h-[calc(60px+env(safe-area-inset-top))] items-center justify-between gap-2 border-b border-gray-200/60 dark:border-white/[0.06] bg-base px-4 py-0 shrink-0 shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:shadow-none"
            style={{ paddingTop: 'env(safe-area-inset-top)' }}
          >
            <div className="tt-profile-header-inner-leading min-w-0 flex-1">
              <button
                type="button"
                onClick={closeFundHistoryPanel}
                className="tt-profile-back-btn shrink-0"
                aria-label={t.backButton}
              >
                <ChevronLeft className="h-5 w-5 shrink-0" aria-hidden />
              </button>
              <div className="tt-profile-header-inner-text">
                <h2 id="mobile-asset-fund-history-title" className="tt-profile-header-title">
                  {t.fundHistory}
                </h2>
              </div>
            </div>
            <div className="flex shrink-0 items-center justify-end gap-1">
              <button
                type="button"
                onClick={closeAssetUtilityFlow}
                className="tt-profile-header-close"
                aria-label={t.cancel || 'Close'}
              >
                <X className="h-5 w-5 shrink-0" aria-hidden />
              </button>
            </div>
          </div>

          <div className="relative z-0 flex min-h-0 flex-1 flex-col overflow-hidden">
            <div
              ref={fundHistoryScrollRef}
              tabIndex={-1}
              className="min-h-0 flex-1 overflow-y-auto tt-scrollbar-glass outline-none focus-visible:ring-2 focus-visible:ring-primary/25 focus-visible:ring-offset-2 focus-visible:ring-offset-base"
            >
              {(() => {
                if (listBootstrapping && !hasRealActivity) {
                  return (
                    <p className="px-4 py-6 text-center text-sm text-gray-500 dark:text-white/45">
                      {t.fundHistoryLoading}
                    </p>
                  );
                }
                if (!hasRealActivity) {
                  return (
                    <div className="px-4 py-6 text-center">
                      <History className="mx-auto mb-2 h-8 w-8 text-gray-400 opacity-35 dark:text-white/25" aria-hidden />
                      <p className="text-[14px] font-medium text-gray-800 dark:text-gray-100">
                        {t.fundHistoryEmptyTitle}
                      </p>
                      <p className="mx-auto mt-1.5 max-w-[18rem] text-[12px] leading-snug text-gray-500 dark:text-white/40">
                        {t.fundHistoryEmptyHint}
                      </p>
                    </div>
                  );
                }
                return (
                  <ul className="flex list-none flex-col gap-2 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2">
                  {activityRows.map((row) => (
                      <li key={row.id}>
                        <div
                          className="flex w-full cursor-default gap-3 rounded-xl border px-3 py-2.5 text-left"
                          style={{
                            borderColor: 'var(--border-subtle)',
                            backgroundColor: 'color-mix(in srgb, var(--bg-glass) 32%, transparent)',
                          }}
                        >
                          <div className="mt-0.5 shrink-0">
                            <ActivityRowLeadingIcon row={row} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-medium leading-snug text-gray-900 dark:text-white">
                              {row.title}
                            </p>
                            <p className="mt-0.5 text-[11px] leading-snug text-gray-500 dark:text-white/42">
                              {row.meta}
                            </p>
                          </div>
                          {row.right ? (
                            <div
                              className={`shrink-0 text-right text-[13px] font-semibold tabular-nums ${row.rightClass}`}
                            >
                              {row.right}
                            </div>
                          ) : null}
                        </div>
                      </li>
                    ))}
                </ul>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* ── Deposit Slide-over ── */}
      {showDeposit && (
        <div
          className="fixed inset-x-0 top-0 z-[76] flex flex-col bg-white dark:bg-elevated"
          style={{ bottom: 'calc(3.5rem + env(safe-area-inset-bottom))' }}
        >
          <div
            className="relative z-10 flex items-center border-b border-gray-200/60 dark:border-white/[0.06] px-2 shrink-0 gap-2 shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:shadow-none"
            style={{ height: 'calc(60px + env(safe-area-inset-top))', paddingTop: 'env(safe-area-inset-top)' }}
          >
            <button
              type="button"
              onClick={() => setShowDeposit(false)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
              aria-label="Back"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <h2 className="flex-1 text-center text-base font-semibold text-gray-900 dark:text-white">
              {t?.deposit?.depositTitle || 'Deposit Funds'}
            </h2>
            <div className="w-10 shrink-0" />
          </div>
          <div className="relative z-0 flex-1 min-h-0 overflow-y-auto px-4 py-2">
            <DepositPanel language={language} token={token} />
          </div>
        </div>
      )}
    </div>
  );
}
