import { GAME_BALANCE } from '../config/game-balance.js';

export function createWalker(level) {
  return {
    gridX: level.start.x,
    gridY: level.start.y,
    px: level.start.x * 42 + 21,
    py: level.start.y * 42 + 21,
    targetX: level.start.x,
    targetY: level.start.y,
    stepPending: false,
    stepProgress: 0
  };
}

const DIR_VECTORS = {
  north: { dx: 0, dy: -1 },
  east: { dx: 1, dy: 0 },
  south: { dx: 0, dy: 1 },
  west: { dx: -1, dy: 0 }
};

export function tryStep(walker, dir, level, keys, visitedSet) {
  if (walker.stepPending) return false;

  const dirKey = dir.dx === 0 ? (dir.dy < 0 ? 'north' : 'south') : (dir.dx > 0 ? 'east' : 'west');
  const cell = level.grid.cells[walker.gridY * level.grid.cols + walker.gridX];

  if (cell.walls[dirKey]) return false;

  const newX = walker.gridX + dir.dx;
  const newY = walker.gridY + dir.dy;

  if (newX < 0 || newX >= level.grid.cols || newY < 0 || newY >= level.grid.rows) {
    return false;
  }

  for (const gate of level.gates) {
    if (gate.x === newX && gate.y === newY && gate.locked) {
      if (!keys.has('key')) return false;
    }
  }

  walker.targetX = newX;
  walker.targetY = newY;
  walker.stepPending = true;
  walker.stepProgress = 0;
  walker.fromX = walker.px;
  walker.fromY = walker.py;
  walker.facing = dirKey;
  visitedSet.add(newY * level.grid.cols + newX);
  return true;
}

export function updateWalker(walker, dtMs) {
  if (!walker.stepPending) return;
  
  walker.stepProgress += dtMs / GAME_BALANCE.MOVE_MS;
  if (walker.stepProgress > 1) walker.stepProgress = 1;
  
  const progress = walker.stepProgress;
  const startX = walker.fromX;
  const startY = walker.fromY;
  const endX = walker.targetX * 42 + 21;
  const endY = walker.targetY * 42 + 21;
  
  walker.px = startX + (endX - startX) * progress;
  walker.py = startY + (endY - startY) * progress;
  
  if (walker.stepProgress >= 1) {
    walker.gridX = walker.targetX;
    walker.gridY = walker.targetY;
    walker.stepPending = false;
  }
}

export function isStepComplete(walker) {
  return !walker.stepPending;
}