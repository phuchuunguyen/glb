/**
 * Pure Scratch 3.0 Block Manipulation & Mini-Game ("Mèo bắt ngôi sao") Logic.
 * Decoupled from DOM/Canvas/Three.js for deterministic testing and reliable drag-drop.
 */

export const MAX_PROGRAM_BLOCKS = 14;

/**
 * Reorder a block inside a Scratch program array (index 0 is always the locked Hat block).
 */
export function reorderProgramBlock(program, fromIdx, toIdx) {
  if (!Array.isArray(program) || program.length < 2) return program;
  if (fromIdx <= 0 || fromIdx >= program.length) return program;
  const clampedTo = Math.max(1, Math.min(program.length - 1, toIdx));
  if (fromIdx === clampedTo) return program;
  const next = program.slice();
  const [moved] = next.splice(fromIdx, 1);
  next.splice(clampedTo, 0, moved);
  return next;
}

/**
 * Insert a new block after `insertAfterIdx` (defaults to end of program).
 */
export function insertProgramBlock(program, block, insertAfterIdx = -1, maxLen = MAX_PROGRAM_BLOCKS) {
  if (!Array.isArray(program) || !block) return { program, inserted: false };
  if (program.length >= maxLen) return { program, inserted: false };
  const next = program.slice();
  if (insertAfterIdx < 0 || insertAfterIdx >= next.length - 1) {
    next.push(block);
  } else {
    const slot = Math.max(1, insertAfterIdx + 1);
    next.splice(slot, 0, block);
  }
  return { program: next, inserted: true };
}

/**
 * Remove a block at `idx` (cannot remove Hat block at index 0).
 */
export function removeProgramBlock(program, idx) {
  if (!Array.isArray(program) || idx <= 0 || idx >= program.length) return program;
  const next = program.slice();
  next.splice(idx, 1);
  return next;
}

/**
 * Determine whether a program includes interactive Mini-Game (Sensing / Variables) blocks.
 */
export function analyzeProgramFeatures(program) {
  const types = new Set((program || []).map((b) => b && b.type));
  return {
    hasKeyControl: types.has('keyctrl'),
    hasTouchStar: types.has('touchstar'),
    hasEdgeBounce: types.has('ifedge'),
    hasScoreVar: types.has('resetscore') || types.has('addscore') || types.has('touchstar'),
    hasSpawnStar: types.has('spawnstar') || types.has('touchstar')
  };
}

/**
 * Deterministic star respawn positions inside Scratch coordinates (-175..175, -125..125).
 */
const STAR_SPOTS = [
  { x: 115, y: 65 },
  { x: -120, y: 78 },
  { x: 128, y: -76 },
  { x: -108, y: -72 },
  { x: 0, y: 98 },
  { x: -145, y: 8 },
  { x: 142, y: 12 },
  { x: 12, y: -96 }
];

export function nextStarPosition(seedIndex, spriteX, spriteY) {
  for (let offset = 0; offset < STAR_SPOTS.length; offset++) {
    const spot = STAR_SPOTS[(Math.abs(seedIndex) + offset) % STAR_SPOTS.length];
    const dist = Math.hypot(spot.x - spriteX, spot.y - spriteY);
    if (dist >= 75) return { ...spot };
  }
  return { x: 110, y: 60 };
}

/**
 * Advance one fixed step of the Scratch Star Catcher mini-game.
 */
export function stepStarCatcher(state, input, opts = {}) {
  const speed = opts.speed ?? 6;
  const boundX = opts.boundX ?? 188;
  const boundY = opts.boundY ?? 132;
  const catchRadius = opts.catchRadius ?? 38;
  const bounceOnEdge = Boolean(opts.bounceOnEdge);

  let x = state.x;
  let y = state.y;
  let dir = state.dir;
  let dx = 0;
  let dy = 0;

  if (input.left) dx -= speed;
  if (input.right) dx += speed;
  if (input.up) dy += speed;
  if (input.down) dy -= speed;

  if (dx !== 0 || dy !== 0) {
    // Normalize diagonals
    const mag = Math.hypot(dx, dy);
    const stepX = (dx / mag) * speed;
    const stepY = (dy / mag) * speed;
    x += stepX;
    y += stepY;
    // Scratch heading: 0=up, 90=right, 180=down, 270=left
    dir = (Math.atan2(stepX, stepY) * 180 / Math.PI + 360) % 360;
  }

  let bounced = false;
  if (x > boundX) { x = boundX; bounced = true; }
  if (x < -boundX) { x = -boundX; bounced = true; }
  if (y > boundY) { y = boundY; bounced = true; }
  if (y < -boundY) { y = -boundY; bounced = true; }
  if (bounced && bounceOnEdge) {
    dir = (dir + 180) % 360;
  }

  let score = state.score ?? 0;
  let starX = state.starX ?? 115;
  let starY = state.starY ?? 65;
  let starSeq = state.starSeq ?? 0;
  let caughtStar = false;

  if (opts.checkStar !== false) {
    const dist = Math.hypot(x - starX, y - starY);
    if (dist <= catchRadius) {
      score += 1;
      caughtStar = true;
      starSeq += 1;
      const nextSpot = nextStarPosition(starSeq, x, y);
      starX = nextSpot.x;
      starY = nextSpot.y;
    }
  }

  return {
    state: {
      ...state,
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10,
      dir: Math.round(dir),
      score,
      starX,
      starY,
      starSeq
    },
    moved: dx !== 0 || dy !== 0,
    bounced,
    caughtStar
  };
}
