import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Language } from '../App';
import { AuthFlowContainer, type AuthStep } from './auth/AuthFlowContainer';

interface LoginPageProps {
  language: Language;
  onLoginSuccess: (token: string, user: unknown) => void;
  onOpenAccount: () => void;
}

export function LoginPage({ language, onLoginSuccess, onOpenAccount }: LoginPageProps) {
  const navigate = useNavigate();
  const [authStep, setAuthStep] = useState<AuthStep>('login');

  // If already authenticated — go to terminal without a hard reload
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const userRaw = localStorage.getItem('user');
    if (token) {
      try {
        onLoginSuccess(token, userRaw ? JSON.parse(userRaw) : null);
      } catch {
        onLoginSuccess(token, null);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSuccess = (token: string, user: unknown) => {
    // App's handleLoginSuccess calls updateCurrentPage('terminal') which
    // sets currentPage state + hash — no navigate needed; routing unmounts automatically.
    onLoginSuccess(token, user);
  };

  return (
    <main className="relative bg-loginBg px-[18px] py-10">
      {/* Back button — absolute top-left inside the container */}
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="absolute left-8 top-12 text-sm text-text-secondary transition-colors hover:text-foreground"
      >
        ← Back
      </button>

      {/* White panel */}
      <div className="w-full bg-white px-8 py-10 sm:px-10 flex justify-center">
        <div className="max-w-[360px] w-full">
          {authStep === 'login' && (
            <h1 className="font-heading text-[1.75rem] font-light leading-[1.2] tracking-tight text-loginText">
              Log in to your account
            </h1>
          )}

          <div className="mt-8">
            <AuthFlowContainer
              language={language}
              variant="panel"
              onSuccess={handleSuccess}
              onClose={() => {
                // After successful login token is already in localStorage —
                // handleLoginSuccess handles terminal redirect, no navigate needed.
                if (!localStorage.getItem('auth_token')) navigate('/', { replace: true });
              }}
              onSwitchToRegister={onOpenAccount}
              onStepChange={setAuthStep}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
