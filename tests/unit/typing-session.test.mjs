import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSession, pressKey } from '../../app/src/typing-session.js';

test('correct key advances', () => {
  const { session, correct } = pressKey(createSession('ab'), 'a', 0);
  assert.equal(correct, true);
  assert.equal(session.position, 1);
  assert.equal(session.done, false);
});

test('wrong key keeps position, counts every error, records the position once', () => {
  let session = createSession('ab');
  session = pressKey(session, 'x', 0).session;
  session = pressKey(session, 'y', 0).session;
  assert.equal(session.position, 0);
  assert.equal(session.errorCount, 2);
  assert.deepEqual(session.errorPositions, [0]);
});

test('done after the last character', () => {
  let session = createSession('ab');
  session = pressKey(session, 'a', 0).session;
  session = pressKey(session, 'b', 0).session;
  assert.equal(session.done, true);
  assert.equal(pressKey(session, 'a', 0).session, session);
});

test('startTime at the first keystroke, also a wrong one; endTime at completion', () => {
  let session = createSession('ab');
  assert.equal(session.startTime, null);
  session = pressKey(session, 'x', 100).session;
  assert.equal(session.startTime, 100);
  session = pressKey(session, 'a', 200).session;
  assert.equal(session.startTime, 100);
  assert.equal(session.endTime, null);
  session = pressKey(session, 'b', 900).session;
  assert.equal(session.endTime, 900);
});

test('input session is not mutated', () => {
  const start = createSession('ab');
  const copy = structuredClone(start);
  pressKey(start, 'x', 1);
  pressKey(start, 'a', 1);
  assert.deepEqual(start, copy);
});
