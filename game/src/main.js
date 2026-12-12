import { RunState } from './run.js';
import { InputHandler } from './input.js';
import { renderGame } from './render.js';
import { setupShotScene } from './shots.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  const urlParams = new URLSearchParams(window.location.search);
  const shot = urlParams.get('shot');
  const seedParam = urlParams.get('seed');
  const seed = seedParam ? parseInt(seedParam) : 42;

  const run = new RunState(seed);
  const input = new InputHandler(canvas, run);

  if (shot) {
    setupShotScene(run, shot, seed);
  }

  function gameLoop() {
    renderGame(ctx, run, input);
    requestAnimationFrame(gameLoop);
  }

  requestAnimationFrame(gameLoop);
});
