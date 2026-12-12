import { GAME_BALANCE } from '../config/game-balance.js';
import { lanternRadius } from '../player/lantern-state.js';
import { CAMERA, cellCenter } from './camera.js';

export function paintFog(ctx, walker, lantern, flare, visitedCells, level) {
  let cx = walker.px + CAMERA.offsetX;
  let cy = walker.py + CAMERA.offsetY;
  
  if (!Number.isFinite(cx) || !Number.isFinite(cy)) {
    const startCenter = cellCenter(Math.floor(walker.px / CAMERA.TILE), Math.floor(walker.py / CAMERA.TILE));
    cx = startCenter.bx;
    cy = startCenter.by;
  }

  const flareActive = flare.active && flare.secondsLeft > 0;
  const flareRadiusBonus = flareActive ? GAME_BALANCE.FLARE_RADIUS * 30 : 0;
  const flareTimeRatio = flareActive ? flare.secondsLeft / GAME_BALANCE.FLARE_SECONDS : 1;
  let radiusPx = Math.max(0, lanternRadius(lantern) * 42 + (flareRadiusBonus * flareTimeRatio));
  
  if (!Number.isFinite(radiusPx)) {
    radiusPx = 200;
  }

  ctx.fillStyle = 'rgba(5, 7, 14, 0.82)';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  ctx.globalCompositeOperation = 'destination-out';

  const lightGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radiusPx);
  lightGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  lightGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = lightGrad;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  ctx.globalCompositeOperation = 'source-over';
  const warmGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radiusPx * 0.8);
  warmGrad.addColorStop(0, 'rgba(242, 166, 90, 0.16)');
  warmGrad.addColorStop(1, 'rgba(242, 166, 90, 0)');
  ctx.fillStyle = warmGrad;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.globalCompositeOperation = 'destination-out';

  ctx.globalAlpha = 0.45;
  for (const idx of visitedCells) {
    const y = Math.floor(idx / level.grid.cols);
    const x = idx % level.grid.cols;
    const center = cellCenter(x, y);
    
    const dist = Math.hypot(center.bx - cx, center.by - cy);
    if (dist < radiusPx * 1.8) {
      ctx.beginPath();
      ctx.arc(center.bx, center.by, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
}