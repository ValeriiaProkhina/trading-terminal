import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { toast } from 'sonner';
import {
  postRegister,
  postVerifyInvitationCode,
  INVITE_CODE_MIN_LENGTH,
  INVITE_CODE_MAX_LENGTH,
} from '../utils/authPublicApi';
import { sanitizeText } from '../utils/sanitize';
import { LoginFilledInput } from './forms/LoginFilledField';
import { translations } from '../translations';
import { Language } from '../App';
import { PrivacyLegalIcon } from './PrivacyLegalIcon';

interface RegisterProps {
  onClose: () => void;
  onSuccess: (token: string, user: any) => void;
  onSwitchToLogin: () => void;
  language?: Language;
}

function getRefFromUrl(): string {
  if (typeof window === 'undefined') return '';
  const q = new URLSearchParams(window.location.search);
  return (q.get('ref') || '').trim().slice(0, INVITE_CODE_MAX_LENGTH);
}

export function Register({ onClose, onSuccess, onSwitchToLogin, language = 'en' }: RegisterProps) {
  const t = translations[language]?.auth || translations['en'].auth;
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [invitationCode, setInvitationCode] = useState(getRefFromUrl);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [verifyingCode, setVerifyingCode] = useState(false);
  const [codeValid, setCodeValid] = useState<boolean | null>(null);
  const [inviterInfo, setInviterInfo] = useState<any>(null);

  useEffect(() => {
    const ref = getRefFromUrl();
    if (ref && ref.length >= INVITE_CODE_MIN_LENGTH) {
      setInvitationCode(ref);
      verifyCodeWith(ref);
    }
  }, []);

  async function verifyCodeWith(code: string) {
    if (!code || code.length < INVITE_CODE_MIN_LENGTH) return;
    setVerifyingCode(true);
    setError('');
    try {
      const result = await postVerifyInvitationCode(code);
      if (result.valid) {
        setCodeValid(true);
        setInviterInfo(result.inviter);
      } else {
        setCodeValid(false);
        setInviterInfo(null);
        setError(result.message || t.invalidInviteCode);
      }
    } catch (err: any) {
      setCodeValid(false);
      setInviterInfo(null);
      setError(err.message || t.codeCheckError);
    } finally {
      setVerifyingCode(false);
    }
  }

  const verifyCode = async () => {
    if (!invitationCode) {
      setCodeValid(null);
      setError('');
      return;
    }
    await verifyCodeWith(invitationCode);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const errToast = (msg: string) =>
      toast.error(msg, {
        description: t.registerToastErrorHelp,
        duration: 7000,
      });

    if (password !== confirmPassword) {
      errToast(t.passwordsDontMatch);
      return;
    }

    if (!codeValid) {
      errToast(t.enterValidCode);
      return;
    }

    if (password.length > 72) {
      errToast(t.passwordTooLong);
      return;
    }

    setLoading(true);

    try {
      const result = await postRegister({
        username: sanitizeText(username),
        email: sanitizeText(email),
        password,
        invitation_code: sanitizeText(invitationCode),
      });

      if (result.ok) {
        localStorage.setItem('auth_token', result.access_token);
        localStorage.setItem('user', JSON.stringify(result.user));
        toast.success(t.registerSuccess, { duration: 5000 });
        onSuccess(result.access_token, result.user);
        onClose();
      } else {
        toast.error(result.message?.trim() || t.registerError, {
          description: t.registerToastErrorHelp,
          duration: 7000,
        });
      }
    } catch (err: any) {
      toast.error(err.message || t.connectionError, {
        description: t.registerToastErrorHelp,
        duration: 7000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" role="dialog" aria-modal="true" aria-labelledby="register-title">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 id="register-title" className="text-2xl font-bold text-gray-900 dark:text-white">{t.registerTitle}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200" aria-label="Close">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <LoginFilledInput
              id="register-invite-code"
              name="invitation_code"
              label={`${t.inviteCode} *`}
              type="text"
              value={invitationCode}
              onChange={(e) => {
                setInvitationCode(e.target.value);
                setCodeValid(null);
                setInviterInfo(null);
              }}
              onBlur={verifyCode}
              required
              maxLength={INVITE_CODE_MAX_LENGTH}
              autoComplete="off"
              invalid={codeValid === false}
            />
            {verifyingCode && (
              <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">{t.checkingCode}</div>
            )}
            {codeValid === true && (
              <div className="mt-1 text-sm text-green-600 dark:text-green-400">{t.codeValid}</div>
            )}
            {codeValid === false && (
              <div className="mt-1 text-sm text-red-600 dark:text-red-400">{error || t.codeInvalid}</div>
            )}
          </div>

          <div>
            <LoginFilledInput
              id="register-username"
              name="username"
              label={`${t.username} *`}
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
            />
          </div>

          <div>
            <LoginFilledInput
              id="register-email"
              name="email"
              label={`${t.email} *`}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div>
            <LoginFilledInput
              id="register-password"
              name="password"
              label={`${t.password} *`}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              maxLength={72}
              autoComplete="new-password"
              title={t.maxCharsTitle}
            />
            <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">{t.maxChars}</div>
          </div>

          <div>
            <LoginFilledInput
              id="register-confirm-password"
              name="confirm_password"
              label={`${t.confirmPassword} *`}
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              maxLength={72}
              autoComplete="new-password"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !codeValid}
            className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? t.registering : t.registerButton}
          </button>
        </form>

        <div className="mt-4 text-center">
          <button
            onClick={onSwitchToLogin}
            className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-sm"
          >
            {t.hasAccount}
          </button>
        </div>

        <div className="mt-6 border-t border-gray-200 pt-6 dark:border-gray-600">
          <div className="flex items-start gap-3 text-[12px] leading-relaxed text-gray-600 opacity-90 dark:text-gray-400">
            <PrivacyLegalIcon className="mt-0.5 w-11 shrink-0 sm:w-[52px] aspect-[256/199]" />
            <p className="min-w-0 pt-0.5">
              {(t as { legalFooterNotice?: string }).legalFooterNotice ??
                'By signing in you agree to the Terms of Use and Privacy Policy. Risk disclosure.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
