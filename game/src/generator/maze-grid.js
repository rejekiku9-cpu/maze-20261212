export const DIRECTIONS = {
  north: { dx: 0, dy: -1 },
  east: { dx: 1, dy: 0 },
  south: { dx: 0, dy: 1 },
  west: { dx: -1, dy: 0 }
};

export function createMazeGrid(cols, rows) {
  const cells = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      cells.push({
        x,
        y,
        walls: { north: true, east: true, south: true, west: true },
        visited: false
      });
    }
  }
  return { cols, rows, cells };
}

const WALL_KEY = {
  north: 'south',
  south: 'north',
  east: 'west',
  west: 'east'
};

export function carveBetween(grid, x, y, dir) {
  const nx = x + dir.dx;
  const ny = y + dir.dy;
  if (nx < 0 || nx >= grid.cols || ny < 0 || ny >= grid.rows) return;
  const idx = y * grid.cols + x;
  const nIdx = ny * grid.cols + nx;
  const cell = grid.cells[idx];
  const neighbor = grid.cells[nIdx];
  const dKey = dir.dx === 0 ? (dir.dy < 0 ? 'north' : 'south') : (dir.dx > 0 ? 'east' : 'west');
  cell.walls[dKey] = false;
  neighbor.walls[WALL_KEY[dKey]] = false;
}