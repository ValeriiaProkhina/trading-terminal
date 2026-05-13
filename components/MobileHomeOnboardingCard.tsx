/**
 * MobileHomeOnboardingCard
 *
 * Refined iOS-like onboarding flow:
 * - Thin connector progress line
 * - Icons are primary visual anchors
 * - Unified status system with tt-deposit-status styles
 * - Typography aligns with profile tokens (`.tt-profile-promo-title`, `.tt-profile-text-secondary`)
 * - Softer fintech/mobile banking feel
 * - Better pending/review UX
 */

import React from 'react';

import {
  CheckCircle2,
  Upload,
  Clock3,
  AlertTriangle,
  Circle,
} from 'lucide-react';

import type { Language } from '../App';
import { translations } from '../translations';
import { useTradingContext } from '../contexts/TradingContext';

// ---------------------------------------------------------------------------
// Types & helpers
// ---------------------------------------------------------------------------

type VerificationState =
  | 'none'
  | 'pending'
  | 'approved'
  | 'rejected';

function resolveVerificationState(
  user: Record<string, unknown>
): VerificationState {
  const idVerified = user.id_verified === true;

  const status =
    typeof user.id_verification_status === 'string'
      ? user.id_verification_status.toLowerCase()
      : '';

  if (idVerified || status === 'approved') {
    return 'approved';
  }

  if (status === 'rejected') {
    return 'rejected';
  }

  if (
    status === 'pending' ||
    status === 'under_review'
  ) {
    return 'pending';
  }

  return 'none';
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface MobileHomeOnboardingCardProps {
  user?: unknown;
  onUploadId: () => void;
  language?: Language;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function MobileHomeOnboardingCard({
  user,
  onUploadId,
  language = 'en',
}: MobileHomeOnboardingCardProps) {
  const { balance, orders } = useTradingContext();

  const t =
    translations[language]?.trading
      ?.mobileHomeOnboarding ??
    translations.en.trading.mobileHomeOnboarding;

  const u =
    user != null && typeof user === 'object'
      ? (user as Record<string, unknown>)
      : {};

  const verState = resolveVerificationState(u);

  // -------------------------------------------------------------------------
  // Steps
  // -------------------------------------------------------------------------

  const steps = [
    {
      key: 'registration',
      label: t.stepRegistration,
      done: true,
      pending: false,
    },

    {
      key: 'verification',
      label: t.stepVerification,
      done: verState === 'approved',
      pending: verState === 'pending',
    },

    {
      key: 'deposit',
      label: t.stepDeposit,
      done:
        balance != null &&
        Number(balance) > 0,
      pending: false,
    },

    {
      key: 'trade',
      label: t.stepTrade,
      done:
        Array.isArray(orders) &&
        orders.some(
          (o) => o.status === 'open'
        ),
      pending: false,
    },
  ];

  const doneCount = steps.filter((s) => s.done).length;
  /** Fraction of the inter-icon track (center → center) filled; scales with viewport width. */
  const connectorFillPct = (doneCount / steps.length) * 100;

  const allDone = steps.every((s) => s.done);

  if (allDone) {
    return null;
  }

  // -------------------------------------------------------------------------
  // Content
  // -------------------------------------------------------------------------

  const content = (() => {
    switch (verState) {
      case 'approved':
        return {
          title: t.approvedTitle,
          subtitle: t.approvedSubtitle,
          badge: null,
          action: null,
        };

      case 'pending':
        return {
          title: t.pendingTitle,
          subtitle: t.pendingSubtitle,

          badge: (
            <span className="tt-deposit-status tt-deposit-status--pending">
              <Clock3 className="h-3 w-3" />
              <span>{t.pendingBadge}</span>
            </span>
          ),

          action: null,
        };

      case 'rejected':
        return {
          title: t.rejectedTitle,
          subtitle: t.rejectedSubtitle,

          badge: (
            <span className="tt-deposit-status tt-deposit-status--rejected">
              <AlertTriangle className="h-3 w-3" />
              <span>{t.rejectedBadge}</span>
            </span>
          ),

          action: {
            label: t.uploadAgain,
            onClick: onUploadId,
          },
        };

      default:
        return {
          title: t.noneTitle,
          subtitle: t.noneSubtitle,
          badge: null,

          action: {
            label: t.uploadNow,
            onClick: onUploadId,
          },
        };
    }
  })();

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  return (
    <div className="tt-mobile-home-onboarding-card">
      {/* ------------------------------------------------------------------ */}
      {/* Header */}
      {/* ------------------------------------------------------------------ */}

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="tt-profile-promo-title">
            {content.title}
          </p>

          <p className="tt-profile-text-secondary mt-1 max-w-[260px]">
            {content.subtitle}
          </p>
        </div>

        <div className="shrink-0 flex flex-col items-end gap-2">
          {/* Status badge */}

          {content.badge}

          {/* Action */}

          {content.action && (
            <button
              type="button"
              onClick={content.action.onClick}
              className="tt-panel-accent-cta tt-profile-edit-open-btn inline-flex !w-auto shrink-0 rounded-xl px-3.5 py-2.5 !text-[13px] font-semibold tracking-tight active:scale-[var(--tt-press-scale,0.985)]"
            >
              <Upload className="h-3.5 w-3.5" />

              {content.action.label}
            </button>
          )}
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Progress */}
      {/* ------------------------------------------------------------------ */}

      <div className="mt-5">
        <div className="grid grid-cols-4">
          {steps.map((step, index) => {
            const isDone = step.done;
            const isPending = step.pending;

            return (
              <div
                key={step.key}
                className="relative flex flex-col items-center"
              >
                {/* Connector — from right edge of this icon to left edge of next icon */}
                {index < steps.length - 1 && (
                  <div
                    className="
                      absolute
                      top-[13.5px]
                      left-[calc(50%+14px)]
                      right-[calc(-50%+14px)]
                      h-px
                      rounded-full
                      bg-gray-200
                      dark:bg-white/[0.08]
                    "
                  >
                    <div
                      className={`
                        h-full
                        rounded-full
                        transition-all
                        duration-300
                        ${
                          isDone
                            ? 'w-full bg-primary dark:bg-primary-outline'
                            : 'w-0'
                        }
                      `}
                    />
                  </div>
                )}

                {/* Icon */}
                <div
                  className={`
                    relative
                    z-10
                    flex
                    h-7
                    w-7
                    items-center
                    justify-center
                    rounded-full
                    border
                    transition-all
                    duration-300
                    ${
                      isDone
                        ? `
                          border-primary/15
                          bg-primary/10
                          dark:border-primary-outline/20
                          dark:bg-primary-outline/15
                        `
                        : isPending
                          ? `
                            border-amber-500/20
                            bg-amber-500/10
                            dark:border-amber-400/20
                            dark:bg-amber-400/10
                          `
                          : `
                            border-gray-200
                            bg-white
                            dark:border-white/[0.08]
                            dark:bg-[rgba(255,255,255,0.03)]
                          `
                    }
                  `}
                >
                  {isDone ? (
                    <CheckCircle2 className="h-4 w-4 text-primary dark:text-primary-outline" />
                  ) : isPending ? (
                    <Clock3 className="h-3.5 w-3.5 text-amber-500 dark:text-amber-300" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 text-gray-300 dark:text-white/15" />
                  )}
                </div>

                {/* Label */}
                <span
                  className={`
                    mt-2
                    px-1
                    text-center
                    text-[13px]
                    font-medium
                    leading-snug
                    tracking-[-0.01em]
                    ${
                      isDone
                        ? 'text-slate-700 dark:text-slate-300'
                        : isPending
                          ? 'text-amber-600 dark:text-amber-300'
                          : 'text-slate-500 dark:text-slate-500'
                    }
                  `}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}