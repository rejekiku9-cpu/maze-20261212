import { GAME_BALANCE } from '../config/game-balance.js';

export function createLantern() {
  return {
    oil: GAME_BALANCE.OIL_MAX,
    active: true,
    flareBoost: 0
  };
}

export function drainLantern(lantern, dtMs, stepsTaken) {
  const drainPerSecond = GAME_BALANCE.OIL_DRAIN_PER_SECOND;
  const stepDrain = stepsTaken * GAME_BALANCE.OIL_DRAIN_PER_STEP;
  const totalDrain = (drainPerSecond * dtMs / 1000) + stepDrain;
  lantern.oil = Math.max(0, lantern.oil - totalDrain);
}

export function refillLantern(lantern, amount) {
  lantern.oil = Math.min(GAME_BALANCE.OIL_MAX, lantern.oil + amount);
}

export function lanternRadius(lantern) {
  const radiusRatio = lantern.oil / GAME_BALANCE.OIL_MAX;
  const baseRadius = 3.0 + radiusRatio * 3.0;
  const flareRadius = (lantern.flareBoost > 0) ? GAME_BALANCE.FLARE_RADIUS : 0;
  return baseRadius + flareRadius;
}