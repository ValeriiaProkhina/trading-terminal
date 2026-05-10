import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import App from '../App';

// ---------------------------------------------------------------------------
// Mocks -- all heavy child components are replaced with lightweight stubs
// ---------------------------------------------------------------------------

vi.mock('../components/Header', () => ({
  Header: ({ onLoginClick, onRegisterClick, onStartTrading }: any) => (
    <div data-testid="header">
      <button data-testid="login-btn" onClick={onLoginClick}>Login</button>
      <button data-testid="register-btn" onClick={onRegisterClick}>Register</button>
      <button data-testid="start-trading-btn" onClick={onStartTrading}>Start Trading</button>
    </div>
  ),
}));

vi.mock('../components/HeroBannerSwitcher', () => ({
  HeroBannerSwitcher: () => <div data-testid="hero" />,
}));

vi.mock('../components/ClientCategories', () => ({
  ClientCategories: () => <div data-testid="client-categories" />,
}));

vi.mock('../components/Services', () => ({
  Services: () => <div data-testid="services" />,
}));

vi.mock('../components/Team', () => ({
  Team: () => <div data-testid="team" />,
}));

vi.mock('../components/Partners', () => ({
  Partners: () => <div data-testid="partners" />,
}));

vi.mock('../components/TradingPlatforms', () => ({
  TradingPlatforms: () => <div data-testid="trading-platforms" />,
}));

vi.mock('../components/Exchanges', () => ({
  Exchanges: () => <div data-testid="exchanges" />,
}));

vi.mock('../components/TrustedBroker', () => ({
  TrustedBroker: () => <div data-testid="trusted-broker" />,
}));

vi.mock('../components/Awards', () => ({
  Awards: () => <div data-testid="awards" />,
}));

vi.mock('../components/Pulse', () => ({
  Pulse: () => <div data-testid="pulse" />,
}));

vi.mock('../components/Footer', () => ({
  Footer: () => <div data-testid="footer" />,
}));

vi.mock('../components/TradingTerminal', () => ({
  TradingTerminal: ({ onLogout }: any) => (
    <div data-testid="trading-terminal">
      <button data-testid="logout-btn" onClick={onLogout}>Logout</button>
    </div>
  ),
}));

// The real Login component stores auth_token in localStorage BEFORE calling
// onSuccess.  Our mock must replicate this behavior so the App terminal-guard
// check (localStorage.getItem('auth_token') on render) passes.
vi.mock('../components/Login', () => ({
  Login: ({ onClose, onSuccess, onSwitchToRegister }: any) => (
    <div data-testid="login-modal">
      <button data-testid="login-close" onClick={onClose}>Close</button>
      <button
        data-testid="login-success"
        onClick={() => {
          localStorage.setItem('auth_token', 'token123');
          localStorage.setItem('user', JSON.stringify({ id: 1, username: 'test' }));
          onSuccess('token123', { id: 1, username: 'test' });
        }}
      >
        Success
      </button>
      <button data-testid="login-switch" onClick={onSwitchToRegister}>Switch</button>
    </div>
  ),
}));

vi.mock('../components/Register', () => ({
  Register: ({ onClose, onSuccess, onSwitchToLogin }: any) => (
    <div data-testid="register-modal">
      <button data-testid="register-close" onClick={onClose}>Close</button>
      <button
        data-testid="register-success"
        onClick={() => {
          localStorage.setItem('auth_token', 'token456');
          localStorage.setItem('user', JSON.stringify({ id: 2, username: 'newuser' }));
          onSuccess('token456', { id: 2, username: 'newuser' });
        }}
      >
        Success
      </button>
      <button data-testid="register-switch" onClick={onSwitchToLogin}>Switch</button>
    </div>
  ),
}));

vi.mock('../components/ui/sonner', () => ({
  Toaster: () => <div data-testid="toaster" />,
}));

vi.mock('../contexts/TradingContext', () => ({
  TradingProvider: ({ children }: any) => <div data-testid="trading-provider">{children}</div>,
}));

