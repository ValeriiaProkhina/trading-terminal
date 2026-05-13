/**
 * Shared mobile top-bar used on both the Home page and the Trading Terminal.
 * Renders exactly the same logo + burger + notifications layout.
 */
import React from 'react';
import { Bell } from 'lucide-react';

interface MobileTopBarProps {
  /** Same source as app theme toggle — drives remount + compositor nudge on iOS WebKit. */
  isDarkMode: boolean;
  menuOpen?: boolean;
  notificationsOpen?: boolean;
  unreadCount?: number;
  /** @deprecated No longer shown — kept so existing call sites can keep passing props. */
  avatarUrl?: string | null;
  /** @deprecated No longer shown — kept so existing call sites can keep passing props. */
  userInitials?: string;
  onMenuClick: () => void;
  onNotificationsClick: () => void;
  /**
   * When true, skip mobile safe-area padding on the bar (parent already paints that band).
   * Used by Mobile Home overlay to avoid a stale light strip under Safari’s toolbar on iOS.
   */
  omitMobileSafeArea?: boolean;
}

export const MobileTopBar: React.FC<MobileTopBarProps> = ({
  isDarkMode,
  omitMobileSafeArea = false,
  menuOpen = false,
  notificationsOpen = false,
  unreadCount = 0,
  onMenuClick,
  onNotificationsClick,
}) => {
  // Concrete hex avoids CSS-var indirection: when React re-renders after theme toggle,
  // iOS compositor immediately gets the resolved colour — no stale-var window.
  const _darkBg = '#0f1419';
  const _lightBg = '#f8fafc';
  const shellStyle: React.CSSProperties = {
    backgroundColor: isDarkMode ? _darkBg : _lightBg,
  };

  return (
    <div
      className={`tt-terminal-mobile-topbar md:hidden w-full shrink-0 z-50${omitMobileSafeArea ? ' tt-terminal-mobile-topbar--flush' : ''}`}
      style={shellStyle}
    >
      <div
        className="flex min-h-0 w-full flex-1 items-center justify-between px-3 py-2
          border-b border-gray-200/60 dark:border-white/[0.06]"
        style={shellStyle}
      >
        {/* LEFT: menu (marketing hamburger) + logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="touch-manipulation rounded-lg p-2.5 text-gray-500 dark:text-gray-400 active:scale-[var(--tt-press-scale)] focus-visible:outline-none"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            title={menuOpen ? 'Close' : 'Menu'}
          >
            <svg
              viewBox="0 0 24 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden
              className="h-4 w-5 shrink-0"
            >
              <path d="M0 1H24" stroke="currentColor" strokeWidth="1.5" />
              <path d="M0 10H24" stroke="currentColor" strokeWidth="1.5" />
              <path d="M0 19H24" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>

          <div className="flex items-center min-w-[100px]">
  <a href="/" className="flex items-center">
    <img
      src={`${import.meta.env.BASE_URL}icons/logo-light-theme.svg`}
      alt="Logo"
      loading="eager"
      className="h-7 w-auto object-contain dark:hidden opacity-90 brightness-95"
    />
    <img
      src={`${import.meta.env.BASE_URL}icons/logo-dark-theme.svg`}
      alt="Logo"
      loading="eager"
      className="h-7 w-auto object-contain hidden dark:block
      opacity-100
      brightness-110 contrast-105

      drop-shadow-[0_2px_6px_rgba(255,255,255,0.18)]
      [filter:drop-shadow(0_0_10px_rgba(255,255,255,0.22))]"
    />
  </a>
</div>
        </div>

        <div className="relative z-10 flex shrink-0 items-center gap-2">
          <button
            data-tt-debug-notif-btn
            type="button"
            onClick={onNotificationsClick}
            className={`group relative touch-manipulation rounded-lg p-2.5 transition-all duration-200 active:scale-[var(--tt-press-scale)] ${
              notificationsOpen
                ? 'text-primary dark:text-primary-outline bg-primary/10 dark:bg-[var(--tt-active-bg)] ring-1 ring-primary/20 dark:ring-[var(--tt-active-border)] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_1px_5px_rgba(0,0,0,0.28)]'
                : 'text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-primary-outline hover:bg-primary/8 dark:hover:bg-[var(--tt-hover-bg)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] dark:hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_2px_8px_rgba(0,0,0,0.35)] hover:ring-1 hover:ring-primary/20 dark:hover:ring-white/10'
            }`}
            title="Notifications"
          >
            <Bell className="w-6 h-6 transition-transform duration-200 group-hover:scale-105" />

            {unreadCount > 0 && (
              <span
                className="
                  pointer-events-none
                  absolute -right-0.5 top-0
                  z-10

                  inline-flex
                  h-[18px]
                  min-w-[18px]
                  shrink-0
                  items-center
                  justify-center

                  rounded-full
                  px-1

                  bg-red-500 dark:bg-[linear-gradient(180deg,#ff5c5c_0%,#ef4444_100%)]
                  text-[10px]
                  font-semibold
                  leading-none
                  tracking-[-0.01em]
                  text-white
                  tabular-nums

                  border border-white/80 dark:border-black/40

                  shadow-[0_2px_8px_rgba(239,68,68,0.35)]

                  backdrop-blur-sm
                "
                aria-label={
                  unreadCount > 99
                    ? '99+ unread notifications'
                    : `${unreadCount} unread notifications`
                }
              >
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
