import { test } from 'node:test';
import assert from 'node:assert/strict';
import { demoLength, demoSteps } from '../../app/src/ghost-fingers.js';
import { EXERCISES } from '../../app/src/lessons.js';
import { createRandom, generateExercise } from '../../app/src/text-generator.js';

test('demoLength is 4–6 for every move exercise and several seeds', () => {
  EXERCISES.forEach((exercise, index) => {
    if (exercise.kind !== 'move') return;
    for (let seed = 1; seed <= 20; seed += 1) {
      const length = demoLength(generateExercise(index, createRandom(seed)));
      assert.ok(length >= 4 && length <= 6, `${exercise.id} seed ${seed}: ${length}`);
    }
  });
});

test('demoLength takes whole tokens, cuts at 6 and never exceeds the text', () => {
  assert.equal(demoLength('fggf fgf'), 4);
  assert.equal(demoLength('fgf fggf'), 6);
  assert.equal(demoLength('fgfgf jhj'), 5);
  assert.equal(demoLength(' fgf fgf'), 4);
  assert.equal(demoLength('fg'), 2);
});

test('demoSteps gives finger and key; a capital gets the opposite Shift first', () => {
  assert.deepEqual(demoSteps('xfg', 1, 5), [
    { char: 'f', presses: [{ finger: 'leftIndex', key: 'f' }] },
    { char: 'g', presses: [{ finger: 'leftIndex', key: 'g' }] },
  ]);
  assert.deepEqual(demoSteps('A', 0, 1), [
    { char: 'A', presses: [{ finger: 'rightPinky', key: 'ShiftRight' }, { finger: 'leftPinky', key: 'a' }] },
  ]);
  assert.deepEqual(demoSteps('J', 0, 1)[0].presses.map((p) => p.key), ['ShiftLeft', 'j']);
  assert.deepEqual(demoSteps(' ', 0, 1)[0].presses, [{ finger: 'thumb', key: ' ' }]);
});
