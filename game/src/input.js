// Stellar Frontier — keyboard and mouse input.
// One job: listen for keys and clicks and turn them into game actions.
// It holds the set of keys currently down and calls back into main.js;
// it knows nothing about planets, ore or the rules.
import { PLANETS, WORLD_HEIGHT, WORLD_WIDTH } from './config.js';
import { distance } from './world.js';

/**
 * Attach the controls. `actions` supplies what input triggers:
 * start(), restart(), mineDocked(), scanPlanet(planet) and
 * setWaypoint(x, y). Returns the live `keys` map (key name -> true).
 */
export function attachInput(canvas, actions) {
  const keys = {};

  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
      event.preventDefault();
    }
    keys[event.key] = true;
    if (event.key === 'r' || event.key === 'R') actions.restart();
    if (event.key === 'e' || event.key === 'E') actions.mineDocked();
    actions.start();
  });
  window.addEventListener('keyup', (event) => {
    keys[event.key] = false;
  });

  canvas.addEventListener('click', (event) => {
    actions.start();
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (WORLD_WIDTH / rect.width);
    const y = (event.clientY - rect.top) * (WORLD_HEIGHT / rect.height);
    let clicked = null;
    for (const planet of PLANETS) {
      if (distance({ x, y }, planet) < planet.r + 10) clicked = planet;
    }
    if (clicked) {
      actions.scanPlanet(clicked);
      actions.setWaypoint(clicked.x, clicked.y);
    } else {
      actions.setWaypoint(x, y);
    }
  });

  return keys;
}
