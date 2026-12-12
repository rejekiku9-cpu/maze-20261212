import { PALETTE } from '../config/palette.js';
import { CAMERA } from './camera.js';

export function paintMinimap(ctx, level, visitedCells, walker, collected, exitSeen, width, height) {
  const panelW = 190;
  const panelH = 140;
  const panelX = width - panelW - 10;
  const panelY = 10;
  
  ctx.fillStyle = 'rgba(10, 13, 24, 0.85)';
  ctx.fillRect(panelX, panelY, panelW, panelH);
  
  ctx.strokeStyle = PALETTE.wallHighlight;
  ctx.lineWidth = 1;
  ctx.strokeRect(panelX, panelY, panelW, panelH);
  
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MAP', panelX + panelW / 2, panelY + 20);
  
  const tileSize = Math.min(6, panelW / level.grid.cols, panelH / level.grid.rows);
  const drawW = tileSize * level.grid.cols;
  const drawH = tileSize * level.grid.rows;
  const startX = panelX + (panelW - drawW) / 2;
  const startY = panelY + 35;
  
  for (let y = 0; y < level.grid.rows; y++) {
    for (let x = 0; x < level.grid.cols; x++) {
      const idx = y * level.grid.cols + x;
      const px = startX + x * tileSize;
      const py = startY + y * tileSize;
      
      const isVisited = visitedCells.has(idx);
      const isPlayer = walker.gridX === x && walker.gridY === y;
      const isExit = exitSeen && level.exit.x === x && level.exit.y === y;
      
      if (isExit) {
        const starPulse = Math.sin(performance.now() / 200) * 0.1 + 0.9;
        ctx.fillStyle = PALETTE.exitBeacon;
        ctx.globalAlpha = starPulse;
        ctx.beginPath();
        ctx.moveTo(px + tileSize / 2, py);
        ctx.lineTo(px + tileSize, py + tileSize / 2);
        ctx.lineTo(px + tileSize / 2, py + tileSize);
        ctx.lineTo(px, py + tileSize / 2);
        ctx.closePath();
        ctx.fill();
        
        const haloPulse = Math.max(0.1, Math.sin(performance.now() / 400) * 3 + 8);
        ctx.strokeStyle = PALETTE.exitBeacon;
        ctx.globalAlpha = 0.6;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px + tileSize / 2, py + tileSize / 2, haloPulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      } else if (isVisited) {
        ctx.fillStyle = PALETTE.visitedEmber;
        ctx.fillRect(px, py, tileSize, tileSize);
      }
      
      if (isPlayer) {
        ctx.fillStyle = '#ff7a18';
        ctx.beginPath();
        ctx.arc(px + tileSize / 2, py + tileSize / 2, tileSize / 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  
  for (const emberIdx of collected.embers) {
    if (emberIdx < level.embers.length) {
      const ember = level.embers[emberIdx];
      const px = startX + ember.x * tileSize + tileSize / 2;
      const py = startY + ember.y * tileSize + tileSize / 2;
      
      const idx = ember.y * level.grid.cols + ember.x;
      if (visitedCells.has(idx)) {
        ctx.fillStyle = PALETTE.visitedEmber;
        ctx.beginPath();
        ctx.arc(px, py, tileSize / 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  
  if (collected.waypoint) {
    const wp = collected.waypoint;
    const wpX = startX + wp.x * tileSize + tileSize / 2;
    const wpY = startY + wp.y * tileSize + tileSize / 2;
    
    ctx.fillStyle = PALETTE.exitBeacon;
    ctx.beginPath();
    ctx.arc(wpX, wpY, 4, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.strokeStyle = PALETTE.exitBeacon;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(wpX, wpY);
    ctx.lineTo(wpX, wpY + 6);
    ctx.stroke();
  }
}