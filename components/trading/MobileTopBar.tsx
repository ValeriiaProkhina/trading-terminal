/**
 * Shared mobile top-bar used on both the Home page and the Trading Terminal.
 * Renders exactly the same logo + burger + notifications layout.
 */
import React from 'react';
import { X, Bell } from 'lucide-react';

interface MobileTopBarProps {
  /** Same source as app theme toggle — drives remount + compositor nudge on iOS WebKit. */
  isDarkMode: boolean;
  menuOpen?: boolean;
  notificationsOpen?: boolean;
  unreadCount?: number;
  /** Full avatar image URL (already resolved, with auth token). Optional — falls back to initials. */
  avatarUrl?: string | null;
  /** 1–2 char initials shown when no avatar. Falls back to "?" */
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
  avatarUrl,
  userInitials = '?',
  onMenuClick,
  onNotificationsClick,
}) => {
  const shellStyle: React.CSSProperties = {
    backgroundColor: 'var(--bg-base)',
    transform: isDarkMode ? 'translateZ(0)' : 'translateZ(0.0001px)',
  };

  return (
    <div
      key={isDarkMode ? 'mobile-topbar-dark' : 'mobile-topbar-light'}
      className={`tt-terminal-mobile-topbar md:hidden w-full shrink-0 z-50${omitMobileSafeArea ? ' tt-terminal-mobile-topbar--flush' : ''}`}
      style={shellStyle}
    >
      <div
        className="flex min-h-0 w-full flex-1 items-center justify-between px-3 py-2
          border-b border-gray-200/60 dark:border-white/[0.06]"
        style={shellStyle}
      >
        {/* LEFT: avatar button + logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="relative shrink-0 h-8 w-8 rounded-full overflow-hidden
            ring-2 ring-gray-200/70 dark:ring-white/[0.12]
            hover:ring-primary/40 dark:hover:ring-primary-outline/40
            transition-all duration-200 focus-visible:outline-none
            focus-visible:ring-2 focus-visible:ring-primary/50"
            title={menuOpen ? 'Close' : 'Profile'}
          >
            {menuOpen ? (
              <span
                className="flex h-full w-full items-center justify-center
              bg-gray-100 dark:bg-white/[0.1] text-gray-700 dark:text-white"
              >
                <X className="w-4 h-4" />
              </span>
            ) : avatarUrl ? (
              <img
                src={avatarUrl}
                alt="avatar"
                className="h-full w-full object-cover"
                draggable={false}
              />
            ) : (
              <span
                className="flex h-full w-full items-center justify-center
              bg-gradient-to-br from-primary/20 to-primary/10
              dark:from-primary-outline/25 dark:to-primary-outline/10
              text-[11px] font-bold text-primary dark:text-primary-outline
              uppercase tracking-tight select-none"
              >
                {userInitials.slice(0, 2)}
              </span>
            )}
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
  brightness-125 contrast-110
  drop-shadow-[0_0_10px_rgba(255,255,255,0.45)]
  [filter:drop-shadow(0_0_18px_rgba(255,255,255,0.35))]"
              />
            </a>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2">
          <button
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
                className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full
                bg-emerald-400
                shadow-[0_0_6px_rgba(16,185,129,0.8)]"
              />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
