import React, { useState, useEffect } from 'react';
import { TrendingUp, Briefcase, Menu, Bell, Info, X } from 'lucide-react';
import { Language } from '../../App';
import { translations } from '../../translations';
import { getServerUrl } from '../../config';
import { TradingProvider, useTradingContext } from '../../contexts/TradingContext';
import { 
  CategoriesPanel,
  WatchlistPanel,
  ChartArea,
  TradingHeader,
  OrderPanel,
  SellPanel,
  TradesPanel,
  PortfolioPanel,
  ProfilePanel
} from './index';
import { 
  useInstruments,
  useBalance,
  useWebSocket,
  useOrders,
  useSellPreview
} from '../../hooks/trading';

interface TradingTerminalProps {
  user?: any;
  onLogout?: () => void;
  language?: Language;
  setLanguage?: (lang: Language) => void;
}

function TradingTerminalContent({ user, onLogout, language = 'en', setLanguage }: TradingTerminalProps) {
  // Загружаем user из localStorage, если не передан через props
  const [displayUser, setDisplayUser] = useState<any>(user);
  
  useEffect(() => {
    if (user) {
      setDisplayUser(user);
    } else {
      try {
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
          const parsed = JSON.parse(savedUser);
          setDisplayUser(parsed);
        }
      } catch (e) {
        if (import.meta.env.DEV) console.error('Error loading user from localStorage:', e);
      }
    }
  }, [user]);

  const _refetchMe = async () => {
    const token = localStorage.getItem('auth_token');
    if (!token) return;
    try {
      const res = await fetch(`${getServerUrl()}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }
      });
      if (res.ok) {
        const data = await res.json();
        setDisplayUser(data);
        localStorage.setItem('user', JSON.stringify(data));
      }
    } catch (e) {
      if (import.meta.env.DEV) console.error('Error refetching user:', e);
    }
  };
  
  const t = translations[language]?.trading || translations['en'].trading;
  const [selectedSidebar, setSelectedSidebar] = useState<string>('trades');
  const [showBanner, setShowBanner] = useState(true);
  
  // Состояние для обратного отсчета дней
  const [daysLeft, setDaysLeft] = useState<number>(7);
  
  // Загрузка даты дедлайна из API
  useEffect(() => {
    let cancelled = false;

    const loadDeadline = async () => {
      try {
        const token = localStorage.getItem('auth_token');
        if (!token) {
          if (!cancelled) setDaysLeft(7);
          return;
        }

        const serverUrl = getServerUrl();
        const response = await fetch(`${serverUrl}/api/auth/me`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json'
          }
        });

        if (cancelled) return;

        if (response.ok) {
          const data = await response.json();
          if (cancelled) return;
          if (data.id_upload_deadline) {
            const deadline = new Date(data.id_upload_deadline);
            const now = new Date();
            const diffTime = deadline.getTime() - now.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            setDaysLeft(Math.max(0, diffDays));
          } else if (data.id_upload_days_left !== undefined) {
            setDaysLeft(Math.max(0, data.id_upload_days_left));
          } else {
            setDaysLeft(7);
          }
        } else {
          setDaysLeft(7);
        }
      } catch (error) {
        if (!cancelled) {
          if (import.meta.env.DEV) console.error('Error loading deadline:', error);
          setDaysLeft(7);
        }
      }
    };

    loadDeadline();

    // Значение меняется раз в день — обновляем раз в час
    const interval = setInterval(loadDeadline, 3600000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);
  
  const {
    setSelectedInstrument,
    showOrderPanel,
    setShowOrderPanel,
    showSellPanel,
    setShowSellPanel,
    showTradesPanel,
    setShowTradesPanel,
    showPortfolioPanel,
    setShowPortfolioPanel,
    showProfilePanel,
    setShowProfilePanel,
    setSellOrderId,
    setSellQuantity,
    orders,
    loadOrders,
    loadClosedOrders
  } = useTradingContext();

  // Используем хуки для загрузки данных
  useInstruments();
  useBalance();
  useWebSocket();
  useOrders();
  useSellPreview();

  const sidebarItems = [
    { id: 'trades', icon: TrendingUp, label: t.sidebar.instruments },
    { id: 'portfolio', icon: Briefcase, label: t.sidebar.portfolio },
  ];

  const handleInstrumentClick = (instrument: string) => {
    setSelectedInstrument(instrument);
  };

  const handleBuyClick = (instrument: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedInstrument(instrument);
    setShowOrderPanel(true);
    setShowTradesPanel(false);
    setShowPortfolioPanel(false);
  };

  const handleNewTrade = (instrument: string) => {
    setSelectedInstrument(instrument);
    setShowOrderPanel(true);
    setShowPortfolioPanel(false);
  };

  const handleSellClick = (orderId: number, quantity: number, instrumentSymbol?: string) => {
    if (instrumentSymbol) setSelectedInstrument(instrumentSymbol);
    setSellOrderId(orderId);
    setSellQuantity(String(quantity));
    setShowSellPanel(true);
    setShowOrderPanel(false);
    setShowPortfolioPanel(false);
  };

  return (
    <div className="flex h-dvh bg-gray-50 text-gray-900 overflow-hidden">
      {/* Left Sidebar - Dark Navigation */}
      <div className="w-20 bg-gray-900 flex flex-col items-center py-4 space-y-2 relative z-50">
        <button 
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setShowProfilePanel(true);
            setShowTradesPanel(false);
            setShowPortfolioPanel(false);
            setShowOrderPanel(false);
            setShowSellPanel(false);
          }}
          onMouseDown={(e) => {
            e.stopPropagation();
          }}
          className="text-white hover:text-blue-400 transition-colors p-2 relative z-50"
          title={t?.profile?.profileSettings || 'Profile Settings'}
          type="button"
          style={{ pointerEvents: 'auto', zIndex: 9999 }}
        >
          <Menu className="w-5 h-5 pointer-events-none" />
        </button>
        
        {sidebarItems.map((item) => {
          const Icon = item.icon;
          const isActive = selectedSidebar === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setSelectedSidebar(item.id);
                if (item.id === 'trades') {
                  setShowTradesPanel(false);
                  setShowPortfolioPanel(false);
                  setShowOrderPanel(false);
                  setShowSellPanel(false);
                } else if (item.id === 'portfolio') {
                  setShowPortfolioPanel(true);
                  setShowTradesPanel(false);
                  setShowOrderPanel(false);
                  loadOrders(true);
                  loadClosedOrders();
                } else {
                  setShowTradesPanel(false);
                  setShowPortfolioPanel(false);
                }
              }}
              className={`relative flex flex-col items-center justify-center w-full px-3 py-3 rounded-lg transition-colors ${
                isActive 
                  ? 'bg-blue-500 text-white' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
              title={item.label}
            >
              <Icon className="w-5 h-5 mb-1.5" />
              <span className={`text-xs font-medium ${isActive ? 'text-white' : 'text-gray-400'}`}>
                {item.label}
              </span>
              {item.id === 'portfolio' && orders.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 text-white text-xs rounded-full flex items-center justify-center font-semibold">
                  {orders.length > 99 ? '99+' : orders.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Categories Panel */}
      {!showPortfolioPanel && (
        <CategoriesPanel language={language} />
      )}

      {/* Watchlist Panel */}
      {!showPortfolioPanel && (
        <WatchlistPanel 
          language={language}
          onInstrumentClick={handleInstrumentClick}
          onBuyClick={handleBuyClick}
        />
      )}

      {/* Main Trading Area */}
      <div className="flex-1 flex flex-col">
        {/* Blue Banner */}
        {showBanner && (
          <div className="bg-blue-500 text-white px-6 py-2 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Info className="w-5 h-5" />
              <span className="text-sm font-medium">{t.banner?.uploadId || 'Please Upload your ID'}</span>
              <span className="text-xs opacity-90">{daysLeft} {t.banner?.daysLeft || 'days left'}</span>
            </div>
            <button onClick={() => setShowBanner(false)} className="hover:bg-blue-600 p-1 rounded">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Header */}
        <TradingHeader 
          language={language}
          user={displayUser || user}
          onProfileClick={() => {
            setShowProfilePanel(true);
            setShowTradesPanel(false);
            setShowPortfolioPanel(false);
            setShowOrderPanel(false);
            setShowSellPanel(false);
          }}
          onBuyClick={() => {
            setShowOrderPanel(true);
            setShowTradesPanel(false);
            setShowPortfolioPanel(false);
          }}
          onLogout={onLogout}
        />

        {/* Chart Area or Portfolio Panel */}
        {showPortfolioPanel ? (
          <PortfolioPanel 
            language={language}
            onNewTrade={handleNewTrade}
            onSellClick={handleSellClick}
          />
        ) : (
          <ChartArea language={language} />
        )}
      </div>

      {/* Order Panel */}
      {showOrderPanel && (
        <OrderPanel 
          language={language}
          onClose={() => setShowOrderPanel(false)}
        />
      )}

      {/* Sell Panel */}
      {showSellPanel && (
        <SellPanel 
          language={language}
          onClose={() => {
            setShowSellPanel(false);
            setSellOrderId(null);
          }}
        />
      )}

      {/* Trades Panel */}
      {showTradesPanel && (
        <TradesPanel 
          language={language}
          onClose={() => setShowTradesPanel(false)}
        />
      )}

      {/* Profile Panel */}
      {showProfilePanel && (
        <ProfilePanel 
          language={language}
          user={displayUser || user}
          token={localStorage.getItem('auth_token') || ''}
          onClose={() => {
            setShowProfilePanel(false);
          }}
          onLogout={onLogout}
          setLanguage={setLanguage}
        />
      )}
      

      {/* Right Sidebar - Actions */}
      <div className="w-16 bg-white border-l border-gray-200 flex flex-col items-center py-6 space-y-6">
        <button className="relative text-gray-600 hover:text-gray-900">
          <Bell className="w-5 h-5" />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>
        
        <button 
          onClick={() => {
            setShowTradesPanel(!showTradesPanel);
            setShowOrderPanel(false);
            if (!showTradesPanel) {
              loadOrders(true);
            }
          }}
          className={`relative flex flex-col items-center space-y-1 transition-colors ${
            showTradesPanel 
              ? 'text-blue-600' 
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <TrendingUp className="w-5 h-5" />
          <span className="text-xs">Trades</span>
          {orders.length > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 text-white text-xs rounded-full flex items-center justify-center font-semibold">
              {orders.length > 99 ? '99+' : orders.length}
            </span>
          )}
        </button>

        <button className="flex flex-col items-center space-y-1 text-gray-600 hover:text-gray-900">
          <Info className="w-5 h-5" />
          <span className="text-xs">Info</span>
        </button>
      </div>
    </div>
  );
}

export function TradingTerminal({ user, onLogout, language = 'en', setLanguage }: TradingTerminalProps = {}) {
  return (
    <TradingProvider>
      <TradingTerminalContent 
        user={user}
        onLogout={onLogout}
        language={language}
        setLanguage={setLanguage}
      />
    </TradingProvider>
  );
}