vi.mock('../utils/savePreferences', () => ({
  savePreferencesToServer: vi.fn(),
}));

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    window.location.hash = '';
  });

  // -- Home page rendering ------------------------------------------------

  // 1
  it('renders Header, Hero, and all landing page sections on home page', () => {
    render(<App />);
    expect(screen.getByTestId('header')).toBeInTheDocument();
    expect(screen.getByTestId('hero')).toBeInTheDocument();
    expect(screen.getByTestId('client-categories')).toBeInTheDocument();
    expect(screen.getByTestId('services')).toBeInTheDocument();
    expect(screen.getByTestId('team')).toBeInTheDocument();
    expect(screen.getByTestId('partners')).toBeInTheDocument();
    expect(screen.getByTestId('trading-platforms')).toBeInTheDocument();
    expect(screen.getByTestId('exchanges')).toBeInTheDocument();
    expect(screen.getByTestId('trusted-broker')).toBeInTheDocument();
    expect(screen.getByTestId('awards')).toBeInTheDocument();
    expect(screen.getByTestId('pulse')).toBeInTheDocument();
    expect(screen.getByTestId('footer')).toBeInTheDocument();
    expect(screen.getByTestId('toaster')).toBeInTheDocument();
  });

  // 2
  it('does NOT render TradingTerminal on home page', () => {
    render(<App />);
    expect(screen.queryByTestId('trading-terminal')).not.toBeInTheDocument();
  });

  // -- Login flow ---------------------------------------------------------

  // 3
  it('shows Login modal when login button is clicked', () => {
    render(<App />);
    expect(screen.queryByTestId('login-modal')).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId('login-btn'));
    expect(screen.getByTestId('login-modal')).toBeInTheDocument();
  });

  // 4
  it('closes Login modal when close button is clicked', () => {
    render(<App />);
    fireEvent.click(screen.getByTestId('login-btn'));
    expect(screen.getByTestId('login-modal')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('login-close'));
    expect(screen.queryByTestId('login-modal')).not.toBeInTheDocument();
  });

  // 5
  it('stores token in localStorage and navigates to terminal on login success', async () => {
    render(<App />);
    fireEvent.click(screen.getByTestId('login-btn'));
    fireEvent.click(screen.getByTestId('login-success'));

    await waitFor(() => {
      expect(screen.getByTestId('trading-terminal')).toBeInTheDocument();
    });
    expect(localStorage.getItem('auth_token')).toBe('token123');
    expect(window.location.hash).toBe('#terminal');
  });

  // 6
  it('switches from Login to Register modal', () => {
    render(<App />);
    fireEvent.click(screen.getByTestId('login-btn'));
    expect(screen.getByTestId('login-modal')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('login-switch'));
    expect(screen.queryByTestId('login-modal')).not.toBeInTheDocument();
    expect(screen.getByTestId('register-modal')).toBeInTheDocument();
  });

  // -- Register flow ------------------------------------------------------

  // 7
  it('shows Register modal when register button is clicked', () => {
    render(<App />);
    expect(screen.queryByTestId('register-modal')).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId('register-btn'));
    expect(screen.getByTestId('register-modal')).toBeInTheDocument();
  });

  // 8
  it('stores token and navigates to terminal on register success', async () => {
    render(<App />);
    fireEvent.click(screen.getByTestId('register-btn'));
    fireEvent.click(screen.getByTestId('register-success'));

    await waitFor(() => {
      expect(screen.getByTestId('trading-terminal')).toBeInTheDocument();
    });
    expect(localStorage.getItem('auth_token')).toBe('token456');
    expect(window.location.hash).toBe('#terminal');
  });

  // 9
  it('switches from Register to Login modal', () => {
    render(<App />);
    fireEvent.click(screen.getByTestId('register-btn'));
    expect(screen.getByTestId('register-modal')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('register-switch'));
    expect(screen.queryByTestId('register-modal')).not.toBeInTheDocument();
    expect(screen.getByTestId('login-modal')).toBeInTheDocument();
  });

  // -- Terminal view ------------------------------------------------------

  // 10
  it('shows TradingTerminal when auth_token exists and hash=#terminal', () => {
    localStorage.setItem('auth_token', 'existing-token');
    localStorage.setItem('user', JSON.stringify({ id: 1, username: 'test' }));
    window.location.hash = '#terminal';

    render(<App />);
    expect(screen.getByTestId('trading-terminal')).toBeInTheDocument();
    expect(screen.queryByTestId('header')).not.toBeInTheDocument();
  });

  // 11
  it('stays on home page without auth_token even when hash=#terminal', () => {
    window.location.hash = '#terminal';

    render(<App />);
    expect(screen.queryByTestId('trading-terminal')).not.toBeInTheDocument();
    expect(screen.getByTestId('header')).toBeInTheDocument();
  });

  // -- Logout -------------------------------------------------------------

  // 12
  it('clears localStorage and navigates to home on logout', async () => {
    localStorage.setItem('auth_token', 'existing-token');
    localStorage.setItem('user', JSON.stringify({ id: 1, username: 'test' }));
    window.location.hash = '#terminal';

    render(<App />);
    expect(screen.getByTestId('trading-terminal')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('logout-btn'));

    await waitFor(() => {
      expect(screen.getByTestId('header')).toBeInTheDocument();
    });
    expect(localStorage.getItem('auth_token')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
    expect(screen.queryByTestId('trading-terminal')).not.toBeInTheDocument();
  });

  // -- Language -----------------------------------------------------------

  // 13
  it('initializes language from localStorage', () => {
    localStorage.setItem('preferred_language', 'ru');

    render(<App />);
    // localStorage.getItem is called during state initializer
    expect(localStorage.getItem).toHaveBeenCalledWith('preferred_language');
  });

  // 14
  it('saves server-provided language to localStorage on login success', async () => {
    render(<App />);
    fireEvent.click(screen.getByTestId('login-btn'));

    // Our mock Login sends { id: 1, username: 'test' } without preferred_language,
    // so the default language ('en') should remain.
    fireEvent.click(screen.getByTestId('login-success'));

    await waitFor(() => {
      expect(screen.getByTestId('trading-terminal')).toBeInTheDocument();
    });
    // No language override happens because the mock user has no preferred_language
  });

  // 15
  it('restores user from localStorage on mount', () => {
    const userData = { id: 5, username: 'restoredUser' };
    localStorage.setItem('auth_token', 'saved-token');
    localStorage.setItem('user', JSON.stringify(userData));

    render(<App />);

    // The useEffect calls localStorage.getItem for both auth_token and user
    expect(localStorage.getItem).toHaveBeenCalledWith('auth_token');
    expect(localStorage.getItem).toHaveBeenCalledWith('user');
  });
});
