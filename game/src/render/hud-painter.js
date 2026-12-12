import { GAME_BALANCE } from '../config/game-balance.js';
import { PALETTE } from '../config/palette.js';
import { CAMERA } from './camera.js';

export function paintHud(ctx, tracker, lantern, tools, level, keysHeld) {
  const TILE = 42;
  const width = CAMERA.TILE * level.grid.cols;
  const height = 420;
  
  ctx.fillStyle = 'rgba(11,14,26,0.9)';
  ctx.fillRect(0, 0, width, 104);
  
  ctx.fillStyle = '#ffffff';
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  
  const minimapWidth = 190;
  const minimapHeight = 140;
  const minimapX = width - minimapWidth - 10;
  const minimapY = 10;
  
  const minutes = Math.floor(tracker.elapsedMs / 60000);
  const seconds = Math.floor((tracker.elapsedMs % 60000) / 1000);
  const tenths = Math.floor((tracker.elapsedMs % 1000) / 100);
  
  let bestTime = '';
  if (tracker.bestByLevel[level.levelNumber]) {
    const best = tracker.bestByLevel[level.levelNumber];
    const bestMins = Math.floor(best / 60000);
    const bestSecs = Math.floor((best % 60000) / 1000);
    bestTime = ` ${bestMins}:${bestSecs.toString().padStart(2, '0')}`;
  }
  
  const emberCount = level.embers.length - tracker.collected.embers.size;
  const keyCount = Array.from(keysHeld).filter(k => k === 'key').length;
  
  const hudText = `LEVEL ${level.levelNumber}   TIME ${minutes}:${seconds.toString().padStart(2, '0')}.${tenths}   SCORE ${tracker.score}   RUNS ${tracker.runCount}${bestTime}   EMBERS ${emberCount}   KEYS ${keyCount}`;
  
  ctx.fillText(hudText, 10, 20);
  
  const oilRatio = lantern.oil / GAME_BALANCE.OIL_MAX;
  const barW = 150;
  const barH = 12;
  const barX = 10;
  const barY = 45;
  
  if (oilRatio < 0.25) {
    ctx.fillStyle = PALETTE.corridorGlow;
    ctx.globalAlpha = 0.7;
    ctx.fillRect(barX, barY, barW * oilRatio, barH);
    ctx.globalAlpha = 1;
  } else {
    ctx.fillStyle = PALETTE.corridorGlow;
    ctx.fillRect(barX, barY, barW * oilRatio, barH);
  }
  
  if (oilRatio < GAME_BALANCE.LOW_OIL_THRESHOLD / GAME_BALANCE.OIL_MAX) {
    ctx.fillStyle = '#ff6b6b';
    ctx.font = '12px sans-serif';
    const oilPercent = Math.floor(oilRatio * 100);
    ctx.fillText(`${oilPercent}%`, barX + barW + 5, barY + barH / 2);
  }
  
  ctx.strokeStyle = '#444';
  ctx.lineWidth = 1;
  ctx.strokeRect(barX, barY, barW, barH);
  
  let toolX = width - 100;
  ctx.textAlign = 'right';
  
  if (tools.flare.count > 0) {
    ctx.fillStyle = PALETTE.corridorGlow;
    ctx.fillText(`FLARE x${tools.flare.count}`, toolX, barY + barH / 2);
    toolX -= 60;
  }
  
  if (tools.glimpse.count > 0) {
    ctx.fillStyle = PALETTE.accentTeal;
    ctx.fillText(`GLIMPSE x${tools.glimpse.count}`, toolX, barY + barH / 2);
  }
  
  ctx.textAlign = 'left';
}