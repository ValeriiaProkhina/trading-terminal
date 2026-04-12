import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { translations } from '../../translations';
import type { Language } from '../../App';
import { LoginFilledInput, LoginFilledPasswordField } from '../forms/LoginFilledField';
import { postResetPassword } from '../../utils/authPublicApi';

type Props = {
  language?: Language;
  appearance?: 'mui' | 'fintech';
  /** Email shown as read-only context (passed from ForgotStep success) */
  email: string;
  onSuccess: () => void;
  onBack: () => void;
};

export function ResetStep({ language = 'en', appearance = 'mui', email, onSuccess, onBack }: Props) {
  const t = translations[language]?.auth || translations['en'].auth;
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [touched, setTouched] = useState({ code: false, password: false, confirm: false });

  const codeError = (submitAttempted || touched.code) && !code.trim() ? t.required : '';

  const passwordError =
    (submitAttempted || touched.password) && !password
      ? t.required
      : password.length > 0 && password.length < 6
        ? t.passwordTooShort
        : password.length > 72
          ? t.passwordTooLong
          : '';

  const confirmError =
    (submitAttempted || touched.confirm) && !confirmPassword
      ? t.required
      : (submitAttempted || touched.confirm) && confirmPassword !== password
        ? t.passwordsDontMatch
        : '';

  const isValid =
    code.trim().length > 0 &&
    password.length >= 6 &&
    password.length <= 72 &&
    confirmPassword === password;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);
    if (!isValid) return;
    setError('');
    setLoading(true);
    try {
      const result = await postResetPassword(email, code.trim(), password);
      if (result.ok) {
        toast.success(t.passwordReset);
        onSuccess();
      } else {
        setError(result.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="font-sans text-[#242B2D] antialiased">
      <h4 className="mb-3 text-[20px] font-semibold leading-snug text-[#242B2D]">
        {t.resetPasswordButton}
      </h4>

      {/* Inline hint with sent email */}
      <div className="mb-6 rounded-md bg-primary/[0.07] px-3 py-2.5 text-sm text-primary">
        {t.resetCodeSentHint}
        {email && <span className="mt-0.5 block font-medium text-[#242B2D]">{email}</span>}
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <LoginFilledInput
            id="reset-code"
            name="code"
            label={t.codeLabel}
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onBlur={() => setTouched((prev) => ({ ...prev, code: true }))}
            disabled={loading}
            autoComplete="one-time-code"
            invalid={!!codeError}
            appearance={appearance}
          />
          {codeError && (
            <p className="mt-1 text-xs text-destructive" role="alert">
              {codeError}
            </p>
          )}
        </div>

        <div>
          <LoginFilledPasswordField
            id="reset-password"
            name="password"
            label={t.newPassword}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
            disabled={loading}
            autoComplete="new-password"
            invalid={!!passwordError}
            showPassword={showPassword}
            onTogglePassword={() => setShowPassword((v) => !v)}
            appearance={appearance}
          />
          {passwordError && (
            <p className="mt-1 text-xs text-destructive" role="alert">
              {passwordError}
            </p>
          )}
        </div>

        <div>
          <LoginFilledPasswordField
            id="reset-confirm-password"
            name="confirmPassword"
            label={t.confirmNewPassword}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            onBlur={() => setTouched((prev) => ({ ...prev, confirm: true }))}
            disabled={loading}
            autoComplete="new-password"
            invalid={!!confirmError}
            showPassword={showConfirm}
            onTogglePassword={() => setShowConfirm((v) => !v)}
            appearance={appearance}
          />
          {confirmError && (
            <p className="mt-1 text-xs text-destructive" role="alert">
              {confirmError}
            </p>
          )}
        </div>

        {error && (
          <p className="rounded bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-12 min-h-[48px] w-full cursor-pointer select-none items-center justify-center rounded border-2 border-transparent bg-primary px-0 py-0 text-[15px] font-medium leading-[18px] tracking-[0.02857em] text-white no-underline outline-none transition-[background-color,border-color,color,box-shadow] duration-[250ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] hover:bg-primaryHover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? t.resetting : t.resetPasswordButton}
        </button>
      </form>

      <div className="mt-6 text-center">
        <button
          type="button"
          onClick={onBack}
          className="text-sm font-medium text-primary underline-offset-2 hover:underline"
        >
          ← {t.backToLogin}
        </button>
      </div>
    </div>
  );
}
