export function createRunTracker() {
  return {
    runCount: 0,
    elapsedMs: 0,
    score: 0,
    embers: 0,
    startedAt: 0,
    finishedMs: 0,
    bestByLevel: {},
    collected: {
      embers: new Set(),
      keys: new Set(),
      waypoint: null,
      fireflies: new Set()
    },
    keys: new Set()
  };
}

export function startRun(tracker) {
  tracker.startedAt = performance.now();
  tracker.elapsedMs = 0;
  tracker.score = 0;
  tracker.collected = {
    embers: new Set(),
    keys: new Set(),
    waypoint: null,
    fireflies: new Set()
  };
  tracker.keys = new Set();
}

export function tickRun(tracker, dtMs) {
  tracker.elapsedMs += dtMs;
}

export function finishRun(tracker, level, levelBalance) {
  const now = performance.now();
  tracker.finishedMs = now;
  tracker.elapsedMs = now - tracker.startedAt;
  
  const emberBonus = tracker.collected.embers.size * levelBalance.BONUS_PER_EMBER;
  const timeBonus = Math.max(0, 120000 - tracker.elapsedMs);
  tracker.score = levelBalance.BONUS_PER_LEVEL + emberBonus + Math.floor(timeBonus / 10) * levelBalance.BONUS_PER_SECOND_LEFT;
  tracker.runCount++;
  
  const levelKey = level.levelNumber;
  if (!tracker.bestByLevel[levelKey] || tracker.elapsedMs < tracker.bestByLevel[levelKey]) {
    tracker.bestByLevel[levelKey] = tracker.elapsedMs;
  }
}