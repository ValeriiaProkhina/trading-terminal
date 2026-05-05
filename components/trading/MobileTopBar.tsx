/**
 * Shared mobile top-bar used on both the Home page and the Trading Terminal.
 * Renders exactly the same logo + burger + notifications layout.
 */
import React from 'react';
import { X, Bell } from 'lucide-react';

interface MobileTopBarProps {
  menuOpen?: boolean;
  notificationsOpen?: boolean;
  unreadCount?: number;
  /** Full avatar image URL (already resolved, with auth token). Optional — falls back to initials. */
  avatarUrl?: string | null;
  /** 1–2 char initials shown when no avatar. Falls back to "?" */
  userInitials?: string;
  onMenuClick: () => void;
  onNotificationsClick: () => void;
}

export const MobileTopBar: React.FC<MobileTopBarProps> = ({
  menuOpen = false,
  notificationsOpen = false,
  unreadCount = 0,
  avatarUrl,
  userInitials = '?',
  onMenuClick,
  onNotificationsClick,
}) => {
  return (
    <div className="tt-terminal-mobile-topbar md:hidden w-full shrink-0 z-50 dark:bg-base">
      <div
        className="flex min-h-0 w-full flex-1 items-center justify-between px-3 py-2
          bg-white/80 dark:bg-base
          backdrop-blur-xl
          border-b border-gray-200/60 dark:border-white/[0.06]"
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
            /* X overlay when panel is open */
            <span className="flex h-full w-full items-center justify-center
              bg-gray-100 dark:bg-white/[0.1] text-gray-700 dark:text-white">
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
            <span className="flex h-full w-full items-center justify-center
              bg-gradient-to-br from-primary/20 to-primary/10
              dark:from-primary-outline/25 dark:to-primary-outline/10
              text-[11px] font-bold text-primary dark:text-primary-outline
              uppercase tracking-tight select-none">
              {userInitials.slice(0, 2)}
            </span>
          )}
        </button>

        {/* Logo */}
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

      {/* RIGHT: notifications — match desktop header / sidebar rail (p-2.5, w-6 icon, hover ring+shadow) */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onNotificationsClick}
          className={`group relative rounded-lg p-2.5 transition-all duration-200 active:scale-95 ${
            notificationsOpen
              ? 'text-primary dark:text-primary-outline bg-primary/12 dark:bg-primary-outline/15 ring-1 ring-primary/30 dark:ring-primary-outline/40 shadow-[0_0_6px_rgba(3,89,74,0.2)] dark:shadow-[0_0_12px_rgba(100,241,187,0.35)]'
              : `text-gray-500 dark:text-gray-400
                  hover:text-primary dark:hover:text-primary-outline
                  hover:bg-primary/8 dark:hover:bg-primary-outline/10
                  hover:ring-1 hover:ring-primary/25 dark:hover:ring-primary-outline/30
                  hover:shadow-[0_0_5px_rgba(3,89,74,0.15)] dark:hover:shadow-[0_0_10px_rgba(100,241,187,0.25)]
                  focus-visible:outline-none
                  focus-visible:text-primary dark:focus-visible:text-primary-outline
                  focus-visible:bg-primary/8 dark:focus-visible:bg-primary-outline/10
                  focus-visible:ring-1 focus-visible:ring-primary/25 dark:focus-visible:ring-primary-outline/30
                  focus-visible:shadow-[0_0_5px_rgba(3,89,74,0.15)] dark:focus-visible:shadow-[0_0_10px_rgba(100,241,187,0.25)]`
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