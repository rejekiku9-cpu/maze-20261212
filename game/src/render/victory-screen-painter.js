import { GAME_BALANCE } from '../config/game-balance.js';
import { PALETTE } from '../config/palette.js';
import { CAMERA } from './camera.js';

export function paintVictoryScreen(ctx, width, height, tracker, level, timeMs) {
  ctx.fillStyle = PALETTE.background;
  ctx.fillRect(0, 0, width, height);
  
  ctx.font = 'bold 36px sans-serif';
  ctx.fillStyle = PALETTE.exitBeacon;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  if (level.levelNumber >= GAME_BALANCE.LEVELS) {
    ctx.font = 'bold 48px sans-serif';
    ctx.fillText('THE WELL IS LIT', width / 2, height / 2 - 60);
  } else {
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText('LEVEL CLEAR', width / 2, height / 2 - 60);
  }
  
  ctx.font = '16px sans-serif';
  ctx.fillStyle = PALETTE.corridorGlow;
  
  const minutes = Math.floor(tracker.elapsedMs / 60000);
  const seconds = Math.floor((tracker.elapsedMs % 60000) / 1000);
  const tenths = Math.floor((tracker.elapsedMs % 1000) / 100);
  ctx.fillText(`Level ${level.levelNumber}`, width / 2, height / 2 - 20);
  
  const emberBonus = tracker.collected.embers.size * GAME_BALANCE.BONUS_PER_EMBER;
  const timeBonus = Math.max(0, 60000 - tracker.elapsedMs);
  const score = GAME_BALANCE.BONUS_PER_LEVEL + emberBonus + Math.floor(timeBonus / 10) * GAME_BALANCE.BONUS_PER_SECOND_LEFT;
  
  ctx.fillText(`RUN TIME ${minutes}:${seconds.toString().padStart(2, '0')}.${tenths}`, width / 2, height / 2 + 5);
  ctx.fillText(`EMBERS ${tracker.collected.embers.size} x ${Math.round(emberBonus)} BONUS`, width / 2, height / 2 + 30);
  ctx.fillText(`TIME BONUS ${Math.round(timeBonus)}`, width / 2, height / 2 + 50);
  ctx.fillText(`TOTAL SCORE ${Math.round(score)}`, width / 2, height / 2 + 75);
  ctx.fillText(`TOTAL RUNS ${tracker.runCount}`, width / 2, height / 2 + 100);
  
  if (level.levelNumber < GAME_BALANCE.LEVELS) {
    ctx.fillText(`Press ENTER for Level ${level.levelNumber + 1}`, width / 2, height / 2 + 150);
  } else {
    ctx.fillText('Press ENTER to begin anew', width / 2, height / 2 + 150);
  }
}