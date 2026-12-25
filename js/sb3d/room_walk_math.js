/**
 * Pure math & collision boundaries for free-roam 3D exploration around the
 * study room, through the open casement window, across the TRƯỜNG TH&THCS IA GRAI
 * schoolyard, and out to the right-wing Mini Soccer Pitch & Student Teaching Pool.
 */

export const WALK_BOUNDS = {
  // Back wall sits at z = -5.2 with TWO hollow openings:
  //   1) Casement Window: x ∈ [-5.0, -0.8], y ∈ [1.2, 4.3]
  //   2) Walkthrough Classroom Door of Lớp 4A: x ∈ [4.92, 6.72], y ∈ [0.0, 3.50]
  wallZ: -5.2,
  wallHalfThickness: 0.42,
  windowXMin: -4.65,
  windowXMax: -1.15,
  windowYMin: 1.48,
  windowYMax: 3.92,
  doorXMin: 5.10,
  doorXMax: 6.54,
  doorYMin: 0.85,
  doorYMax: 3.25,

  // Inside study room bounds (stays cleanly inside Lớp 4A walls and above tabletop)
  roomXMin: -6.75,
  roomXMax: 6.75,
  roomZMin: -4.78,
  roomZMax: 7.25,
  roomYMin: 0.88,
  roomYMax: 4.55,

  // Outdoor campus + outside-the-gate Gia Lai roadside & coffee hill bounds
  yardXMin: -10.8,
  yardXMax: 23.8,
  yardZMin: -24.2,
  yardZMax: -5.58,
  yardYMin: -1.15,  // Ground is at world y = -2.27 -> eye height ~1.12m above paving
  yardYMax: 6.2,

  // Right perimeter fence at x = 14.4 with wide open Cổng Trường Ia Grai gate at z ∈ [-13.05, -10.05]
  fenceRightX: 14.4,
  fenceHalfThick: 0.36,
  gateZMin: -13.05,
  gateZMax: -10.05,

  // School building footprint collider (allows walking right up to classrooms & around right wing without clipping walls)
  schoolXMin: -8.05,
  schoolXMax: 2.35,
  schoolZMin: -15.3,
  schoolZMax: -10.85,

  // Solid obstacle AABBs so explorer NEVER walks through study desk, courtyard benches, or town shop tables/walls!
  studyDesk: { xMin: -4.45, xMax: 4.45, zMin: -2.65, zMax: 2.65, yMax: 1.38 },
  outdoorObstacles: [
    // Town Street South Block (Phở Khô + Trà Sữa & Bánh Mì + outdoor dining tables & stools)
    { xMin: 21.85, xMax: 31.2, zMin: -12.3, zMax: -4.6, yMax: 3.8 },
    // Town Street North Block (Cà Phê Phố Núi + Nhà Sách + outdoor dining tables & stools)
    { xMin: 21.85, xMax: 31.2, zMin: -22.2, zMax: -14.8, yMax: 3.8 },
    // Courtyard Stone Benches under the Phượng Vĩ trees
    { xMin: -4.95, xMax: -3.35, zMin: -9.35, zMax: -8.25, yMax: -0.45 },
    { xMin: -1.75, xMax: -0.15, zMin: -9.65, zMax: -8.55, yMax: -0.45 },
  ],
};

export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export function isInsideWindowPortal(x, y) {
  return (
    x >= WALK_BOUNDS.windowXMin &&
    x <= WALK_BOUNDS.windowXMax &&
    y >= WALK_BOUNDS.windowYMin &&
    y <= WALK_BOUNDS.windowYMax
  );
}

export function isInsideClassroomDoorPortal(x, y) {
  return (
    x >= WALK_BOUNDS.doorXMin &&
    x <= WALK_BOUNDS.doorXMax &&
    y >= WALK_BOUNDS.doorYMin &&
    y <= WALK_BOUNDS.doorYMax
  );
}

/**
 * Returns true whenever the camera is approaching or passing through the window
 * so the 3D casement sashes can swing open automatically.
 */
export function shouldAutoOpenWindow(pos) {
  return (
    pos.x >= -5.4 &&
    pos.x <= -0.4 &&
    pos.z <= -2.35 &&
    pos.z >= -8.8
  );
}

/**
 * Identifies the current exploration zone for subtle contextual HUD feedback.
 */
