/**
 * MobileHomeOnboardingCard
 *
 * Data flow — ZERO additional API calls:
 *  • id_verification_status / id_verified  → from `user` prop (already in App.tsx state,
 *    loaded from localStorage + refreshed by /api/auth/me inside TradingTerminal)
 *  • balance   → TradingContext (already fetched by useBalance hook)
 *  • orders    → TradingContext (already fetched by useOrders hook)
 *
 * Renders null once ALL four onboarding steps are complete.
 */
import React from 'react';
import { CheckCircle, Upload, Clock, AlertTriangle } from 'lucide-react';
import { useTradingContext } from '../contexts/TradingContext';

// ---------------------------------------------------------------------------
// Types & helpers
// ---------------------------------------------------------------------------

type VerificationState = 'none' | 'pending' | 'approved' | 'rejected';

function resolveVerificationState(user: Record<string, unknown>): VerificationState {
  const idVerified = user.id_verified === true;
  const status = typeof user.id_verification_status === 'string'
    ? user.id_verification_status.toLowerCase()
    : '';

  if (idVerified || status === 'approved') return 'approved';
  if (status === 'rejected') return 'rejected';
  if (status === 'pending') return 'pending';
  return 'none';
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface MobileHomeOnboardingCardProps {
  /** Raw user object from /api/auth/me (passed through App.tsx → MobileHomePage). */
  user?: unknown;
  /** Opens profile panel for ID upload. */
  onUploadId: () => void;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function MobileHomeOnboardingCard({ user, onUploadId }: MobileHomeOnboardingCardProps) {
  const { balance, orders } = useTradingContext();

  // Safely cast user — it arrives as `unknown` from App.tsx
  const u = (user != null && typeof user === 'object' ? user : {}) as Record<string, unknown>;
  const verState = resolveVerificationState(u);

  // --- Dynamic step completion ---
  const steps = [
    {
      label: 'Registration',
      done: true,                                    // always done (user is logged in)
    },
    {
      label: 'Verification',
      done: verState === 'approved',
    },
    {
      label: 'Deposit',
      done: balance != null && balance > 0,
    },
    {
      label: 'Trade',
      done: Array.isArray(orders) && orders.length > 0,
    },
  ];

  // Hide when everything is complete
  const allDone = steps.every((s) => s.done);
  if (allDone) return null;

  const doneCount = steps.filter((s) => s.done).length;
  const progressPct = Math.round((doneCount / steps.length) * 100);

  // --- Derived content per verification state ---
  const content = (() => {
    switch (verState) {
      case 'approved':
        return {
          title: 'Identity verified — complete your setup',
          subtitle: 'Make a deposit and place your first trade to get started.',
          badge: null,
          action: null,
        };
      case 'pending':
        return {
          title: 'Verification in progress',
          subtitle: "We're reviewing your document. This usually takes 1-2 business days.",
          badge: { label: 'Under review', color: 'amber' } as const,
          action: null,
        };
      case 'rejected':
        return {
          title: 'Verification failed',
          subtitle: 'Your document was rejected. Please upload a new one to continue.',
          badge: { label: 'Rejected', color: 'red' } as const,
          action: { label: 'Upload again', onClick: onUploadId },
        };
      default: // 'none'
        return {
          title: 'Upload your ID and start trading',
          subtitle: 'Complete verification to unlock all features.',
          badge: null,
          action: { label: 'Upload now', onClick: onUploadId },
        };
    }
  })();

  return (
    <div
      className="
        relative overflow-hidden rounded-2xl px-4 py-4 space-y-3
        bg-white/80 dark:bg-white/[0.04]
        backdrop-blur-md
        border border-gray-200/70 dark:border-white/[0.06]
        shadow-[0_10px_30px_rgba(0,0,0,0.08)] dark:shadow-none
        transition-all duration-200
        hover:bg-white/90 dark:hover:bg-[var(--tt-hover-bg)]
        active:scale-[var(--tt-press-scale,0.985)]
      "
    >
      {/* Header row: text + badge/action */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[15px] font-semibold text-gray-900 dark:text-white leading-snug">
            {content.title}
          </p>
          <p className="mt-0.5 text-[12px] text-gray-500 dark:text-white/50 leading-snug">
            {content.subtitle}
          </p>
        </div>

        <div className="shrink-0 flex flex-col items-end gap-1.5">
          {/* State badge */}
          {content.badge && (
            <span
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                content.badge.color === 'amber'
                  ? 'bg-amber-500/10 text-amber-500 dark:text-amber-400 border border-amber-500/20'
                  : 'bg-red-500/10 text-red-500 dark:text-red-400 border border-red-500/20'
              }`}
            >
              {content.badge.color === 'amber'
                ? <Clock className="h-2.5 w-2.5" />
                : <AlertTriangle className="h-2.5 w-2.5" />}
              {content.badge.label}
            </span>
          )}

          {/* Action button */}
          {content.action && (
            <button
              type="button"
              onClick={content.action.onClick}
              className="
                flex items-center gap-1.5 rounded-lg
                px-3 py-2 text-[12px] font-semibold
                bg-primary/10 dark:bg-primary/[0.15]
                text-primary dark:text-primary-outline
                border border-primary/20 dark:border-primary-outline/30
                transition-all duration-200
                active:scale-[var(--tt-press-scale,0.985)]
                hover:bg-primary/[0.14]
                dark:hover:bg-primary/[0.20]
              "
            >
              <Upload className="h-3.5 w-3.5" />
              {content.action.label}
            </button>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div>
        <div className="h-[3px] rounded-full bg-gray-200 dark:bg-white/[0.08] overflow-hidden">
          <div
            className="h-full rounded-full bg-primary dark:bg-primary-outline transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Step indicators */}
        <div className="mt-2.5 grid grid-cols-4 gap-1">
          {steps.map((step) => (
            <div key={step.label} className="flex flex-col items-center gap-0.5">
              {step.done ? (
                <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <div className="h-3.5 w-3.5 rounded-full border border-gray-300 dark:border-white/20" />
              )}
              <span className="text-[9px] text-center leading-tight text-gray-500 dark:text-white/50">
                {step.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
