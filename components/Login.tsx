import { useState, useRef, useEffect } from 'react';
import { translations } from '../translations';
import { Language } from '../App';
import { PrivacyLegalIcon } from './PrivacyLegalIcon';
import { AuthFlowContainer, type AuthStep } from './auth/AuthFlowContainer';

const LANG_OPTIONS: { code: Language; name: string; icon: string }[] = [
  { code: 'en', name: 'English', icon: '/icons/en.svg' },
  { code: 'ru', name: 'Русский', icon: '/icons/ru.svg' },
  { code: 'es', name: 'Español', icon: '/icons/es.svg' },
  { code: 'pl', name: 'Polski', icon: '/icons/pl.svg' },
];

interface LoginProps {
  onClose: () => void;
  onSuccess: (token: string, user: unknown) => void;
  onSwitchToRegister: () => void;
  language?: Language;
  setLanguage?: (lang: Language) => void;
}

export function Login({
  onClose,
  onSuccess,
  onSwitchToRegister,
  language = 'en',
  setLanguage,
}: LoginProps) {
  const t = translations[language]?.auth || translations['en'].auth;
  const [authStep, setAuthStep] = useState<AuthStep>('login');
  const isLoginStep = authStep === 'login';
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

  const currentLang = LANG_OPTIONS.find((l) => l.code === language) ?? LANG_OPTIONS[0];
  const loginHeading =
    (t as { loginHeading?: string }).loginHeading ?? 'Created by professionals.\nFor professionals';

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
        <div className="login-wrapper w-full flex items-center justify-center bg-white p-8 shadow-[0_1px_3px_rgba(0,0,0,0.1)] md:p-12 lg:p-16">
          <section className="w-full max-w-[360px]" aria-labelledby="login-title">
            {isLoginStep && (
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
            )}

            <AuthFlowContainer
              onSuccess={onSuccess}
              onClose={onClose}
              onSwitchToRegister={onSwitchToRegister}
              language={language}
              variant="page"
              onStepChange={setAuthStep}
            />

            {isLoginStep && (
              <>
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
              </>
            )}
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
