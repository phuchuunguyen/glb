import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAMPUS_PAD,
  distanceOutsideCampus,
  sampleGiaLaiElevation,
  sampleHighlandRoadPoint,
  sampleRedDirtTrackPoint,
  distanceToHighlandRoad,
  sampleHighlandRoadFrame,
  sampleTrafficPose,
  circularForwardGap,
  stepTrafficFleet,
} from './gialai_terrain_math.js';

test('gialai_terrain_math: school campus, soccer pitch, and pool stay 100% flat at elevation 0', () => {
  const campusSamples = [
    [-2.85, -13.2], // school building
    [-2.9, -9.8],   // main courtyard
    [7.35, -8.55],  // mini soccer pitch
    [7.35, -14.85], // teaching swimming pool
    [13.5, -18.0],  // inside right-rear fence
    [-10.5, -18.0], // inside left-rear fence
  ];
  for (const [x, z] of campusSamples) {
    assert.equal(distanceOutsideCampus(x, z), 0);
    assert.equal(sampleGiaLaiElevation(x, z), 0);
  }
});

test('gialai_terrain_math: surrounding Gia Lai basalt hills rise smoothly outside campus', () => {
  const nearHill = sampleGiaLaiElevation(23.5, -14.0);
  const backRidge = sampleGiaLaiElevation(4.0, -32.0);
  const farPeak = sampleGiaLaiElevation(18.0, -36.0);
  assert.ok(nearHill > 0.3, `Expected near coffee hill elevation > 0.3, got ${nearHill}`);
  assert.ok(backRidge > 2.0, `Expected northern ridge elevation > 2.0, got ${backRidge}`);
  assert.ok(farPeak > 5.0, `Expected distant Chư Nâm peak elevation > 5.0, got ${farPeak}`);
});

test('gialai_terrain_math: highland asphalt road and red-dirt track stay cleanly outside the school fence', () => {
  for (let i = 0; i <= 20; i++) {
    const pt = sampleHighlandRoadPoint(i / 20);
    assert.ok(Number.isFinite(pt.x) && Number.isFinite(pt.z));
    assert.ok(
      distanceOutsideCampus(pt.x, pt.z) > 2.35,
      `Road centerline (${pt.x.toFixed(2)}, ${pt.z.toFixed(2)}) too close to campus fence for 4.4m highway`
    );
  }
  const midRoad = sampleHighlandRoadPoint(0.5);
  assert.ok(distanceToHighlandRoad(midRoad.x, midRoad.z) < 0.5);

  const trackEnd = sampleRedDirtTrackPoint(1.0);
  assert.ok(trackEnd.x > CAMPUS_PAD.xMax + 10);
});

test('gialai_terrain_math: sampleTrafficPose stays strictly ON TOP of asphalt deck and separates opposite lanes cleanly', () => {
  for (let i = 0; i <= 24; i++) {
    const prog = i / 24;
    const poseFwd = sampleTrafficPose(prog, 0.98, false, -0.35);
    const uFwd = 0.02 + (prog % 1) * 0.96;
    const frameFwd = sampleHighlandRoadFrame(uFwd, -0.35);
    assert.ok(
      poseFwd.y >= frameFwd.deckY,
      `Vehicle sank below road deck at progress=${prog}: y=${poseFwd.y} < deckY=${frameFwd.deckY}`
    );
    const localTerrainY = -0.35 + sampleGiaLaiElevation(poseFwd.x, poseFwd.z);
    assert.ok(
      poseFwd.y > localTerrainY + 0.12,
      `Vehicle too close to terrain at progress=${prog}: y=${poseFwd.y} vs terrain=${localTerrainY}`
    );
  }
  const fwd = sampleTrafficPose(0.25, 0.98, false);
  const rev = sampleTrafficPose(0.75, -0.98, true);
  const laneGap = Math.hypot(fwd.x - rev.x, fwd.z - rev.z);
  assert.ok(laneGap > 1.85, `Expected opposite lanes separated by > 1.85m, got ${laneGap}`);
  const dot = Math.sin(fwd.yaw) * Math.sin(rev.yaw) + Math.cos(fwd.yaw) * Math.cos(rev.yaw);
  assert.ok(dot < -0.7, `Expected opposite headings (dot < -0.7), got ${dot}`);
});

