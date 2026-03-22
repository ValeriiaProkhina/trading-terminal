import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LoginFormPanel } from './forms/LoginFormPanel';
import type { Language } from '../App';

interface LoginPageProps {
  language: Language;
  onLoginSuccess: (token: string, user: unknown) => void;
  onOpenAccount: () => void;
}

export function LoginPage({ language, onLoginSuccess, onOpenAccount }: LoginPageProps) {
  const navigate = useNavigate();

  // If already authenticated — redirect away
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (token) navigate('/', { replace: true });
  }, [navigate]);

  const handleSuccess = (token: string, user: unknown) => {
    onLoginSuccess(token, user);
    // onLoginSuccess already calls updateCurrentPage('terminal') in App,
    // but we also navigate home so BrowserRouter stays in sync
    navigate('/', { replace: true });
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
          {/* Heading */}
          <h1 className="font-heading text-[1.75rem] font-light leading-[1.2] tracking-tight text-loginText">
            Log in to your account
          </h1>

          <div className="mt-8">
            <LoginFormPanel
              language={language}
              layout="page"
              onSuccess={handleSuccess}
              onClose={() => navigate('/', { replace: true })}
              onSwitchToRegister={onOpenAccount}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
