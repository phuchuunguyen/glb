import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeClockHandAngles,
  getRankCertificate,
  stepNewtonCradle,
  pickFishSeekTarget,
  stepPetTowardLure,
  clampFishToAquarium
} from './room_life_math.js';

test('room_life_math: clock hand angles map 3:00:00 accurately', () => {
  const d = new Date(2026, 0, 1, 3, 0, 0, 0);
  const { hourAngle, minuteAngle, secondAngle } = computeClockHandAngles(d);
  assert.ok(Math.abs(hourAngle - (-Math.PI / 2)) < 1e-6);
  assert.ok(Math.abs(minuteAngle) < 1e-6);
  assert.ok(Math.abs(secondAngle) < 1e-6);
});

test('room_life_math: rank certificate scales cleanly with earned stars', () => {
  assert.equal(getRankCertificate(0).tier, 1);
  assert.equal(getRankCertificate(2).tier, 2);
  assert.equal(getRankCertificate(5).tier, 3);
  assert.equal(getRankCertificate(8).tier, 4);
  assert.match(getRankCertificate(8).title, /SIÊU SAO/);
});

test('room_life_math: Newton cradle alternates outer balls with zero overlap', () => {
  const rightSwing = stepNewtonCradle(Math.PI / 2, 1);
  assert.equal(rightSwing[0], 0);
  assert.ok(rightSwing[4] > 0.5);

  const leftSwing = stepNewtonCradle(-Math.PI / 2, 1);
  assert.ok(leftSwing[0] < -0.5);
  assert.equal(leftSwing[4], 0);
});

test('room_life_math: aquarium fish selects nearest uneaten pellet', () => {
  const res = pickFishSeekTarget(
    { x: 0, y: 0.4, z: 0 },
    [
      { x: 0.8, y: 0.5, z: 0.1, eaten: false },
      { x: 0.15, y: 0.42, z: -0.05, eaten: false },
      { x: 0.02, y: 0.4, z: 0, eaten: true }
    ]
  );
  assert.equal(res.chasing, true);
  assert.equal(res.pelletIndex, 1);
});

test('room_life_math: pet approaches lure and stops at stopRadius', () => {
  const step1 = stepPetTowardLure({ x: 0, z: 0 }, { x: 2, z: 0 }, 1.0, 0.5, 0.4);
  assert.equal(step1.arrived, false);
  assert.ok(Math.abs(step1.x - 0.5) < 1e-6);

  const step2 = stepPetTowardLure({ x: 1.7, z: 0 }, { x: 2, z: 0 }, 1.0, 0.5, 0.4);
  assert.equal(step2.arrived, true);
});

test('room_life_math: clampFishToAquarium keeps stray or NaN fish strictly inside tank water', () => {
  const bounds = { halfW: 0.96, halfD: 0.28, minY: 0.30, maxY: 0.78 };
  const escaped = clampFishToAquarium({ x: 4.5, y: -0.4, z: 9.8 }, bounds);
  assert.equal(escaped.x, 0.96);
  assert.equal(escaped.y, 0.30);
  assert.equal(escaped.z, 0.28);

  const bad = clampFishToAquarium({ x: NaN, y: Infinity, z: -5 }, bounds);
  assert.equal(bad.x, 0);
  assert.equal(bad.y, 0.54);
  assert.equal(bad.z, -0.28);
});

