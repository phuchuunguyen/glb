import test from 'node:test';
import assert from 'node:assert/strict';
import {
  QUESTS,
  DESK_REWARDS,
  createInitialState,
  computeStars,
  getMaxStars,
  awardQuestInState,
  togglePropInState,
  getActiveDeskPropIds,
  getTutorHintForContext
} from './rewards_store.js';
import {
  reorderProgramBlock,
  insertProgramBlock,
  removeProgramBlock,
  analyzeProgramFeatures,
  stepStarCatcher
} from './scratch_logic.js';

test('rewards_store: idempotent quest awarding and threshold desk unlocks', () => {
  let st = createInitialState();
  assert.equal(computeStars(st), 0);
  assert.equal(getActiveDeskPropIds(st).length, 0);
  assert.equal(getMaxStars(), QUESTS.length);

  // Award first quest -> 1 star -> unlocks rocket
  const r1 = awardQuestInState(st, 'tin4-b1');
  assert.equal(r1.newlyAwarded, true);
  assert.deepEqual(r1.newlyUnlocked.map((x) => x.id), ['rocket']);
  st = r1.nextState;
  assert.equal(computeStars(st), 1);
  assert.deepEqual(getActiveDeskPropIds(st), ['rocket']);

  // Re-awarding same quest is a no-op
  const r1Dup = awardQuestInState(st, 'tin4-b1');
  assert.equal(r1Dup.newlyAwarded, false);
  assert.equal(computeStars(r1Dup.nextState), 1);

  // Award 3 more quests -> 4 stars -> unlocks all 4 desk rewards
  st = awardQuestInState(st, 'tin4-b2').nextState;
  st = awardQuestInState(st, 'tin3-b1').nextState;
  const r4 = awardQuestInState(st, 'tin5-b1');
  st = r4.nextState;
  assert.equal(computeStars(st), 4);
  assert.equal(getActiveDeskPropIds(st).length, DESK_REWARDS.length);

  // Toggle rocket off and back on
  st = togglePropInState(st, 'rocket');
  assert.equal(getActiveDeskPropIds(st).includes('rocket'), false);
  st = togglePropInState(st, 'rocket');
  assert.equal(getActiveDeskPropIds(st).includes('rocket'), true);
});

test('rewards_store: tutor hint reflects current book/page completion status', () => {
  const initial = createInitialState();
  const hPending = getTutorHintForContext('tin-hoc-3', 2, initial);
  assert.equal(hPending.done, false);
  assert.equal(hPending.questId, 'tin3-b7');

  const after = awardQuestInState(initial, 'tin3-b7').nextState;
  const hDone = getTutorHintForContext('tin-hoc-3', 2, after);
  assert.equal(hDone.done, true);
});

test('scratch_logic: drag-drop reordering, insertion, and removal protect Hat block', () => {
  const base = [
    { type: 'event' },
    { type: 'pen' },
    { type: 'move', val: 10 },
    { type: 'turn', val: 90 }
  ];

  // Reorder index 3 -> index 1
  const reordered = reorderProgramBlock(base, 3, 1);
  assert.deepEqual(reordered.map((b) => b.type), ['event', 'turn', 'pen', 'move']);

  // Hat block at 0 cannot be moved or removed
  assert.deepEqual(reorderProgramBlock(base, 0, 2).map((b) => b.type), base.map((b) => b.type));
  assert.deepEqual(removeProgramBlock(base, 0).map((b) => b.type), base.map((b) => b.type));

  // Insert block after index 1
  const ins = insertProgramBlock(base, { type: 'touchstar' }, 1, 10);
  assert.equal(ins.inserted, true);
  assert.deepEqual(ins.program.map((b) => b.type), ['event', 'pen', 'touchstar', 'move', 'turn']);

  // Remove index 2
  const removed = removeProgramBlock(ins.program, 2);
  assert.deepEqual(removed.map((b) => b.type), base.map((b) => b.type));
});

test('scratch_logic: star catcher sensing, score increment, and edge bounce', () => {
  const features = analyzeProgramFeatures([
    { type: 'event' },
    { type: 'resetscore' },
    { type: 'keyctrl' },
    { type: 'touchstar' },
    { type: 'ifedge' }
  ]);
  assert.equal(features.hasKeyControl, true);
  assert.equal(features.hasTouchStar, true);
  assert.equal(features.hasEdgeBounce, true);

  let st = { x: 100, y: 65, dir: 90, score: 0, starX: 115, starY: 65, starSeq: 0 };
  const step1 = stepStarCatcher(st, { right: true }, { speed: 10, catchRadius: 36 });
  assert.equal(step1.caughtStar, true);
  assert.equal(step1.state.score, 1);
  assert.notEqual(step1.state.starX, 115);

  // Edge clamping + bounce
  const edgeRes = stepStarCatcher(
    { x: 186, y: 0, dir: 90, score: 1, starX: -100, starY: -80, starSeq: 1 },
    { right: true },
    { speed: 10, boundX: 188, bounceOnEdge: true }
  );
  assert.equal(edgeRes.bounced, true);
  assert.equal(edgeRes.state.x, 188);
  assert.equal(edgeRes.state.dir, 270);
});
