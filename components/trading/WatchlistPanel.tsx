import React from 'react';
import { Language } from '../../App';

interface WatchlistPanelProps {
  language?: Language;
  onInstrumentClick?: (instrument: string) => void;
  onBuyClick?: (instrument: string, e: React.MouseEvent) => void;
}

export const WatchlistPanel: React.FC<WatchlistPanelProps> = ({ 
  language: _language = 'en',
  onInstrumentClick: _onInstrumentClick,
  onBuyClick: _onBuyClick
}) => {
  return (
    <div className="w-full h-full bg-white">
      <div className="p-4">
        <h2 className="text-lg font-semibold mb-4">Watchlist</h2>
        <p className="text-gray-500">Watchlist panel content</p>
      </div>
    </div>
  );
};
