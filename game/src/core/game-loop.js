import { GAME_BALANCE } from '../config/game-balance.js';
import { PALETTE } from '../config/palette.js';
import { createWalker, tryStep, updateWalker, isStepComplete } from '../player/walker-motion.js';
import { createLantern, drainLantern, refillLantern, lanternRadius } from '../player/lantern-state.js';
import { createFlare, igniteFlare, updateFlare } from '../tools/flare-burst.js';
import { createGlimpse, activateGlimpse, updateGlimpse, findGlimpsePath } from '../tools/compass-glimpse.js';
import { createRunTracker, startRun, tickRun, finishRun } from '../core/run-tracker.js';
import { loadLedger, saveLedger } from '../core/progress-ledger.js';
import { paintMaze } from '../render/maze-painter.js';
import { paintFog } from '../render/fog-painter.js';
import { paintBeacon, paintGlimpsePath } from '../render/beacon-painter.js';
import { paintCollectibles } from '../render/collectible-painter.js';
import { paintWalker } from '../render/player-painter.js';
import { paintMinimap } from '../render/minimap-painter.js';
import { paintHud } from '../render/hud-painter.js';
import { paintTitleScreen } from '../render/title-screen-painter.js';
import { paintVictoryScreen } from '../render/victory-screen-painter.js';
import { createAudioSynthesizer } from '../audio/audio-synthesizer.js';
import { createRandomSource } from './random-source.js';
import { buildLevel } from '../generator/level-architect.js';

const TILE = 42;

let visitedCells = new Set();

