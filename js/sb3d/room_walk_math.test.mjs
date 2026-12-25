import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WALK_BOUNDS,
  computeNextWalkPosition,
  detectWalkZone,
  shouldAutoOpenWindow,
} from './room_walk_math.js';

test('room_walk_math: walking forward moves along camera XZ look direction', () => {
  const res = computeNextWalkPosition({
    pos: { x: 0, y: 2.4, z: 3.0 },
    forwardDir: { x: 0, y: -0.3, z: -0.95 },
    input: { forward: true, backward: false, left: false, right: false, up: false, down: false },
    dt: 0.1,
    moveSpeed: 4.0,
  });
  assert.equal(res.moved, true);
  assert.ok(Math.abs(res.x - 0) < 1e-6);
  assert.ok(res.z < 3.0);
  assert.ok(Math.abs(res.dz - (-0.4)) < 1e-5);
});

test('room_walk_math: solid back wall blocks walking through outside window X range', () => {
  const res = computeNextWalkPosition({
    pos: { x: 2.5, y: 2.4, z: -4.75 },
    forwardDir: { x: 0, y: 0, z: -1 },
    input: { forward: true, backward: false, left: false, right: false, up: false, down: false },
    dt: 0.1,
    moveSpeed: 4.0,
  });
  assert.ok(res.z >= WALK_BOUNDS.wallZ + WALK_BOUNDS.wallHalfThickness - 1e-6);
});

test('room_walk_math: open window portal lets user walk smoothly out into schoolyard', () => {
  let pos = { x: -2.85, y: 2.4, z: -4.5 };
  for (let i = 0; i < 12; i++) {
    const step = computeNextWalkPosition({
      pos,
      forwardDir: { x: 0, y: 0, z: -1 },
      input: { forward: true, backward: false, left: false, right: false, up: false, down: false },
      dt: 0.1,
      moveSpeed: 3.5,
    });
    pos = { x: step.x, y: step.y, z: step.z };
  }
  assert.ok(pos.z < -6.5, `Expected to pass through window into courtyard, got z=${pos.z}`);
  assert.equal(detectWalkZone(pos), 'courtyard');
});

test('room_walk_math: courtyard stops cleanly before school porch walls and allows walking to soccer pitch and pool', () => {
  const blocked = computeNextWalkPosition({
    pos: { x: -2.85, y: -1.1, z: -10.8 },
    forwardDir: { x: 0, y: 0, z: -1 },
    input: { forward: true, backward: false, left: false, right: false, up: false, down: true },
    dt: 0.1,
    moveSpeed: 4.0,
  });
  assert.ok(blocked.z >= WALK_BOUNDS.schoolZMax - 1e-6);
  assert.ok(blocked.y >= WALK_BOUNDS.yardYMin - 1e-6);

  // Walking right into the Mini Soccer Pitch & Student Teaching Pool works smoothly!
  assert.equal(detectWalkZone({ x: 6.8, y: 0.5, z: -8.6 }), 'soccer');
  assert.equal(detectWalkZone({ x: 6.8, y: 0.5, z: -14.5 }), 'pool');
});

test('room_walk_math: auto-opens casement window when approaching opening', () => {
  assert.equal(shouldAutoOpenWindow({ x: -2.9, y: 2.4, z: -2.8 }), true);
  assert.equal(shouldAutoOpenWindow({ x: 3.2, y: 2.4, z: 2.5 }), false);
  assert.equal(detectWalkZone({ x: -2.9, y: 2.4, z: -3.5 }), 'window');
  assert.equal(detectWalkZone({ x: 0, y: 2.4, z: 2.0 }), 'room');
});

test('room_walk_math: open school gate lets explorer walk out to QL14C highway while solid fence blocks off-gate', () => {
  // Walking straight through open Cổng Trường at z = -11.55 reaches outside road
  let pos = { x: 12.8, y: -0.6, z: -11.55 };
  for (let i = 0; i < 12; i++) {
    const step = computeNextWalkPosition({
      pos,
      forwardDir: { x: 1, y: 0, z: 0 },
      input: { forward: true, backward: false, left: false, right: false, up: false, down: false },
      dt: 0.1,
      moveSpeed: 3.8,
    });
    pos = { x: step.x, y: step.y, z: step.z };
  }
  assert.ok(pos.x > 16.5, `Expected to pass cleanly through open gate onto highway, got x=${pos.x}`);
  assert.equal(detectWalkZone(pos), 'highway');
  assert.equal(detectWalkZone({ x: 13.8, y: -0.6, z: -11.55 }), 'gate');
  assert.equal(detectWalkZone({ x: -8.5, y: -0.6, z: -8.5 }), 'library');

  // Off-gate fence at z = -8.0 stops walking through at eye level
  const blockedFence = computeNextWalkPosition({
    pos: { x: 13.95, y: -0.6, z: -8.0 },
    forwardDir: { x: 1, y: 0, z: 0 },
    input: { forward: true, backward: false, left: false, right: false, up: false, down: false },
    dt: 0.1,
    moveSpeed: 4.0,
  });
  assert.ok(blockedFence.x <= WALK_BOUNDS.fenceRightX - WALK_BOUNDS.fenceHalfThick + 1e-6);
});

test('room_walk_math: open Lớp 4A classroom door lets user walk straight out onto school veranda and courtyard', () => {
  let pos = { x: 5.82, y: 1.65, z: -4.45 };
  for (let i = 0; i < 12; i++) {
    const step = computeNextWalkPosition({
      pos,
      forwardDir: { x: 0, y: 0, z: -1 },
      input: { forward: true, backward: false, left: false, right: false, up: false, down: false },
      dt: 0.1,
      moveSpeed: 3.6,
    });
    pos = { x: step.x, y: step.y, z: step.z };
  }
  assert.ok(pos.z < -6.2, `Expected to walk out through Lớp 4A door onto veranda/yard, got z=${pos.z}`);
});

test('room_walk_math: solid colliders prevent walking through town tables/shops, courtyard benches, and study desk', () => {
  // Trying to walk straight into Phở Khô outdoor dining tables & shopfront at x=22.2, z=-10.0 stops at curb x <= 21.85
  const hitTable = computeNextWalkPosition({
    pos: { x: 21.6, y: -0.5, z: -10.0 },
    forwardDir: { x: 1, y: 0, z: 0 },
    input: { forward: true, backward: false, left: false, right: false, up: false, down: false },
    dt: 0.15,
    moveSpeed: 4.0,
  });
  assert.ok(hitTable.x <= 21.85 + 1e-6, `Expected curb collider to block walking through dining tables, got x=${hitTable.x}`);

  // Trying to dip down into the classroom study desk keeps camera above tabletop
  const hitDesk = computeNextWalkPosition({
    pos: { x: 0, y: 1.45, z: 0 },
    forwardDir: { x: 0, y: 0, z: -1 },
    input: { forward: false, backward: false, left: false, right: false, up: false, down: true },
    dt: 0.2,
    moveSpeed: 4.0,
    verticalSpeed: 3.0,
  });
  assert.ok(hitDesk.y >= WALK_BOUNDS.studyDesk.yMax - 1e-6, `Expected study desk collider to block dipping through table, got y=${hitDesk.y}`);
});

