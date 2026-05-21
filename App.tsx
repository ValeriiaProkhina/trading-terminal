import { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { TradeSectionLayout } from './components/trading/TradeSectionLayout';
import { TradeInstrumentPage } from './components/trading/TradeInstrumentPage';
import { TradeOtherPage } from './components/trading/TradeOtherPage';
import { TradingPlatformPage } from './components/trading/TradingPlatformPage';
import { Header } from './components/Header';
import { HeroBannerSwitcher } from './components/HeroBannerSwitcher';
import { InstrumentsGrid } from './components/InstrumentsGrid';
import { CoreFeatures } from './components/CoreFeatures';
import { ClientCategories } from './components/ClientCategories';
import { Services } from './components/Services';
import { Team } from './components/Team';
import { Partners } from './components/Partners';
import { TradingPlatforms } from './components/TradingPlatforms';
import { ExchangesMap } from './components/ExchangesMap';
import { TrustedBroker } from './components/TrustedBroker';
import { Awards } from './components/Awards';
import { Pulse } from './components/Pulse';
import { PressLogosMarquee } from './components/PressLogosMarquee';
import { NewsArticlePage } from './components/NewsArticlePage';
import { NewsPage } from './components/news/NewsPage';
import { ScrollToTop } from './components/ScrollToTop';
import { Footer } from './components/Footer';
import { TradingTerminal } from './components/TradingTerminal';
import { MobileHomePage } from './components/MobileHomePage';
import { Register } from './components/Register';
import { Toaster } from './components/ui/sonner';
import { ContactUsSheet } from './components/ContactUsSheet';
import { AboutUsPage } from './components/about/AboutUsPage';
import { InfrastructurePage } from './components/about/InfrastructurePage';
import { TechnologiesPage } from './components/about/TechnologiesPage';
import { LiquidityPage } from './components/about/LiquidityPage';
import { FundsProtectionPage } from './components/about/FundsProtectionPage';
import { LicensesPage } from './components/about/LicensesPage';
import { FaqLayout } from './components/faq/FaqLayout';
import { FaqIndexPage } from './components/faq/FaqIndexPage';
import { FAQCategoryPage } from './components/faq/FAQCategoryPage';
import { LoginPage } from './components/LoginPage';
import { ContactsPage } from './components/ContactsPage';
import { NotFoundPage } from './components/NotFoundPage';
import { TradingProvider } from './contexts/TradingContext';
import { savePreferencesToServer } from './utils/savePreferences';
import { requestCloseMainSidebar } from './utils/closeMainSidebar';
import { goToTradingApp } from './utils/goToTradingApp';
import { syncThemeColorMeta } from './utils/syncThemeColorMeta';
import { forceDocumentElementRepaint } from './utils/forceRepaint';
export type Language = 'en' | 'ru' | 'es' | 'pl';

/** `#terminal` + auth: full terminal on desktop, mobile Home overlay on narrow viewports. */
function tradingPageFromViewport(): 'terminal' | 'mobile-home' {
  return window.innerWidth < 768 ? 'mobile-home' : 'terminal';
}

function App() {
  const [language, setLanguage] = useState<Language>(() => {
    // Загружаем предпочитаемый язык из localStorage
    const saved = localStorage.getItem('preferred_language');
    return (saved && ['en', 'ru', 'es', 'pl'].includes(saved)) ? saved as Language : 'en';
  });

  // Обертка для setLanguage, которая также сохраняет в localStorage
  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('preferred_language', lang);
    savePreferencesToServer({ preferred_language: lang });
  };

  const [profileOpenTrigger, setProfileOpenTrigger] = useState(0);
  const [notificationsOpenTrigger, setNotificationsOpenTrigger] = useState(0);
  const [mobileTabTrigger, setMobileTabTrigger] = useState<{ tab: 'trade' | 'portfolio' | 'asset'; seq: number; watchlistCategory?: string } | undefined>(undefined);
  const [instrumentSelectTrigger, setInstrumentSelectTrigger] = useState<
    { symbol: string; seq: number } | undefined
  >(undefined);
  const [homeSearchDelegateTrigger, setHomeSearchDelegateTrigger] = useState<
    { query: string; seq: number } | undefined
  >(undefined);
  const [homeCategoryTrigger, setHomeCategoryTrigger] = useState<
    { category: string; seq: number } | undefined
  >(undefined);
  /** Highlight (select) an instrument in the watchlist without skipping the overlay open. */
  const [watchlistHighlightTrigger, setWatchlistHighlightTrigger] = useState<
    { symbol: string; seq: number } | undefined
  >(undefined);
  /** Notification badge on Mobile Home header (TradingTerminal stays mounted underneath and pushes updates). */
  const [mobileHeaderUnreadCount, setMobileHeaderUnreadCount] = useState(0);
  /** Favorite symbols mirrored from TradingTerminal for Mobile Home favorite row (undefined until first sync). */
  const [mobileHomeFavoriteInstruments, setMobileHomeFavoriteInstruments] = useState<Set<string> | undefined>(undefined);
  const homeFavoriteToggleRef = useRef<((symbol: string, isFavorite: boolean) => Promise<void>) | null>(null);

  const [currentPage, setCurrentPage] = useState<'home' | 'terminal' | 'mobile-home'>(() => {
    // Initialize from URL hash or default to 'home'
    // Но проверяем наличие токена перед переходом на terminal
    const hash = window.location.hash;
    if (hash === '#terminal') {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        // Если токена нет, не переходим на terminal
        window.location.hash = '';
        return 'home';
      }
      return tradingPageFromViewport();
    }
    return 'home';
  });
  const [contactFormOpen, setContactFormOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [, setAuthToken] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('auth_token');
    const savedUser = localStorage.getItem('user');
    if (token && savedUser) {
      try {
        setAuthToken(token);
        setUser(JSON.parse(savedUser));
      } catch (e) {
        if (import.meta.env.DEV) console.error('Error parsing saved user:', e);
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
      }
    }
    
    // Проверяем, если мы на terminal, но токена нет, перенаправляем на home
    const hash = window.location.hash;
    if (hash === '#terminal' && !token) {
      setCurrentPage('home');
      window.location.hash = '';
    }
  }, []);

  // Sync currentPage with URL hash
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === '#terminal') {
        const token = localStorage.getItem('auth_token');
        if (token) {
          /**
           * iOS Safari white-flash prevention: React 18 schedules commits via
           * MessageChannel (macrotask). The browser can paint ONE intermediate frame
           * between setState() and React's commit — showing the old light marketing DOM.
           * Apply dark styles synchronously HERE, before setState, so that frame is dark.
           */
          const savedTheme = localStorage.getItem('theme');
          const prefersDark =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-color-scheme: dark)').matches;
          const nextDark =
            savedTheme === 'dark' || (savedTheme !== 'light' && prefersDark);
          if (nextDark) {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
          syncThemeColorMeta();
          forceDocumentElementRepaint();
          document.documentElement.classList.add('tt-terminal-mode');
          setCurrentPage(tradingPageFromViewport());
        } else {
          setCurrentPage('home');
          window.location.hash = '';
        }
      } else if (hash === '#login') {
        const token = localStorage.getItem('auth_token');
        if (token) {
          window.location.hash = '';
          return;
        }
        setCurrentPage('home');
      } else if (hash === '#register') {
        setCurrentPage('home');
      } else {
        // Leaving terminal → restore marketing site (always light, no theme)
        document.documentElement.classList.remove('dark');
        document.documentElement.classList.remove('tt-terminal-mode');
        document.documentElement.style.colorScheme = 'light';
        document.documentElement.style.backgroundColor = '';
        if (document.body) document.body.style.backgroundColor = '';
        setCurrentPage('home');
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  // Update URL hash when currentPage changes
  const updateCurrentPage = (page: 'home' | 'terminal' | 'mobile-home') => {
    setCurrentPage(page);
    if (page === 'terminal' || page === 'mobile-home') {
      window.location.hash = '#terminal';
    } else {
      window.location.hash = '';
    }
  };

  const openLogin = () => {
    // Logged-in users → trading app (hash handler resolves mobile vs desktop)
    if (localStorage.getItem('auth_token')) {
      goToTradingApp();
      return;
    }
    // If already on the /login page — just close the sidebar
    if (window.location.pathname === '/login') {
      window.location.hash = '';
      return;
    }
    window.location.hash = '#login';
  };
  const openRegister = () => {
    // Logged-in users already have an account → trading app
    if (localStorage.getItem('auth_token')) {
      goToTradingApp();
      return;
    }
    window.location.hash = '#register';
  };
  const closeRegister = () => {
    window.location.hash = '';
  };

  const handleLoginSuccess = (token: string, userData: any) => {
    try {
      localStorage.setItem('auth_token', token);
      localStorage.setItem('user', JSON.stringify(userData));
    } catch (_) {}
    setAuthToken(token);
    setUser(userData);
    // Apply server-saved language preference
    const serverLang = userData?.preferred_language;
    if (serverLang && ['en', 'ru', 'es', 'pl'].includes(serverLang)) {
      setLanguage(serverLang as Language);
      localStorage.setItem('preferred_language', serverLang);
    }
    goToTradingApp(); // hash handler resolves mobile vs desktop
  };

  const handleRegisterSuccess = (token: string, userData: any) => {
    try {
      localStorage.setItem('auth_token', token);
      localStorage.setItem('user', JSON.stringify(userData));
    } catch (_) {}
    setAuthToken(token);
    setUser(userData);
    // Apply server-saved language preference
    const serverLang = userData?.preferred_language;
    if (serverLang && ['en', 'ru', 'es', 'pl'].includes(serverLang)) {
      setLanguage(serverLang as Language);
      localStorage.setItem('preferred_language', serverLang);
    }
    goToTradingApp(); // hash handler resolves mobile vs desktop
  };

  /** Регистрация из сайдбара Open Account: та же сессия + закрыть панель */
  const handleOpenAccountRegisterSuccess = (token: string, userData: any) => {
    handleRegisterSuccess(token, userData);
    requestCloseMainSidebar();
  };

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    setAuthToken(null);
    setUser(null);
    updateCurrentPage('home'); // Вернуться на главную страницу после выхода
  };

  const handleUserUpdate = (updatedUser: any) => {
    if (updatedUser == null) return;
    setUser(updatedUser);
    try {
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } catch (_) {}
  };

  const headerProps = {
    language,
    setLanguage: handleSetLanguage,
    onLoginClick: openLogin,
    onRegisterClick: openRegister,
    onGetStartedClick: openRegister,
    onLoginSuccess: handleLoginSuccess,
    onOpenAccountRegisterSuccess: handleOpenAccountRegisterSuccess,
    onStartTrading: goToTradingApp,
    user,
    onLogout: handleLogout,
  };

  const isTerminal = (currentPage === 'terminal' || currentPage === 'mobile-home') && !!localStorage.getItem('auth_token');

  /**
   * Mobile home shell: keep mounted while Trade is open (narrow viewports only) so tabs, search,
   * and scroll survive round-trips — mirrors TradingTerminal staying mounted under the home overlay.
   * No extra DOM on desktop terminal: overlay stays md:hidden and this gate is max-width 767px.
   */
  const [isMobileTradingViewport, setIsMobileTradingViewport] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches,
  );
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = () => setIsMobileTradingViewport(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  /**
   * iOS Safari fix: when returning from the marketing site (light theme) to #terminal,
   * the compositor still has the old light-bg layer cached. Apply .dark + bg-color
   * synchronously (useLayoutEffect) so the first paint of the overlay is already correct.
   */
  useLayoutEffect(() => {
    // tt-terminal-mode on <html> enables overscroll-behavior:none + overflow:hidden on mobile,
    // preventing iOS rubber-band bounce from revealing any stale cached background above y=0.
    if (isTerminal) {
      document.documentElement.classList.add('tt-terminal-mode');
    } else {
      document.documentElement.classList.remove('tt-terminal-mode');
      // Marketing site has no theme — always remove .dark when leaving terminal
      document.documentElement.classList.remove('dark');
      document.documentElement.style.colorScheme = 'light';
      document.documentElement.style.backgroundColor = '';
      if (document.body) document.body.style.backgroundColor = '';
      // Ensure #root inline styles from syncThemeColorMeta are cleared on marketing pages
      const _rootEl = document.getElementById('root');
      if (_rootEl) {
        _rootEl.style.backgroundColor = '';
      }

      // Safety: ensure no terminal transforms linger on documentElement
      document.documentElement.style.transform = '';
      document.documentElement.style.webkitTransform = '';
      document.documentElement.style.removeProperty('will-change');
    }

    if (!isTerminal) return;
    // Set color-scheme and concrete bg FIRST — before classList change and syncThemeColorMeta.
    const _bg = isDarkMode ? '#0f1419' : '#f8fafc';
    document.documentElement.style.colorScheme = isDarkMode ? 'dark' : 'light';
    document.documentElement.style.backgroundColor = _bg;
    if (document.body) document.body.style.backgroundColor = _bg;
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    // Direct DOM update of the strip — fires synchronously before browser paint,
    // no React re-render delay.
    const _strip = document.querySelector<HTMLElement>('.tt-safe-area-strip');
    if (_strip) _strip.style.backgroundColor = _bg;
    syncThemeColorMeta();
    forceDocumentElementRepaint();
  }, [isTerminal, isDarkMode]);

  return (
    <BrowserRouter>
      <Toaster />
      {/*
        Always-present iOS safe-area strip: stays in DOM on BOTH marketing and terminal pages
        so iOS never needs to mount/unmount it during navigation (no snapshot gap).
        Height = 0 when no safe-area (browser chrome visible), non-zero in minimal-ui.
        z-[99999] keeps it above every portal and overlay.
      */}
      <div
        className="tt-safe-area-strip pointer-events-none fixed left-0 right-0 top-0 z-[99999] md:hidden"
        aria-hidden
        style={{
          height: isTerminal ? 'max(1px, env(safe-area-inset-top, 1px))' : 'env(safe-area-inset-top, 0px)',
          backgroundColor: isDarkMode ? '#0f1419' : '#f8fafc',
        }}
      />
      {isTerminal ? (
        <TradingProvider>
          {/*
            Persistent terminal shell stays mounted under mobile-home (hidden, not unmounted).
            iOS Safari: visibility:hidden + TradingView iframe caused a one-frame compositor flash.
            Use opacity:0 + pointer-events:none + will-change:opacity + inert (see wrapper below).
          */}
          <div
            aria-hidden={currentPage === 'mobile-home' || undefined}
            // HTML inert — WebKit/iOS. React 18: use '' not true (avoids non-boolean attribute warning).
            // @ts-expect-error — inert on div; @types/react 18 omits it
            inert={currentPage === 'mobile-home' ? '' : undefined}
            style={
              currentPage === 'mobile-home'
                ? {
                    opacity: 0,
                    pointerEvents: 'none',
                    willChange: 'opacity',
                  }
                : { willChange: 'opacity' }
            }
          >
            <TradingTerminal
              user={user}
              onLogout={handleLogout}
              onUserUpdate={handleUserUpdate}
              language={language}
              setLanguage={handleSetLanguage}
              isDarkMode={isDarkMode}
              setIsDarkMode={setIsDarkMode}
              profileOpenTrigger={profileOpenTrigger}
              notificationsOpenTrigger={notificationsOpenTrigger}
              mobileTabTrigger={mobileTabTrigger}
              instrumentSelectTrigger={instrumentSelectTrigger}
              homeSearchDelegateTrigger={homeSearchDelegateTrigger}
              homeCategoryTrigger={homeCategoryTrigger}
              watchlistHighlightTrigger={watchlistHighlightTrigger}
              onGoHome={() => updateCurrentPage('mobile-home')}
              mobileHomeOverlayActive={currentPage === 'mobile-home'}
              onUnreadCountChange={setMobileHeaderUnreadCount}
              onHomeFavoriteInstrumentsChange={setMobileHomeFavoriteInstruments}
              homeFavoriteToggleRef={homeFavoriteToggleRef}
            />
          </div>
          {isTerminal && isMobileTradingViewport && (
            <div
              className="tt-mobile-home-overlay fixed inset-0 z-[200] md:hidden flex flex-col"
              aria-hidden={currentPage === 'terminal' || undefined}
              // HTML inert — WebKit/iOS. React 18: use '' not true (avoids non-boolean attribute warning).
              // @ts-expect-error — inert on div; @types/react 18 omits it
              inert={currentPage === 'terminal' ? '' : undefined}
              style={{
                backgroundColor: isDarkMode ? '#0f1419' : '#f8fafc',
                willChange: 'opacity',
                ...(currentPage === 'terminal'
                  ? { opacity: 0, pointerEvents: 'none' as const }
                  : {}),
              }}
            >
              {/* safe-area band is now owned by the persistent .tt-safe-area-strip above */}
              <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
              <MobileHomePage
                isDarkMode={isDarkMode}
                user={user}
                onLogout={handleLogout}
                language={language}
                setLanguage={handleSetLanguage}
                unreadCount={mobileHeaderUnreadCount}
                onDelegateMobileSearch={(query) => {
                  const seq = Date.now();
                  setHomeSearchDelegateTrigger({ query, seq });
                  setMobileTabTrigger({ tab: 'trade', seq });
                  updateCurrentPage('terminal');
                }}
                onOpenTradeForSymbol={(symbol) => {
                  setInstrumentSelectTrigger({ symbol, seq: Date.now() });
                  setMobileTabTrigger({ tab: 'trade', seq: Date.now() });
                  updateCurrentPage('terminal');
                }}
                onFavoriteItemOpen={(symbol) => {
                  const seq = Date.now();
                  setInstrumentSelectTrigger({ symbol, seq });
                  setMobileTabTrigger({ tab: 'trade', seq, watchlistCategory: 'favorites' });
                  updateCurrentPage('terminal');
                }}
                onCategoryChange={(cat) =>
                  setHomeCategoryTrigger({ category: cat, seq: Date.now() })
                }
                onFavoriteClick={() =>
                  setHomeCategoryTrigger({ category: 'favorites', seq: Date.now() })
                }
                favoriteInstruments={mobileHomeFavoriteInstruments}
                onToggleFavorite={(symbol, isFavorite) => {
                  void homeFavoriteToggleRef.current?.(symbol, isFavorite);
                }}
                onViewAllInstruments={() => {
                  setHomeCategoryTrigger({ category: '__all__', seq: Date.now() });
                  setMobileTabTrigger({ tab: 'trade', seq: Date.now() });
                  updateCurrentPage('terminal');
                }}
                onOpenMarketInstrument={(symbol) => {
                  setWatchlistHighlightTrigger({ symbol, seq: Date.now() });
                }}
              onGoToTerminal={(panel) => {
                  if (panel === 'profile') {
                    setProfileOpenTrigger((n) => n + 1);
                    return;
                  }
                  if (panel === 'notifications') {
                    setNotificationsOpenTrigger((n) => n + 1);
                    return;
                  }
                  if (panel === 'portfolio') {
                    setMobileTabTrigger({ tab: 'portfolio', seq: Date.now() });
                  } else if (panel === 'asset') {
                    setMobileTabTrigger({ tab: 'asset', seq: Date.now() });
                  } else {
                    setMobileTabTrigger({ tab: 'trade', seq: Date.now() });
                  }
                  updateCurrentPage('terminal');
                }}
              />
              </div>
            </div>
          )}
        </TradingProvider>
      ) : (
        <>
          <ScrollToTop />
          <ContactUsSheet
            open={contactFormOpen}
            onOpenChange={setContactFormOpen}
            onApplicationFormClick={() => {
              window.location.hash = '#register';
            }}
            language={language}
          />
          <Routes>
            <Route
              path="/news"
              element={
                <div className="min-h-screen bg-light-section">
                  <Header {...headerProps} />
                  <NewsPage language={language} onStartTradingClick={openLogin} />
                  <Footer language={language} setLanguage={handleSetLanguage} />
                </div>
              }
            />
            <Route
              path="/news/:slug"
              element={
                <div className="min-h-screen bg-light-section">
                  <Header {...headerProps} />
                  <NewsArticlePage language={language} onStartTradingClick={openLogin} />
                  <Footer language={language} setLanguage={handleSetLanguage} />
                </div>
              }
            />
            <Route
              path="/about"
              element={
                <div className="min-h-screen bg-light-section">
                  <Header {...headerProps} />
                  <AboutUsPage
                    language={language}
                    onContactClick={() => setContactFormOpen(true)}
                    onStartTradingClick={openLogin}
                    onOpenAccountClick={openRegister}
                  />
                  <Footer language={language} setLanguage={handleSetLanguage} />
                </div>
              }
            />
            <Route
              path="/infrastructure"
              element={
                <div className="min-h-screen bg-light-section">
                  <Header {...headerProps} />
                  <InfrastructurePage
                    language={language}
                    onContactClick={() => setContactFormOpen(true)}
                    onStartTradingClick={openLogin}
                    onOpenAccountClick={openRegister}
                  />
                  <Footer language={language} setLanguage={handleSetLanguage} />
                </div>
              }
            />
            <Route
              path="/technologies"
              element={
                <div className="min-h-screen bg-light-section">
                  <Header {...headerProps} />
                  <TechnologiesPage
                    language={language}
                    onContactClick={() => setContactFormOpen(true)}
                    onStartTradingClick={openLogin}
                    onOpenAccountClick={openRegister}
                  />
                  <Footer language={language} setLanguage={handleSetLanguage} />
                </div>
              }
            />
            <Route
              path="/liquidity"
              element={
                <div className="min-h-screen bg-light-section">
                  <Header {...headerProps} />
                  <LiquidityPage
                    language={language}
                    onStartTradingClick={openLogin}
                    onOpenAccountClick={openRegister}
                  />
                  <Footer language={language} setLanguage={handleSetLanguage} />
                </div>
              }
            />
            <Route
              path="/funds-protection"
              element={
                <div className="min-h-screen bg-light-section">
                  <Header {...headerProps} />
                  <FundsProtectionPage
                    language={language}
                    onContactClick={() => setContactFormOpen(true)}
                    onStartTradingClick={openLogin}
                    onOpenAccountClick={openRegister}
                  />
                  <Footer language={language} setLanguage={handleSetLanguage} />
                </div>
              }
            />
            <Route
              path="/licenses"
              element={
                <div className="min-h-screen bg-light-section">
                  <Header {...headerProps} />
                  <LicensesPage language={language} onOpenAccountClick={openRegister} />
                  <Footer language={language} setLanguage={handleSetLanguage} />
                </div>
              }
            />
            <Route
              path="/trading-platform"
              element={
                <div className="min-h-screen bg-light-section">
                  <Header {...headerProps} />
                  <TradingPlatformPage language={language} onStartTradingClick={openLogin} />
                  <Footer language={language} setLanguage={handleSetLanguage} />
                </div>
              }
            />
            <Route
              path="/faq"
              element={
                <FaqLayout
                  headerProps={headerProps}
                  language={language}
                  setLanguage={handleSetLanguage}
                />
              }
            >
              <Route index element={<FaqIndexPage />} />
              <Route path="c/:slug" element={<FAQCategoryPage />} />
            </Route>
            <Route
              path="/trade"
              element={
                <TradeSectionLayout
                  language={language}
                  setLanguage={handleSetLanguage}
                  headerProps={headerProps}
                  user={user}
                  onStartTradingClick={openLogin}
                />
              }
            >
              <Route index element={<Navigate to="instruments/stocks-etf" replace />} />
              <Route path="instruments/:slug" element={<TradeInstrumentPage />} />
              <Route path=":segment" element={<TradeOtherPage />} />
            </Route>
            <Route
              path="/"
              element={
                <div className="min-h-screen bg-light-section">
                  <Header {...headerProps} />
                  <HeroBannerSwitcher
                    language={language}
                    onContactClick={() => setContactFormOpen(true)}
                    onStartTradingClick={openLogin}
                    onOpenAccountClick={openRegister}
                    user={user}
                  />
                  <InstrumentsGrid language={language} />
                  <CoreFeatures language={language} />
                  <ClientCategories language={language} />
                  <Services language={language} />
                  <Team language={language} onGetStartedClick={openLogin} />
                  <Partners language={language} />
                  <TradingPlatforms language={language} />
                  <ExchangesMap language={language} />
                  <TrustedBroker language={language} />
                  <Awards language={language} />
                  <Pulse language={language} />
                  <PressLogosMarquee />
                  <Footer language={language} setLanguage={handleSetLanguage} />
                </div>
              }
            />
            <Route
              path="/login"
              element={
                <div className="min-h-screen bg-loginBg">
                  <Header {...headerProps} />
                  <LoginPage
                    language={language}
                    onLoginSuccess={handleLoginSuccess}
                    onOpenAccount={openRegister}
                  />
                  <Footer language={language} setLanguage={handleSetLanguage} />
                </div>
              }
            />
            <Route
              path="/contacts"
              element={
                <div className="min-h-screen bg-light-section">
                  <Header {...headerProps} />
                  <ContactsPage language={language} />
                  <Footer language={language} setLanguage={handleSetLanguage} />
                </div>
              }
            />
            <Route
              path="*"
              element={
                <div className="min-h-screen bg-light-section">
                  <Header {...headerProps} />
                  <NotFoundPage language={language} onStartTradingClick={openLogin} />
                  <Footer language={language} setLanguage={handleSetLanguage} />
                </div>
              }
            />
          </Routes>
        </>
      )}
    </BrowserRouter>
  );
}

export default App;