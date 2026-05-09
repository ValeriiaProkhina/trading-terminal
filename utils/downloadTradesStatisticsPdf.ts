import { getServerUrl } from '../config';

/**
 * Downloads the server-generated trades statistics PDF (same endpoint as Portfolio export).
 * Single place for auth fetch → blob → programmatic download.
 */
export async function downloadTradesStatisticsPdf(options: {
  language: string;
  token: string;
  /** Base filename without `.pdf`. Default: `trades_statistics_YYYY-MM-DD`. */
  filenameBase?: string;
}): Promise<void> {
  const { language, token, filenameBase } = options;
  const res = await fetch(
    `${getServerUrl()}/api/user/trades-statistics/pdf?lang=${encodeURIComponent(language || 'en')}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  if (!res.ok) {
    throw new Error(`PDF download failed: ${res.status}`);
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  try {
    const a = document.createElement('a');
    a.href = url;
    const day = new Date().toISOString().slice(0, 10);
    a.download = `${filenameBase ?? `trades_statistics_${day}`}.pdf`;
    a.click();
  } finally {
    URL.revokeObjectURL(url);
  }
}
