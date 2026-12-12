import { GAME_BALANCE } from '../config/game-balance.js';
import { createMazeGrid, DIRECTIONS, carveBetween } from './maze-grid.js';
import { carvePerfectMaze } from './recursive-backtracker-carver.js';
import { braidMaze } from './maze-braider.js';

function bfsDistanceFrom(grid, startX, startY) {
  const distances = new Array(grid.cells.length).fill(-1);
  const queue = [{ x: startX, y: startY }];
  distances[startY * grid.cols + startX] = 0;
  
  while (queue.length > 0) {
    const curr = queue.shift();
    const idx = curr.y * grid.cols + curr.x;
    const cell = grid.cells[idx];
    
    for (const [dirName, dir] of Object.entries(DIRECTIONS)) {
      if (!cell.walls[dirName]) {
        const nx = curr.x + dir.dx;
        const ny = curr.y + dir.dy;
        if (nx >= 0 && nx < grid.cols && ny >= 0 && ny < grid.rows) {
          const nIdx = ny * grid.cols + nx;
          if (distances[nIdx] === -1) {
            distances[nIdx] = distances[idx] + 1;
            queue.push({ x: nx, y: ny });
          }
        }
      }
    }
  }
  return distances;
}

function bfsReachable(grid, startX, startY, blockedX, blockedY) {
  const visited = new Array(grid.cells.length).fill(false);
  const queue = [{ x: startX, y: startY }];
  visited[startY * grid.cols + startX] = true;
  
  while (queue.length > 0) {
    const curr = queue.shift();
    const idx = curr.y * grid.cols + curr.x;
    
    if (curr.x === blockedX && curr.y === blockedY) return true;
    
    const cell = grid.cells[idx];
    for (const [dirName, dir] of Object.entries(DIRECTIONS)) {
      if (!cell.walls[dirName]) {
        const nx = curr.x + dir.dx;
        const ny = curr.y + dir.dy;
        if (nx >= 0 && nx < grid.cols && ny >= 0 && ny < grid.rows) {
          const nIdx = ny * grid.cols + nx;
          if (!visited[nIdx]) {
            visited[nIdx] = true;
            queue.push({ x: nx, y: ny });
          }
        }
      }
    }
  }
  return false;
}

