const KEY = "snake-web-best";

export function getBestScore(): number {
  try {
    const v = localStorage.getItem(KEY);
    if (v == null) return 0;
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
  } catch {
    return 0;
  }
}

export function setBestScore(score: number): void {
  try {
    localStorage.setItem(KEY, String(score));
  } catch {
    /* ignore */
  }
}
