import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { toast } from 'sonner';
import { getServerUrl } from '../config';
import { getApiErrorMessage } from '../utils/parseApiError';
import { sanitizeText } from '../utils/sanitize';
import { translations } from '../translations';
import { Language } from '../App';

interface RegisterProps {
  onClose: () => void;
  onSuccess: (token: string, user: any) => void;
  onSwitchToLogin: () => void;
  language?: Language;
}

function getRefFromUrl(): string {
  if (typeof window === 'undefined') return '';
  const q = new URLSearchParams(window.location.search);
  return (q.get('ref') || '').trim().slice(0, 6);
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
    if (ref && ref.length >= 4) {
      setInvitationCode(ref);
      verifyCodeWith(ref);
    }
  }, []);

  async function verifyCodeWith(code: string) {
    if (!code || code.length < 4) return;
    setVerifyingCode(true);
    setError('');
    try {
      const serverUrl = getServerUrl();
      const response = await fetch(`${serverUrl}/api/auth/verify-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invitation_code: code })
      });
      const data = await response.json();
      if (response.ok && data.valid) {
        setCodeValid(true);
        setInviterInfo(data.inviter);
      } else {
        setCodeValid(false);
        setInviterInfo(null);
        setError(getApiErrorMessage(data, t.invalidInviteCode));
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

    if (password !== confirmPassword) {
      toast.error(t.passwordsDontMatch);
      return;
    }

    if (!codeValid) {
      toast.error(t.enterValidCode);
      return;
    }

    if (password.length > 72) {
      toast.error(t.passwordTooLong);
      return;
    }

    setLoading(true);

    try {
      const serverUrl = getServerUrl();
      const siteId = typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_SITE_ID;
      const body: Record<string, unknown> = {
        username: sanitizeText(username),
        email: sanitizeText(email),
        password,
        invitation_code: sanitizeText(invitationCode)
      };
      if (siteId !== undefined && siteId !== '' && siteId != null) {
        const id = parseInt(String(siteId), 10);
        if (!Number.isNaN(id)) body.site_id = id;
      }
      const response = await fetch(`${serverUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok && data.success) {
        localStorage.setItem('auth_token', data.access_token);
        localStorage.setItem('user', JSON.stringify(data.user));
        onSuccess(data.access_token, data.user);
        onClose();
      } else {
        toast.error(getApiErrorMessage(data, t.registerError));
      }
    } catch (err: any) {
      toast.error(err.message || t.connectionError);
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
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {t.inviteCode} *
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={invitationCode}
                onChange={(e) => {
                  setInvitationCode(e.target.value);
                  setCodeValid(null);
                  setInviterInfo(null);
                }}
                onBlur={verifyCode}
                required
                maxLength={6}
                autoComplete="off"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder={t.inviteCodePlaceholder}
              />
            </div>
            {verifyingCode && (
              <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">{t.checkingCode}</div>
            )}
            {codeValid === true && (
              <div className="text-sm text-green-600 dark:text-green-400 mt-1">
                {t.codeValid}
              </div>
            )}
            {codeValid === false && (
              <div className="text-sm text-red-600 dark:text-red-400 mt-1">
                {t.codeInvalid}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {t.username} *
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {t.email} *
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {t.password} *
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              maxLength={72}
              autoComplete="new-password"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              title={t.maxCharsTitle}
            />
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{t.maxChars}</div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {t.confirmPassword} *
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              maxLength={72}
              autoComplete="new-password"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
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
      </div>
    </div>
  );
}
