import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mulberry32,
  computeTaperRadius,
  computeCrownShadeFactor,
  computeFrondArchZ,
} from './trees_math.js';

test('mulberry32 is deterministic and bounded in [0, 1)', () => {
  const r1 = mulberry32(4242);
  const r2 = mulberry32(4242);
  for (let i = 0; i < 20; i++) {
    const a = r1();
    const b = r2();
    assert.equal(a, b);
    assert.ok(a >= 0 && a < 1);
  }
});

test('computeTaperRadius flares at root base and tapers monotonically to tip', () => {
  const baseWithFlare = computeTaperRadius(0, 0.2, 0.08, 0.35);
  const baseNoFlare = computeTaperRadius(0, 0.2, 0.08, 0);
  const mid = computeTaperRadius(0.5, 0.2, 0.08, 0.35);
  const tip = computeTaperRadius(1, 0.2, 0.08, 0.35);

  assert.ok(baseWithFlare > baseNoFlare);
  assert.ok(baseWithFlare > mid);
  assert.ok(mid > tip);
  assert.ok(Math.abs(tip - 0.08) < 1e-6);
});

test('computeCrownShadeFactor shades upper sun-facing outer canopy brighter than shaded core', () => {
  const core = computeCrownShadeFactor(0, -0.4, 0, 2.0);
  const sunlitTop = computeCrownShadeFactor(1.2, 1.4, 0.8, 2.0);
  assert.ok(sunlitTop > core);
  assert.ok(core >= 0.56 && sunlitTop <= 1.18);
});

test('computeFrondArchZ domes center outward and gently droops outer corners', () => {
  const center = computeFrondArchZ(0, 0, 0.16);
  const topEdge = computeFrondArchZ(0, 0.5, 0.16);
  const bottomCorner = computeFrondArchZ(0.5, -0.5, 0.16);
  assert.ok(center > topEdge);
  assert.ok(topEdge > bottomCorner);
});
