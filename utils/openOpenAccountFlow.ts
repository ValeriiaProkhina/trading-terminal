import { goToTradingApp } from './goToTradingApp';

/**
 * Відкриває сайдбар з формою Open Account (`#register` → Header: get-started + open-account).
 * Для вже залогінених користувачів — перехід у термінал (як `openRegister` у App).
 */
export function openOpenAccountFlow() {
  if (typeof window === 'undefined') return;
  if (localStorage.getItem('auth_token')) {
    goToTradingApp();
    return;
  }
  window.location.hash = '#register';
}
