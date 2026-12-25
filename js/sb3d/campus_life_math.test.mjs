import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SOCCER_PITCH,
  POOL_LANES,
  createSoccerMatchState,
  stepSoccerMatch,
  triggerUserKick,
  createSwimLessonState,
  stepSwimLesson,
  triggerSwimCheer,
  createRecessState,
  triggerSchoolDrum,
  stepRecessState,
} from './campus_life_math.js';

test('campus_life_math: 3v3 soccer simulation keeps ball & players inside pitch bounds and scores goals', () => {
  const match = createSoccerMatchState(42);
  let goalEvents = 0;
  let totalBallTravel = 0;
  let prevX = match.ball.x;
  let prevZ = match.ball.z;

  // Simulate 90 seconds of continuous play (2250 ticks @ 40ms)
  for (let i = 0; i < 2250; i++) {
    const res = stepSoccerMatch(match, 0.04, 1.0);
    if (res.scoredTeam) goalEvents++;

    totalBallTravel += Math.hypot(match.ball.x - prevX, match.ball.z - prevZ);
    prevX = match.ball.x;
    prevZ = match.ball.z;

    assert.ok(Number.isFinite(match.ball.x) && Number.isFinite(match.ball.y) && Number.isFinite(match.ball.z));
    assert.ok(match.ball.y >= SOCCER_PITCH.turfY + SOCCER_PITCH.ballRadius - 1e-4, 'Ball must never sink beneath turf');
    assert.ok(Math.abs(match.ball.x) <= SOCCER_PITCH.halfW + SOCCER_PITCH.netDepth + 0.05);
    assert.ok(Math.abs(match.ball.z) <= SOCCER_PITCH.halfD + 0.05);

    for (const p of match.players) {
      assert.ok(Math.abs(p.x) <= SOCCER_PITCH.halfW, `Player ${p.id} out of X bounds: ${p.x}`);
      assert.ok(Math.abs(p.z) <= SOCCER_PITCH.halfD, `Player ${p.id} out of Z bounds: ${p.z}`);
    }
  }

  assert.ok(totalBallTravel > 40, `Expected lively soccer play, got total travel ${totalBallTravel}`);
  assert.ok(goalEvents >= 1 || match.redScore + match.blueScore >= 1, 'Expected at least 1 natural goal over 90s');
});

test('campus_life_math: user click kick launches a strong curling shot toward a goal', () => {
  const match = createSoccerMatchState(7);
  const { dir } = triggerUserKick(match);
  assert.ok(Math.sign(match.ball.vx) === dir);
  assert.ok(Math.abs(match.ball.vx) > 4.0);
  assert.ok(match.ball.vy > 1.5);
});

test('campus_life_math: 4 swimmers stay centered in their 4 clear lanes and turn cleanly at walls', () => {
  const swim = createSwimLessonState();
  const ropeZs = [-0.86, 0.0, 0.86];
  const turned = new Set();
  const prevDirs = swim.swimmers.map(s => s.dir);

  triggerSwimCheer(swim);
  for (let i = 0; i < 600; i++) {
    stepSwimLesson(swim, 0.04);
    swim.swimmers.forEach((s, idx) => {
      assert.ok(s.x >= POOL_LANES.minX - 1e-5 && s.x <= POOL_LANES.maxX + 1e-5, `Swimmer ${s.id} clipped pool wall: x=${s.x}`);
      for (const rz of ropeZs) {
        assert.ok(Math.abs(s.z - rz) > 0.35, `Swimmer ${s.id} clipped lane rope at z=${rz}`);
      }
      if (s.dir !== prevDirs[idx]) {
        turned.add(s.id);
        prevDirs[idx] = s.dir;
      }
    });
  }

  assert.equal(turned.size, 4, 'All 4 swimmers must complete wall turns cleanly');
});

test('campus_life_math: school drum strike triggers vibration, mallet swing, and recess energy boost', () => {
  const rec = createRecessState();
  const idle = stepRecessState(rec, 0.04);
  assert.equal(idle.activeDrum, false);
  assert.equal(idle.energyBoost, 1.0);

  triggerSchoolDrum(rec);
  const active = stepRecessState(rec, 0.08);
  assert.equal(active.activeDrum, true);
  assert.equal(active.isRecess, true);
  assert.ok(active.energyBoost > 1.25);
  assert.ok(active.drumVibration > 0);
});
