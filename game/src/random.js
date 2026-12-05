// Stellar Frontier — deterministic randomness.
// One job: a tiny seeded generator so the starfield (and every other
// "random-looking" detail) is the same on every load. Screenshots taken
// from the game are then reproducible renders of the same code, and the
// game never needs Math.random at runtime.

/** Mulberry32: a small, fast seeded PRNG. Seed is a fixed constant. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The starfield: 220 stars placed once from a fixed seed. */
export function makeStars(width, height) {
  const rand = mulberry32(20261204);
  const stars = [];
  for (let i = 0; i < 220; i += 1) {
    stars.push({
      x: rand() * width,
      y: rand() * height,
      r: rand() * 1.4 + 0.3,
      tw: rand() * Math.PI * 2,
    });
  }
  return stars;
}

/** A deterministic 0..1 wobble from a frame counter: used for the
 *  engine flame and star twinkle so no frame depends on wall-clock time. */
export function frameNoise(frame, salt) {
  return Math.abs(Math.sin(frame * 0.35 + salt * 1.7));
}
