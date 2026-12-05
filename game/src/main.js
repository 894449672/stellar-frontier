// Stellar Frontier — entry point: wires the modules together.
// One job: own the canvas, the game loop and the page chrome (status
// line, banner, Start/Restart buttons); the rules live in world.js, the
// drawing in render.js, the controls in input.js, the scenes in shots.js.
import { HOME_BASE } from './config.js';
import { attachInput } from './input.js';
import { drawGame } from './render.js';
import { stageShot } from './shots.js';
import {
  addLog, discoverPlanet, freshState, minePlanet, updateWorld,
} from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const banner = document.getElementById('banner');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(window.location.search || '');
const shot = params.get('shot') || '';

let state = freshState();

function setStatus(text) {
  if (statusEl) statusEl.textContent = text;
}

function showBanner(html) {
  banner.innerHTML = html;
  banner.classList.remove('hidden');
}

function hideBanner() {
  banner.classList.add('hidden');
}

function start() {
  if (state.started) return;
  state.started = true;
  hideBanner();
  setStatus('Flying — visit all 5 planets');
}

function restart() {
  state = freshState();
  hideBanner();
  if (shot) applyShot();
  setStatus('Ready — press any key or click Start');
}

function applyShot() {
  const html = stageShot(shot, state);
  if (html) showBanner(html);
}

const keys = attachInput(canvas, {
  start,
  restart,
  mineDocked() {
    if (state.docked && state.docked !== HOME_BASE) minePlanet(state, state.docked, setStatus);
  },
  scanPlanet(planet) {
    discoverPlanet(state, planet, setStatus);
    addLog(state, `Scanning ${planet.name}…`);
  },
  setWaypoint(x, y) {
    state.waypoint = { x, y };
  },
});

const startBtn = document.getElementById('startBtn');
if (startBtn) startBtn.addEventListener('click', start);
const restartBtn = document.getElementById('restartBtn');
if (restartBtn) restartBtn.addEventListener('click', restart);

function loop() {
  updateWorld(state, keys, {
    onStatus: setStatus,
    onWin() {
      showBanner(`MISSION COMPLETE &#127942;<small>All 5 planets visited &middot; ${state.ore} ore delivered &middot; ${state.credits} credits &middot; press R to fly again</small>`);
      setStatus(`Mission complete — ${state.credits} credits`);
    },
    onLose() {
      showBanner('STRANDED — OUT OF FUEL<small>Press R to restart from Helios Station</small>');
      setStatus('Stranded — out of fuel');
    },
  });
  drawGame(ctx, state);
  requestAnimationFrame(loop);
}

if (shot) applyShot();
loop();