function bfsPathFrom(grid, startX, startY, conditionFn) {
  const visited = new Array(grid.cells.length).fill(false);
  const parent = new Array(grid.cells.length).fill(null);
  const queue = [{ x: startX, y: startY }];
  visited[startY * grid.cols + startX] = true;
  
  while (queue.length > 0) {
    const curr = queue.shift();
    const idx = curr.y * grid.cols + curr.x;
    
    if (conditionFn(curr.x, curr.y)) {
      const path = [];
      let p = { x: curr.x, y: curr.y };
      while (p) {
        path.push(p);
        p = parent[p.y * grid.cols + p.x];
      }
      return path.reverse();
    }
    
    const cell = grid.cells[idx];
    for (const [dirName, dir] of Object.entries(DIRECTIONS)) {
      if (!cell.walls[dirName]) {
        const nx = curr.x + dir.dx;
        const ny = curr.y + dir.dy;
        if (nx >= 0 && nx < grid.cols && ny >= 0 && ny < grid.rows) {
          const nIdx = ny * grid.cols + nx;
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

function isCorridorCell(grid, x, y) {
  const idx = y * grid.cols + x;
  if (idx < 0 || idx >= grid.cells.length) return false;
  const cell = grid.cells[idx];
  let openSides = 0;
  if (!cell.walls.north) openSides++;
  if (!cell.walls.south) openSides++;
  if (!cell.walls.east) openSides++;
  if (!cell.walls.west) openSides++;
  return openSides === 2;
}

function findReachableCorridorCells(grid, startX, startY, exitX, exitY) {
  const distances = bfsDistanceFrom(grid, startX, startY);
  const cells = [];
  for (let i = 0; i < grid.cells.length; i++) {
    const x = i % grid.cols;
    const y = Math.floor(i / grid.cols);
    if (distances[i] >= 0 && isCorridorCell(grid, x, y)) {
      cells.push({ x, y });
    }
  }
  return cells;
}

export function buildLevel(levelNumber, rng) {
  const cols = GAME_BALANCE.BASE_COLS + levelNumber * GAME_BALANCE.COLS_GROWTH - GAME_BALANCE.COLS_GROWTH;
  const rows = GAME_BALANCE.BASE_ROWS + levelNumber * GAME_BALANCE.ROWS_GROWTH - GAME_BALANCE.ROWS_GROWTH;
  const grid = createMazeGrid(cols, rows);
  
  carvePerfectMaze(grid, rng);
  
  const braidRatio = GAME_BALANCE.BRAID_RATIO_BASE + (levelNumber - 1) * GAME_BALANCE.BRAID_RATIO_GROWTH;
  braidMaze(grid, braidRatio, rng);
  
  const distances = bfsDistanceFrom(grid, 0, 0);
  let exitX = 0, exitY = 0;
  const minExitDistance = cols + rows;
  for (let i = 0; i < distances.length; i++) {
    if (distances[i] > minExitDistance) {
      exitX = i % cols;
      exitY = Math.floor(i / cols);
    }
  }
  
  const emberCount = GAME_BALANCE.EMBER_COUNT_BASE + (levelNumber - 1) * GAME_BALANCE.EMBER_COUNT_GROWTH;
  const embers = [];
  const fireflies = [];
  const gates = [];
  const keys = [];
  
  const corridorCells = findReachableCorridorCells(grid, 0, 0, exitX, exitY);
  const availableCells = [];
  const placedGateCells = [];
  
  const gatesCount = Math.max(0, 1 + Math.floor((levelNumber - 3) / 2));
  
  for (const cell of corridorCells) {
    if ((cell.x !== 0 || cell.y !== 0) && (cell.x !== exitX || cell.y !== exitY)) {
      availableCells.push(cell);
    }
  }
  
  for (let g = 0; g < gatesCount; g++) {
    let gateCell = null;
    let gateIdx = -1;
    for (let i = 0; i < availableCells.length; i++) {
      const c = availableCells[i];
      if (placedGateCells.every(pg => pg.x !== c.x || pg.y !== c.y)) {
        const distToExit = Math.abs(c.x - exitX) + Math.abs(c.y - exitY);
        const isAdjacentToStart = (c.x === 0 && c.y === 1) || (c.x === 1 && c.y === 0);
        if (distToExit > 1 && !isAdjacentToStart) {
          gateCell = c;
          gateIdx = i;
          break;
        }
      }
    }
    
    if (gateCell) {
      const startDistances = bfsDistanceFrom(grid, 0, 0);
      const gateDistances = bfsDistanceFrom(grid, gateCell.x, gateCell.y);
      
      let keyCell = null;
      for (let i = 0; i < gateDistances.length; i++) {
        const x = i % cols;
        const y = Math.floor(i / cols);
        if (gateDistances[i] >= 0 && isCorridorCell(grid, x, y) &&
            !placedGateCells.some(pg => pg.x === x && pg.y === y) &&
            !keys.some(k => k.x === x && k.y === y) &&
            (x !== 0 || y !== 0) && (x !== exitX || y !== exitY) &&
            (x !== gateCell.x || y !== gateCell.y)) {
          if (startDistances[y * cols + x] < gateDistances[i]) {
            keyCell = { x, y };
            break;
          }
        }
      }
      
      if (keyCell) {
        const keyIdx = availableCells.findIndex(c => c.x === keyCell.x && c.y === keyCell.y);
        if (keyIdx > -1) {
          availableCells.splice(keyIdx, 1);
        }
        keys.push(keyCell);
      }
      
      const gcIdx = availableCells.findIndex(c => c.x === gateCell.x && c.y === gateCell.y);
      if (gcIdx > -1) {
        availableCells.splice(gcIdx, 1);
      }
      placedGateCells.push(gateCell);
      gates.push({ x: gateCell.x, y: gateCell.y, requiresKey: true, locked: true });
    }
  }
  
  for (let i = 0; i < emberCount && availableCells.length > 0; i++) {
    const j = rng.int(availableCells.length);
    embers.push(availableCells.splice(j, 1)[0]);
  }
  
  const maxFireflies = 3 + levelNumber;
  while (fireflies.length < maxFireflies && availableCells.length > 0) {
    const j = rng.int(availableCells.length);
    fireflies.push(availableCells.splice(j, 1)[0]);
  }
  
  return {
    grid,
    start: { x: 0, y: 0 },
    exit: { x: exitX, y: exitY },
    embers,
    fireflies,
    gates,
    keys,
    levelNumber
  };
}