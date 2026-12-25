/**
 * Pure, deterministic botanical math helpers for procedural 3D trees.
 * Kept free of DOM/Three.js dependencies for fast unit testing.
 */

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

/**
 * Computes organic tapered radius along a branch or trunk [t in 0..1].
 * Supports smooth root-flare widening near the base (t < 0.22).
 */
export function computeTaperRadius(t, rStart, rEnd, flareStrength = 0) {
  const clampedT = Math.max(0, Math.min(1, t));
  const baseTaper = rStart + (rEnd - rStart) * Math.pow(clampedT, 0.82);
  if (flareStrength <= 0 || clampedT >= 0.24) return Math.max(0.003, baseTaper);
  const f = 1 - clampedT / 0.24;
  return Math.max(0.003, baseTaper + rStart * flareStrength * f * f);
}

/**
 * Computes volumetric crown shading factor [0.55..1.18] based on a foliage
 * cluster's relative position inside the canopy and incoming sun direction.
 * Inner/lower clusters are cooler and deeper; outer/upper sun-facing clusters glow.
 */
export function computeCrownShadeFactor(relX, relY, relZ, radius, sunDir = [0.55, 0.72, 0.42]) {
  const dist = Math.hypot(relX, relY, relZ);
  const normR = radius > 0 ? Math.min(1, dist / radius) : 0;
  const invLen = dist > 1e-5 ? 1 / dist : 0;
  const dot = (relX * sunDir[0] + relY * sunDir[1] + relZ * sunDir[2]) * invLen;
  const heightBias = Math.max(-0.5, Math.min(0.8, relY / Math.max(0.5, radius)));
  const factor = 0.74 + normR * 0.22 + dot * 0.18 + heightBias * 0.14;
  return Math.max(0.56, Math.min(1.18, factor));
}

/**
 * Computes subtle dome/arch displacement for a curved botanical frond card
 * given normalized local coordinates u, v in [-0.5 .. +0.5].
 */
export function computeFrondArchZ(u, v, archDepth = 0.14) {
  const radialSq = u * u + v * v;
  const droop = v < 0 ? Math.abs(v) * 0.06 : 0;
  return (0.25 - radialSq) * archDepth * 2.2 - droop;
}
