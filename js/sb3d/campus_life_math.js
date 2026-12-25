/**
 * Pure deterministic simulation math for the living Trường TH&THCS Ia Grai campus:
 *  1. Real 3v3 Mini Soccer Match physics, AI dribbling/passing/shooting, goalkeeper diving & scoring
 *  2. Real 4-lane Student Swimming Lesson kinematics (freestyle, breaststroke, kickboard + turns)
 *  3. School Drum strike physics & courtyard recess energy burst
 */

export const SOCCER_PITCH = {
  halfW: 3.04,
  halfD: 1.94,
  goalHalfW: 0.68,
  goalHeight: 0.86,
  netDepth: 0.46,
  ballRadius: 0.145,
  turfY: 0.075,
};

export const POOL_LANES = {
  minX: -2.42,
  maxX: 2.42,
  waterY: 0.27,
  laneZs: [-1.30, -0.43, 0.43, 1.30],
};

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function nextRand(state) {
  // Deterministic LCG for reproducible tests and natural play variation
  state.rng = (Math.imul(state.rng, 1664525) + 1013904223) >>> 0;
  return state.rng / 4294967296;
}

// ================= 1. REAL 3v3 MINI SOCCER MATCH SIMULATION =================

export function createSoccerMatchState(seed = 202509) {
  const restY = SOCCER_PITCH.turfY + SOCCER_PITCH.ballRadius;
  const players = [
    // Red Team (attacks +X, defends -X)
    { id: 'red-gk', team: 'red', role: 'gk', number: 1, homeX: -2.74, homeZ: 0.0, x: -2.74, z: 0.0, vx: 0, vz: 0, facing: 0, stride: 0, kickAnim: 0, dive: 0 },
    { id: 'red-fw', team: 'red', role: 'fw', number: 7, homeX: 0.55, homeZ: -0.68, x: -0.45, z: -0.42, vx: 0, vz: 0, facing: 0, stride: 0, kickAnim: 0, dive: 0 },
    { id: 'red-mf', team: 'red', role: 'mf', number: 10, homeX: -1.05, homeZ: 0.82, x: -1.25, z: 0.72, vx: 0, vz: 0, facing: 0, stride: 0, kickAnim: 0, dive: 0 },
    // Blue Team (attacks -X, defends +X)
    { id: 'blue-gk', team: 'blue', role: 'gk', number: 1, homeX: 2.74, homeZ: 0.0, x: 2.74, z: 0.0, vx: 0, vz: 0, facing: Math.PI, stride: 0, kickAnim: 0, dive: 0 },
    { id: 'blue-fw', team: 'blue', role: 'fw', number: 9, homeX: -0.55, homeZ: 0.68, x: 0.52, z: 0.38, vx: 0, vz: 0, facing: Math.PI, stride: 0, kickAnim: 0, dive: 0 },
    { id: 'blue-mf', team: 'blue', role: 'mf', number: 8, homeX: 1.05, homeZ: -0.82, x: 1.25, z: -0.72, vx: 0, vz: 0, facing: Math.PI, stride: 0, kickAnim: 0, dive: 0 },
  ];

  return {
    rng: seed >>> 0,
    ball: {
      x: 0,
      y: restY,
      z: 0,
      vx: 0.95,
      vy: 0.4,
      vz: -0.32,
      spinX: 0,
      spinZ: 0,
      lastTouchTeam: 'red',
    },
    players,
    redScore: 0,
    blueScore: 0,
    celebrateTimer: 0,
    lastGoalTeam: null,
    kickCooldown: 0.15,
    userKickDir: 1,
    goalFlashTimer: 0,
  };
}

export function resetSoccerKickoff(state, kickoffTeam = 'red') {
  const restY = SOCCER_PITCH.turfY + SOCCER_PITCH.ballRadius;
  const dir = kickoffTeam === 'red' ? 1 : -1;
  state.ball.x = 0;
  state.ball.y = restY + 0.04;
  state.ball.z = 0;
  state.ball.vx = dir * (0.75 + nextRand(state) * 0.45);
  state.ball.vy = 0.25;
  state.ball.vz = (nextRand(state) - 0.5) * 0.65;
  state.ball.lastTouchTeam = kickoffTeam;
  state.kickCooldown = 0.25;

  for (const p of state.players) {
    if (p.role === 'gk') {
      p.x = p.homeX;
      p.z = 0;
    } else {
      const sideSign = p.team === 'red' ? -1 : 1;
      p.x = sideSign * (p.role === 'fw' ? 0.55 : 1.35);
      p.z = p.homeZ * 0.75;
    }
    p.vx = 0;
    p.vz = 0;
    p.dive = 0;
    p.kickAnim = 0;
    p.facing = p.team === 'red' ? 0 : Math.PI;
  }
}

