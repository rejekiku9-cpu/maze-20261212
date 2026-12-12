import { GAME_BALANCE } from '../config/game-balance.js';

export function findGlimpsePath(level, fromX, fromY) {
  const visited = new Array(level.grid.cells.length).fill(false);
  const parent = new Array(level.grid.cells.length).fill(null);
  const startIdx = fromY * level.grid.cols + fromX;
  const queue = [{ x: fromX, y: fromY }];
  visited[startIdx] = true;
  
  while (queue.length > 0) {
    const curr = queue.shift();
    const idx = curr.y * level.grid.cols + curr.x;
    
    if (curr.x === level.exit.x && curr.y === level.exit.y) {
      const path = [];
      let p = { x: curr.x, y: curr.y };
      while (p) {
        path.push(p);
        p = parent[p.y * level.grid.cols + p.x];
      }
      return path.reverse();
    }
    
    const cell = level.grid.cells[idx];
    for (const [dirName, dir] of Object.entries({
      north: { dx: 0, dy: -1 },
      east: { dx: 1, dy: 0 },
      south: { dx: 0, dy: 1 },
      west: { dx: -1, dy: 0 }
    })) {
      if (!cell.walls[dirName]) {
        const nx = curr.x + dir.dx;
        const ny = curr.y + dir.dy;
        if (nx >= 0 && nx < level.grid.cols && ny >= 0 && ny < level.grid.rows) {
          const nIdx = ny * level.grid.cols + nx;
          if (!visited[nIdx]) {
            visited[nIdx] = true;
            parent[nIdx] = { x: curr.x, y: curr.y };
            queue.push({ x: nx, y: ny });
          }
        }
      }
    }
  }
  return null;
}

export function createGlimpse() {
  return {
    secondsLeft: 0,
    path: null
  };
}

export function activateGlimpse(glimpse, path) {
  glimpse.secondsLeft = GAME_BALANCE.GLIMPSE_SECONDS;
  glimpse.path = path;
}

export function updateGlimpse(glimpse, dtMs) {
  if (glimpse.secondsLeft > 0) {
    glimpse.secondsLeft -= dtMs / 1000;
    if (glimpse.secondsLeft <= 0) {
      glimpse.secondsLeft = 0;
      glimpse.path = null;
    }
  }
}