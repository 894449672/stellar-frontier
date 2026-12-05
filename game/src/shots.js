// Stellar Frontier — screenshot scenes.
// One job: put a fresh state into a named, deterministic mission moment
// (board / detail / mining / win) so the screenshots are real renders of
// this code. The scenes reuse the same numbers the live game produces:
// ore and credits are exactly what discovering and mining those planets
// would have given.
import { PLANETS } from './config.js';

/**
 * Stage the named scene on `state` and return the banner HTML to show
 * for it (an empty string when no banner belongs to the scene).
 */
export function stageShot(name, state, showBanner) {
  state.started = true;
  if (name === 'detail') {
    state.ship = { x: 600, y: 150, vx: 0.4, vy: 0.2, angle: 0.3 };
    state.visited = { Aurelia: true, Tharsis: true };
    state.ore = 34;
    state.credits = 75;
    state.fuel = 72;
    state.log = [
      'Discovered Tharsis — Red volcanic world, hot vents (+5 cr)',
      'Mined Aurelia: +18 ore, +15 cr, +10 fuel',
      'Discovered Aurelia — Golden desert world, rich in ore (+5 cr)',
      'Launched from Helios Station.',
    ];
    state.waypoint = { x: 640, y: 82 };
    return '';
  }
  if (name === 'mining') {
    state.ship = { x: 980, y: 175, vx: 0, vy: 0, angle: -1.2 };
    state.visited = { Aurelia: true, Tharsis: true, Kestrel: true };
    state.mined = { Aurelia: true, Tharsis: true };
    state.ore = 54;
    state.credits = 95;
    state.fuel = 58;
    state.docked = PLANETS[2];
    state.log = [
      'Docked at Kestrel — mining…',
      'Mined Tharsis: +16 ore, +15 cr, +10 fuel',
      'Discovered Kestrel — Teal ocean world, deep mines (+5 cr)',
      'Discovered Tharsis — Red volcanic world, hot vents (+5 cr)',
    ];
    return '';
  }
  if (name === 'win') {
    state.ship = { x: 160, y: 240, vx: 0, vy: 0, angle: 0 };
    state.visited = { Aurelia: true, Tharsis: true, Kestrel: true, Nereid: true, 'Voss Prime': true };
    state.mined = { Aurelia: true, Tharsis: true, Kestrel: true, Nereid: true, 'Voss Prime': true };
    state.ore = 86;
    state.credits = 210;
    state.fuel = 64;
    state.log = [
      'Returned home with 86 ore. Mission complete! (+50 cr)',
      'Mined Voss Prime: +17 ore, +15 cr, +10 fuel',
      'Discovered Voss Prime — Orange jungle world, dense veins (+5 cr)',
      'Discovered Nereid — Violet ice world, crystal ore (+5 cr)',
    ];
    state.over = true;
    state.won = true;
    return 'MISSION COMPLETE &#127942;<small>All 5 planets visited &middot; 86 ore delivered &middot; 210 credits &middot; press R to fly again</small>';
  }
  // board: mid-mission, ship en route, two sites found.
  state.ship = { x: 480, y: 230, vx: 0.8, vy: -0.3, angle: -0.2 };
  state.visited = { Aurelia: true, Tharsis: true };
  state.ore = 34;
  state.credits = 75;
  state.fuel = 78;
  state.log = [
    'Discovered Tharsis — Red volcanic world, hot vents (+5 cr)',
    'Mined Aurelia: +18 ore, +15 cr, +10 fuel',
    'Discovered Aurelia — Golden desert world, rich in ore (+5 cr)',
    'Launched from Helios Station.',
  ];
  state.waypoint = { x: 640, y: 82 };
  return '';
}
