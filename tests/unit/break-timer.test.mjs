import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BREAK_AFTER_MS, IDLE_RESET_MS, breakDue, createBreakTimer, noteActivity } from '../../app/src/break-timer.js';

const MIN = 60000;

test('break due after 15 minutes of practice, not before', () => {
  assert.equal(BREAK_AFTER_MS, 15 * MIN);
  let timer = createBreakTimer(0);
  for (let t = MIN; t <= 15 * MIN; t += MIN) timer = noteActivity(timer, t);
  assert.equal(breakDue(timer, 15 * MIN - 1000), false);
  assert.equal(breakDue(timer, 15 * MIN), true);
});

test('a gap of 5 minutes restarts the time, 4:59 does not', () => {
  assert.equal(IDLE_RESET_MS, 5 * MIN);
  const timer = noteActivity(createBreakTimer(0), 10 * MIN - 1000);
  assert.deepEqual(noteActivity(createBreakTimer(0), 5 * MIN), { start: 5 * MIN, last: 5 * MIN });
  assert.deepEqual(noteActivity(createBreakTimer(0), 5 * MIN - 1000), { start: 0, last: 5 * MIN - 1000 });
  assert.equal(timer.start, 10 * MIN - 1000);
});
