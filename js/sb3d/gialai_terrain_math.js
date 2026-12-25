/**
 * Pure deterministic terrain elevation, campus flat-pad mask, and winding
 * Gia Lai / Ia Grai highland road math.
 * Coordinates are in outdoorGroup local space (where campus ground sits at y = -0.35).
 */

export const CAMPUS_PAD = {
  xMin: -12.0,
  xMax: 14.9,
  zMin: -19.4,
  zMax: -4.8,
  blendMargin: 4.2,
};

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Signed distance outside the rectangular school campus + sports/pool pad.
 * Returns 0 everywhere inside the campus fence so courtyard, classrooms,
 * soccer pitch, and teaching pool remain 100% flat and unclipped.
 */
export function distanceOutsideCampus(x, z) {
  const dx = Math.max(CAMPUS_PAD.xMin - x, 0, x - CAMPUS_PAD.xMax);
  const dz = Math.max(CAMPUS_PAD.zMin - z, 0, z - CAMPUS_PAD.zMax);
  return Math.hypot(dx, dz);
}

/**
 * Smooth, analytically continuous elevation profile (meters above campus ground)
 * for the winding 2-lane QL14C highland highway.
 * - Stays gently level near campus elevation along the front-right stretch (u <= 0.25)
 *   so Cổng Trường Ia Grai connects flush to the highway with ZERO tall barrier wall.
 * - Climbs smoothly along the rear-right & northern Gia Lai coffee ridges (u > 0.25)
 *   with zero sawtooth bumps or floating overhangs.
 */
export function sampleRoadProfileElev(t) {
  const u = Math.max(0, Math.min(1, Number(t) || 0));
  const gateApproach = 0.05 + smoothstep(0.0, 0.25, u) * 0.10;
  const northClimb = smoothstep(0.24, 0.90, u) * 2.15;
  const gentleWave = smoothstep(0.32, 0.56, u) * (Math.sin(u * Math.PI * 2.2 - 0.6) * 0.26);
  return Math.max(0.05, gateApproach + northClimb + gentleWave);
}

/**
 * Main winding Gia Lai highland asphalt road running cleanly outside the right
 * and rear perimeter fence, curving up into the distant basalt coffee hills.
 * t ∈ [0, 1] runs from front-right (near x=18.5, z=-5.2) around the back-right
 * corner toward the northern hills (x=-24.5, z=-28.4).
 */
export function sampleHighlandRoadPoint(t) {
  const u = Math.max(0, Math.min(1, Number(t) || 0));
  // Smooth S-curve with generous margin outside right fence (x > 15.1) and rear fence (z < -19.6)
  // so the full 4.4m 2-lane asphalt highway + roadside streetlights never touch the fence!
  const pts = [
    [18.5, -5.2],
    [18.9, -10.6],
    [19.1, -17.0],
    [16.8, -22.2],
    [9.6, -23.5],
    [1.8, -23.0],
    [-6.6, -24.2],
    [-15.4, -26.8],
    [-24.5, -28.4],
  ];
  return evalCatmullRom2D(pts, u);
}

/**
 * Branching Gia Lai red-basalt dirt track ("đường đất đỏ bazan") starting cleanly
 * ON the outer (east) asphalt shoulder of QL14C and climbing into the coffee hill.
 */
export function sampleRedDirtTrackPoint(t) {
  const u = Math.max(0, Math.min(1, Number(t) || 0));
  const pts = [
    [20.95, -13.1],
    [22.6, -14.1],
    [25.2, -15.6],
    [28.6, -18.2],
    [32.2, -21.6],
  ];
  return evalCatmullRom2D(pts, u);
}

