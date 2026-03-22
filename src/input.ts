import type { Dir } from "./game";

export type DirectionCallback = (dir: Dir) => void;

const SWIPE_MIN = 32;
const SWIPE_MAX_TIME_MS = 450;

export function setupSwipe(
  el: HTMLElement,
  onDir: DirectionCallback,
): () => void {
  let startX = 0;
  let startY = 0;
  let startT = 0;

  const onStart = (clientX: number, clientY: number) => {
    startX = clientX;
    startY = clientY;
    startT = performance.now();
  };

  const onEnd = (clientX: number, clientY: number) => {
    const dt = performance.now() - startT;
    if (dt > SWIPE_MAX_TIME_MS) return;
    const dx = clientX - startX;
    const dy = clientY - startY;
    const ax = Math.abs(dx);
    const ay = Math.abs(dy);
    if (ax < SWIPE_MIN && ay < SWIPE_MIN) return;
    if (ax > ay) {
      onDir(dx > 0 ? "right" : "left");
    } else {
      onDir(dy > 0 ? "down" : "up");
    }
  };

  const ts = (e: TouchEvent) => {
    if (e.touches.length !== 1) return;
    const t = e.touches[0];
    onStart(t.clientX, t.clientY);
  };
  const te = (e: TouchEvent) => {
    const t = e.changedTouches[0];
    if (t) onEnd(t.clientX, t.clientY);
  };
  const md = (e: MouseEvent) => onStart(e.clientX, e.clientY);
  const mu = (e: MouseEvent) => onEnd(e.clientX, e.clientY);

  el.addEventListener("touchstart", ts, { passive: true });
  el.addEventListener("touchend", te, { passive: true });
  el.addEventListener("mousedown", md);

  const onWinUp = (e: MouseEvent) => mu(e);
  window.addEventListener("mouseup", onWinUp);

  return () => {
    el.removeEventListener("touchstart", ts);
    el.removeEventListener("touchend", te);
    el.removeEventListener("mousedown", md);
    window.removeEventListener("mouseup", onWinUp);
  };
}

export function setupKeyboard(onDir: DirectionCallback): () => void {
  const keyToDir = (key: string): Dir | null => {
    if (key === "ArrowUp" || key === "w" || key === "W") return "up";
    if (key === "ArrowDown" || key === "s" || key === "S") return "down";
    if (key === "ArrowLeft" || key === "a" || key === "A") return "left";
    if (key === "ArrowRight" || key === "d" || key === "D") return "right";
    return null;
  };

  const onKey = (e: KeyboardEvent) => {
    const d = keyToDir(e.key);
    if (d) {
      e.preventDefault();
      onDir(d);
    }
  };
  window.addEventListener("keydown", onKey);
  return () => window.removeEventListener("keydown", onKey);
}

export function setupDpad(
  root: HTMLElement,
  onDir: DirectionCallback,
): () => void {
  const buttons = root.querySelectorAll<HTMLButtonElement>("[data-dir]");
  const handlers: Array<() => void> = [];

  for (const btn of buttons) {
    const dir = btn.dataset.dir as Dir | undefined;
    if (!dir) continue;
    const fire = (e: Event) => {
      e.preventDefault();
      onDir(dir);
    };
    btn.addEventListener("click", fire);
    const touch = (e: TouchEvent) => {
      e.preventDefault();
      onDir(dir);
    };
    btn.addEventListener("touchend", touch, { passive: false });
    handlers.push(() => {
      btn.removeEventListener("click", fire);
      btn.removeEventListener("touchend", touch);
    });
  }

  return () => handlers.forEach((h) => h());
}
