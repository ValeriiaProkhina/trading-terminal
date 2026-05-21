/** Mobile terminal uses `location.assign`; mark intent so article page can safely try `history.back()`. */
const SS_KEY = 'pulse_article_expect_back_v1';

export function primePulseArticleHistoryBack(): void {
  try {
    sessionStorage.setItem(SS_KEY, '1');
  } catch {
    /* private mode — fall back to /news on article */
  }
}

export function peekPulseArticleExpectBack(): boolean {
  try {
    return sessionStorage.getItem(SS_KEY) === '1';
  } catch {
    return false;
  }
}

export function clearPulseArticleExpectBack(): void {
  try {
    sessionStorage.removeItem(SS_KEY);
  } catch {
    /* ignore */
  }
}
