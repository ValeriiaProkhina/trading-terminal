import { Star } from 'lucide-react';
import { toast } from 'sonner';
import { getServerUrl } from '../../config';
import type { TradingTranslations } from '../../translations';

interface FavoriteStarButtonProps {
  symbol: string;
  isFavorite: boolean;
  /** Глобальний guard — поки true кнопка не реагує (isUpdatingFavorite з батька) */
  disabled: boolean;
  setFavoriteInstruments: React.Dispatch<React.SetStateAction<Set<string>>>;
  setIsUpdatingFavorite: React.Dispatch<React.SetStateAction<boolean>>;
  t: TradingTranslations;

  /**
   * Додаткові класи, що передуватимуть базовому `tt-watchlist-star-btn`.
   * Desktop watchlist: "star-button star-wrapper"
   * Mobile watchlist:  "star-button"
   * Header:            не передається
   */
  extraButtonClass?: string;

  /**
   * Додає клас `star-icon` до <Star> SVG.
   * Потрібен лише для desktop watchlist, де батьківський onClick
   * перевіряє `target.closest('.star-icon')` щоб не вибирати рядок.
   */
  withStarIconClass?: boolean;

  /**
   * Додає onMouseDown з stopPropagation + preventDefault.
   * Потрібен для desktop watchlist, щоб drag/mousedown не
   * ініціювали вибір рядка.
   */
  withMouseDownGuard?: boolean;

  /**
   * Додає style={{ pointerEvents: 'auto' }} на кнопку.
   * Потрібен для desktop watchlist де батько може мати overflow-hidden.
   */
  withPointerEventsAuto?: boolean;

  /** Синхронізація favoriteSymbolsListRef у батька після успішного toggle (без зміни API). */
  onFavoriteSymbolsListSynced?: (action: 'add' | 'remove', symbol: string) => void;
}

export function FavoriteStarButton({
  symbol,
  isFavorite,
  disabled,
  setFavoriteInstruments,
  setIsUpdatingFavorite,
  t,
  extraButtonClass = '',
  withStarIconClass = false,
  withMouseDownGuard = false,
  withPointerEventsAuto = false,
  onFavoriteSymbolsListSynced,
}: FavoriteStarButtonProps) {
  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();

    if (disabled) return;

    const serverUrl = getServerUrl();
    const token = localStorage.getItem('auth_token');

    // Перевірка токена ДО setIsUpdatingFavorite — інакше при ранньому return
    // guard залишається true і блокує кнопки до перезавантаження сторінки.
    if (!token) {
      toast.error(t.authRequired || 'Authorization required');
      return;
    }

    setIsUpdatingFavorite(true);
    try {
      if (isFavorite) {
        const response = await fetch(
          `${serverUrl}/api/favorites/${encodeURIComponent(symbol)}`,
          {
            method: 'DELETE',
            headers: {
              Accept: 'application/json',
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.ok) {
          setFavoriteInstruments(prev => {
            const normalized = symbol.replace('/', '');
            const next = new Set(prev);
            next.delete(symbol);
            next.delete(normalized);
            return next;
          });
          onFavoriteSymbolsListSynced?.('remove', symbol);
          toast.success(t.removedFromFavorites || 'Removed from favorites');
        } else {
          const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
          if (import.meta.env.DEV) console.error('Delete favorite error:', errorData);
          toast.error(errorData.error || (t.favoriteError || 'Favorites error'));
        }
      } else {
        const response = await fetch(`${serverUrl}/api/favorites`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ instrument_symbol: symbol }),
        });

        if (response.ok) {
          setFavoriteInstruments((prev) => new Set(prev).add(symbol));
          onFavoriteSymbolsListSynced?.('add', symbol);
          toast.success(t.addedToFavorites || 'Added to favorites');
        } else {
          const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
          if (import.meta.env.DEV) console.error('Add favorite error:', errorData);
          toast.error(errorData.error || (t.favoriteError || 'Favorites error'));
        }
      }
    } catch (error) {
      if (import.meta.env.DEV) console.error('Error toggling favorite:', error);
      toast.error(t.favoriteError || 'Favorites error');
    } finally {
      setIsUpdatingFavorite(false);
    }
  };

  return (
    <button
      type="button"
      className={`tt-watchlist-star-btn${extraButtonClass ? ` ${extraButtonClass}` : ''}`}
      onClick={handleClick}
      onMouseDown={
        withMouseDownGuard
          ? (e) => { e.stopPropagation(); e.preventDefault(); }
          : undefined
      }
      title={
        isFavorite
          ? (t.removeFromFavorites || 'Remove from favorites')
          : (t.addToFavorites || 'Add to favorites')
      }
      style={withPointerEventsAuto ? { pointerEvents: 'auto' } : undefined}
    >
      <Star
  className={[
    'tt-watchlist-star-icon',
    withStarIconClass ? 'star-icon' : '',
    isFavorite
  ? 'text-amber-300 fill-amber-300 dark:text-amber-300/90'
    : 'text-gray-400 dark:text-gray-400 dark:opacity-50',
  ]
    .filter(Boolean)
    .join(' ')}
/>
    </button>
  );
}
