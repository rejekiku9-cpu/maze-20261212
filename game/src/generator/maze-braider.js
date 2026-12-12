import { DIRECTIONS } from './maze-grid.js';

function countDeadEnds(grid) {
  let count = 0;
  for (const cell of grid.cells) {
    let openSides = 0;
    for (const wall of Object.values(cell.walls)) {
      if (!wall) openSides++;
    }
    if (openSides === 1) count++;
  }
  return count;
}

export function braidMaze(grid, ratio, rng) {
  const deadEndIndices = [];
  for (let i = 0; i < grid.cells.length; i++) {
    const cell = grid.cells[i];
    let openSides = 0;
    for (const wall of Object.values(cell.walls)) {
      if (!wall) openSides++;
    }
    if (openSides === 1) {
      for (const [dirName, dir] of Object.entries(DIRECTIONS)) {
        if (cell.walls[dirName]) {
          const nx = cell.x + dir.dx;
          const ny = cell.y + dir.dy;
          if (nx >= 0 && nx < grid.cols && ny >= 0 && ny < grid.rows) {
            const nIdx = ny * grid.cols + nx;
            const neighbor = grid.cells[nIdx];
            if (!neighbor.walls[Object.keys(DIRECTIONS)
              .find(k => DIRECTIONS[k] === dir)]) {
              deadEndIndices.push({ idx: i, dirName, dir, nx, ny });
              break;
            }
          }
        }
      }
    }
  }
  
  const toOpen = Math.floor(deadEndIndices.length * ratio);
  for (let i = 0; i < toOpen; i++) {
    const j = rng.int(deadEndIndices.length - i) + i;
    const tmp = deadEndIndices[i];
    deadEndIndices[i] = deadEndIndices[j];
    deadEndIndices[j] = tmp;
  }
  
  for (let i = 0; i < toOpen; i++) {
    const item = deadEndIndices[i];
    const cell = grid.cells[item.idx];
    cell.walls[item.dirName] = false;
  }
}