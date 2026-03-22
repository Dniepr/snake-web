import type { GameState } from "./game";
import { GRID_H, GRID_W } from "./game";

export type BoardLayout = {
  cell: number;
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
};

export function computeLayout(
  canvasW: number,
  canvasH: number,
): BoardLayout {
  const cell = Math.floor(Math.min(canvasW / GRID_W, canvasH / GRID_H));
  const width = cell * GRID_W;
  const height = cell * GRID_H;
  const offsetX = Math.floor((canvasW - width) / 2);
  const offsetY = Math.floor((canvasH - height) / 2);
  return { cell, offsetX, offsetY, width, height };
}

const BG = "#0c0f14";
const GRID_LINE = "rgba(255,255,255,0.04)";
const SNAKE_BODY = "#16a34a";
const SNAKE_HEAD = "#22c55e";
const SNAKE_HIGHLIGHT = "rgba(255,255,255,0.22)";
const FOOD_CORE = "#f43f5e";
const FOOD_GLOW = "rgba(244, 63, 94, 0.45)";

export function render(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  layout: BoardLayout,
  now: number,
): void {
  const { cell, offsetX, offsetY, width, height } = layout;
  const dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
  const cw = ctx.canvas.width / dpr;
  const ch = ctx.canvas.height / dpr;

  ctx.save();
  ctx.scale(dpr, dpr);

  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, cw, ch);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(offsetX - 10, offsetY - 10, width + 20, height + 20, 18);
  ctx.clip();

  const g = ctx.createLinearGradient(0, offsetY, 0, offsetY + height);
  g.addColorStop(0, "#121a22");
  g.addColorStop(1, "#0a0e12");
  ctx.fillStyle = g;
  ctx.fillRect(offsetX, offsetY, width, height);

  ctx.strokeStyle = "rgba(255,255,255,0.06)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= GRID_W; x++) {
    const px = offsetX + x * cell + 0.5;
    ctx.beginPath();
    ctx.moveTo(px, offsetY);
    ctx.lineTo(px, offsetY + height);
    ctx.stroke();
  }
  for (let y = 0; y <= GRID_H; y++) {
    const py = offsetY + y * cell + 0.5;
    ctx.beginPath();
    ctx.moveTo(offsetX, py);
    ctx.lineTo(offsetX + width, py);
    ctx.stroke();
  }

  ctx.strokeStyle = GRID_LINE;
  ctx.lineWidth = 0.5;

  const pulse = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(now / 220));
  const fx = offsetX + state.food.x * cell + cell / 2;
  const fy = offsetY + state.food.y * cell + cell / 2;
  const fr = (cell * 0.38) * (0.85 + 0.15 * pulse);

  ctx.fillStyle = FOOD_GLOW;
  ctx.beginPath();
  ctx.arc(fx, fy, fr * 1.85, 0, Math.PI * 2);
  ctx.fill();

  const foodGrad = ctx.createRadialGradient(
    fx - fr * 0.2,
    fy - fr * 0.2,
    0,
    fx,
    fy,
    fr,
  );
  foodGrad.addColorStop(0, "#fda4af");
  foodGrad.addColorStop(0.55, FOOD_CORE);
  foodGrad.addColorStop(1, "#9f1239");
  ctx.fillStyle = foodGrad;
  ctx.beginPath();
  ctx.arc(fx, fy, fr, 0, Math.PI * 2);
  ctx.fill();

  const pad = cell * 0.12;
  const r = cell * 0.32;
  for (let i = state.snake.length - 1; i >= 0; i--) {
    const seg = state.snake[i];
    const sx = offsetX + seg.x * cell + pad;
    const sy = offsetY + seg.y * cell + pad;
    const sw = cell - pad * 2;
    const sh = cell - pad * 2;

    ctx.fillStyle = i === 0 ? SNAKE_HEAD : SNAKE_BODY;
    ctx.beginPath();
    ctx.roundRect(sx, sy, sw, sh, r);
    ctx.fill();

    const hg = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh);
    hg.addColorStop(0, SNAKE_HIGHLIGHT);
    hg.addColorStop(0.45, "rgba(255,255,255,0)");
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.roundRect(sx, sy, sw, sh, r);
    ctx.fill();
  }

  if (state.snake.length > 0) {
    const head = state.snake[0];
    const hx = offsetX + head.x * cell + cell / 2;
    const hy = offsetY + head.y * cell + cell / 2;
    const eyeR = Math.max(1.5, cell * 0.09);
    const off = cell * 0.14;
    ctx.fillStyle = "#052e16";
    ctx.beginPath();
    ctx.arc(hx - off, hy - off * 0.35, eyeR, 0, Math.PI * 2);
    ctx.arc(hx + off, hy - off * 0.35, eyeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.beginPath();
    ctx.arc(hx - off + eyeR * 0.15, hy - off * 0.35 - eyeR * 0.1, eyeR * 0.35, 0, Math.PI * 2);
    ctx.arc(hx + off + eyeR * 0.15, hy - off * 0.35 - eyeR * 0.1, eyeR * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }

  if (now < state.eatFlashUntil) {
    const a = Math.min(1, (state.eatFlashUntil - now) / 95) * 0.22;
    ctx.fillStyle = `rgba(34, 197, 94, ${a})`;
    ctx.fillRect(offsetX, offsetY, width, height);
  }

  ctx.restore();

  const vg = ctx.createRadialGradient(
    cw * 0.5,
    ch * 0.45,
    Math.min(cw, ch) * 0.15,
    cw * 0.5,
    ch * 0.5,
    Math.max(cw, ch) * 0.75,
  );
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(0,0,0,0.35)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, cw, ch);

  ctx.restore();
}
