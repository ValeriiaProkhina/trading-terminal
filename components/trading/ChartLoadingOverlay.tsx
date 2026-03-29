import { TradingTranslations } from '../../translations';

export function ChartLoadingOverlay({ t }: { t: TradingTranslations }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-white dark:bg-gray-900 bg-opacity-90 dark:bg-opacity-90 z-10">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
        <p className="text-gray-600 dark:text-gray-300">{t.loadingChart || 'Loading chart...'}</p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">{t.loadingChartHint || 'This may take a few moments'}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 text-sm bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-300 dark:hover:bg-gray-600"
        >
          {t.reloadIfStuck || 'Reload if stuck'}
        </button>
      </div>
    </div>
  );
}