test('gialai_terrain_math: stepTrafficFleet prevents fast motorbikes/cars from ever passing through slower trucks & Cong Nong', () => {
  const fleet = [
    // Lane A (forward): fast motorbike right behind slow heavy truck + Cong Nong + sedan
    { id: 'truck',    u: 0.14, speed: 0.024, desiredSpeed: 0.024, reverse: false, lengthT: 0.088 },
    { id: 'congnong', u: 0.42, speed: 0.019, desiredSpeed: 0.019, reverse: false, lengthT: 0.084 },
    { id: 'moto',     u: 0.66, speed: 0.052, desiredSpeed: 0.052, reverse: false, lengthT: 0.036 },
    { id: 'sedan',    u: 0.86, speed: 0.038, desiredSpeed: 0.038, reverse: false, lengthT: 0.058 },
    // Lane B (reverse): fast moto behind bus + cargo truck + pickup
    { id: 'farm',   u: 0.22, speed: 0.025, desiredSpeed: 0.025, reverse: true, lengthT: 0.088 },
    { id: 'bus',    u: 0.54, speed: 0.026, desiredSpeed: 0.026, reverse: true, lengthT: 0.094 },
    { id: 'pickup', u: 0.78, speed: 0.034, desiredSpeed: 0.034, reverse: true, lengthT: 0.064 },
    { id: 'moto2',  u: 0.96, speed: 0.050, desiredSpeed: 0.050, reverse: true, lengthT: 0.036 },
  ];

  const safetyBuffer = 0.062;
  for (let step = 0; step < 3000; step++) {
    stepTrafficFleet(fleet, 1 / 30, safetyBuffer);
    for (const isRev of [false, true]) {
      const lane = fleet.filter((v) => v.reverse === isRev).sort((a, b) => a.u - b.u);
      for (let i = 0; i < lane.length; i++) {
        const cur = lane[i];
        const ahead = lane[(i + 1) % lane.length];
        const minGap = (cur.lengthT + ahead.lengthT) * 0.5 + safetyBuffer;
        const gap = circularForwardGap(cur.u, ahead.u);
        assert.ok(
          gap >= minGap - 1e-6,
          `Collision/overlap at step ${step} in lane rev=${isRev}: ${cur.id}->${ahead.id} gap=${gap.toFixed(4)} < minGap=${minGap.toFixed(4)}`
        );
      }
    }
  }
});

test('gialai_terrain_math: highway sits flush on graded terrain with ZERO floating gaps and smooth slope', () => {
  const groundY = -0.35;
  let prevDeckY = null;
  for (let i = 0; i <= 50; i++) {
    const u = i / 50;
    const f = sampleHighlandRoadFrame(u, groundY);
    const tCenter = groundY + sampleGiaLaiElevation(f.x, f.z);
    const tLeft = groundY + sampleGiaLaiElevation(f.lx, f.lz);
    const tRight = groundY + sampleGiaLaiElevation(f.rxp, f.rzp);

    for (const [label, ty] of [['center', tCenter], ['left', tLeft], ['right', tRight]]) {
      const gap = f.deckY - ty;
      assert.ok(
        gap >= 0.09 && gap <= 0.28,
        `Road-to-terrain gap out of tight flush range at u=${u.toFixed(2)} (${label}): gap=${gap.toFixed(3)}m`
      );
    }

    if (prevDeckY !== null) {
      const stepDy = Math.abs(f.deckY - prevDeckY);
      assert.ok(
        stepDy < 0.14,
        `Jagged road elevation jump at u=${u.toFixed(2)}: |dy|=${stepDy.toFixed(3)}m`
      );
    }
    prevDeckY = f.deckY;
  }
});

test('gialai_terrain_math: highway is smoothly level at Cổng Trường gate and red dirt track starts on outer east edge', () => {
  const groundY = -0.35;
  let gateFrame = null;
  let bestDz = Infinity;
  for (let i = 0; i <= 80; i++) {
    const f = sampleHighlandRoadFrame(i / 80, groundY);
    const dz = Math.abs(f.z - (-11.55));
    if (dz < bestDz && f.x > 14.0) {
      bestDz = dz;
      gateFrame = f;
    }
  }
  assert.ok(gateFrame, 'Expected highway station opposite school gate');
  const heightAboveCampus = gateFrame.deckY - groundY;
  assert.ok(
    heightAboveCampus <= 0.25,
    `Highway too high outside school gate (${heightAboveCampus.toFixed(3)}m), would create blocking wall`
  );

  const dirtStart = sampleRedDirtTrackPoint(0);
  assert.ok(
    dirtStart.x > gateFrame.x + 1.5,
    `Red dirt track start x=${dirtStart.x.toFixed(2)} must be on outer east edge of highway (center x=${gateFrame.x.toFixed(2)})`
  );
});