export function triggerUserKick(state) {
  const restY = SOCCER_PITCH.turfY + SOCCER_PITCH.ballRadius;
  state.celebrateTimer = 0;
  state.userKickDir = -state.userKickDir;
  const dir = state.userKickDir;
  // Aim toward an upper/lower corner of the target goal for an exciting curling strike!
  const targetZ = (nextRand(state) > 0.5 ? 1 : -1) * (0.28 + nextRand(state) * 0.28);
  const dx = dir * SOCCER_PITCH.halfW - state.ball.x;
  const dz = targetZ - state.ball.z;
  const dist = Math.max(0.8, Math.hypot(dx, dz));
  const power = 5.4;

  state.ball.y = Math.max(state.ball.y, restY + 0.03);
  state.ball.vx = (dx / dist) * power;
  state.ball.vz = (dz / dist) * power;
  state.ball.vy = 2.05;
  state.ball.lastTouchTeam = dir > 0 ? 'red' : 'blue';
  state.kickCooldown = 0.28;
  return { dir, targetZ };
}

export function stepSoccerMatch(state, rawDt, energyBoost = 1.0) {
  const dt = clamp(Number(rawDt) || 0, 0, 0.05);
  if (dt <= 0) return { scoredTeam: null };

  const restY = SOCCER_PITCH.turfY + SOCCER_PITCH.ballRadius;
  const ball = state.ball;
  let scoredTeam = null;

  state.kickCooldown = Math.max(0, state.kickCooldown - dt);
  state.goalFlashTimer = Math.max(0, state.goalFlashTimer - dt);

  // If celebrating a goal, slow ball inside net & animate players jumping happily
  if (state.celebrateTimer > 0) {
    state.celebrateTimer = Math.max(0, state.celebrateTimer - dt);
    ball.vx *= Math.exp(-dt * 4.5);
    ball.vz *= Math.exp(-dt * 4.5);
    ball.vy -= 9.2 * dt;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    ball.z += ball.vz * dt;
    if (ball.y < restY) {
      ball.y = restY;
      ball.vy = Math.abs(ball.vy) > 0.2 ? -ball.vy * 0.35 : 0;
    }
    const maxGoalX = SOCCER_PITCH.halfW + SOCCER_PITCH.netDepth - SOCCER_PITCH.ballRadius;
    ball.x = clamp(ball.x, -maxGoalX, maxGoalX);
    ball.z = clamp(ball.z, -SOCCER_PITCH.goalHalfW + 0.14, SOCCER_PITCH.goalHalfW - 0.14);

    for (const p of state.players) {
      p.stride += dt * 7.5;
      p.kickAnim = Math.max(0, p.kickAnim - dt * 3.5);
      p.dive *= Math.exp(-dt * 4.0);
    }
    if (state.celebrateTimer === 0) {
      resetSoccerKickoff(state, state.lastGoalTeam === 'red' ? 'blue' : 'red');
    }
    return { scoredTeam: null };
  }

  // ---- 1. Ball Physics (gravity, bounce, grass friction, spin) ----
  const onGround = ball.y <= restY + 0.015;
  ball.vy -= 9.2 * dt;
  const drag = onGround ? 0.92 : 0.25;
  ball.vx *= Math.exp(-drag * dt);
  ball.vz *= Math.exp(-drag * dt);

  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.z += ball.vz * dt;

  if (ball.y <= restY) {
    ball.y = restY;
    if (ball.vy < -0.55) {
      ball.vy = -ball.vy * 0.52;
    } else {
      ball.vy = 0;
    }
  }

  // Rolling spin proportional to horizontal velocity
  ball.spinZ -= (ball.vx * dt) / SOCCER_PITCH.ballRadius;
  ball.spinX += (ball.vz * dt) / SOCCER_PITCH.ballRadius;

  // Side touchline bounce
  const maxZ = SOCCER_PITCH.halfD - SOCCER_PITCH.ballRadius;
  if (ball.z > maxZ) {
    ball.z = maxZ;
    ball.vz = -Math.abs(ball.vz) * 0.72 - 0.18;
  } else if (ball.z < -maxZ) {
    ball.z = -maxZ;
    ball.vz = Math.abs(ball.vz) * 0.72 + 0.18;
  }

  // Goal-line & goal-post checks
  const inGoalMouthZ = Math.abs(ball.z) < SOCCER_PITCH.goalHalfW - 0.08;
  const underCrossbar = ball.y < SOCCER_PITCH.turfY + SOCCER_PITCH.goalHeight - 0.06;

  if (ball.x > SOCCER_PITCH.halfW) {
    if (inGoalMouthZ && underCrossbar) {
      // RED SCORES into Right (+X) goal!
      state.redScore += 1;
      state.lastGoalTeam = 'red';
      state.celebrateTimer = 2.3;
      state.goalFlashTimer = 2.4;
      scoredTeam = 'red';
    } else {
      ball.x = SOCCER_PITCH.halfW - 0.02;
      ball.vx = -Math.abs(ball.vx) * 0.68 - 0.35;
      ball.vz += (ball.z >= 0 ? -0.3 : 0.3);
    }
  } else if (ball.x < -SOCCER_PITCH.halfW) {
    if (inGoalMouthZ && underCrossbar) {
      // BLUE SCORES into Left (-X) goal!
      state.blueScore += 1;
      state.lastGoalTeam = 'blue';
      state.celebrateTimer = 2.3;
      state.goalFlashTimer = 2.4;
      scoredTeam = 'blue';
    } else {
      ball.x = -SOCCER_PITCH.halfW + 0.02;
      ball.vx = Math.abs(ball.vx) * 0.68 + 0.35;
      ball.vz += (ball.z >= 0 ? -0.3 : 0.3);
    }
  }

  if (scoredTeam) return { scoredTeam };

  // Keep ball from stalling completely dead
  const ballSpeed = Math.hypot(ball.vx, ball.vz);
  if (ballSpeed < 0.05 && onGround) {
    ball.vx += (nextRand(state) - 0.5) * 0.18;
    ball.vz += (nextRand(state) - 0.5) * 0.18;
  }

  // ---- 2. Determine closest chaser on each team ----
  const pickChaser = (team) => {
    let best = null;
    let bestD = Infinity;
    for (const p of state.players) {
      if (p.team !== team || p.role === 'gk') continue;
      const d = Math.hypot(ball.x - p.x, ball.z - p.z);
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    return best;
  };
  const redChaser = pickChaser('red');
  const blueChaser = pickChaser('blue');

  const speedScale = clamp(energyBoost, 0.85, 1.42);

  // ---- 3. Update every player's movement, kicking & diving ----
  for (const p of state.players) {
    p.kickAnim = Math.max(0, p.kickAnim - dt * 3.4);
    const attackDir = p.team === 'red' ? 1 : -1;

    if (p.role === 'gk') {
      // Goalkeeper tracks ball Z inside goal box and dives if a fast shot arrives!
      const targetX = p.homeX + clamp(ball.x * 0.06, -0.15, 0.15);
      const targetZ = clamp(ball.z * 0.82, -SOCCER_PITCH.goalHalfW + 0.12, SOCCER_PITCH.goalHalfW - 0.12);
      const dx = targetX - p.x;
      const dz = targetZ - p.z;
      const maxSpd = 1.65 * speedScale;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.02) {
        const step = Math.min(dist, maxSpd * dt);
        p.vx = (dx / dist) * (step / dt);
        p.vz = (dz / dist) * (step / dt);
        p.x += (dx / dist) * step;
        p.z += (dz / dist) * step;
      } else {
        p.vx = 0;
        p.vz = 0;
      }
      p.facing = Math.atan2(ball.x - p.x, ball.z - p.z);

      // Dive reaction when ball speeds toward this keeper's goal
      const shotTowardMe = (p.team === 'red' && ball.vx < -1.8 && ball.x < -0.5) ||
        (p.team === 'blue' && ball.vx > 1.8 && ball.x > 0.5);
      if (shotTowardMe) {
        const diveSide = ball.z >= p.z ? 1 : -1;
        p.dive += (diveSide - p.dive) * Math.min(1, dt * 8.0);
      } else {
        p.dive *= Math.exp(-dt * 5.0);
      }

      // Goalkeeper save/clearance if ball comes within reach!
      const distBall = Math.hypot(ball.x - p.x, ball.z - p.z);
      if (distBall < 0.34 && state.kickCooldown <= 0 && ball.y < 0.72) {
        p.kickAnim = 1.0;
        state.kickCooldown = 0.28;
        ball.vx = attackDir * (2.6 + nextRand(state) * 1.4);
        ball.vz = (nextRand(state) - 0.5) * 2.2;
        ball.vy = 1.35 + nextRand(state) * 0.6;
        ball.lastTouchTeam = p.team;
      }
      p.stride += Math.hypot(p.vx, p.vz) * dt * 4.5;
      continue;
    }

    // Outfield players: chaser runs directly at ball; support player holds dynamic passing triangle
    const isChaser = p === redChaser || p === blueChaser;
    let tx = p.homeX;
    let tz = p.homeZ;
    if (isChaser) {
      tx = ball.x - attackDir * 0.14;
      tz = ball.z;
    } else {
      // Shift with play while maintaining wide passing width
      tx = clamp(ball.x * 0.55 + attackDir * 0.85, -2.35, 2.35);
      tz = ball.z >= 0 ? -1.05 : 1.05;
    }

    // Soft separation from other players so nobody stacks
    let sepX = 0;
    let sepZ = 0;
    for (const other of state.players) {
      if (other === p) continue;
      const sx = p.x - other.x;
      const sz = p.z - other.z;
      const sd = Math.hypot(sx, sz);
      if (sd > 0.001 && sd < 0.62) {
        const push = (0.62 - sd) * 1.8;
        sepX += (sx / sd) * push;
        sepZ += (sz / sd) * push;
      }
    }

    const dx = tx - p.x + sepX;
    const dz = tz - p.z + sepZ;
    const dist = Math.hypot(dx, dz);
    const maxSpd = (isChaser ? 1.88 : 1.42) * speedScale;
    if (dist > 0.04) {
      const spd = Math.min(maxSpd, dist * 3.8);
      p.vx = (dx / dist) * spd;
      p.vz = (dz / dist) * spd;
      p.x = clamp(p.x + p.vx * dt, -SOCCER_PITCH.halfW + 0.28, SOCCER_PITCH.halfW - 0.28);
      p.z = clamp(p.z + p.vz * dt, -SOCCER_PITCH.halfD + 0.22, SOCCER_PITCH.halfD - 0.22);
      p.facing = Math.atan2(p.vx, p.vz);
    } else {
      p.vx *= 0.8;
      p.vz *= 0.8;
      p.facing = Math.atan2(ball.x - p.x, ball.z - p.z);
    }

    p.stride += Math.hypot(p.vx, p.vz) * dt * 6.2;

    // Kick / pass / shoot when reaching the ball!
    const distToBall = Math.hypot(ball.x - p.x, ball.z - p.z);
    if (distToBall < 0.36 && ball.y < 0.65 && state.kickCooldown <= 0) {
      p.kickAnim = 1.0;
      p.facing = Math.atan2(attackDir, (nextRand(state) - 0.5) * 0.5);
      state.kickCooldown = 0.26;
      ball.lastTouchTeam = p.team;

      const distToGoal = Math.abs(attackDir * SOCCER_PITCH.halfW - p.x);
      const teammate = state.players.find(o => o.team === p.team && o.role !== 'gk' && o !== p);

      if (distToGoal < 2.65 || nextRand(state) < 0.52) {
        // SHOOT toward opponent goal corner!
        const aimCornerZ = (nextRand(state) > 0.5 ? 1 : -1) * (0.16 + nextRand(state) * 0.44);
        const sdx = attackDir * (SOCCER_PITCH.halfW + 0.2) - ball.x;
        const sdz = aimCornerZ - ball.z;
        const sd = Math.max(0.5, Math.hypot(sdx, sdz));
        const shotPower = (3.4 + nextRand(state) * 1.45) * speedScale;
        ball.vx = (sdx / sd) * shotPower;
        ball.vz = (sdz / sd) * shotPower;
        ball.vy = 1.05 + nextRand(state) * 0.95;
      } else if (teammate && nextRand(state) < 0.65) {
        // SMART PASS to open teammate!
        const pdx = (teammate.x + attackDir * 0.45) - ball.x;
        const pdz = teammate.z - ball.z;
        const pd = Math.max(0.4, Math.hypot(pdx, pdz));
        const passPower = 2.45 + nextRand(state) * 0.7;
        ball.vx = (pdx / pd) * passPower;
        ball.vz = (pdz / pd) * passPower;
        ball.vy = 0.42 + nextRand(state) * 0.35;
      } else {
        // DRIBBLE forward with light tap!
        ball.vx = attackDir * (1.85 + nextRand(state) * 0.7);
        ball.vz = (nextRand(state) - 0.5) * 1.15;
        ball.vy = 0.28;
      }
    }
  }

  return { scoredTeam: null };
}

