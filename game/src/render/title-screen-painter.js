import { PALETTE } from '../config/palette.js';
import { CAMERA } from './camera.js';

const PREVIEW_COLS = 21;
const PREVIEW_ROWS = 13;
const PREVIEW_SCALE = 0.5;
const PREVIEW_TILE = PREVIEW_SCALE * 42;

function createPreviewMaze() {
  const cells = [];
  const stack = [];
  const visited = new Set();
  
  const startX = 1;
  const startY = 1;
  
  for (let y = 0; y < PREVIEW_ROWS; y++) {
    for (let x = 0; x < PREVIEW_COLS; x++) {
      const idx = y * PREVIEW_COLS + x;
      cells[idx] = { x, y, walls: { north: true, south: true, east: true, west: true } };
    }
  }
  
  cells[startY * PREVIEW_COLS + startX].walls.north = false;
  cells[startY * PREVIEW_COLS + startX].walls.south = false;
  
  stack.push({ x: startX, y: startY });
  visited.add(startY * PREVIEW_COLS + startX);
  
  const dirs = [
    { dx: 0, dy: -1, wall: 'north', opposite: 'south' },
    { dx: 1, dy: 0, wall: 'east', opposite: 'west' },
    { dx: 0, dy: 1, wall: 'south', opposite: 'north' },
    { dx: -1, dy: 0, wall: 'west', opposite: 'east' }
  ];
  
  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    const neighbors = [];
    
    for (const dir of dirs) {
      const nx = current.x + dir.dx;
      const ny = current.y + dir.dy;
      if (nx > 0 && nx < PREVIEW_COLS - 1 && ny > 0 && ny < PREVIEW_ROWS - 1) {
        const nIdx = ny * PREVIEW_COLS + nx;
        if (!visited.has(nIdx)) {
          neighbors.push({ x: nx, y: ny, dir });
        }
      }
    }
    
    if (neighbors.length > 0) {
      const randIdx = Math.abs((current.x * 3 + current.y * 7) * 13) % neighbors.length;
      const { x: nx, y: ny, dir } = neighbors[randIdx];
      
      const currentIdx = current.y * PREVIEW_COLS + current.x;
      const nextIdx = ny * PREVIEW_COLS + nx;
      
      cells[currentIdx].walls[dir.wall] = false;
      cells[nextIdx].walls[dir.opposite] = false;
      
      visited.add(nextIdx);
      stack.push({ x: nx, y: ny });
    } else {
      stack.pop();
    }
  }
  
  const exitX = PREVIEW_COLS - 2;
  const exitY = PREVIEW_ROWS - 2;
  
  return {
    grid: {
      cols: PREVIEW_COLS,
      rows: PREVIEW_ROWS,
      cells
    },
    exit: { x: exitX, y: exitY }
  };
}

const previewMaze = createPreviewMaze();

export function paintTitleScreen(ctx, width, height, timeMs) {
  ctx.fillStyle = PALETTE.background;
  ctx.fillRect(0, 0, width, height);
  
  const previewW = PREVIEW_COLS * PREVIEW_TILE;
  const previewH = PREVIEW_ROWS * PREVIEW_TILE;
  const previewX = (width - previewW) / 2;
  const previewY = height * 0.5 + 60;
  
  ctx.globalAlpha = 0.6;
  ctx.fillStyle = PALETTE.floorDark;
  for (let y = 0; y < PREVIEW_ROWS; y++) {
    for (let x = 0; x < PREVIEW_COLS; x++) {
      const cell = previewMaze.grid.cells[y * PREVIEW_COLS + x];
      if (!cell.walls.north) {
        ctx.fillRect(previewX + x * PREVIEW_TILE, previewY + y * PREVIEW_TILE, PREVIEW_TILE, PREVIEW_TILE);
      }
    }
  }
  ctx.globalAlpha = 1;
  
  ctx.strokeStyle = PALETTE.wallFill;
  ctx.lineWidth = PREVIEW_SCALE;
  
  for (let y = 0; y < PREVIEW_ROWS; y++) {
    for (let x = 0; x < PREVIEW_COLS; x++) {
      const cell = previewMaze.grid.cells[y * PREVIEW_COLS + x];
      const bx = previewX + x * PREVIEW_TILE;
      const by = previewY + y * PREVIEW_TILE;
      
      ctx.beginPath();
      if (cell.walls.north) {
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + PREVIEW_TILE, by);
        ctx.stroke();
      }
      if (cell.walls.south) {
        ctx.moveTo(bx, by + PREVIEW_TILE);
        ctx.lineTo(bx + PREVIEW_TILE, by + PREVIEW_TILE);
        ctx.stroke();
      }
      if (cell.walls.west) {
        ctx.moveTo(bx, by);
        ctx.lineTo(bx, by + PREVIEW_TILE);
        ctx.stroke();
      }
      if (cell.walls.east) {
        ctx.moveTo(bx + PREVIEW_TILE, by);
        ctx.lineTo(bx + PREVIEW_TILE, by + PREVIEW_TILE);
        ctx.stroke();
      }
    }
  }
  
  ctx.fillStyle = PALETTE.exitBeacon;
  const exitPulse = Math.sin(timeMs / 200) * 0.1 + 0.9;
  ctx.globalAlpha = exitPulse;
  const exitRadius = 8 * exitPulse;
  ctx.beginPath();
  ctx.arc(previewX + previewMaze.exit.x * PREVIEW_TILE + PREVIEW_TILE / 2,
          previewY + previewMaze.exit.y * PREVIEW_TILE + PREVIEW_TILE / 2,
          exitRadius, 0, Math.PI * 2);
  ctx.fill();
  
  const playerX = 1;
  const playerY = 1;
  ctx.globalAlpha = 0.7;
  ctx.fillStyle = PALETTE.corridorGlow;
  ctx.beginPath();
  ctx.arc(previewX + playerX * PREVIEW_TILE + PREVIEW_TILE / 2,
          previewY + playerY * PREVIEW_TILE + PREVIEW_TILE / 2,
          2, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  
  const controlsX = width / 2;
  const controlsY = height * 0.65;
  
  ctx.font = 'bold 64px sans-serif';
  ctx.fillStyle = PALETTE.exitBeacon;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  ctx.fillText('EMBERWAY', width / 2, height / 2 - 60);
  
  ctx.font = '20px sans-serif';
  ctx.fillStyle = PALETTE.corridorGlow;
  ctx.fillText('a lantern-lit maze descent', width / 2, height / 2);
  
  ctx.font = '14px sans-serif';
  ctx.fillStyle = PALETTE.fireflies;
  
  const lines = [
    'Arrow keys / WASD to move',
    '1 - Ignite Flare, 2 - Activate Glimpse',
    'M - Show minimap',
    'Enter - Descend'
  ];
  
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], width / 2, controlsY + i * 20);
  }
  
  ctx.globalAlpha = 0.7;
  ctx.fillStyle = PALETTE.fireflies;
  for (let i = 0; i < 20; i++) {
    const angle = (timeMs / 1000 + i) * 0.5;
    const r = 50 + Math.sin(timeMs / 500 + i) * 20;
    const x = width / 2 + Math.cos(angle) * r;
    const y = height / 2 + 100 + Math.sin(angle) * r;
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}