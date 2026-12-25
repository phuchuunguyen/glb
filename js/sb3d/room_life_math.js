// Pure deterministic logic & physics helpers for 3D study room props, pets & aquarium

export function computeClockHandAngles(date = new Date()) {
  const sec = date.getSeconds() + date.getMilliseconds() / 1000;
  const min = date.getMinutes() + sec / 60;
  const hr = (date.getHours() % 12) + min / 60;
  return {
    secondAngle: -(sec / 60) * Math.PI * 2,
    minuteAngle: -(min / 60) * Math.PI * 2,
    hourAngle: -(hr / 12) * Math.PI * 2
  };
}

export function getRankCertificate(stars = 0) {
  const n = Math.max(0, Math.floor(Number(stars) || 0));
  if (n >= 7) {
    return {
      tier: 4,
      title: 'SIÊU SAO SUPERBOOK 3D',
      badge: '🏆 XUẤT SẮC',
      accent: '#d97706',
      bg: '#fef3c7'
    };
  }
  if (n >= 4) {
    return {
      tier: 3,
      title: 'KỸ SƯ NHÍ TÀI NĂNG',
      badge: '🌟 GIỎI TIN HỌC',
      accent: '#0284c7',
      bg: '#e0f2fe'
    };
  }
  if (n >= 2) {
    return {
      tier: 2,
      title: 'HIỆP SĨ CÔNG NGHỆ 3D',
      badge: '✨ CHĂM NGOAN',
      accent: '#15803d',
      bg: '#dcfce7'
    };
  }
  return {
    tier: 1,
    title: 'TÂN BINH TIN HỌC 3D',
    badge: '📚 KHỞI HÀNH',
    accent: '#475569',
    bg: '#f1f5f9'
  };
}

/**
 * Computes realistic 5-ball Newton's cradle angles.
 * Only the left outer ball swings left (angle < 0) on half-cycle,
 * and only the right outer ball swings right (angle > 0) on the opposite half-cycle,
 * with subtle sympathetic vibration on the 3 center balls.
 */
export function stepNewtonCradle(phase, energy) {
  const amp = Math.max(0, Math.min(1, energy)) * 0.58;
  const s = Math.sin(phase);
  const leftAngle = s < 0 ? s * amp : 0;
  const rightAngle = s > 0 ? s * amp : 0;
  const midRipple = s * amp * 0.035;
  return [leftAngle, midRipple * 0.4, midRipple * 0.15, midRipple * 0.4, rightAngle];
}

/**
 * Finds nearest active pellet in the aquarium for a fish to swim toward.
 * Returns { targetX, targetY, targetZ, chasing, pelletIndex }.
 */
export function pickFishSeekTarget(fishPos, pellets = [], defaultTarget = { x: 0, y: 0.4, z: 0 }) {
  let bestIdx = -1;
  let bestDistSq = Infinity;
  for (let i = 0; i < pellets.length; i++) {
    const p = pellets[i];
    if (!p || p.eaten) continue;
    const dx = p.x - fishPos.x;
    const dy = p.y - fishPos.y;
    const dz = p.z - fishPos.z;
    const d2 = dx * dx + dy * dy + dz * dz;
    if (d2 < bestDistSq) {
      bestDistSq = d2;
      bestIdx = i;
    }
  }
  if (bestIdx >= 0) {
    const p = pellets[bestIdx];
    return {
      targetX: p.x,
      targetY: p.y,
      targetZ: p.z,
      chasing: true,
      pelletIndex: bestIdx,
      distSq: bestDistSq
    };
  }
  return {
    targetX: defaultTarget.x,
    targetY: defaultTarget.y,
    targetZ: defaultTarget.z,
    chasing: false,
    pelletIndex: -1,
    distSq: Infinity
  };
}

/**
 * Computes next pet waypoint toward an active desk lure (treat bowl / yarn ball).
 */
export function stepPetTowardLure(petPos, lurePos, speed, dt, stopRadius = 0.42) {
  const dx = lurePos.x - petPos.x;
  const dz = lurePos.z - petPos.z;
  const dist = Math.hypot(dx, dz);
  if (dist <= stopRadius) {
    return { x: petPos.x, z: petPos.z, yaw: Math.atan2(dx, dz), arrived: true };
  }
  const step = Math.min(dist - stopRadius, Math.max(0, speed * dt));
  const nx = dx / dist;
  const nz = dz / dist;
  return {
    x: petPos.x + nx * step,
    z: petPos.z + nz * step,
    yaw: Math.atan2(nx, nz),
    arrived: false
  };
}

/**
 * Guarantees a fish's local aquarium coordinates never escape outside the
 * inner glass walls, substrate bed, or water surface.
 */
export function clampFishToAquarium(pos, bounds = {}) {
  const halfW = Number.isFinite(bounds.halfW) ? bounds.halfW : 0.98;
  const halfD = Number.isFinite(bounds.halfD) ? bounds.halfD : 0.30;
  const minY = Number.isFinite(bounds.minY) ? bounds.minY : 0.30;
  const maxY = Number.isFinite(bounds.maxY) ? bounds.maxY : 0.78;
  const x = Number.isFinite(pos?.x) ? pos.x : 0;
  const y = Number.isFinite(pos?.y) ? pos.y : (minY + maxY) * 0.5;
  const z = Number.isFinite(pos?.z) ? pos.z : 0;
  return {
    x: Math.max(-halfW, Math.min(halfW, x)),
    y: Math.max(minY, Math.min(maxY, y)),
    z: Math.max(-halfD, Math.min(halfD, z))
  };
}

