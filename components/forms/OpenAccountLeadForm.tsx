import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Checkbox } from '../ui/checkbox';
import {
  CONSENT_EXT_TEXT,
  FloatingField,
  FloatingPasswordField,
  SubmitArrow,
} from './leadFormShared';
import { cn } from '../ui/utils';
import {
  deriveUsernameFromEmail,
  postRegister,
  postVerifyInvitationCode,
  INVITE_CODE_MIN_LENGTH,
  INVITE_CODE_MAX_LENGTH,
  getRefFromUrl,
} from '../../utils/authPublicApi';
import { sanitizeText } from '../../utils/sanitize';
import type { Language } from '../../App';
import { translations } from '../../translations';
import { PrivacyLegalIcon } from '../PrivacyLegalIcon';

const NOTICE_TEXT = 'EXT LTD is not onboarding clients who are residents of Russia, Singapore, the US, and certain other jurisdictions as determined by our internal policies.';

const CONSENT_SUBMIT_TEXT = 'By clicking "Submit", I acknowledge that I agree to be contacted by EXT LTD via phone or email in relation to this subject. I acknowledge that my personal data will be processed in accordance with';

const INVITE_DEBOUNCE_MS = 400;

export function OpenAccountDisclaimerFooter({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'mt-auto shrink-0 border-t border-border/60 bg-background px-8 py-6',
        className,
      )}
    >
      <p className="text-xs font-light leading-relaxed text-muted-foreground">
        <strong className="font-medium">EXT LTD</strong> {NOTICE_TEXT.replace('EXT LTD ', '')}
      </p>
      <div className="mt-3 flex items-end justify-between gap-3">
        <p className="text-xs font-light leading-relaxed text-muted-foreground">
          {CONSENT_SUBMIT_TEXT}{' '}
          <a href="#" className="font-normal text-primary hover:underline">GDPR Compliance</a>
          {' '}and{' '}
          <a href="#" className="font-normal text-primary hover:underline">Cookie Declaration</a>.
        </p>
        <a href="#" className="shrink-0 text-muted-foreground transition-colors hover:text-accent focus:text-accent" aria-label="Privacy Protect">
          <PrivacyLegalIcon className="w-[60px] opacity-[0.12] sm:w-[70px] aspect-[256/199]" />
        </a>
      </div>
    </div>
  );
}

export type OpenAccountLeadFormProps = {
  idPrefix: string;
  selectContentZClass?: string;
  className?: string;
  afterSubmit?: ReactNode;
  /** Для toast и сообщений (по умолчанию en) */
  language?: Language;
  /** После успешной регистрации — обновить сессию в App и перейти на терминал */
  onRegisterSuccess?: (token: string, user: unknown) => void;
};

