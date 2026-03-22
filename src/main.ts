import "./style.css";
import { registerSW } from "virtual:pwa-register";
import {
  createInitialState,
  queueDirection,
  startNewGame,
  step,
  togglePause,
  type Dir,
  type GameState,
} from "./game";
import { computeLayout, render } from "./render";
import { setupDpad, setupKeyboard, setupSwipe } from "./input";
import { getBestScore, setBestScore } from "./storage";

function resizeCanvas(canvas: HTMLCanvasElement, wrap: HTMLElement): void {
  const rect = wrap.getBoundingClientRect();
  const w = Math.max(1, Math.floor(rect.width));
  const h = Math.max(1, Math.floor(rect.height));
  const dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
}

function syncHud(state: GameState, best: number): void {
  const scoreEl = document.getElementById("score");
  const bestEl = document.getElementById("best");
  if (scoreEl) scoreEl.textContent = String(state.score);
  if (bestEl) bestEl.textContent = String(Math.max(best, state.score));
}

function setOverlay(
  visible: boolean,
  title: string,
  msg: string,
  btn: string,
): void {
  const overlay = document.getElementById("overlay");
  const titleEl = document.getElementById("overlay-title");
  const msgEl = document.getElementById("overlay-msg");
  const btnEl = document.getElementById("btn-primary");
  if (!overlay || !titleEl || !msgEl || !btnEl) return;
  overlay.classList.toggle("hidden", !visible);
  titleEl.textContent = title;
  msgEl.textContent = msg;
  btnEl.textContent = btn;
}

function main(): void {
  const canvas = document.getElementById("game") as HTMLCanvasElement | null;
  const wrap = document.querySelector(".stage-wrap") as HTMLElement | null;
  const overlayBtn = document.getElementById("btn-primary");
  const pauseBtn = document.getElementById("btn-pause");
  const dpad = document.querySelector(".dpad") as HTMLElement | null;

  if (!canvas || !wrap || !overlayBtn || !pauseBtn || !dpad) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let best = getBestScore();
  const state = createInitialState();

  const onDir = (dir: Dir) => {
    queueDirection(state, dir);
  };

  setupSwipe(wrap, onDir);
  setupKeyboard(onDir);
  setupDpad(dpad, onDir);

  let acc = 0;
  let last = performance.now();

  const applyBest = () => {
    if (state.score > best) {
      best = state.score;
      setBestScore(best);
    }
    syncHud(state, best);
  };

  const refreshOverlay = () => {
    if (state.phase === "idle") {
      setOverlay(true, "Snake", "Tap Play to start", "Play");
    } else if (state.phase === "paused") {
      setOverlay(true, "Paused", "Game is paused", "Resume");
    } else if (state.phase === "gameover") {
      const prevBest = best;
      applyBest();
      const beat = state.score > prevBest;
      setOverlay(
        true,
        "Game over",
        `Score ${state.score}. ${beat ? "New best!" : `Best: ${prevBest}`}`,
        "Play again",
      );
    } else {
      setOverlay(false, "", "", "");
    }
    pauseBtn.textContent = state.phase === "paused" ? "Resume" : "Pause";
    pauseBtn.toggleAttribute(
      "disabled",
      state.phase === "idle" || state.phase === "gameover",
    );
  };

  overlayBtn.addEventListener("click", () => {
    if (state.phase === "idle" || state.phase === "gameover") {
      startNewGame(state);
      acc = 0;
    } else if (state.phase === "paused") {
      state.phase = "playing";
    }
    refreshOverlay();
    syncHud(state, best);
  });

  pauseBtn.addEventListener("click", () => {
    if (state.phase === "idle" || state.phase === "gameover") return;
    togglePause(state);
    refreshOverlay();
  });

  window.addEventListener("keydown", (e) => {
    if (e.code === "Space") {
      e.preventDefault();
      if (state.phase === "idle" || state.phase === "gameover") return;
      togglePause(state);
      refreshOverlay();
    }
  });

  const loop = (now: number) => {
    const dt = Math.min(50, now - last);
    last = now;

    resizeCanvas(canvas, wrap);
    const rect = canvas.getBoundingClientRect();
    const layout = computeLayout(rect.width, rect.height);

    if (state.phase === "playing") {
      acc += dt;
      while (acc >= state.stepMs) {
        acc -= state.stepMs;
        step(state, now);
        if (state.phase !== "playing") {
          acc = 0;
          refreshOverlay();
          break;
        }
      }
    }

    render(ctx, state, layout, now);
    syncHud(state, best);
    requestAnimationFrame(loop);
  };

  syncHud(state, best);
  refreshOverlay();
  requestAnimationFrame((t) => {
    last = t;
    loop(t);
  });
}

main();
registerSW({ immediate: true });