// ================= 2. REAL 4-LANE STUDENT SWIMMING LESSON SIMULATION =================

export function createSwimLessonState() {
  return {
    boostTimer: 0,
    swimmers: [
      {
        id: 'swim-1',
        lane: 0,
        stroke: 'freestyle',
        x: -1.45,
        z: POOL_LANES.laneZs[0],
        dir: 1,
        baseSpeed: 0.72,
        phase: 0.0,
        turnTimer: 0,
        capHex: 0x2563eb,
        suitHex: 0x1d4ed8,
        kickboardHex: null,
        leftArmRot: 0,
        rightArmRot: 0,
        bodyRoll: 0,
        headYaw: 0,
        headLift: 0,
        kickWave: 0,
        splash: 0.5,
      },
      {
        id: 'swim-2',
        lane: 1,
        stroke: 'freestyle',
        x: 1.35,
        z: POOL_LANES.laneZs[1],
        dir: -1,
        baseSpeed: 0.66,
        phase: 2.1,
        turnTimer: 0,
        capHex: 0xec4899,
        suitHex: 0xdb2777,
        kickboardHex: null,
        leftArmRot: 0,
        rightArmRot: 0,
        bodyRoll: 0,
        headYaw: 0,
        headLift: 0,
        kickWave: 0,
        splash: 0.5,
      },
      {
        id: 'swim-3',
        lane: 2,
        stroke: 'breaststroke',
        x: -0.55,
        z: POOL_LANES.laneZs[2],
        dir: 1,
        baseSpeed: 0.54,
        phase: 1.2,
        turnTimer: 0,
        capHex: 0xfacc15,
        suitHex: 0x0ea5e9,
        kickboardHex: null,
        leftArmRot: 0,
        rightArmRot: 0,
        bodyRoll: 0,
        headYaw: 0,
        headLift: 0,
        kickWave: 0,
        splash: 0.4,
      },
      {
        id: 'swim-4',
        lane: 3,
        stroke: 'kickboard',
        x: 0.90,
        z: POOL_LANES.laneZs[3],
        dir: -1,
        baseSpeed: 0.48,
        phase: 3.4,
        turnTimer: 0,
        capHex: 0xf97316,
        suitHex: 0x10b981,
        kickboardHex: 0xfacc15,
        leftArmRot: 0,
        rightArmRot: 0,
        bodyRoll: 0,
        headYaw: 0,
        headLift: 0.25,
        kickWave: 0,
        splash: 0.65,
      },
    ],
  };
}

