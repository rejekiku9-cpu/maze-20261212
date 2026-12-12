import { createMazeGrid, DIRECTIONS, carveBetween } from './maze-grid.js';

export function carvePerfectMaze(grid, rng) {
  const stack = [];
  const startIdx = 0;
  const startCell = grid.cells[startIdx];
  startCell.visited = true;
  stack.push({ x: 0, y: 0 });
  
  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    const neighbors = [];
    const dirs = [];
    
    for (const [dirName, dir] of Object.entries(DIRECTIONS)) {
      const nx = current.x + dir.dx;
      const ny = current.y + dir.dy;
      if (nx >= 0 && nx < grid.cols && ny >= 0 && ny < grid.rows) {
        const idx = ny * grid.cols + nx;
        if (!grid.cells[idx].visited) {
          neighbors.push({ x: nx, y: ny });
          dirs.push(dirName);
        }
      }
    }
    
    if (neighbors.length > 0) {
      const i = rng.int(neighbors.length);
      const n = neighbors[i];
      const dirName = dirs[i];
      const dir = DIRECTIONS[dirName];
      carveBetween(grid, current.x, current.y, dir);
      grid.cells[n.y * grid.cols + n.x].visited = true;
      stack.push(n);
    } else {
      stack.pop();
    }
  }
}