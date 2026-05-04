/**
 * Shared mobile top-bar used on both the Home page and the Trading Terminal.
 * Renders exactly the same logo + burger + notifications layout.
 */
import React from 'react';
import { Menu, X, MessageSquare } from 'lucide-react';
import {
  TT_MOBILE_NAV_BASE_BTN as baseBtn,
  TT_MOBILE_NAV_ACTIVE_BTN as activeBtn,
  TT_MOBILE_NAV_IDLE_BTN as idleBtn,
} from '../TradingTerminal/mobileNavButtonClasses';

interface MobileTopBarProps {
  /** Whether the profile/menu panel is currently open */
  menuOpen?: boolean;
  /** Whether the notifications panel is currently open */
  notificationsOpen?: boolean;
  /** Number of unread notifications (shows dot badge when > 0) */
  unreadCount?: number;
  onMenuClick: () => void;
  onNotificationsClick: () => void;
}

export const MobileTopBar: React.FC<MobileTopBarProps> = ({
  menuOpen = false,
  notificationsOpen = false,
  unreadCount = 0,
  onMenuClick,
  onNotificationsClick,
}) => {
  return (
    <div
      className="tt-terminal-mobile-topbar md:hidden flex items-center justify-between px-3 py-2
        bg-white dark:bg-[#0f172a] border-b border-gray-200 dark:border-gray-800"
    >
      {/* LEFT: burger + logo */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onMenuClick}
          className={`p-1.5 rounded-lg transition-colors
            text-gray-600 hover:text-gray-900 hover:bg-gray-100
            dark:text-gray-400 dark:hover:text-white dark:hover:bg-white/10`}
          title={menuOpen ? 'Close' : 'Menu'}
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Logo */}
        <div className="flex items-center min-w-[90px]">
          <a href="/" className="flex items-center">
            <img
              src="icons/logo-light-theme.svg"
              alt="Logo"
              loading="eager"
              className="h-6 w-auto object-contain dark:hidden opacity-90"
            />
            <img
              src="icons/logo-dark-theme.svg"
              alt="Logo"
              loading="eager"
              className="h-6 w-auto object-contain hidden dark:block opacity-90"
            />
          </a>
        </div>
      </div>

      {/* RIGHT: notifications */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onNotificationsClick}
          className={`relative ${baseBtn} ${notificationsOpen ? activeBtn : idleBtn}`}
          title="Notifications"
        >
          <MessageSquare className="w-5 h-5 transition-transform group-hover:scale-105" />
          {unreadCount > 0 && (
            <span
              className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full
                bg-primary dark:bg-primary-outline
                shadow-[0_0_4px_rgba(3,89,74,0.5)] dark:shadow-[0_0_8px_rgba(100,241,187,0.8)]"
            />
          )}
        </button>
      </div>
    </div>
  );
};
