import { useCallback, useState } from 'react';

const STORAGE_KEY = 'tt_mobile_balance_privacy_hidden';

/** Cross-screen “hide balances” for mobile home & asset summary cards (persisted). */
export function useMobileBalancePrivacy() {
  const [hidden, setHidden] = useState(() => {
    try {
      return typeof localStorage !== 'undefined' && localStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });

  const toggleHidden = useCallback(() => {
    setHidden((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
      } catch {
        /* ignore quota / private mode */
      }
      return next;
    });
  }, []);

  return { hidden, toggleHidden };
}
