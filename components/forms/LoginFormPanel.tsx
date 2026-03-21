import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { getServerUrl } from '../../config';
import { getApiErrorMessage } from '../../utils/parseApiError';
import { sanitizeText } from '../../utils/sanitize';
import { translations } from '../../translations';
import type { Language } from '../../App';
import { LoginFilledInput, LoginFilledPasswordField } from './LoginFilledField';

export type LoginFormPanelProps = {
  onSuccess: (token: string, user: unknown) => void;
  onClose: () => void;
  onSwitchToRegister: () => void;
  language?: Language;
  /** 'sidebar' — узкая колонка, кнопки столбиком, без OAuth */
  layout?: 'sidebar' | 'page';
};

function SigninActions({
  loading,
  loginButtonText,
  loggingInText,
  openAccountText,
  onOpenAccount,
  layout,
}: {
  loading: boolean;
  loginButtonText: string;
  loggingInText: string;
  openAccountText: string;
  onOpenAccount: () => void;
  layout: 'sidebar' | 'page';
}) {
  const loginBtn =
    'SigninButton inline-flex h-12 min-h-[48px] w-full cursor-pointer select-none items-center justify-center rounded border-2 border-transparent bg-primary px-0 py-0 text-[15px] font-medium leading-[18px] tracking-[0.02857em] text-white no-underline outline-none transition-[background-color,border-color,color,box-shadow] duration-[250ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] hover:bg-primaryHover disabled:cursor-not-allowed disabled:opacity-50';
  const signupBtn =
    'SignupButton inline-flex h-12 min-h-[48px] w-full cursor-pointer select-none items-center justify-center rounded border-2 border-signupButton bg-white px-0 py-0 text-[15px] font-medium leading-[18px] tracking-[0.02857em] text-signupButton no-underline outline-none transition-[background-color,border-color,color,box-shadow] duration-[250ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] hover:bg-[#EEF1F2]';

  if (layout === 'sidebar') {
    return (
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
        <button
          type="submit"
          disabled={loading}
          data-log-id="key:generic__action__login"
          className={`${loginBtn} h-12 w-full shrink-0 sm:w-[140px] sm:min-w-[140px]`}
        >
          {loading ? loggingInText : loginButtonText}
        </button>
        <div className="text-sm text-muted-foreground sm:min-w-0 sm:flex-1">
          <button
            type="button"
            onClick={onOpenAccount}
            data-log-id="key:layout__signin__open_account"
            className="font-medium text-primary underline-offset-2 transition-colors hover:text-primary-active hover:underline"
          >
            {openAccountText} →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-6 flex gap-4">
      <button type="submit" disabled={loading} data-log-id="key:generic__action__login" className={`${loginBtn} flex-1`}>
        {loading ? loggingInText : loginButtonText}
      </button>
      <button
        type="button"
        onClick={onOpenAccount}
        data-log-id="key:layout__signin__open_account"
        className={`${signupBtn} flex-1`}
      >
        {openAccountText}
      </button>
    </div>
  );
}

/**
 * Форма логина (filled inputs как на старой странице логина).
 * Используется в сайдбаре; при layout="page" — две CTA в ряд как раньше.
 */
export function LoginFormPanel({
  onSuccess,
  onClose,
  onSwitchToRegister,
  language = 'en',
  layout = 'sidebar',
}: LoginFormPanelProps) {
  const t = translations[language]?.auth || translations['en'].auth;
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [fieldTouched, setFieldTouched] = useState({ username: false, password: false });

  const usernameError = (submitAttempted || fieldTouched.username) && !username.trim();
  const passwordError = (submitAttempted || fieldTouched.password) && !password;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);
    if (!username.trim() || !password) return;
    setLoading(true);
    try {
      const serverUrl = getServerUrl();
      const response = await fetch(`${serverUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: sanitizeText(username),
          password,
        }),
      });

      if (!response.ok) {
        try {
          const data = await response.json();
          toast.error(getApiErrorMessage(data, t.loginError));
        } catch {
          toast.error(response.status >= 500 ? t.serverUnavailable : t.loginError);
        }
        setLoading(false);
        return;
      }

      const data = await response.json();
      if (data.access_token) {
        localStorage.setItem('auth_token', data.access_token);
        localStorage.setItem('user', JSON.stringify(data.user));
        onSuccess(data.access_token, data.user);
        onClose();
      } else {
        toast.error(getApiErrorMessage(data, t.loginError));
      }
    } catch {
      toast.error(t.connectionError);
    } finally {
      setLoading(false);
    }
  };

  const openAccountText = (t as { openAccount?: string }).openAccount ?? 'Open an Account';

  const inputAppearance = layout === 'sidebar' ? 'fintech' : 'mui';

  return (
    <div className="font-sans text-[#242B2D] antialiased">
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <LoginFilledInput
            id="sidebar-login-username"
            name="username"
            label={t.usernameOrEmail}
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onBlur={() => setFieldTouched((prev) => ({ ...prev, username: true }))}
            disabled={loading}
            autoComplete="username"
            invalid={usernameError}
            appearance={inputAppearance}
          />
          {usernameError && (
            <p className="mt-1 text-xs text-destructive" role="alert">
              {(t as { required?: string }).required ?? 'This field is required'}
            </p>
          )}
        </div>
        <div>
          <LoginFilledPasswordField
            id="sidebar-login-password"
            name="password"
            label={t.password}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={() => setFieldTouched((prev) => ({ ...prev, password: true }))}
            disabled={loading}
            autoComplete="current-password"
            invalid={passwordError}
            showPassword={showPassword}
            onTogglePassword={() => setShowPassword((v) => !v)}
            appearance={inputAppearance}
          />
          {passwordError && (
            <p className="mt-1 text-xs text-destructive" role="alert">
              {(t as { required?: string }).required ?? 'This field is required'}
            </p>
          )}
        </div>

        <SigninActions
          loading={loading}
          loginButtonText={t.loginButton}
          loggingInText={t.loggingIn}
          openAccountText={openAccountText}
          onOpenAccount={onSwitchToRegister}
          layout={layout}
        />
      </form>

      <div className={layout === 'sidebar' ? 'mt-6 text-left' : 'mt-6 text-center'}>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
          }}
          className="text-sm font-medium text-primary underline-offset-2 hover:underline"
        >
          {(t as { forgotPassword?: string }).forgotPassword ?? 'Forgot your Password?'}
        </button>
      </div>

      {layout === 'page' ? (
        <>
          <div className="relative my-10 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <span className="relative bg-white px-4 text-[13px] uppercase tracking-wider text-[#6b7280]">
              {(t as { orLoginWith?: string }).orLoginWith ?? 'or log in with'}
            </span>
          </div>
          <div className="flex gap-4">
            <button
              type="button"
              className="flex h-14 flex-1 items-center justify-center rounded-sm border border-[#E5E7EB] bg-white transition-colors hover:bg-gray-50"
              aria-label="Log in with Google"
              onClick={() => {}}
            >
              <img src="/icons/google.svg" alt="" className="size-6" width={24} height={24} />
            </button>
            <button
              type="button"
              className="flex h-14 flex-1 items-center justify-center rounded-sm border border-[#E5E7EB] bg-white transition-colors hover:bg-gray-50"
              aria-label="Log in with Apple"
              onClick={() => {}}
            >
              <img src="/icons/apple.svg" alt="" className="size-8" width={32} height={32} />
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}
