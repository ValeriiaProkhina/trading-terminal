import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { translations } from '../../translations';
import type { Language } from '../../App';
import { LoginFilledInput } from '../forms/LoginFilledField';
import { postForgotPassword } from '../../utils/authPublicApi';

type Props = {
  language?: Language;
  appearance?: 'mui' | 'fintech';
  onSuccess: (email: string) => void;
  onBack: () => void;
};

export function ForgotStep({ language = 'en', appearance = 'mui', onSuccess, onBack }: Props) {
  const t = translations[language]?.auth || translations['en'].auth;
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [touched, setTouched] = useState(false);

  const isValidEmail =
    email.includes('@') &&
    email.includes('.') &&
    !email.includes(' ') &&
    email.trim().length > 0;

  const emailError = touched && !isValidEmail
    ? !email.trim() ? t.required : (t as { invalidEmail?: string }).invalidEmail ?? t.registerInvalidEmail
    : '';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!isValidEmail) return;
    setError('');
    setLoading(true);
    try {
      const result = await postForgotPassword(email.trim());
      if (result.ok) {
        toast.success(t.resetCodeSentHint);
        onSuccess(email.trim());
      } else {
        setError(result.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="font-sans text-[#242B2D] antialiased">
      <h4 className="mb-6 text-[20px] font-semibold leading-snug text-[#242B2D]">
        {t.forgotPassword}
      </h4>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <LoginFilledInput
            id="forgot-email"
            name="email"
            label={t.email}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => setTouched(true)}
            disabled={loading}
            autoComplete="email"
            invalid={!!emailError}
            appearance={appearance}
          />
          {emailError && (
            <p className="mt-1 text-xs text-destructive" role="alert">
              {emailError}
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
          {loading ? t.sending : t.sendResetCode}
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
