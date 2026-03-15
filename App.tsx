import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { HeroBanner } from './components/HeroBanner';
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
import { Footer } from './components/Footer';
import { TradingTerminal } from './components/TradingTerminal';
import { Login } from './components/Login';
import { Register } from './components/Register';
import { Toaster } from './components/ui/sonner';
import { TradingProvider } from './contexts/TradingContext';
import { savePreferencesToServer } from './utils/savePreferences';

export type Language = 'en' | 'ru' | 'es' | 'pl';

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

  const [currentPage, setCurrentPage] = useState<'home' | 'terminal'>(() => {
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
      return 'terminal';
    }
    return 'home';
  });
  const [showLogin, setShowLogin] = useState(() => {
    const h = window.location.hash.slice(1);
    return h === 'login';
  });
  const [showRegister, setShowRegister] = useState(() => {
    const h = window.location.hash.slice(1);
    return h === 'register';
  });
  const [user, setUser] = useState<any>(null);
  const [, setAuthToken] = useState<string | null>(null);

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

  // Sync currentPage and auth modals with URL hash
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === '#terminal') {
        const token = localStorage.getItem('auth_token');
        if (token) {
          setCurrentPage('terminal');
          setShowLogin(false);
          setShowRegister(false);
        } else {
          setCurrentPage('home');
          window.location.hash = '';
        }
      } else if (hash === '#login') {
        setCurrentPage('home');
        setShowLogin(true);
        setShowRegister(false);
      } else if (hash === '#register') {
        setCurrentPage('home');
        setShowLogin(false);
        setShowRegister(true);
      } else {
        setCurrentPage('home');
        setShowLogin(false);
        setShowRegister(false);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  // Update URL hash when currentPage changes
  const updateCurrentPage = (page: 'home' | 'terminal') => {
    setCurrentPage(page);
    if (page === 'terminal') {
      window.location.hash = '#terminal';
    } else {
      window.location.hash = '';
    }
  };

  const openLogin = () => {
    setShowLogin(true);
    setShowRegister(false);
    window.location.hash = '#login';
  };
  const openRegister = () => {
    setShowLogin(false);
    setShowRegister(true);
    window.location.hash = '#register';
  };
  const closeLogin = () => {
    setShowLogin(false);
    window.location.hash = '';
  };
  const closeRegister = () => {
    setShowRegister(false);
    window.location.hash = '';
  };

  const handleLoginSuccess = (token: string, userData: any) => {
    setAuthToken(token);
    setUser(userData);
    closeLogin();
    // Apply server-saved language preference
    const serverLang = userData?.preferred_language;
    if (serverLang && ['en', 'ru', 'es', 'pl'].includes(serverLang)) {
      setLanguage(serverLang as Language);
      localStorage.setItem('preferred_language', serverLang);
    }
    updateCurrentPage('terminal'); // Переход на торговую платформу
  };

  const handleRegisterSuccess = (token: string, userData: any) => {
    setAuthToken(token);
    setUser(userData);
    closeRegister();
    // Apply server-saved language preference
    const serverLang = userData?.preferred_language;
    if (serverLang && ['en', 'ru', 'es', 'pl'].includes(serverLang)) {
      setLanguage(serverLang as Language);
      localStorage.setItem('preferred_language', serverLang);
    }
    updateCurrentPage('terminal'); // Переход на торговую платформу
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

  // Full-page Login (окрема сторінка, не модалка)
  if (showLogin) {
    return (
      <>
        <Toaster />
        <Login
          onClose={closeLogin}
          onSuccess={handleLoginSuccess}
          onSwitchToRegister={openRegister}
          language={language}
          setLanguage={handleSetLanguage}
        />
      </>
    );
  }

  if (currentPage === 'terminal') {
    // Дополнительная проверка токена перед рендерингом терминала
    const token = localStorage.getItem('auth_token');
    if (!token) {
      // Если токена нет, не рендерим терминал (useEffect обработает перенаправление)
      return null;
    }
    return (
      <>
        <Toaster />
        <TradingProvider>
          <TradingTerminal user={user} onLogout={handleLogout} onUserUpdate={handleUserUpdate} language={language} setLanguage={handleSetLanguage} />
        </TradingProvider>
      </>
    );
  }

  return (
    <div className="min-h-screen bg-light-section">
      <Toaster />
      <Header 
        language={language} 
        setLanguage={handleSetLanguage} 
        onLoginClick={openLogin}
        onRegisterClick={openRegister}
        onStartTrading={() => updateCurrentPage('terminal')}
        user={user}
        onLogout={handleLogout}
      />
      <HeroBanner language={language} onContactClick={openRegister} />
      <InstrumentsGrid language={language} />
      <CoreFeatures />
      <ClientCategories language={language} />
      <Services language={language} />
      <Team language={language} />
      <Partners language={language} />
      <TradingPlatforms language={language} />
      <ExchangesMap language={language} />
      <TrustedBroker language={language} />
      <Awards language={language} />
      <Pulse language={language} />
      <Footer language={language} setLanguage={handleSetLanguage} />
      
      {showRegister && (
        <Register
          onClose={closeRegister}
          onSuccess={handleRegisterSuccess}
          onSwitchToLogin={openLogin}
          language={language}
        />
      )}
    </div>
  );
}

export default App;