function evalCatmullRom2D(pts, u) {
  const segCount = pts.length - 1;
  const scaled = u * segCount;
  const i = Math.min(segCount - 1, Math.floor(scaled));
  const f = scaled - i;

  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[Math.min(pts.length - 1, i + 1)];
  const p3 = pts[Math.min(pts.length - 1, i + 2)];

  const f2 = f * f;
  const f3 = f2 * f;

  const x =
    0.5 *
    (2 * p1[0] +
      (-p0[0] + p2[0]) * f +
      (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * f2 +
      (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * f3);
  const z =
    0.5 *
    (2 * p1[1] +
      (-p0[1] + p2[1]) * f +
      (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * f2 +
      (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * f3);

  return { x, z };
}

// High-resolution polyline for smooth continuous segment projection & terrain grading
const ROAD_SAMPLE_COUNT = 120;
const ROAD_SAMPLES = Array.from({ length: ROAD_SAMPLE_COUNT + 1 }, (_, i) => {
  const u = i / ROAD_SAMPLE_COUNT;
  const p = sampleHighlandRoadPoint(u);
  return { x: p.x, z: p.z, u, elev: sampleRoadProfileElev(u) };
});
const DIRT_SAMPLES = Array.from({ length: 25 }, (_, i) => sampleRedDirtTrackPoint(i / 24));

/**
 * Exact closest-segment projection onto the highland road centerline.
 * Returns { dist, u, elev } with C1-smooth distance and profile height.
 */
export function nearestHighlandRoad(x, z) {
  let minD2 = Infinity;
  let bestU = 0;
  let bestElev = ROAD_SAMPLES[0].elev;

  for (let i = 0; i < ROAD_SAMPLE_COUNT; i++) {
    const a = ROAD_SAMPLES[i];
    const b = ROAD_SAMPLES[i + 1];
    const abx = b.x - a.x;
    const abz = b.z - a.z;
    const abLen2 = abx * abx + abz * abz || 1e-8;
    const proj = Math.max(0, Math.min(1, ((x - a.x) * abx + (z - a.z) * abz) / abLen2));
    const cx = a.x + abx * proj;
    const cz = a.z + abz * proj;
    const dx = x - cx;
    const dz = z - cz;
    const d2 = dx * dx + dz * dz;
    if (d2 < minD2) {
      minD2 = d2;
      bestU = a.u + (b.u - a.u) * proj;
      bestElev = a.elev + (b.elev - a.elev) * proj;
    }
  }
  return { dist: Math.sqrt(minD2), u: bestU, elev: bestElev };
}

export function distanceToHighlandRoad(x, z) {
  return nearestHighlandRoad(x, z).dist;
}

export function distanceToRedDirtTrack(x, z) {
  let minD2 = Infinity;
  for (let i = 0; i < DIRT_SAMPLES.length; i++) {
    const dx = x - DIRT_SAMPLES[i].x;
    const dz = z - DIRT_SAMPLES[i].z;
    const d2 = dx * dx + dz * dz;
    if (d2 < minD2) minD2 = d2;
  }
  return Math.sqrt(minD2);
}

export const HIGHLAND_ROAD_WIDTH = 4.40;
export const HIGHLAND_ROAD_DECK_CLEARANCE = 0.10;
export const HIGHLAND_ROAD_BED_OFFSET = 0.05;

/**
 * Computes natural rolling Central Highlands (Gia Lai / Tây Nguyên) terrain
 * height offset above the flat campus ground level (`y = 0` inside campus),
 * WITH seamless engineered cut-and-fill embankment grading along the QL14C
 * highway so the road sits solidly INTO the hillside with ZERO hollow gaps!
 */
export function sampleGiaLaiElevation(x, z) {
  const dOut = distanceOutsideCampus(x, z);
  if (dOut <= 0.001) return 0;

  // Keep the study-room foreground side (z > -4.5) gently flat so the room exterior never clips inside walls
  const northFactor = smoothstep(-5.6, -12.0, z);
  const eastFactor = smoothstep(14.5, 19.5, x);
  const westFactor = smoothstep(-11.8, -17.0, x);
  const backMask = Math.max(northFactor, eastFactor * 0.78, westFactor * 0.78);

  const edgeRamp = smoothstep(0.0, CAMPUS_PAD.blendMargin, dOut);

  // Rolling basalt coffee hills + iconic Chư Nâm / Tây Nguyên ridge silhouettes
  // Lowered & broadened into a gentle Highland town valley so houses & plantations sit naturally!
  const rolling =
    Math.sin(x * 0.115 + 0.6) * Math.cos(z * 0.105 - 0.4) * 0.68 +
    Math.sin(x * 0.062 - z * 0.055 + 1.1) * 0.92 +
    Math.cos(x * 0.21 + z * 0.17) * 0.18;

  // Low gentle rise toward the far horizon (-Z, +X, -X); foreground & town strip stay broad and flat
  const farNorthRise = smoothstep(-26.5, -50.0, z) * 4.4;
  const farEastRise = smoothstep(28.5, 52.0, x) * 2.8;
  const farWestRise = smoothstep(-19.0, -44.0, x) * 2.6;

  // Distant scenic highland peaks far behind the town & school
  const peak1 = Math.exp(-((x - 18) ** 2 / 140 + (z + 36) ** 2 / 95)) * 5.2;
  const peak2 = Math.exp(-((x + 4) ** 2 / 180 + (z + 40) ** 2 / 110)) * 5.6;
  const peak3 = Math.exp(-((x + 24) ** 2 / 150 + (z + 34) ** 2 / 100)) * 4.2;
  const peak4 = Math.exp(-((x - 36) ** 2 / 130 + (z + 24) ** 2 / 130)) * 2.6;

  // Very gentle low coffee-plantation bench behind the roadside town neighborhood
  const nearRightHill =
    smoothstep(20.5, 34.0, x) *
    (1 - smoothstep(-24.0, -34.0, z)) *
    (0.45 + 0.16 * Math.sin(z * 0.22 + 0.8));

  const rawHeight = Math.max(
    0,
    (rolling + 0.85) * 0.32 +
      farNorthRise +
      farEastRise +
      farWestRise +
      peak1 +
      peak2 +
      peak3 +
      peak4 +
      nearRightHill
  );

  const naturalElev = edgeRamp * backMask * rawHeight;

  // Engineered highway roadbed cut-and-fill grading:
  // Inside the 4.4m road + 0.55m shoulders (dRoad <= 2.75m), terrain smoothly grades to
  // exact roadbed height (roadProfileElev - 0.05), then slopes naturally into surrounding hills over 3.2m!
  const nearRoad = nearestHighlandRoad(x, z);
  const roadHalfBench = HIGHLAND_ROAD_WIDTH * 0.5 + 0.55; // 2.75m
  const roadBankOuter = roadHalfBench + 3.25;             // 6.00m
  const roadGradeMask = 1 - smoothstep(roadHalfBench, roadBankOuter, nearRoad.dist);

  // Respect the campus flat pad boundary smoothly (padMask reaches 1.0 well before the road inner edge)
  const padMask = smoothstep(0.0, 0.95, dOut);
  const gradedRoadBed = Math.max(0, nearRoad.elev - HIGHLAND_ROAD_BED_OFFSET) * padMask;

  // Blend natural hillside into the engineered road embankment
  let finalElev = naturalElev * (1 - roadGradeMask) + gradedRoadBed * roadGradeMask;

  // Broad level roadside town neighborhood terrace ("Khu phố nhà cửa & quán ăn trước cổng trường")
  // East of QL14C along x ∈ [21.0 .. 30.5], z ∈ [-12.4 .. -4.0] & [-22.8 .. -14.8]
  if (x > 20.8 && x < 31.8 && z > -23.5 && z < -3.6) {
    const xMask = smoothstep(20.8, 22.0, x) * (1 - smoothstep(29.2, 31.8, x));
    const southBlock = smoothstep(-12.6, -11.4, z) * (1 - smoothstep(-4.8, -3.6, z));
    const northBlock = smoothstep(-23.5, -21.8, z) * (1 - smoothstep(-15.6, -14.6, z));
    const townMask = xMask * Math.max(southBlock, northBlock);
    if (townMask > 0.001) {
      const townTarget = Math.max(0.14, gradedRoadBed + 0.04);
      finalElev = finalElev * (1 - townMask * 0.94) + townTarget * (townMask * 0.94);
    }
  }

  // Smooth level school-gate driveway apron corridor (x ∈ [14.4..17.2], z ∈ [-13.6..-9.5])
  if (x > 14.4 && x < 17.6 && z > -14.2 && z < -9.0) {
    const gateZMask = (1 - smoothstep(-10.0, -9.0, z)) * smoothstep(-14.2, -13.1, z);
    const gateXMask = 1 - smoothstep(16.6, 17.6, x);
    const gateMask = gateZMask * gateXMask;
    const apronTarget = smoothstep(14.5, 16.9, x) * gradedRoadBed;
    finalElev = finalElev * (1 - gateMask) + apronTarget * gateMask;
  }

  return Math.max(0, finalElev);
}

/**
 * Single authoritative road cross-section frame used by BOTH the 3D asphalt ribbon
 * mesh and every moving vehicle so tires sit 100% flush ON TOP of the road deck
 * and hillside terrain sits seamlessly graded underneath with ZERO floating gaps!
 */
export function sampleHighlandRoadFrame(u, groundY = -0.35, width = HIGHLAND_ROAD_WIDTH) {
  const clamped = Math.max(0, Math.min(1, Number(u) || 0));
  const du = 0.008;
  const p = sampleHighlandRoadPoint(clamped);
  const pPrev = sampleHighlandRoadPoint(Math.max(0, clamped - du));
  const pNext = sampleHighlandRoadPoint(Math.min(1, clamped + du));

  let tx = pNext.x - pPrev.x;
  let tz = pNext.z - pPrev.z;
  const tLen = Math.hypot(tx, tz) || 1;
  tx /= tLen;
  tz /= tLen;

  const rx = -tz;
  const rz = tx;
  const halfW = width * 0.5;

  const lx = p.x - rx * halfW;
  const lz = p.z - rz * halfW;
  const rxp = p.x + rx * halfW;
  const rzp = p.z + rz * halfW;

  const profileElev = sampleRoadProfileElev(clamped);
  const deckY = groundY + profileElev + HIGHLAND_ROAD_DECK_CLEARANCE;

  return {
    x: p.x,
    z: p.z,
    lx,
    lz,
    rxp,
    rzp,
    tx,
    tz,
    rx,
    rz,
    deckY,
    y: deckY,
  };
}

/**
 * Computes world-aligned position, yaw, and terrain pitch for a motorbike, car, bus, or truck
 * travelling along the winding Gia Lai highland asphalt road in a specified lane.
 * Uses the exact same road-deck surface height across front & rear axles so wheels never sink!
 * @param {number} progress - Continuous route progress (wraps smoothly into [0, 1))
 * @param {number} laneOffset - Lateral offset from road center (+right / -left)
 * @param {boolean} reverse - If true, vehicle drives in the opposite direction
 * @param {number} groundY - Base campus ground Y in outdoorGroup space (-0.35)
 * @param {number} wheelbaseU - Half-wheelbase span in road parameter space for slope pitch
 */
export function sampleTrafficPose(
  progress,
  laneOffset = 0.98,
  reverse = false,
  groundY = -0.35,
  wheelbaseU = 0.014
) {
  const rawU = ((Number(progress) || 0) % 1 + 1) % 1;
  // Keep slightly inside [0.02, 0.98] so tangent finite-differences stay smooth
  const u = reverse ? 0.98 - rawU * 0.96 : 0.02 + rawU * 0.96;
  const dirSign = reverse ? -1 : 1;

  const frame = sampleHighlandRoadFrame(u, groundY);
  const uFront = Math.max(0.005, Math.min(0.995, u + dirSign * wheelbaseU));
  const uRear = Math.max(0.005, Math.min(0.995, u - dirSign * wheelbaseU));
  const fFront = sampleHighlandRoadFrame(uFront, groundY);
  const fRear = sampleHighlandRoadFrame(uRear, groundY);

  const fx = frame.tx * dirSign;
  const fz = frame.tz * dirSign;

  const x = frame.x + frame.rx * laneOffset;
  const z = frame.z + frame.rz * laneOffset;

  // Lift slightly above max(center deck, chord between front/rear axles) so no wheel or chassis ever sinks!
  const y = Math.max(frame.deckY, (fFront.deckY + fRear.deckY) * 0.5) + 0.022;

  const spanDist = Math.max(0.25, Math.hypot(fFront.x - fRear.x, fFront.z - fRear.z));
  const yaw = Math.atan2(fx, fz);
  const pitch = Math.atan2(fFront.deckY - fRear.deckY, spanDist);

  return { x, y, z, yaw, pitch, deckY: frame.deckY };
}

/**
 * Circular forward distance in [0, 1) from trailing progress `uBack` to leading `uAhead`.
 */
export function circularForwardGap(uBack, uAhead) {
  const g = (((uAhead - uBack) % 1) + 1) % 1;
  return g === 0 ? 1 : g;
}

/**
 * Advances a multi-vehicle traffic fleet along two opposite lanes with strict
 * longitudinal car-following spacing so faster vehicles smoothly brake behind
 * slower trucks/buses and NEVER overlap or pass through each other!
 *
 * Each vehicle record requires: `{ u, speed, desiredSpeed, reverse, lengthT }`.
 */
export function stepTrafficFleet(fleet, dt, safetyBufferT = 0.062) {
  const clampedDt = Math.max(0, Math.min(0.1, Number(dt) || 0));
  if (!Array.isArray(fleet) || fleet.length === 0 || clampedDt === 0) return fleet;

  for (const isRev of [false, true]) {
    const laneVehicles = fleet.filter((v) => Boolean(v.reverse) === isRev);
    if (laneVehicles.length === 0) continue;

    if (laneVehicles.length === 1) {
      const v = laneVehicles[0];
      v.speed = v.desiredSpeed;
      v.u = ((v.u + v.speed * clampedDt) % 1 + 1) % 1;
      continue;
    }

    // Sort in ascending direction of travel u ∈ [0, 1) so index (i+1)%n is strictly ahead of index i!
    laneVehicles.sort((a, b) => a.u - b.u);
    const n = laneVehicles.length;

    // 1. Compute target speed with smooth headway braking behind the vehicle ahead
    const nextSpeeds = new Array(n);
    for (let i = 0; i < n; i++) {
      const cur = laneVehicles[i];
      const ahead = laneVehicles[(i + 1) % n];
      const gap = circularForwardGap(cur.u, ahead.u);
      const minGap = (cur.lengthT + ahead.lengthT) * 0.5 + safetyBufferT;
      const slowZone = minGap * 2.25;

      let targetSpd = cur.desiredSpeed;
      if (gap < slowZone) {
        const blend = Math.max(0, Math.min(1, (gap - minGap) / Math.max(0.001, slowZone - minGap)));
        const aheadSpd = Math.min(ahead.speed, ahead.desiredSpeed);
        targetSpd = aheadSpd + (cur.desiredSpeed - aheadSpd) * blend;
        if (gap <= minGap * 1.04) {
          targetSpd = Math.min(targetSpd, aheadSpd * 0.92);
        }
      }
      // Smooth acceleration/braking response
      const accelRate = targetSpd < cur.speed ? 6.5 : 2.8;
      nextSpeeds[i] = cur.speed + (targetSpd - cur.speed) * Math.min(1, clampedDt * accelRate);
    }

    // 2. Advance progress cleanly
    for (let i = 0; i < n; i++) {
      const v = laneVehicles[i];
      v.speed = Math.max(0.005, nextSpeeds[i]);
      v.u = ((v.u + v.speed * clampedDt) % 1 + 1) % 1;
    }

    // 3. Hard non-overlap invariant pass (guarantees zero interpenetration even on sudden frame spikes)
    laneVehicles.sort((a, b) => a.u - b.u);
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < n; i++) {
        const cur = laneVehicles[i];
        const ahead = laneVehicles[(i + 1) % n];
        const minGap = (cur.lengthT + ahead.lengthT) * 0.5 + safetyBufferT;
        const gap = circularForwardGap(cur.u, ahead.u);
        if (gap < minGap) {
          cur.u = ((ahead.u - minGap) % 1 + 1) % 1;
          cur.speed = Math.min(cur.speed, ahead.speed);
        }
      }
    }
  }

  return fleet;
}