export function detectWalkZone(pos) {
  if (pos.z < WALK_BOUNDS.wallZ - 0.35) {
    if (pos.x >= 20.5 && pos.z >= -23.5 && pos.z <= -3.5) return 'town';
    if (pos.x >= 15.6 || pos.z <= -19.2) return 'highway';
    if (pos.x >= 12.2 && pos.z >= -13.6 && pos.z <= -9.6) return 'gate';
    if (pos.z >= -6.30 && pos.y >= 0.45) return 'veranda';
    if (pos.x >= 3.2 && pos.z <= -11.7) return 'pool';
    if (pos.x >= 3.2 && pos.z > -11.7) return 'soccer';
    if (pos.x <= -6.8 && pos.z >= -12.4) return 'library';
    return 'courtyard';
  }
  if (pos.x >= 4.7 && pos.x <= 6.8 && pos.z <= -3.0) return 'door';
  if (pos.x >= -5.2 && pos.x <= -0.6 && pos.z <= -3.1) return 'window';
  return 'room';
}

/**
 * Computes a horizontal camera-relative movement vector + vertical lift from
 * active directional flags, then constrains the resulting position smoothly
 * against the room walls, open window corridor, school building footprint,
 * open school gate portal, and Gia Lai roadside exploration bounds.
 */
