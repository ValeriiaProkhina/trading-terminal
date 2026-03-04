import { useState } from 'react';
import { X } from 'lucide-react';
import { toast } from 'sonner';
import { getServerUrl } from '../config';
import { sanitizeText } from '../utils/sanitize';
import { translations } from '../translations';
import { Language } from '../App';

interface LoginProps {
  onClose: () => void;
  onSuccess: (token: string, user: any) => void;
  onSwitchToRegister: () => void;
  language?: Language;
}

export function Login({ onClose, onSuccess, onSwitchToRegister, language = 'en' }: LoginProps) {
  const t = translations[language]?.auth || translations['en'].auth;
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const serverUrl = getServerUrl();
      const response = await fetch(`${serverUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: sanitizeText(username), password })
      });

      if (!response.ok) {
        try {
          const data = await response.json();
          toast.error(data.error || data.detail || t.loginError);
        } catch {
          toast.error(response.status >= 500 ? t.serverUnavailable : t.loginError);
        }
        return;
      }

      const data = await response.json();

      if (data.access_token) {
        localStorage.setItem('auth_token', data.access_token);
        localStorage.setItem('user', JSON.stringify(data.user));
        onSuccess(data.access_token, data.user);
        onClose();
      } else {
        toast.error(data.error || t.loginError);
      }
    } catch (err: any) {
      toast.error(t.connectionError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" role="dialog" aria-modal="true" aria-labelledby="login-title">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h2 id="login-title" className="text-2xl font-bold text-gray-900 dark:text-white">{t.loginTitle}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200" aria-label="Close">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {t.usernameOrEmail}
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
              {t.password}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? t.loggingIn : t.loginButton}
          </button>
        </form>

        <div className="mt-4 text-center">
          <button
            onClick={onSwitchToRegister}
            className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-sm"
          >
            {t.noAccount}
          </button>
        </div>
      </div>
    </div>
  );
}