export function triggerSwimCheer(state) {
  state.boostTimer = 6.5;
}

export function stepSwimLesson(state, rawDt) {
  const dt = clamp(Number(rawDt) || 0, 0, 0.05);
  if (dt <= 0) return;

  state.boostTimer = Math.max(0, state.boostTimer - dt);
  const speedMul = state.boostTimer > 0 ? 1.38 : 1.0;

  for (const s of state.swimmers) {
    s.z = POOL_LANES.laneZs[s.lane];

    if (s.turnTimer > 0) {
      s.turnTimer = Math.max(0, s.turnTimer - dt);
      s.phase += dt * 2.5;
      s.splash = 0.72;
      continue;
    }

    const strokeRate =
      s.stroke === 'freestyle' ? 4.4 :
      s.stroke === 'breaststroke' ? 2.6 :
      6.2;

    s.phase += dt * strokeRate * speedMul;

    // Breaststroke surges forward during glide and slows slightly during recovery
    const surge =
      s.stroke === 'breaststroke'
        ? 0.62 + 0.58 * Math.max(0, Math.sin(s.phase))
        : 1.0;

    s.x += s.dir * s.baseSpeed * speedMul * surge * dt;

    if (s.x >= POOL_LANES.maxX) {
      s.x = POOL_LANES.maxX;
      s.dir = -1;
      s.turnTimer = 0.42;
    } else if (s.x <= POOL_LANES.minX) {
      s.x = POOL_LANES.minX;
      s.dir = 1;
      s.turnTimer = 0.42;
    }

    if (s.stroke === 'freestyle') {
      // Alternating full 360° windmill arm strokes + torso roll + rhythmic side breathing + rapid flutter kick
      s.leftArmRot = s.phase;
      s.rightArmRot = s.phase + Math.PI;
      s.bodyRoll = Math.sin(s.phase) * 0.34;
      s.headYaw = Math.max(0, Math.sin(s.phase * 0.5)) * 0.62;
      s.headLift = 0.05 + Math.max(0, Math.sin(s.phase * 0.5)) * 0.14;
      s.kickWave = Math.sin(s.phase * 3.0);
      s.splash = 0.55 + Math.abs(Math.sin(s.phase)) * 0.45;
    } else if (s.stroke === 'breaststroke') {
      // Symmetric outward arm sweep + head rises clearly out of water to inhale + frog kick
      const sweep = Math.sin(s.phase);
      s.leftArmRot = sweep;
      s.rightArmRot = sweep;
      s.bodyRoll = 0;
      s.headYaw = 0;
      s.headLift = Math.max(0, Math.sin(s.phase - 0.5)) * 0.36;
      s.kickWave = Math.sin(s.phase + 1.2);
      s.splash = 0.35 + Math.max(0, sweep) * 0.45;
    } else {
      // Beginner holding yellow foam kickboard outstretched with enthusiastic flutter kick!
      s.leftArmRot = 0;
      s.rightArmRot = 0;
      s.bodyRoll = Math.sin(s.phase * 0.6) * 0.08;
      s.headYaw = Math.sin(s.phase * 0.35) * 0.18;
      s.headLift = 0.28 + Math.sin(s.phase * 0.5) * 0.05;
      s.kickWave = Math.sin(s.phase * 1.8);
      s.splash = 0.72 + Math.abs(s.kickWave) * 0.28;
    }
  }
}

