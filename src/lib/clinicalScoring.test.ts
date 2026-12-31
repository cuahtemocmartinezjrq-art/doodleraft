import test from 'node:test';
import assert from 'node:assert/strict';
import { computeTrialOutcome, selectTargetGoalIds } from './clinicalScoring.ts';

test('Independent mode scores first-attempt correct as independent and retry after error as retried', () => {
  assert.equal(
    computeTrialOutcome({ showHints: false, hadWrongAttemptInStep: false }),
    'independent',
  );
  assert.equal(
    computeTrialOutcome({ showHints: false, hadWrongAttemptInStep: true }),
    'retried',
  );
  assert.equal(
    computeTrialOutcome({ showHints: false, hadWrongAttemptInStep: false, skipped: true }),
    'skipped',
  );
});

test('Hinted mode NEVER scores a correct selection as independent', () => {
  assert.equal(
    computeTrialOutcome({ showHints: true, hadWrongAttemptInStep: false }),
    'prompted',
  );
  assert.equal(
    computeTrialOutcome({ showHints: true, hadWrongAttemptInStep: true }),
    'prompted',
  );
});

test('Dress-Up Adventure updates ONLY the dressing goal and never alters visual scanning progress', () => {
  const mayaGoals = [
    { id: 'g-maya-1', title: 'Sequences weather-appropriate dressing steps', discipline: 'OT', active: true },
    { id: 'g-maya-2', title: 'Follows 2- to 3-step directions with visual support', discipline: 'SLP', active: true },
    { id: 'g-maya-3', title: 'Visual scanning in low-to-medium clutter', discipline: 'OT', active: true },
  ];

  const dressingTargets = selectTargetGoalIds(mayaGoals, {
    discipline: 'OT',
    activityTitle: 'Dress-Up Adventure',
    gameId: 'dress-up',
    goalLabel: 'Dressing Knowledge & Sequencing',
  });
  assert.deepEqual(dressingTargets, ['g-maya-1']);

  const scanningTargets = selectTargetGoalIds(mayaGoals, {
    discipline: 'OT',
    activityTitle: 'River Rescue',
    gameId: 'river-rescue',
    goalLabel: 'Visual Scanning',
  });
  assert.deepEqual(scanningTargets, ['g-maya-3']);
});
