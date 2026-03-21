import { useState, useRef, useEffect } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { getServerUrl } from '../config';
import { getApiErrorMessage } from '../utils/parseApiError';
import { sanitizeText } from '../utils/sanitize';
import { translations } from '../translations';
import { Language } from '../App';
import { PrivacyLegalIcon } from './PrivacyLegalIcon';

const LANG_OPTIONS: { code: Language; name: string; icon: string }[] = [
  { code: 'en', name: 'English', icon: '/icons/en.svg' },
  { code: 'ru', name: 'Русский', icon: '/icons/ru.svg' },
  { code: 'es', name: 'Español', icon: '/icons/es.svg' },
  { code: 'pl', name: 'Polski', icon: '/icons/pl.svg' },
];

interface LoginProps {
  onClose: () => void;
  onSuccess: (token: string, user: any) => void;
  onSwitchToRegister: () => void;
  language?: Language;
  setLanguage?: (lang: Language) => void;
}

/**
 * MUI Filled–style input (MuiTextField + MuiFilledInput):
 * - InputWrapper > FormControl (fullWidth) > Label + InputBase (FilledInput)
 * - Label: animated, shrink on focus/value, primary when shrunk, muted when placeholder-like
 * - Filled: inputFilledBg, rounded top only, underline (border-b) → primary on focus
 */
