import { useEffect } from 'react';
import { useTradingContext } from '../../contexts/TradingContext';
import { authFetch } from '../../utils/authFetch';

export const useBalance = () => {
  const { 
    setBalance, 
    setLoadingBalance, 
    setCreditAmount, 
    setCreditBalance,
    setCreditAccount,
    setFreeMargin,
    setMargin,
    setUsedCredit,
    setNetPL,
    setNetPLPct,
    setTotalClosedPL,
    setCreditEnabled,
    setLeverageEnabled,
    setDisabledMarkets
  } = useTradingContext();

  useEffect(() => {
    const loadBalance = async () => {
      try {
        setLoadingBalance(true);

        const response = await authFetch('/api/auth/me');
        if (!response) {
          if (import.meta.env.DEV) console.warn('⚠️ No token found, skipping balance load');
          setBalance(null);
          return;
        }

        if (!response.ok) {
          if (response.status === 401) {
            console.error('❌ Unauthorized - token may be invalid or expired');
            localStorage.removeItem('auth_token');
            localStorage.removeItem('user');
            setBalance(null);
            return;
          }
          throw new Error(`Failed to load balance: ${response.statusText}`);
        }

        const data = await response.json();
        
        let balanceValue = 0;
        if (data.balance !== null && data.balance !== undefined) {
          const parsed = parseFloat(String(data.balance));
          if (!isNaN(parsed)) {
            balanceValue = parsed;
          }
        }
        setBalance(balanceValue);
        
        // Загружаем кредитную информацию
        let creditAmountValue = 0;
        if (data.credit_amount !== null && data.credit_amount !== undefined) {
          const parsed = parseFloat(String(data.credit_amount));
          if (!isNaN(parsed)) {
            creditAmountValue = parsed;
          }
        }
        setCreditAmount(creditAmountValue);
        
        let creditBalanceValue = 0;
        if (data.credit_balance !== null && data.credit_balance !== undefined) {
          const parsed = parseFloat(String(data.credit_balance));
          if (!isNaN(parsed)) {
            creditBalanceValue = parsed;
          }
        }
        setCreditBalance(creditBalanceValue);
        
        // Загружаем рассчитанные значения с бекенда
        if (data.free_margin !== null && data.free_margin !== undefined) {
          const parsed = parseFloat(String(data.free_margin));
          if (!isNaN(parsed)) {
            setFreeMargin(parsed);
          }
        }
        
        if (data.margin !== null && data.margin !== undefined) {
          const parsed = parseFloat(String(data.margin));
          if (!isNaN(parsed)) {
            setMargin(parsed);
          }
        }
        
        const usedCreditRaw = data.used_credit ?? data.credit_used;
        if (usedCreditRaw !== null && usedCreditRaw !== undefined) {
          const parsed = parseFloat(String(usedCreditRaw));
          if (!isNaN(parsed)) {
            setUsedCredit(parsed);
          }
        }
        
        // Кредитный счёт — только с бэкенда (без расчёта на фронте)
        if (data.credit_account !== null && data.credit_account !== undefined) {
          const parsed = parseFloat(String(data.credit_account));
          if (!isNaN(parsed)) {
            setCreditAccount(parsed);
          } else {
            setCreditAccount(null);
          }
        } else {
          setCreditAccount(null);
        }

        if (data.net_pl !== null && data.net_pl !== undefined) {
          const parsed = parseFloat(String(data.net_pl));
          if (!isNaN(parsed)) {
            setNetPL(parsed);
          }
        }
        if (data.net_pl_pct !== null && data.net_pl_pct !== undefined) {
          const parsed = parseFloat(String(data.net_pl_pct));
          setNetPLPct(!isNaN(parsed) ? parsed : null);
        } else {
          setNetPLPct(null);
        }
        if (data.total_closed_pl !== null && data.total_closed_pl !== undefined) {
          const parsed = parseFloat(String(data.total_closed_pl));
          setTotalClosedPL(!isNaN(parsed) ? parsed : null);
        } else {
          setTotalClosedPL(null);
        }
        setCreditEnabled(!!data.credit_enabled);
        setLeverageEnabled(!!data.leverage_enabled);
        setDisabledMarkets(Array.isArray(data.disabled_markets) ? data.disabled_markets : []);
      } catch (error: any) {
        console.error('❌ Error loading balance:', error);
        setBalance(null);
        setCreditAmount(null);
        setCreditBalance(null);
        setCreditAccount(null);
        setFreeMargin(null);
        setMargin(null);
        setUsedCredit(null);
      } finally {
        setLoadingBalance(false);
      }
    };

    // Load balance on mount — subsequent updates come via WS (me_update)
    loadBalance();
  }, [setBalance, setLoadingBalance, setCreditAmount, setCreditBalance, setCreditAccount, setFreeMargin, setMargin, setUsedCredit, setNetPL, setNetPLPct, setTotalClosedPL, setCreditEnabled, setLeverageEnabled, setDisabledMarkets]);
};
