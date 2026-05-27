import { HIGH_SCORE_KEY } from './constants';

export function getHighScore(): number {
  try {
    const saved = window.localStorage.getItem(HIGH_SCORE_KEY);
    return saved ? Number.parseInt(saved, 10) || 0 : 0;
  } catch {
    return 0;
  }
}

export function saveHighScore(score: number): number {
  const best = Math.max(score, getHighScore());

  try {
    window.localStorage.setItem(HIGH_SCORE_KEY, String(best));
  } catch {
    // Ignore private browsing/storage failures. The run should still finish.
  }

  return best;
}