export function OpenAccountLeadForm({
  idPrefix,
  selectContentZClass,
  className,
  afterSubmit,
  language = 'en',
  onRegisterSuccess,
}: OpenAccountLeadFormProps) {
  const t = translations[language]?.auth ?? translations['en'].auth;
  const [invitationCode, setInvitationCode] = useState(getRefFromUrl);
  const [isCodeValid, setIsCodeValid] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [codeError, setCodeError] = useState('');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [consent, setConsent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);

  const emailError = emailTouched
    ? !email.trim()
      ? 'Required'
      : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      ? t.registerInvalidEmail
      : ''
    : '';
  const passwordLenError =
    passwordTouched && password.length > 0 && password.length < 6 ? t.passwordTooShort : '';
  const confirmError =
    confirmPassword.length > 0 && password !== confirmPassword ? t.passwordsDontMatch : '';

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const verifySeqRef = useRef(0);

  const runVerify = useCallback(async (raw: string) => {
    const code = raw.trim();
    if (!code || code.length < INVITE_CODE_MIN_LENGTH) {
      setIsVerifying(false);
      return;
    }
    const seq = ++verifySeqRef.current;
    setIsVerifying(true);
    setCodeError('');
    try {
      const result = await postVerifyInvitationCode(code);
      if (seq !== verifySeqRef.current) return;
      if (result.valid) {
        setIsCodeValid(true);
        setCodeError('');
      } else {
        setIsCodeValid(false);
        setCodeError(result.message || 'Invalid invitation code');
      }
    } finally {
      if (seq === verifySeqRef.current) {
        setIsVerifying(false);
      }
    }
  }, []);

  const clearDebounce = () => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
  };

  const scheduleVerify = (raw: string) => {
    clearDebounce();
    const code = raw.trim();
    if (!code || code.length < INVITE_CODE_MIN_LENGTH) {
      return;
    }
    debounceRef.current = setTimeout(() => {
      debounceRef.current = null;
      void runVerify(code);
    }, INVITE_DEBOUNCE_MS);
  };

  const flushVerifyOnBlur = (currentValue: string) => {
    if (isCodeValid) return;
    clearDebounce();
    const code = currentValue.trim();
    if (!code) {
      setCodeError('');
      setIsCodeValid(false);
      return;
    }
    if (code.length < INVITE_CODE_MIN_LENGTH) {
      return;
    }
    void runVerify(code);
  };

  useEffect(() => {
    return () => clearDebounce();
  }, []);

  // Auto-verify invitation code from URL on mount
  useEffect(() => {
    const ref = getRefFromUrl();
    if (ref && ref.length >= INVITE_CODE_MIN_LENGTH) {
      void runVerify(ref);
    }
  }, [runVerify]);

  const onInvitationChange = (value: string) => {
    setInvitationCode(value);
    setIsCodeValid(false);
    const trimmed = value.trim();
    if (trimmed.length < INVITE_CODE_MIN_LENGTH) {
      setCodeError('');
      clearDebounce();
      return;
    }
    setCodeError('');
    scheduleVerify(value);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setEmailTouched(true);
    setPasswordTouched(true);

    const errToast = (msg: string) =>
      toast.error(msg, {
        description: t.registerToastErrorHelp,
        duration: 7000,
      });

    if (password !== confirmPassword) {
      errToast(t.passwordsDontMatch);
      return;
    }

    if (password.length < 6) {
      errToast(t.passwordTooShort);
      return;
    }

    if (!isCodeValid) {
      errToast(t.enterValidCode);
      return;
    }
    const username = deriveUsernameFromEmail(email);
    if (!username) {
      errToast(t.registerInvalidEmail);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await postRegister({
        username,
        email: sanitizeText(email),
        password,
        invitation_code: sanitizeText(invitationCode),
      });

      if (result.ok) {
        localStorage.setItem('auth_token', result.access_token);
        localStorage.setItem('user', JSON.stringify(result.user));
        console.log('Form submitted:', {
          form: 'open-account',
          email: sanitizeText(email),
          invitation_code: sanitizeText(invitationCode),
          registration: 'success',
        });
        toast.success(t.registerSuccess, { duration: 5000 });
        onRegisterSuccess?.(result.access_token, result.user);
      } else {
        console.log('Form submitted:', {
          form: 'open-account',
          registration: 'error',
          message: result.message,
        });
        toast.error(result.message?.trim() || t.registerError, {
          description: t.registerToastErrorHelp,
          duration: 7000,
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t.registerError;
      toast.error(msg, {
        description: t.registerToastErrorHelp,
        duration: 7000,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const passwordOk =
    password.length >= 6 &&
    password === confirmPassword;

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const submitDisabled =
    !isCodeValid ||
    isVerifying ||
    isSubmitting ||
    !consent ||
    !passwordOk ||
    !emailOk;

  if (import.meta.env.DEV) {
    // eslint-disable-next-line no-console
    console.debug('[OpenAccountForm] submitDisabled:', {
      isCodeValid, isVerifying, isSubmitting, consent, passwordOk, emailOk, submitDisabled,
    });
  }

  const appearance = 'fintech' as const;

  return (
    <div className={cn('flex flex-col', className)}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="relative w-full">
          <FloatingField
            id={`${idPrefix}-invite`}
            label="Invitation Code*"
            value={invitationCode}
            onChange={(e) => onInvitationChange(e.target.value)}
            onBlur={(e) => flushVerifyOnBlur(e.currentTarget.value)}
            readOnly={isCodeValid}
            required
            maxLength={INVITE_CODE_MAX_LENGTH}
            autoComplete="off"
            aria-invalid={Boolean(codeError) && !isCodeValid}
            invalid={Boolean(codeError) && !isCodeValid}
            appearance={appearance}
            endAdornment={
              isVerifying ? (
                <Loader2 className="size-5 animate-spin text-muted-foreground" />
              ) : isCodeValid ? (
                <Check className="size-5 text-green-600 dark:text-green-500" strokeWidth={2.5} />
              ) : null
            }
          />
          {isVerifying && (
            <p className="mt-1 text-xs text-muted-foreground">Verifying code…</p>
          )}
          {!isVerifying && isCodeValid && (
            <p className="mt-1 text-xs font-medium text-green-600 dark:text-primary-active">Code valid</p>
          )}
          {!isVerifying && codeError && !isCodeValid && invitationCode.trim().length >= INVITE_CODE_MIN_LENGTH && (
            <p className="mt-1 text-xs text-destructive" role="alert">
              {codeError}
            </p>
          )}
        </div>

        <div>
          <FloatingField
            id={`${idPrefix}-email`}
            label="Email*"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => setEmailTouched(true)}
            autoComplete="email"
            required
            invalid={!!emailError}
            appearance={appearance}
          />
          {emailError && (
            <p className="mt-1 text-xs text-destructive" role="alert">{emailError}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-1">
            <FloatingPasswordField
              id={`${idPrefix}-password`}
              label={`${t.password} *`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => setPasswordTouched(true)}
              required
              minLength={6}
              maxLength={72}
              autoComplete="new-password"
              invalid={!!passwordLenError}
              appearance={appearance}
            />
            {passwordLenError && (
              <p className="text-xs text-destructive" role="alert">{passwordLenError}</p>
            )}
          </div>
          <div className="space-y-1">
            <FloatingPasswordField
              id={`${idPrefix}-confirm-password`}
              label={`${t.confirmPassword} *`}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
              maxLength={72}
              autoComplete="new-password"
              invalid={!!confirmError}
              appearance={appearance}
            />
            {confirmError && (
              <p className="text-xs text-destructive" role="alert">{confirmError}</p>
            )}
          </div>
        </div>

        <div className="mt-4 flex items-start gap-3">
          <Checkbox
            id={`${idPrefix}-consent`}
            checked={consent}
            onCheckedChange={(v) => setConsent(v === true)}
            className="mt-0.5 size-5 rounded border-border"
            aria-required
          />
          <label
            htmlFor={`${idPrefix}-consent`}
            className="cursor-pointer text-left text-sm leading-snug text-muted-foreground"
          >
            {CONSENT_EXT_TEXT}
          </label>
        </div>

        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
          <button
            type="submit"
            disabled={submitDisabled}
            className="group flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-md bg-primary text-[15px] font-medium text-primary-foreground transition-colors hover:bg-primary-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 sm:w-[140px]"
          >
            <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">
              {isSubmitting ? 'Submitting…' : 'Submit'}
            </span>
            {!isSubmitting ? <SubmitArrow /> : null}
          </button>
          {afterSubmit ? <div className="text-sm text-muted-foreground sm:flex-1">{afterSubmit}</div> : null}
        </div>
      </form>
    </div>
  );
}