// ================= 3. SCHOOL DRUM & RECESS BURST STATE =================

export function createRecessState() {
  return {
    drumTimer: 0,
    strikePhase: 0,
    recessTimer: 0,
    strikeCount: 0,
  };
}

export function triggerSchoolDrum(state) {
  state.drumTimer = 2.6;
  state.strikePhase = 0;
  state.recessTimer = 18.0;
  state.strikeCount += 1;
}

export function stepRecessState(state, rawDt) {
  const dt = clamp(Number(rawDt) || 0, 0, 0.05);
  if (state.drumTimer > 0) {
    state.drumTimer = Math.max(0, state.drumTimer - dt);
    state.strikePhase += dt * 7.2;
  }
  if (state.recessTimer > 0) {
    state.recessTimer = Math.max(0, state.recessTimer - dt);
  }
  const activeDrum = state.drumTimer > 0;
  const malletSwing = activeDrum ? Math.sin(state.strikePhase * Math.PI) * 0.65 : 0;
  const drumVibration = activeDrum ? Math.exp(-((2.6 - state.drumTimer) % 0.42) * 8) * 0.065 : 0;
  const energyBoost = 1.0 + (state.recessTimer > 0 ? 0.38 * Math.min(1, state.recessTimer / 3.0) : 0);

  return {
    activeDrum,
    isRecess: state.recessTimer > 0,
    malletSwing,
    drumVibration,
    energyBoost,
  };
}
