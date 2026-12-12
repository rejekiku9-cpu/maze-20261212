import { PALETTE } from '../config/palette.js';
import { CAMERA, cellTopLeft, cellCenter } from './camera.js';

export function paintBeacon(ctx, level, timeMs) {
  const pos = cellCenter(level.exit.x, level.exit.y);
  
  ctx.save();
  ctx.translate(pos.bx, pos.by);
  
  const pillarHeight = 40;
  ctx.fillStyle = PALETTE.exitBeacon;
  ctx.fillRect(-5, -pillarHeight, 10, pillarHeight);
  
  const gradient = ctx.createRadialGradient(0, -pillarHeight, 0, 0, -pillarHeight, 26);
  gradient.addColorStop(0, 'rgba(255,209,102,0.35)');
  gradient.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, -pillarHeight, 26, 0, Math.PI * 2);
  ctx.fill();
  
  const pulseRadius = Math.max(0.1, 10 + Math.sin(timeMs / 1600) * 16);
  const ringPulse = Math.sin(timeMs / 1600) * 0.5 + 0.5;
  
  ctx.strokeStyle = PALETTE.exitBeacon;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, pulseRadius, 0, Math.PI * 2);
  ctx.stroke();
  
  ctx.restore();
}

export function paintGlimpsePath(ctx, glimpse, level, timeMs) {
  if (!glimpse.secondsLeft || glimpse.secondsLeft <= 0) return;
  if (!glimpse.path || glimpse.path.length < 2) return;
  
  const alpha = glimpse.secondsLeft / 3.5;
  ctx.save();
  ctx.globalAlpha = alpha * 0.8;
  ctx.strokeStyle = PALETTE.accentTeal;
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 4]);
  
  ctx.beginPath();
  for (let i = 0; i < glimpse.path.length; i++) {
    const cellX = glimpse.path[i].x;
    const cellY = glimpse.path[i].y;
    const pos = cellCenter(cellX, cellY);
    const px = pos.bx;
    const py = pos.by;
    if (i === 0) {
      ctx.moveTo(px, py);
    } else {
      ctx.lineTo(px, py);
    }
  }
  ctx.stroke();
  ctx.restore();
}

export function paintExitArrow(ctx, walker, level, width, height) {
  const screenCenterX = width / 2;
  const screenCenterY = height / 2;
  
  const pos = cellCenter(level.exit.x, level.exit.y);
  const exitBx = pos.bx;
  const exitBy = pos.by;
  
  const inBounds = exitBx > 0 && exitBx < width && exitBy > 0 && exitBy < height;
  if (inBounds) return;
  
  const angle = Math.atan2(exitBy - screenCenterY, exitBx - screenCenterX);
  const arrowSize = 12;
  const arrowOffset = 25;
  
  const ax = screenCenterX + Math.cos(angle) * arrowOffset;
  const ay = screenCenterY + Math.sin(angle) * arrowOffset;
  
  ctx.fillStyle = PALETTE.exitBeacon;
  ctx.beginPath();
  ctx.moveTo(ax, ay - arrowSize);
  ctx.lineTo(ax - arrowSize * 0.5, ay + arrowSize);
  ctx.lineTo(ax + arrowSize * 0.5, ay + arrowSize);
  ctx.closePath();
  ctx.fill();
}