export function computeNextWalkPosition({
  pos,
  forwardDir,
  input,
  dt,
  moveSpeed = 3.8,
  verticalSpeed = 2.3,
}) {
  const safeDt = clamp(Number(dt) || 0, 0, 0.12);

  // Project camera look vector onto the horizontal XZ plane
  let fx = forwardDir.x;
  let fz = forwardDir.z;
  const fLen = Math.hypot(fx, fz);
  if (fLen < 1e-5) {
    fx = 0;
    fz = -1;
  } else {
    fx /= fLen;
    fz /= fLen;
  }

  // Right vector = forward × up(0, 1, 0) = (-fz, 0, fx)
  const rx = -fz;
  const rz = fx;

  const moveFwd = (input.forward ? 1 : 0) - (input.backward ? 1 : 0);
  const moveRight = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const moveUp = (input.up ? 1 : 0) - (input.down ? 1 : 0);

  let vx = fx * moveFwd + rx * moveRight;
  let vz = fz * moveFwd + rz * moveRight;
  const hLen = Math.hypot(vx, vz);
  if (hLen > 1) {
    vx /= hLen;
    vz /= hLen;
  }

  let nx = pos.x + vx * moveSpeed * safeDt;
  let ny = pos.y + moveUp * verticalSpeed * safeDt;
  let nz = pos.z + vz * moveSpeed * safeDt;

  const wasOutside = pos.z < WALK_BOUNDS.wallZ;
  const wallFront = WALK_BOUNDS.wallZ + WALK_BOUNDS.wallHalfThickness; // -4.78 (room side)
  const wallBack = WALK_BOUNDS.wallZ - WALK_BOUNDS.wallHalfThickness;  // -5.62 (yard side)

  // Check whether the proposed move crosses or sits inside the back wall slab
  const inWallSlab = nz < wallFront && nz > wallBack;
  const crossingWall =
    (pos.z >= wallFront && nz < wallFront) ||
    (pos.z <= wallBack && nz > wallBack) ||
    inWallSlab;

  if (crossingWall) {
    // Allow smooth passage through EITHER the hollow window opening OR the open Lớp 4A classroom door!
    const nearWindowX = nx >= WALK_BOUNDS.windowXMin - 0.35 && nx <= WALK_BOUNDS.windowXMax + 0.35;
    const nearDoorX = nx >= WALK_BOUNDS.doorXMin - 0.38 && nx <= WALK_BOUNDS.doorXMax + 0.38;
    if (nearWindowX && (!wasOutside || ny >= 0.45)) {
      nx = clamp(nx, WALK_BOUNDS.windowXMin, WALK_BOUNDS.windowXMax);
      ny = clamp(ny, WALK_BOUNDS.windowYMin, WALK_BOUNDS.windowYMax);
    } else if (nearDoorX && (!wasOutside || ny >= 0.15)) {
      nx = clamp(nx, WALK_BOUNDS.doorXMin, WALK_BOUNDS.doorXMax);
      ny = clamp(ny, WALK_BOUNDS.doorYMin, WALK_BOUNDS.doorYMax);
    } else {
      nz = wasOutside ? Math.min(nz, wallBack) : Math.max(nz, wallFront);
    }
  }

  // Smooth elevation step-down/up along the Grand Courtyard Staircase & veranda edge
  if (nz < WALK_BOUNDS.wallZ && !input.up && !input.down && Math.abs(vz) > 0.01) {
    const onGrandStairs = nx >= -0.65 && nx <= 1.35 && nz <= -6.10 && nz >= -8.35;
    const steppingOffVeranda = nz < -6.22 && pos.z >= -6.22 && ny > 0.25;
    if (onGrandStairs) {
      const u = clamp((-6.15 - nz) / 2.05, 0, 1);
      const targetEyeY = 1.45 - u * 2.22; // Smoothly descends from 2nd-floor veranda (1.45) to courtyard (-0.77)
      ny += (targetEyeY - ny) * Math.min(1, safeDt * 9.5);
    } else if (steppingOffVeranda) {
      ny = Math.max(WALK_BOUNDS.yardYMin, ny - 0.85);
    }
  }

  // Apply zone-appropriate outer room / schoolyard / outside-gate clamps
  if (nz < WALK_BOUNDS.wallZ) {
    nx = clamp(nx, WALK_BOUNDS.yardXMin, WALK_BOUNDS.yardXMax);
    nz = clamp(nz, WALK_BOUNDS.yardZMin, WALK_BOUNDS.wallZ);
    ny = clamp(ny, WALK_BOUNDS.yardYMin, WALK_BOUNDS.yardYMax);

    // Right perimeter fence collider (x = 14.4) with wide open Cổng Trường gateway at z ∈ [-13.05, -10.05]
    if (ny < 0.25 && nz > -18.8 && nz < -5.8) {
      const fIn = WALK_BOUNDS.fenceRightX - WALK_BOUNDS.fenceHalfThick;
      const fOut = WALK_BOUNDS.fenceRightX + WALK_BOUNDS.fenceHalfThick;
      const crossingFence =
        (pos.x <= fIn && nx > fIn) ||
        (pos.x >= fOut && nx < fOut) ||
        (nx > fIn && nx < fOut);
      if (crossingFence) {
        const insideGateZ = nz >= WALK_BOUNDS.gateZMin && nz <= WALK_BOUNDS.gateZMax;
        if (!insideGateZ) {
          nx = pos.x <= WALK_BOUNDS.fenceRightX ? Math.min(nx, fIn) : Math.max(nx, fOut);
        }
      }
    }

    // Keep explorer cleanly outside the solid school building volume (unless flying above roof)
    const hitsSchoolX = nx > WALK_BOUNDS.schoolXMin && nx < WALK_BOUNDS.schoolXMax;
    const hitsSchoolZ = nz > WALK_BOUNDS.schoolZMin && nz < WALK_BOUNDS.schoolZMax;
    if (hitsSchoolX && hitsSchoolZ && ny < 3.4) {
      const dFront = Math.abs(WALK_BOUNDS.schoolZMax - nz);
      const dRight = Math.abs(WALK_BOUNDS.schoolXMax - nx);
      const dLeft = Math.abs(nx - WALK_BOUNDS.schoolXMin);
      const dBack = Math.abs(nz - WALK_BOUNDS.schoolZMin);
      const minD = Math.min(dFront, dRight, dLeft, dBack);
      if (minD === dFront) nz = WALK_BOUNDS.schoolZMax;
      else if (minD === dRight) nx = WALK_BOUNDS.schoolXMax;
      else if (minD === dLeft) nx = WALK_BOUNDS.schoolXMin;
      else nz = WALK_BOUNDS.schoolZMin;
    }

    // Keep explorer cleanly outside town shopfronts, outdoor dining tables/stools & courtyard benches!
    for (const box of WALK_BOUNDS.outdoorObstacles) {
      if (nx > box.xMin && nx < box.xMax && nz > box.zMin && nz < box.zMax && ny < box.yMax) {
        const dL = Math.abs(nx - box.xMin);
        const dR = Math.abs(box.xMax - nx);
        const dF = Math.abs(box.zMax - nz);
        const dB = Math.abs(nz - box.zMin);
        const m = Math.min(dL, dR, dF, dB);
        if (m === dL) nx = box.xMin;
        else if (m === dR) nx = box.xMax;
        else if (m === dF) nz = box.zMax;
        else nz = box.zMin;
      }
    }
  } else {
    nx = clamp(nx, WALK_BOUNDS.roomXMin, WALK_BOUNDS.roomXMax);
    nz = clamp(nz, WALK_BOUNDS.wallZ, WALK_BOUNDS.roomZMax);
    ny = clamp(ny, WALK_BOUNDS.roomYMin, WALK_BOUNDS.roomYMax);

    // Prevent dipping down through the solid classroom study desk & open book!
    const dk = WALK_BOUNDS.studyDesk;
    if (nx > dk.xMin && nx < dk.xMax && nz > dk.zMin && nz < dk.zMax && ny < dk.yMax) {
      ny = dk.yMax;
    }
  }

  return {
    x: nx,
    y: ny,
    z: nz,
    dx: nx - pos.x,
    dy: ny - pos.y,
    dz: nz - pos.z,
    moved: Math.abs(nx - pos.x) + Math.abs(ny - pos.y) + Math.abs(nz - pos.z) > 1e-6,
  };
}
