import React, { useState, useEffect } from 'react';
import { Bell, Settings, Star, TrendingUp, LogOut } from 'lucide-react';
import { translations } from '../../translations';
import { Language } from '../../App';
import { useTradingContext } from '../../contexts/TradingContext';
import { getServerUrl } from '../../config';

interface TradingHeaderProps {
  language: Language;
  onProfileClick: () => void;
  onBuyClick: () => void;
  onDepositClick?: () => void;
  user?: any;
  onLogout?: () => void;
}

export const TradingHeader: React.FC<TradingHeaderProps> = ({
  language,
  onProfileClick,
  onBuyClick,
  onDepositClick,
  user: userProp,
  onLogout
}) => {
  const t = translations[language]?.trading || translations['en'].trading;
  const tNav = translations[language]?.nav || translations['en'].nav;
  const { instruments, selectedInstrument, balance, loadingBalance, creditAmount, creditAccount, usedCredit, margin, freeMargin, netPL, netPLPct, creditEnabled } = useTradingContext();

  // Получаем user из props или localStorage
  const [displayUser, setDisplayUser] = useState<any>(userProp);
  const [hasAuthToken, setHasAuthToken] = useState<boolean>(false);

  useEffect(() => {
    if (userProp) {
      setDisplayUser(userProp);
    } else {
      // Пробуем загрузить из localStorage
      try {
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
          const parsedUser = JSON.parse(savedUser);
          setDisplayUser(parsedUser);
        } else {
          setDisplayUser(null);
        }
      } catch (e) {
        if (import.meta.env.DEV) console.error('Error parsing saved user:', e);
        setDisplayUser(null);
      }
    }

    // Проверяем наличие токена для отображения кнопки выхода
    try {
      const token = localStorage.getItem('auth_token');
      setHasAuthToken(!!token);
    } catch (e) {
      setHasAuthToken(false);
    }
  }, [userProp]);

  const selectedData = selectedInstrument
    ? instruments.find(i => i.name === selectedInstrument) || instruments[0] || null
    : instruments[0] || null;

  return (
    <>
      <div className="bg-white dark:bg-base border-b border-gray-200 dark:border-gray-700 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
        </div>

        <div className="flex items-center space-x-4">
          {/* Отображаем username - пробуем из state, затем из localStorage */}
          {(() => {
            let username = displayUser?.username;
            let avatarUrl = displayUser?.avatar_url;
            if (!username) {
              try {
                const savedUser = localStorage.getItem('user');
                if (savedUser) {
                  const parsed = JSON.parse(savedUser);
                  username = parsed?.username;
                  avatarUrl = avatarUrl || parsed?.avatar_url;
                }
              } catch (e) {
                if (import.meta.env.DEV) console.error('Error loading username:', e);
              }
            }

            if (username) {
              const initial = username[0].toUpperCase();
              return (
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <div className="w-6 h-6 rounded-full overflow-hidden bg-blue-100 flex items-center justify-center flex-shrink-0">
                    {avatarUrl ? (
                      <img src={`${getServerUrl()}${avatarUrl}?token=${localStorage.getItem('auth_token') || ''}&t=${Date.now()}`} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-xs font-bold text-blue-500">{initial}</span>
                    )}
                  </div>
                  <span className="text-gray-500 dark:text-gray-400">{t.user || 'User'}:</span>{' '}
                  <span className="font-semibold text-gray-900 dark:text-white">{username}</span>
                </div>
              );
            }
            return null;
          })()}
          {/* Баланс, Маржа, Кредитный счет, Свободная маржа и PnL */}
          <div className="flex items-center space-x-4">
            <div className="text-sm">
              <div className="text-gray-500 dark:text-gray-400 text-xs">{t.balance}</div>
              <span className="font-semibold text-gray-900 dark:text-white">
                {loadingBalance ? (
                  '...'
                ) : balance !== null ? (
                  `$${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                ) : (
                  '$0.00'
                )}
              </span>
            </div>
            <div className="text-sm">
              <div className="text-gray-500 dark:text-gray-400 text-xs">{t.marginLabel}</div>
              <span className="font-semibold text-gray-900 dark:text-white">
                {margin !== null ? (
                  `$${margin.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                ) : (
                  '$0.00'
                )}
              </span>
            </div>
            {creditEnabled && (
            <div className="text-sm">
              <div className="text-gray-500 dark:text-gray-400 text-xs">{t.creditAccount}</div>
              <span className={`font-semibold ${(creditAccount ?? 0) > 0 ? 'text-red-600' : 'text-gray-600 dark:text-gray-400'}`}>
                {loadingBalance ? (
                  '...'
                ) : creditAccount !== null ? (
                  `$${creditAccount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                ) : creditAmount !== null && usedCredit !== null ? (
                  `$${Math.max(0, (creditAmount ?? 0) - (usedCredit ?? 0)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                ) : (
                  '$0.00'
                )}
              </span>
            </div>
            )}
            <div className="text-sm">
              <div className="text-gray-500 dark:text-gray-400 text-xs">{t.freeMargin}</div>
              <span className="font-semibold text-green-600">
                {loadingBalance ? (
                  '...'
                ) : freeMargin !== null ? (
                  `$${Math.max(0, freeMargin).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                ) : (
                  '$0.00'
                )}
              </span>
            </div>
            <div className="text-sm">
              <div className="text-gray-500 dark:text-gray-400 text-xs">{t.pnl}</div>
              <span className={`font-semibold ${netPL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {netPL >= 0 ? '+' : ''}${netPL.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                <span className="ml-1 text-xs font-medium opacity-90">
                  {netPLPct != null ? `(${netPLPct >= 0 ? '+' : ''}${netPLPct.toFixed(2)}%)` : '(—%)'}
                </span>
              </span>
            </div>
          </div>
          <button
            onClick={onDepositClick || (() => {})}
            className="px-4 py-1.5 bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-900 rounded text-sm hover:bg-gray-700 dark:hover:bg-gray-300 transition-colors"
          >
            {t.addFunds}
          </button>
          <button className="relative text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
            <Bell className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
          {/* Кнопка выхода - всегда показываем, если есть токен */}
          {(() => {
            // Проверяем токен напрямую, так как hasAuthToken может не обновиться
            let showLogout = false;
            try {
              showLogout = !!localStorage.getItem('auth_token');
            } catch (e) {
              showLogout = hasAuthToken || !!onLogout;
            }

            if (showLogout) {
              return (
                <button
                  onClick={() => {
                    if (onLogout) {
                      onLogout();
                    } else {
                      // Fallback: очищаем localStorage и перезагружаем страницу
                      localStorage.removeItem('auth_token');
                      localStorage.removeItem('user');
                      window.location.href = '/';
                    }
                  }}
                  className="px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors flex items-center space-x-1"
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

      <div className="bg-white dark:bg-base border-b border-gray-200 dark:border-gray-700 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={onProfileClick}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
            title={t.profile?.profileSettings || 'Profile Settings'}
          >
            <Settings className="w-5 h-5 text-gray-400 dark:text-gray-500" />
          </button>
          <Star className="w-5 h-5 text-gray-400 dark:text-gray-500" />
          {selectedData ? (
            <>
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">{selectedData.name}</h1>
              <span className={`text-sm ${selectedData.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                {selectedData.change}
              </span>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {(() => {
                  const raw = selectedData.category?.trim();
                  if (!raw) return t.categoryCommodity || 'Commodities';
                  const key = raw.toLowerCase();
                  const categoryLabelMap: Record<string, string> = {
                    crypto: t.categoryCrypto || 'Crypto',
                    forex: t.categoryForex || 'Forex',
                    stock: t.categoryStock || 'Stocks',
                    stocks: t.categoryStock || 'Stocks',
                    etf: t.categoryEtf || 'ETF',
                    commodity: t.categoryCommodity || 'Commodities',
                    indices: t.categoryIndices || 'Indices',
                    bonds: t.categoryBonds || 'Bonds',
                  };
                  return categoryLabelMap[key] ?? raw;
                })()}
              </span>
            </>
          ) : (
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white">{t.noInstruments || 'No instruments available'}</h1>
          )}
        </div>

        <div className="flex items-center space-x-3">
          {selectedData ? (
            <button
              onClick={onBuyClick}
              className="tt-trading-header-buy px-6 py-2.5 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors font-semibold"
            >
              {t.buy}<br />
              <span className="text-lg">
                {(() => {
                  const n = (parseFloat(selectedData.sellPrice) + parseFloat(selectedData.buyPrice)) / 2;
                  return Number.isFinite(n) ? n.toFixed(2) : '—';
                })()}
              </span>
            </button>
          ) : (
            <button disabled className="tt-trading-header-buy px-6 py-2.5 bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 rounded-md cursor-not-allowed font-semibold">
              {t.buy}<br />
              <span className="text-lg">-</span>
            </button>
          )}
          <button className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
            <TrendingUp className="w-5 h-5" />
          </button>
        </div>
      </div>
    </>
  );
};