export function createGameLoop(canvas, keyboardController, mouseController) {
  let mode = 'title';
  let level = null;
  let walker = null;
  let lantern = null;
  let tools = null;
  let rng = null;
  let currentLevelNum = 0;
  let lowOilPlayed = false;
  let audio = null;
  let ledger = loadLedger();
  let seed = 1;
  let minimapVisible = true;
  let exitSeen = false;

  let tracker = createRunTracker();

  function startLevel(levelNum) {
    visitedCells = new Set();
    rng = createRandomSource(seed + levelNum);
    level = buildLevel(levelNum, rng);
    mode = 'play';
    startRun(tracker);
    walker = createWalker(level);
    lantern = createLantern();
    tools = {
      flare: { count: GAME_BALANCE.FLARE_COUNT_START + levelNum * 0, active: false, secondsLeft: 0 },
      glimpse: { count: GAME_BALANCE.GLIMPSE_COUNT_START + levelNum * 0, active: false, secondsLeft: 0 }
    };
    walker.gridX = level.start.x;
    walker.gridY = level.start.y;
    walker.px = walker.gridX * TILE + TILE / 2;
    walker.py = walker.gridY * TILE + TILE / 2;
    walker.targetX = walker.gridX;
    walker.targetY = walker.gridY;
    visitedCells.add(walker.gridY * level.grid.cols + walker.gridX);
    walker.stepPending = false;
    lowOilPlayed = false;
    exitSeen = false;
    minimapVisible = true;
  }

  function handleInput() {
    keyboardController.capIntents();
    
    if (isStepComplete(walker) && !walker.stepPending) {
      const intent = keyboardController.peekStepIntent();
      if (intent) {
        tryStep(walker, intent, level, tracker.keys, visitedCells);
        keyboardController.consumeStepIntent();
      } else {
        const keys = keyboardController.keys;
        if (!keyboardController.hasIntent()) {
          if (keys.has('arrowup') || keys.has('w')) {
            if (tryStep(walker, { dx: 0, dy: -1 }, level, tracker.keys, visitedCells)) {
              keyboardController.consumeStepIntent();
            }
          } else if (keys.has('arrowright') || keys.has('d')) {
            if (tryStep(walker, { dx: 1, dy: 0 }, level, tracker.keys, visitedCells)) {
              keyboardController.consumeStepIntent();
            }
          } else if (keys.has('arrowdown') || keys.has('s')) {
            if (tryStep(walker, { dx: 0, dy: 1 }, level, tracker.keys, visitedCells)) {
              keyboardController.consumeStepIntent();
            }
          } else if (keys.has('arrowleft') || keys.has('a')) {
            if (tryStep(walker, { dx: -1, dy: 0 }, level, tracker.keys, visitedCells)) {
              keyboardController.consumeStepIntent();
            }
          }
        }
      }
    }

    const keys = keyboardController.keys;
    if (keys.has('m')) {
      minimapVisible = !minimapVisible;
      keyboardController.clearIntents();
      return;
    }

    if (keys.has('1')) {
      if (tools.flare.count > 0) {
        tools.flare.count--;
        igniteFlare(tools.flare);
      }
      return;
    }

    if (keys.has('2')) {
      if (tools.glimpse.count > 0) {
        const path = findGlimpsePath(level, walker.gridX, walker.gridY);
        if (path) {
          tools.glimpse.count--;
          activateGlimpse(tools.glimpse, path);
        }
      }
      return;
    }

    if (keys.has('r')) {
      restartRun();
      keyboardController.clearIntents();
      return;
    }

    
  }

  function checkCollectibles() {
    const cellKey = (walker.gridY * level.grid.cols + walker.gridX);
    const cell = level.grid.cells[cellKey];

    const emberIdx = level.embers.findIndex(e => e.x === walker.gridX && e.y === walker.gridY);
    if (emberIdx !== -1 && !tracker.collected.embers.has(emberIdx)) {
      tracker.collected.embers.add(emberIdx);
      tracker.score += GAME_BALANCE.BONUS_PER_EMBER;
      if (audio) audio.playEmber();
    }

    const fireflyIdx = level.fireflies.findIndex(f => f.x === walker.gridX && f.y === walker.gridY);
    if (fireflyIdx !== -1 && !tracker.collected.fireflies.has(fireflyIdx)) {
      tracker.collected.fireflies.add(fireflyIdx);
      refillLantern(lantern, GAME_BALANCE.FIRE_OIL_RESTORE);
      if (audio) audio.playFirefly();
    }

    const keyIdx = level.keys.findIndex(k => k.x === walker.gridX && k.y === walker.gridY);
    if (keyIdx !== -1 && !tracker.collected.keys.has(keyIdx)) {
      tracker.collected.keys.add(keyIdx);
      tracker.keys.add('key');
      if (audio) audio.playUnlock();
    }

    for (const gate of level.gates) {
      if (gate.x === walker.gridX && gate.y === walker.gridY && gate.locked) {
        if (tracker.keys.has('key')) {
          tracker.keys.delete('key');
          gate.locked = false;
          if (audio) audio.playUnlock();
        }
      }
    }

    if (tracker.collected.waypoint && 
        walker.gridX === tracker.collected.waypoint.x && 
        walker.gridY === tracker.collected.waypoint.y) {
      tracker.collected.waypoint = null;
    }

    if (walker.gridX === level.exit.x && walker.gridY === level.exit.y) {
      if (mode === 'play') completeRun();
    }
  }

  function completeRun() {
    const levelBalance = {
      BONUS_PER_EMBER: GAME_BALANCE.BONUS_PER_EMBER,
      BONUS_PER_LEVEL: GAME_BALANCE.BONUS_PER_LEVEL,
      BONUS_PER_SECOND_LEFT: GAME_BALANCE.BONUS_PER_SECOND_LEFT
    };
    finishRun(tracker, level, levelBalance);
    ledger.totalRuns = Math.min((ledger.totalRuns || 0) + 1, 9999);
    ledger.lifetimeEmbers = (ledger.lifetimeEmbers || 0) + tracker.collected.embers.size;
    ledger.bestTimes[level.levelNumber] = tracker.elapsedMs;
    saveLedger(ledger);
    mode = 'victory';
    if (audio) audio.playVictory();
  }

  function update(dtMs) {
    try {
      if (mode === 'title') return;

      if (mode === 'play') {
        handleInput();
        tickRun(tracker, dtMs);

        let stepsTakenThisFrame = 0;
        const prevGridX = walker.gridX;
        const prevGridY = walker.gridY;
        updateWalker(walker, dtMs);
        if (isStepComplete(walker) && prevGridX !== walker.gridX && prevGridY !== walker.gridY) {
          stepsTakenThisFrame = 1;
        }
        drainLantern(lantern, dtMs, stepsTakenThisFrame);
        updateFlare(tools.flare, dtMs);
        updateGlimpse(tools.glimpse, dtMs);

        checkCollectibles();

        if (lantern.oil <= GAME_BALANCE.LOW_OIL_THRESHOLD && !lowOilPlayed) {
          if (audio) audio.playLowOil();
          lowOilPlayed = true;
        }
        if (lantern.oil > GAME_BALANCE.LOW_OIL_THRESHOLD) {
          lowOilPlayed = false;
        }

        if (lantern.oil <= 0) {
          mode = 'gameover';
          if (audio) {
            for (let i = 0; i < 3; i++) {
              setTimeout(() => audio.playLowOil(), i * 200);
            }
          }
        }
      }
    } catch (err) { }
  }
  
  function draw() {
    const canvas = keyboardController._canvas || document.getElementById('emberway-canvas');
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const timeMs = tracker ? tracker.elapsedMs : 0;
    try {
      if (mode === 'title') {
        paintTitleScreen(ctx, width, height, timeMs);
        return;
      }

      if (mode === 'end') {
        ctx.fillStyle = PALETTE.background;
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = PALETTE.exitBeacon;
        ctx.font = 'bold 48px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('THE WELL IS LIT', width / 2, height / 2);
        ctx.font = '20px sans-serif';
        ctx.fillText(`Total Embers Collected: ${ledger.lifetimeEmbers || 0}`, width / 2, height / 2 + 60);
        ctx.fillText('Press ENTER to begin anew', width / 2, height / 2 + 100);
        return;
      }

      if (mode === 'victory') {
        paintVictoryScreen(ctx, width, height, tracker, level, timeMs);
        return;
      }

      if (mode === 'gameover') {
        ctx.fillStyle = PALETTE.background;
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = '#ff6b6b';
        ctx.font = 'bold 48px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('LANTERN DIMMED', width / 2, height / 2 - 20);
        ctx.font = '20px sans-serif';
        ctx.fillText('Oil Exhausted', width / 2, height / 2 + 30);
        ctx.fillText('Press ENTER to begin anew', width / 2, height / 2 + 80);
        return;
      }

      if (mouseController) {
        const waypointCell = mouseController.consumeWaypoint();
        if (waypointCell) {
          if (waypointCell.x >= 0 && waypointCell.x < level.grid.cols && 
              waypointCell.y >= 0 && waypointCell.y < level.grid.rows) {
            tracker.collected.waypoint = { x: waypointCell.x, y: waypointCell.y };
          }
        }
      }
      
      if (walker && level) {
        const dx = Math.abs(walker.gridX - level.exit.x);
        const dy = Math.abs(walker.gridY - level.exit.y);
        exitSeen = Math.max(dx, dy) <= 5;
      }

      paintMaze(ctx, level, visitedCells, tracker.collected.waypoint);
      paintCollectibles(ctx, level, tracker.collected, timeMs);
      paintFog(ctx, walker, lantern, tools.flare, visitedCells, level);
      paintGlimpsePath(ctx, tools.glimpse, level, timeMs);
      paintBeacon(ctx, level, timeMs);
      paintWalker(ctx, walker, lantern, timeMs);
      if (minimapVisible) {
        paintMinimap(ctx, level, visitedCells, walker, tracker.collected, exitSeen, width, height);
      }
      paintHud(ctx, tracker, lantern, tools, level, tracker.keys);
    } catch (err) { }
  }

  function restartRun() {
    mode = 'play';
    currentLevelNum = 0;
    startLevel(1);
  }

  function nextLevel() {
    if (level.levelNumber >= GAME_BALANCE.LEVELS) {
      mode = 'end';
      return;
    }
    startLevel(level.levelNumber + 1);
  }

  function enterTitle() {
    mode = 'title';
  }

  function startPlay() {
    mode = 'play';
    currentLevelNum = 0;
    startLevel(1);
    audio = createAudioSynthesizer();
  }

  return {
    update,
    draw,
    getMode: () => mode,
    setMode: (m) => { mode = m; },
    getTracker: () => tracker,
    getLevel: () => level,
    getWalker: () => walker,
    getLantern: () => lantern,
    getTools: () => tools,
    getLedger: () => ledger,
    checkCollectibles,
    completeRun,
    restartRun,
    nextLevel,
    enterTitle,
    startPlay
  };
}