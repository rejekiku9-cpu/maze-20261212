import { GAME_BALANCE } from '../config/game-balance.js';

export function createFlare() {
  return {
    active: false,
    secondsLeft: 0
  };
}

export function igniteFlare(flare) {
  flare.active = true;
  flare.secondsLeft = GAME_BALANCE.FLARE_SECONDS;
}

export function updateFlare(flare, dtMs) {
  if (!flare.active) return;
  flare.secondsLeft -= dtMs / 1000;
  if (flare.secondsLeft <= 0) {
    flare.active = false;
    flare.secondsLeft = 0;
  }
}