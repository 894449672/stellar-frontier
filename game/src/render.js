// Stellar Frontier — drawing: starfield, planets, ship, asteroids, the
// HUD resource bar and the discovery log. One job: turn a state into a
// frame on the canvas. It never changes the state.
import {
  ASTEROIDS, GOAL_ORE, GOAL_SITES, HOME_BASE, NEBULAE, PLANETS,
  WORLD_HEIGHT, WORLD_WIDTH,
} from './config.js';
import { frameNoise, makeStars } from './random.js';
import { visitedCount } from './world.js';

const STARS = makeStars(WORLD_WIDTH, WORLD_HEIGHT);

function drawPlanet(ctx, state, planet) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(planet.x, planet.y, planet.r + 14, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  ctx.fill();
  if (planet.ring) {
    ctx.beginPath();
    ctx.ellipse(planet.x, planet.y, planet.r + 14, (planet.r + 14) * 0.28, -0.4, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  const glow = ctx.createRadialGradient(
    planet.x - planet.r * 0.35, planet.y - planet.r * 0.35, planet.r * 0.15,
    planet.x, planet.y, planet.r,
  );
  glow.addColorStop(0, '#ffffff');
  glow.addColorStop(0.25, planet.color);
  glow.addColorStop(1, '#0a0a18');
  ctx.beginPath();
  ctx.arc(planet.x, planet.y, planet.r, 0, Math.PI * 2);
  ctx.fillStyle = glow;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(planet.x, planet.y, planet.r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.arc(planet.x - 10, planet.y + 6, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(planet.x + 12, planet.y - 10, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(planet.name, planet.x, planet.y + planet.r + 18);
  if (state.visited[planet.name]) {
    ctx.fillStyle = '#7dff9a';
    ctx.font = '11px sans-serif';
    ctx.fillText(state.mined[planet.name] ? '✓ visited · mined' : '✓ visited', planet.x, planet.y + planet.r + 33);
  }
  ctx.restore();
}

function drawShip(ctx, state) {
  const ship = state.ship;
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  ctx.fillStyle = '#e8eefc';
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(-12, -10);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-12, 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2ec4b6';
  ctx.fillRect(-10, -3, 8, 6);
  const flame = frameNoise(state.time, 3);
  if (flame > 0.4) {
    ctx.fillStyle = '#ffb703';
    ctx.beginPath();
    ctx.moveTo(-12, -5);
    ctx.lineTo(-22 - flame * 6, 0);
    ctx.lineTo(-12, 5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  if (ship.y > 90) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SS FRONTIER', ship.x, ship.y - 20);
  }
}

/** The HUD bar: fuel gauge, ore, credits, sites visited, dock hint. */
function drawHud(ctx, state) {
  ctx.fillStyle = 'rgba(3,6,16,0.78)';
  ctx.fillRect(0, 0, WORLD_WIDTH, 46);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('STELLAR FRONTIER', 14, 29);
  ctx.fillStyle = '#dfe8ff';
  ctx.font = '13px sans-serif';
  ctx.fillText('Fuel', 210, 29);
  ctx.fillStyle = '#1d2a4a';
  ctx.fillRect(250, 16, 150, 14);
  ctx.fillStyle = state.fuel > 30 ? '#2ec4b6' : '#e4572e';
  ctx.fillRect(250, 16, 150 * (state.fuel / 100), 14);
  ctx.fillStyle = '#fff';
  ctx.fillText(`${Math.round(state.fuel)}%`, 408, 29);
  ctx.fillStyle = '#dfe8ff';
  ctx.fillText(`Ore  ${state.ore} / ${GOAL_ORE}`, 480, 29);
  ctx.fillText(`Credits  ${state.credits}`, 600, 29);
  ctx.fillText(`Sites  ${visitedCount(state)} / ${GOAL_SITES}`, 730, 29);
  ctx.fillText(
    state.docked
      ? `Docked: ${state.docked.name} — press E to mine`
      : 'Click a planet to scan · click space for a waypoint',
    860, 29,
  );
}

/** The discovery log panel, bottom-left, visible in every frame. */
function drawLog(ctx, state) {
  ctx.fillStyle = 'rgba(3,6,16,0.78)';
  ctx.fillRect(12, WORLD_HEIGHT - 108, 470, 96);
  ctx.strokeStyle = '#26355c';
  ctx.strokeRect(12, WORLD_HEIGHT - 108, 470, 96);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('DISCOVERY LOG', 22, WORLD_HEIGHT - 88);
  ctx.fillStyle = '#cdd9f2';
  ctx.font = '12px sans-serif';
  state.log.slice(0, 4).forEach((line, i) => {
    ctx.fillText(`• ${line.slice(0, 72)}`, 22, WORLD_HEIGHT - 68 + i * 17);
  });
  ctx.fillStyle = 'rgba(3,6,16,0.78)';
  ctx.fillRect(WORLD_WIDTH - 330, WORLD_HEIGHT - 52, 318, 40);
  ctx.fillStyle = '#aebfde';
  ctx.font = '12px sans-serif';
  ctx.fillText('Goal: visit all 5 planets, mine 60+ ore,', WORLD_WIDTH - 320, WORLD_HEIGHT - 34);
  ctx.fillText('then return to Helios Station.  WASD fly · Space brake', WORLD_WIDTH - 320, WORLD_HEIGHT - 18);
}

/** Draw one full frame of the game for the given state. */
export function drawGame(ctx, state) {
  ctx.fillStyle = '#070b1a';
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  for (const nebula of NEBULAE) {
    const g = ctx.createRadialGradient(nebula.x, nebula.y, 10, nebula.x, nebula.y, nebula.r);
    g.addColorStop(0, nebula.color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(nebula.x - nebula.r, nebula.y - nebula.r, nebula.r * 2, nebula.r * 2);
  }
  for (const star of STARS) {
    ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(state.time / 20 + star.tw));
    ctx.fillStyle = '#fff';
    ctx.fillRect(star.x, star.y, star.r, star.r);
  }
  ctx.globalAlpha = 1;

  if (state.waypoint) {
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(state.ship.x, state.ship.y);
    ctx.lineTo(state.waypoint.x, state.waypoint.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(state.waypoint.x, state.waypoint.y, 7, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd166';
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WAYPOINT', state.waypoint.x, state.waypoint.y - 12);
  }

  drawPlanet(ctx, state, HOME_BASE);
  for (const planet of PLANETS) drawPlanet(ctx, state, planet);

  for (const rock of ASTEROIDS) {
    ctx.fillStyle = '#8d93a5';
    ctx.beginPath();
    ctx.arc(rock.x, rock.y, rock.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d6272';
    ctx.beginPath();
    ctx.arc(rock.x - 4, rock.y - 3, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(rock.x + 5, rock.y + 4, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  drawShip(ctx, state);
  drawHud(ctx, state);
  drawLog(ctx, state);

  if (!state.started) {
    ctx.fillStyle = 'rgba(3,6,16,0.72)';
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('STELLAR FRONTIER', WORLD_WIDTH / 2, WORLD_HEIGHT / 2 - 30);
    ctx.fillStyle = '#fff';
    ctx.font = '16px sans-serif';
    ctx.fillText('Fly with WASD / arrows, click to set a waypoint, mine ore on 5 planets, come home.', WORLD_WIDTH / 2, WORLD_HEIGHT / 2 + 2);
    ctx.fillText('Press any key or click Start to launch.', WORLD_WIDTH / 2, WORLD_HEIGHT / 2 + 28);
  }
}
