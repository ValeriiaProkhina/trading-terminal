import React from 'react';
import { Language } from '../../App';

interface ChartAreaProps {
  language?: Language;
}

export const ChartArea: React.FC<ChartAreaProps> = ({ language: _language = 'en' }) => {
  return (
    <div className="w-full h-full bg-white">
      <div className="p-4">
        <h2 className="text-lg font-semibold mb-4">Chart</h2>
        <p className="text-gray-500">Chart area content</p>
      </div>
    </div>
  );
};
