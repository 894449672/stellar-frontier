// Stellar Frontier — the simulation: ship physics, discovery, mining,
// fuel, asteroids and the win/lose rules. One job: given a state and the
// keys held down, advance the world one frame. It draws nothing and
// touches no DOM except through the callbacks main.js passes in.
import {
  ASTEROIDS, GOAL_ORE, GOAL_SITES, HOME_BASE, PLANETS,
  START_CREDITS, START_FUEL, WORLD_HEIGHT, WORLD_WIDTH, allBodies,
} from './config.js';

/** A fresh mission: ship beside home, full fuel, empty cargo, empty log. */
export function freshState() {
  return {
    ship: { x: HOME_BASE.x + 70, y: HOME_BASE.y, vx: 0, vy: 0, angle: 0 },
    fuel: START_FUEL,
    ore: 0,
    credits: START_CREDITS,
    visited: {},
    mined: {},
    log: [
      'Launched from Helios Station.',
      'Mission: visit all 5 planets, mine 60+ ore, return home.',
    ],
    waypoint: null,
    docked: null,
    dockTimer: 0,
    over: false,
    won: false,
    lost: false,
    time: 0,
    started: false,
  };
}

/** Distance between two points with x/y. */
export function distance(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/** Add a line to the discovery log (newest first, at most five). */
export function addLog(state, message) {
  state.log.unshift(message);
  if (state.log.length > 5) state.log.length = 5;
}

/** First visit to a planet: mark it, pay the discovery bonus, log it. */
export function discoverPlanet(state, planet, onStatus) {
  if (state.visited[planet.name]) return;
  state.visited[planet.name] = true;
  state.credits += 5;
  addLog(state, `Discovered ${planet.name} — ${planet.desc} (+5 cr)`);
  if (onStatus) onStatus(`Discovered ${planet.name} — ${visitedCount(state)}/${GOAL_SITES} sites`);
}

export function visitedCount(state) {
  return Object.keys(state.visited).length;
}

/** Mine a docked planet once: ore, credits and a fuel top-up. */
export function minePlanet(state, planet, onStatus) {
  if (state.mined[planet.name]) {
    addLog(state, `${planet.name} already mined out.`);
    return;
  }
  state.mined[planet.name] = true;
  state.ore += planet.ore;
  state.credits += 15;
  state.fuel = Math.min(START_FUEL, state.fuel + 10);
  addLog(state, `Mined ${planet.name}: +${planet.ore} ore, +15 cr, +10 fuel`);
  if (onStatus) onStatus(`Mined ${planet.name} — ore ${state.ore}`);
  if (state.ore >= GOAL_ORE && visitedCount(state) >= GOAL_SITES) {
    addLog(state, 'Cargo full (60+ ore). Return to Helios Station!');
  }
}

function nearestBody(state) {
  let best = null;
  let bestDistance = Infinity;
  for (const body of allBodies()) {
    const d = distance(state.ship, body);
    if (d < bestDistance) {
      bestDistance = d;
      best = body;
    }
  }
  return { body: best, d: bestDistance };
}

/** Win when home with all sites and 60+ ore; lose when fuel runs out away from home. */
export function checkWinLose(state, onWin, onLose) {
  if (state.over) return;
  const homeDistance = distance(state.ship, HOME_BASE);
  if (visitedCount(state) >= GOAL_SITES && state.ore >= GOAL_ORE && homeDistance < HOME_BASE.r + 22) {
    state.over = true;
    state.won = true;
    state.credits += 50;
    addLog(state, `Returned home with ${state.ore} ore. Mission complete! (+50 cr)`);
    if (onWin) onWin();
  } else if (state.fuel <= 0 && homeDistance > HOME_BASE.r + 22) {
    state.over = true;
    state.lost = true;
    addLog(state, 'Fuel exhausted. Ship stranded in deep space.');
    if (onLose) onLose();
  }
}

/** One simulation frame: thrust, waypoint autopilot, drift, asteroids,
 *  discovery and docking. `keys` maps held key names to true. */
export function updateWorld(state, keys, callbacks) {
  if (!state.started || state.over) return;
  state.time += 1;
  const ship = state.ship;
  let thrusting = false;

  let ax = 0;
  let ay = 0;
  if (keys.ArrowLeft || keys.a) ax -= 1;
  if (keys.ArrowRight || keys.d) ax += 1;
  if (keys.ArrowUp || keys.w) ay -= 1;
  if (keys.ArrowDown || keys.s) ay += 1;
  if (ax !== 0 || ay !== 0) {
    const len = Math.sqrt(ax * ax + ay * ay);
    ship.vx += (ax / len) * 0.14;
    ship.vy += (ay / len) * 0.14;
    ship.angle = Math.atan2(ay, ax);
    thrusting = true;
  }

  if (state.waypoint) {
    const dx = state.waypoint.x - ship.x;
    const dy = state.waypoint.y - ship.y;
    const dd = Math.sqrt(dx * dx + dy * dy);
    if (dd < 14) {
      state.waypoint = null;
    } else {
      ship.vx += (dx / dd) * 0.09;
      ship.vy += (dy / dd) * 0.09;
      ship.angle = Math.atan2(dy, dx);
      thrusting = true;
    }
  }

  if (keys[' ']) {
    ship.vx *= 0.88;
    ship.vy *= 0.88;
  }
  if (thrusting) state.fuel = Math.max(0, state.fuel - 0.09);

  ship.vx *= 0.992;
  ship.vy *= 0.992;
  const speed = Math.sqrt(ship.vx * ship.vx + ship.vy * ship.vy);
  if (speed > 4.2) {
    ship.vx *= 4.2 / speed;
    ship.vy *= 4.2 / speed;
  }
  ship.x += ship.vx;
  ship.y += ship.vy;
  ship.x = Math.max(16, Math.min(WORLD_WIDTH - 16, ship.x));
  ship.y = Math.max(56, Math.min(WORLD_HEIGHT - 16, ship.y));

  for (const rock of ASTEROIDS) {
    rock.x += rock.vx;
    rock.y += rock.vy;
    if (rock.x < 20 || rock.x > WORLD_WIDTH - 20) rock.vx *= -1;
    if (rock.y < 20 || rock.y > WORLD_HEIGHT - 20) rock.vy *= -1;
    if (distance(ship, rock) < rock.r + 12) {
      ship.vx = -ship.vx * 0.7;
      ship.vy = -ship.vy * 0.7;
      state.fuel = Math.max(0, state.fuel - 5);
      addLog(state, 'Asteroid hit! Hull scraped, -5 fuel.');
      rock.x += rock.vx * 6;
      rock.y += rock.vy * 6;
    }
  }

  const near = nearestBody(state);
  state.docked = null;
  if (near.d < near.body.r + 22) {
    if (near.body === HOME_BASE) {
      state.docked = HOME_BASE;
      state.fuel = Math.min(START_FUEL, state.fuel + 0.4);
      if (state.fuel > 99 && callbacks.onStatus) callbacks.onStatus('Docked at Helios Station — refuelled');
    } else {
      discoverPlanet(state, near.body, callbacks.onStatus);
      if (speed < 1.4) {
        state.docked = near.body;
        state.dockTimer += 1;
        if (state.dockTimer === 45) minePlanet(state, near.body, callbacks.onStatus);
      } else {
        state.dockTimer = 0;
      }
    }
  } else {
    state.dockTimer = 0;
  }

  checkWinLose(state, callbacks.onWin, callbacks.onLose);
}
