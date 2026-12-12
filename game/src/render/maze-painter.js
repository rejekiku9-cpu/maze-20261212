import { PALETTE } from '../config/palette.js';
import { CAMERA, cellTopLeft, cellCenter } from './camera.js';

export function paintMaze(ctx, level, visitedCells, waypoint) {
  ctx.fillStyle = PALETTE.wallFill;
  ctx.fillRect(CAMERA.offsetX, CAMERA.offsetY, level.grid.cols * CAMERA.TILE, level.grid.rows * CAMERA.TILE);

  for (let y = 0; y < level.grid.rows; y++) {
    for (let x = 0; x < level.grid.cols; x++) {
      const pos = cellTopLeft(x, y);
      
      ctx.fillStyle = PALETTE.floorDark;
      ctx.fillRect(pos.bx, pos.by, CAMERA.TILE, CAMERA.TILE);
    }
  }

  for (let y = 0; y < level.grid.rows; y++) {
    for (let x = 0; x < level.grid.cols; x++) {
      const idx = y * level.grid.cols + x;
      const visited = visitedCells.has(idx);
      if (visited) {
        const pos = cellCenter(x, y);
        ctx.fillStyle = PALETTE.visitedEmber;
        ctx.globalAlpha = 0.6;
        ctx.fillRect(pos.bx - 1, pos.by - 1, 2, 2);
        ctx.globalAlpha = 1;
      }
    }
  }

  for (let y = 0; y < level.grid.rows; y++) {
    for (let x = 0; x < level.grid.cols; x++) {
      const pos = cellTopLeft(x, y);
      const cell = level.grid.cells[y * level.grid.cols + x];
      
      ctx.strokeStyle = 'rgba(91,111,159,0.5)';
      ctx.lineWidth = 5;
      
      if (cell.walls.north) {
        ctx.beginPath();
        ctx.moveTo(pos.bx, pos.by);
        ctx.lineTo(pos.bx + CAMERA.TILE, pos.by);
        ctx.stroke();
      }
      
      if (cell.walls.east) {
        ctx.beginPath();
        ctx.moveTo(pos.bx + CAMERA.TILE, pos.by);
        ctx.lineTo(pos.bx + CAMERA.TILE, pos.by + CAMERA.TILE);
        ctx.stroke();
      }
      
      if (cell.walls.south) {
        ctx.beginPath();
        ctx.moveTo(pos.bx, pos.by + CAMERA.TILE);
        ctx.lineTo(pos.bx + CAMERA.TILE, pos.by + CAMERA.TILE);
        ctx.stroke();
      }
      
      if (cell.walls.west) {
        ctx.beginPath();
        ctx.moveTo(pos.bx, pos.by);
        ctx.lineTo(pos.bx, pos.by + CAMERA.TILE);
        ctx.stroke();
      }
    }
  }

  for (let y = 0; y < level.grid.rows; y++) {
    for (let x = 0; x < level.grid.cols; x++) {
      const pos = cellTopLeft(x, y);
      const cell = level.grid.cells[y * level.grid.cols + x];
      
      ctx.strokeStyle = PALETTE.wallHighlight;
      ctx.lineWidth = 2.5;
      
      if (cell.walls.north) {
        ctx.beginPath();
        ctx.moveTo(pos.bx, pos.by);
        ctx.lineTo(pos.bx + CAMERA.TILE, pos.by);
        ctx.stroke();
      }
      
      if (cell.walls.east) {
        ctx.beginPath();
        ctx.moveTo(pos.bx + CAMERA.TILE, pos.by);
        ctx.lineTo(pos.bx + CAMERA.TILE, pos.by + CAMERA.TILE);
        ctx.stroke();
      }
      
      if (cell.walls.south) {
        ctx.beginPath();
        ctx.moveTo(pos.bx, pos.by + CAMERA.TILE);
        ctx.lineTo(pos.bx + CAMERA.TILE, pos.by + CAMERA.TILE);
        ctx.stroke();
      }
      
      if (cell.walls.west) {
        ctx.beginPath();
        ctx.moveTo(pos.bx, pos.by);
        ctx.lineTo(pos.bx, pos.by + CAMERA.TILE);
        ctx.stroke();
      }
    }
  }

  for (const gate of level.gates) {
    const pos = cellTopLeft(gate.x, gate.y);
    
    ctx.fillStyle = PALETTE.gates;
    ctx.fillRect(pos.bx + 12, pos.by + 12, CAMERA.TILE - 24, CAMERA.TILE - 24);
    
    ctx.strokeStyle = PALETTE.gatesBars;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pos.bx + 8, pos.by + 8);
    ctx.lineTo(pos.bx + CAMERA.TILE - 8, pos.by + CAMERA.TILE - 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(pos.bx + CAMERA.TILE - 8, pos.by + 8);
    ctx.lineTo(pos.bx + 8, pos.by + CAMERA.TILE - 8);
    ctx.stroke();
  }

  if (waypoint) {
    const pos = cellCenter(waypoint.x, waypoint.y);
    
    ctx.fillStyle = PALETTE.exitBeacon;
    ctx.beginPath();
    ctx.arc(pos.bx, pos.by, 4, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(pos.bx, pos.by);
    ctx.lineTo(pos.bx, pos.by + 8);
    ctx.stroke();
  }
}