export type Vec2 = { readonly x: number; readonly y: number };

export const GRID_W = 18;
export const GRID_H = 22;

export type Dir = "up" | "down" | "left" | "right";

export type GamePhase = "idle" | "playing" | "paused" | "gameover";

export type GameState = {
  phase: GamePhase;
  snake: Vec2[];
  dir: Dir;
  queuedDir: Dir | null;
  food: Vec2;
  score: number;
  /** ms between steps */
  stepMs: number;
  /** performance.now() until which a short eat flash is shown */
  eatFlashUntil: number;
};

const DIR_VEC: Record<Dir, Vec2> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

function opposite(a: Dir, b: Dir): boolean {
  return (
    (a === "up" && b === "down") ||
    (a === "down" && b === "up") ||
    (a === "left" && b === "right") ||
    (a === "right" && b === "left")
  );
}

function cellsOccupied(snake: Vec2[]): Set<string> {
  const s = new Set<string>();
  for (const c of snake) s.add(`${c.x},${c.y}`);
  return s;
}

export function randomFood(snake: Vec2[]): Vec2 {
  const occ = cellsOccupied(snake);
  let x = 0;
  let y = 0;
  for (let i = 0; i < 5000; i++) {
    x = Math.floor(Math.random() * GRID_W);
    y = Math.floor(Math.random() * GRID_H);
    if (!occ.has(`${x},${y}`)) return { x, y };
  }
  for (y = 0; y < GRID_H; y++) {
    for (x = 0; x < GRID_W; x++) {
      if (!occ.has(`${x},${y}`)) return { x, y };
    }
  }
  return { x: 0, y: 0 };
}

function baseStepMsForScore(score: number): number {
  const foods = Math.max(0, score);
  const tier = Math.floor(foods / 5);
  return Math.max(68, 118 - tier * 4);
}

export function createInitialState(): GameState {
  const cx = Math.floor(GRID_W / 2);
  const cy = Math.floor(GRID_H / 2);
  const snake: Vec2[] = [
    { x: cx - 1, y: cy },
    { x: cx - 2, y: cy },
    { x: cx - 3, y: cy },
  ];
  return {
    phase: "idle",
    snake,
    dir: "right",
    queuedDir: null,
    food: randomFood(snake),
    score: 0,
    stepMs: baseStepMsForScore(0),
    eatFlashUntil: 0,
  };
}

export function startNewGame(state: GameState): void {
  const cx = Math.floor(GRID_W / 2);
  const cy = Math.floor(GRID_H / 2);
  state.snake = [
    { x: cx - 1, y: cy },
    { x: cx - 2, y: cy },
    { x: cx - 3, y: cy },
  ];
  state.dir = "right";
  state.queuedDir = null;
  state.food = randomFood(state.snake);
  state.score = 0;
  state.stepMs = baseStepMsForScore(0);
  state.eatFlashUntil = 0;
  state.phase = "playing";
}

export function queueDirection(state: GameState, next: Dir): void {
  if (state.phase !== "playing") return;
  if (opposite(next, state.dir)) return;
  state.queuedDir = next;
}

function applyQueuedDirection(state: GameState): void {
  const q = state.queuedDir;
  if (q == null) return;
  if (!opposite(q, state.dir)) state.dir = q;
  state.queuedDir = null;
}

export function step(state: GameState, now: number): void {
  if (state.phase !== "playing") return;
  applyQueuedDirection(state);

  const head = state.snake[0];
  const d = DIR_VEC[state.dir];
  const nx = head.x + d.x;
  const ny = head.y + d.y;

  if (nx < 0 || ny < 0 || nx >= GRID_W || ny >= GRID_H) {
    state.phase = "gameover";
    return;
  }

  const newHead: Vec2 = { x: nx, y: ny };
  for (const seg of state.snake) {
    if (seg.x === newHead.x && seg.y === newHead.y) {
      state.phase = "gameover";
      return;
    }
  }

  state.snake.unshift(newHead);

  if (newHead.x === state.food.x && newHead.y === state.food.y) {
    state.score += 1;
    state.stepMs = baseStepMsForScore(state.score);
    state.food = randomFood(state.snake);
    state.eatFlashUntil = now + 95;
    try {
      navigator.vibrate?.(12);
    } catch {
      /* ignore */
    }
  } else {
    state.snake.pop();
  }
}

export function togglePause(state: GameState): void {
  if (state.phase === "playing") state.phase = "paused";
  else if (state.phase === "paused") state.phase = "playing";
}
