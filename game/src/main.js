import { createGameLoop } from './core/game-loop.js';
import { createKeyboardController } from './input/keyboard-controller.js';
import { createMouseController } from './input/mouse-controller.js';
import { createStage } from './render/canvas-stage.js';

const canvas = document.getElementById('emberway-canvas');
const stage = createStage(canvas);

const keyboardController = createKeyboardController();
keyboardController._canvas = canvas;

const mouseController = createMouseController(canvas);

const gameLoop = createGameLoop(canvas, keyboardController, mouseController);

let lastTime = 0;
const MIN_DT = 16;
const MAX_DT = 100;

function gameTick(timestamp) {
  let dt = timestamp - lastTime;
  dt = Math.min(Math.max(dt, MIN_DT), MAX_DT);
  lastTime = timestamp;

  if (gameLoop.getMode() === 'title') {
    if (keyboardController.keys.has('enter')) {
      gameLoop.startPlay();
      keyboardController.keys.delete('enter');
    }
  } else if (gameLoop.getMode() === 'victory') {
    if (keyboardController.keys.has('enter')) {
      const level = gameLoop.getLevel();
      if (level && level.levelNumber >= 7) {
        gameLoop.setMode('end');
      } else {
        gameLoop.nextLevel();
      }
      keyboardController.keys.delete('enter');
    }
  } else if (gameLoop.getMode() === 'end') {
    if (keyboardController.keys.has('enter')) {
      gameLoop.setMode('title');
      gameLoop.restartRun();
      keyboardController.keys.delete('enter');
    }
  } else if (gameLoop.getMode() === 'gameover') {
    if (keyboardController.keys.has('enter')) {
      gameLoop.setMode('title');
      gameLoop.restartRun();
      keyboardController.keys.delete('enter');
    }
  }

  gameLoop.update(dt);
  gameLoop.draw();

  requestAnimationFrame(gameTick);
}

requestAnimationFrame(gameTick);