import { PALETTE } from '../config/palette.js';
import { CAMERA } from './camera.js';

export function paintWalker(ctx, walker, lantern, timeMs) {
  const bx = walker.px + CAMERA.offsetX;
  const by = walker.py + CAMERA.offsetY;
  
  ctx.save();
  ctx.translate(bx, by);
  
  const bob = Math.sin(timeMs / 200) * 3;
  
  ctx.fillStyle = '#3ad0c0';
  ctx.strokeStyle = '#0b1523';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, bob, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  
  ctx.fillStyle = '#123a44';
  ctx.beginPath();
  ctx.arc(0, bob - 10, 8, 0, Math.PI);
  ctx.fill();
  
  const facingOffset = 10;
  let lanternOffsetX = 0;
  let lanternOffsetY = 0;
  if (walker.facing === 'north') {
    lanternOffsetY = -facingOffset;
  } else if (walker.facing === 'south') {
    lanternOffsetY = facingOffset;
  } else if (walker.facing === 'west') {
    lanternOffsetX = -facingOffset;
  } else if (walker.facing === 'east') {
    lanternOffsetX = facingOffset;
  }
  
  ctx.fillStyle = '#ffb765';
  ctx.beginPath();
  ctx.arc(lanternOffsetX, lanternOffsetY + bob - 10, 6, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.strokeStyle = '#ffb765';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, bob);
  ctx.lineTo(lanternOffsetX, lanternOffsetY + bob - 10);
  ctx.stroke();
  
  ctx.restore();
}