function FloatingLabelInput({
  id,
  name,
  label,
  type,
  value,
  onChange,
  disabled,
  showPasswordToggle,
  onTogglePassword,
  showPassword,
}: {
  id: string;
  name?: string;
  label: string;
  type: 'text' | 'password';
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  showPasswordToggle?: boolean;
  onTogglePassword?: () => void;
  showPassword?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const hasValue = value.length > 0;
  const shrink = focused || hasValue;

  return (
    <div className="InputWrapper w-full">
      <div className="relative w-full">
        {/* MuiFilledInput-root: filled bg, top rounded, bottom border */}
        <div className="relative overflow-hidden rounded-t border-b-2 border-inputUnderline bg-inputFilledBg transition-colors hover:bg-inputFilledHover focus-within:border-primary">
          <input
            id={id}
            name={name ?? id}
            type={type === 'password' && showPassword ? 'text' : type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            disabled={disabled}
            placeholder=""
            autoComplete={type === 'password' ? 'current-password' : 'username'}
            className="MuiInputBase-input MuiFilledInput-input block h-14 w-full bg-transparent px-4 pb-2 pt-6 text-base text-loginText outline-none"
            aria-invalid="false"
          />
          {/* MuiInputLabel-filled: animated, shrink → small + primary */}
          <label
            htmlFor={id}
            data-shrink={shrink}
            className={`pointer-events-none absolute left-4 origin-top-left transition-all duration-200 ${
              shrink
                ? 'top-2 text-xs font-medium text-primary'
                : 'top-1/2 -translate-y-1/2 text-base text-muted'
            }`}
          >
            {label}
          </label>
          {showPasswordToggle && onTogglePassword && (
            <button
              type="button"
              onClick={onTogglePassword}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-loginText"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** Block with "New login" and "Open an Account" buttons */
function SigninActions({
  loading,
  loginButtonText,
  loggingInText,
  openAccountText,
  onOpenAccount,
}: {
  loading: boolean;
  loginButtonText: string;
  loggingInText: string;
  openAccountText: string;
  onOpenAccount: () => void;
}) {
  return (
    <div className="mt-6 flex gap-4">
      <button
        type="submit"
        disabled={loading}
        data-log-id="key:generic__action__login"
        className="SigninButton inline-flex h-12 min-h-[48px] w-full flex-1 cursor-pointer select-none items-center justify-center rounded border-2 border-transparent bg-primary px-0 py-0 text-[15px] font-medium leading-[18px] tracking-[0.02857em] text-white no-underline outline-none transition-[background-color,border-color,color,box-shadow] duration-[250ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] hover:bg-primaryHover disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? loggingInText : loginButtonText}
      </button>
      <button
        type="button"
        onClick={onOpenAccount}
        data-log-id="key:layout__signin__open_account"
        className="SignupButton inline-flex h-12 min-h-[48px] w-full flex-1 cursor-pointer select-none items-center justify-center rounded border-2 border-signupButton bg-white px-0 py-0 text-[15px] font-medium leading-[18px] tracking-[0.02857em] text-signupButton no-underline outline-none transition-[background-color,border-color,color,box-shadow] duration-[250ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] hover:bg-[#EEF1F2]"
      >
        {openAccountText}
      </button>
    </div>
  );
}

export function Login({
  onClose,
  onSuccess,
  onSwitchToRegister,
  language = 'en',
  setLanguage,
}: LoginProps) {
  const t = translations[language]?.auth || translations['en'].auth;
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [languageDropdownOpen, setLanguageDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setLanguageDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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

  const currentLang = LANG_OPTIONS.find((l) => l.code === language) ?? LANG_OPTIONS[0];
  const loginHeading = (t as { loginHeading?: string }).loginHeading ?? 'Created by professionals.\nFor professionals';
  const openAccountText = (t as { openAccount?: string }).openAccount ?? 'Open an Account';

  return (
    <main
      className="flex min-h-screen flex-col bg-[#EEF1F2] font-sans text-[#242B2D] antialiased"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-title"
    >
      {/* Header: part of page background (#EEF1F2), outside white card */}
      <header className="flex h-[72px] w-full shrink-0 items-center justify-between px-6 md:px-12">
        <button
          type="button"
          onClick={onClose}
          className="text-[14px] font-medium text-loginText opacity-80 hover:opacity-100"
          aria-label="Back to site"
        >
          ← Back
        </button>
        <div className="relative" ref={dropdownRef}>
          {setLanguage ? (
            <>
              <button
                type="button"
                onClick={() => setLanguageDropdownOpen((v) => !v)}
                className="flex items-center gap-2 text-[14px] font-medium text-[#242B2D] opacity-80 hover:opacity-100"
                aria-expanded={languageDropdownOpen}
                aria-haspopup="listbox"
                aria-label="Language"
              >
                <img src={currentLang.icon} alt="" className="size-4 rounded-full" width={16} height={16} />
                {currentLang.name}
              </button>
              {languageDropdownOpen && (
                <ul
                  className="absolute right-0 top-full z-10 mt-1 w-40 rounded border border-gray-200 bg-white py-1 shadow-lg"
                  role="listbox"
                >
                  {LANG_OPTIONS.map((opt) => (
                    <li key={opt.code} role="option" aria-selected={language === opt.code}>
                      <button
                        type="button"
                        onClick={() => {
                          setLanguage(opt.code);
                          setLanguageDropdownOpen(false);
                        }}
                        className="flex w-full items-center gap-2 px-4 py-2 text-left text-[14px] text-[#242B2D] hover:bg-gray-50"
                      >
                        <img src={opt.icon} alt="" className="size-4 rounded-full" width={16} height={16} />
                        {opt.name}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <div className="flex items-center gap-2 text-[14px] font-medium text-[#242B2D] opacity-80">
              <img src={currentLang.icon} alt="" className="size-4 rounded-full" width={16} height={16} />
              {currentLang.name}
            </div>
          )}
        </div>
      </header>

      {/* Centering wrapper: flex-1, card floats in the middle */}
      <div className="flex flex-1 flex-col items-center justify-center px-5 bg-loginBg">
        <div className='login-wrapper w-full flex items-center justify-center bg-white p-8 shadow-[0_1px_3px_rgba(0,0,0,0.1)] md:p-12 lg:p-16'>
        <section
          className="w-full max-w-[360px]"
          aria-labelledby="login-title"
        >
          <h4
            id="login-title"
            className="LoginHeading mb-10 text-center font-heading text-[24px] font-semibold leading-[32px] text-[#242B2D]"
          >
            {loginHeading.split('\n').map((line, i) => (
              <span key={i}>
                {line}
                {i < loginHeading.split('\n').length - 1 && <br />}
              </span>
            ))}
          </h4>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <FloatingLabelInput
                id="login-username"
                name="username"
                label={t.usernameOrEmail}
                type="text"
                value={username}
                onChange={setUsername}
                disabled={loading}
              />
            </div>
            <div>
              <FloatingLabelInput
                id="login-password"
                name="password"
                label={t.password}
                type="password"
                value={password}
                onChange={setPassword}
                disabled={loading}
                showPasswordToggle
                onTogglePassword={() => setShowPassword((v) => !v)}
                showPassword={showPassword}
              />
            </div>

            <SigninActions
              loading={loading}
              loginButtonText={t.loginButton}
              loggingInText={t.loggingIn}
              openAccountText={openAccountText}
              onOpenAccount={onSwitchToRegister}
            />
          </form>

          {/* Forgot password */}
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                // TODO: wire to backend forgot-password flow when ready
              }}
              className="text-[14px] font-medium text-primary hover:underline"
            >
              {(t as { forgotPassword?: string }).forgotPassword ?? 'Forgot your Password?'}
            </button>
          </div>

          {/* OAuth divider */}
          <div className="relative my-10 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <span className="relative bg-white px-4 text-[13px] uppercase tracking-wider text-[#6b7280]">
              {(t as { orLoginWith?: string }).orLoginWith ?? 'or log in with'}
            </span>
          </div>

          {/* Social buttons */}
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
        </section>
        </div>
        
      </div>

      {/* Footer */}
      <footer className="mt-auto w-full shrink-0 bg-[#f3f4f6] px-4 py-8 md:px-8">
        <div className="mx-auto max-w-[480px]">
          <p className="mb-3 text-[12px] font-medium text-[#6b7280]">For Mobile</p>
          <div className="mb-4 flex flex-wrap items-center gap-4">
            <a
              href="#"
              className="text-[12px] font-medium text-primary hover:underline"
              onClick={(e) => e.preventDefault()}
            >
              Download for Android
            </a>
            <span className="text-[12px] text-[#6b7280]">•</span>
            <span className="text-[12px] text-[#6b7280]">QR code (placeholder)</span>
          </div>
          <div className="flex items-start gap-3 text-[12px] leading-relaxed text-[#6b7280] opacity-90">
            <PrivacyLegalIcon className="mt-0.5 w-11 shrink-0 sm:w-[52px] aspect-[256/199]" />
            <p className="min-w-0 pt-0.5">
              {(t as { legalFooterNotice?: string }).legalFooterNotice ??
                'By signing in you agree to the Terms of Use and Privacy Policy. Risk disclosure.'}
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
