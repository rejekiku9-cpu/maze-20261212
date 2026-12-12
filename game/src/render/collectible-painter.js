import { PALETTE } from '../config/palette.js';
import { CAMERA, cellTopLeft, cellCenter } from './camera.js';

export function paintCollectibles(ctx, level, collected, timeMs) {
  ctx.fillStyle = PALETTE.keys;
  ctx.font = '16px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < level.keys.length; i++) {
    const k = level.keys[i];
    const pos = cellCenter(k.x, k.y);
    
    if (!collected.keys.has(i)) {
      ctx.fillStyle = PALETTE.keys;
      ctx.fillText('K', pos.bx, pos.by);
    }
  }

  ctx.fillStyle = PALETTE.fireflies;

  for (let i = 0; i < level.fireflies.length; i++) {
    const f = level.fireflies[i];
    const pos = cellCenter(f.x, f.y);
    
    const wiggled = Math.sin(timeMs / 200 + i) * 3;
    const ix = pos.bx + wiggled;
    const iy = pos.by + Math.sin(timeMs / 300 + i * 0.7) * 2;

    ctx.beginPath();
    ctx.arc(ix, iy, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = PALETTE.visitedEmber;

  for (let i = 0; i < level.embers.length; i++) {
    const e = level.embers[i];
    const pos = cellCenter(e.x, e.y);

    if (!collected.embers.has(i)) {
      const flicker = Math.sin(timeMs / 100 + i) * 0.3 + 0.7;
      ctx.fillStyle = PALETTE.visitedEmber;
      ctx.globalAlpha = flicker;

      ctx.beginPath();
      ctx.moveTo(pos.bx, pos.by - 4);
      ctx.lineTo(pos.bx - 3, pos.by + 3);
      ctx.lineTo(pos.bx + 3, pos.by + 3);
      ctx.closePath();
      ctx.fill();

      ctx.globalAlpha = 1;
    }
  }
}