// Stellar Frontier — world data: the map every other module reads.
// One job: the fixed layout of the star system (canvas size, home base,
// five planets worth reaching, drifting asteroids, nebulae, win target).
export const WORLD_WIDTH = 1280;
export const WORLD_HEIGHT = 480;
export const GOAL_ORE = 60;
export const GOAL_SITES = 5;
export const START_FUEL = 100;
export const START_CREDITS = 40;

export const HOME_BASE = {
  name: 'Helios Station',
  x: 90, y: 240, r: 30,
  color: '#ffd166',
  desc: 'Home base — refuel here',
};

export const PLANETS = [
  { name: 'Aurelia',    x: 330,  y: 105, r: 34, color: '#f2c14e', ring: true,  ore: 18, desc: 'Golden desert world, rich in ore' },
  { name: 'Tharsis',    x: 640,  y: 82,  r: 30, color: '#e4572e', ring: false, ore: 16, desc: 'Red volcanic world, hot vents' },
  { name: 'Kestrel',    x: 980,  y: 130, r: 36, color: '#2ec4b6', ring: true,  ore: 20, desc: 'Teal ocean world, deep mines' },
  { name: 'Nereid',     x: 1080, y: 350, r: 32, color: '#7b61ff', ring: false, ore: 15, desc: 'Violet ice world, crystal ore' },
  { name: 'Voss Prime', x: 580,  y: 395, r: 38, color: '#ff8c42', ring: false, ore: 17, desc: 'Orange jungle world, dense veins' },
];

export const ASTEROIDS = [
  { x: 520, y: 230, r: 16, vx: 0.35, vy: 0.22 },
  { x: 820, y: 260, r: 13, vx: -0.28, vy: 0.3 },
  { x: 760, y: 400, r: 18, vx: 0.22, vy: -0.26 },
];

export const NEBULAE = [
  { x: 250, y: 90,  r: 180, color: 'rgba(123,97,255,0.10)' },
  { x: 950, y: 330, r: 200, color: 'rgba(46,196,182,0.08)' },
  { x: 620, y: 220, r: 150, color: 'rgba(228,87,46,0.07)' },
];

/** Every body the ship can dock with: home base first, then the planets. */
export function allBodies() {
  return [HOME_BASE, ...PLANETS];
}
