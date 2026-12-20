import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSession, pressKey } from '../../app/src/typing-session.js';

test('correct key advances', () => {
  const { session, correct } = pressKey(createSession('ab'), 'a');
  assert.equal(correct, true);
  assert.equal(session.position, 1);
  assert.equal(session.done, false);
});

test('wrong key keeps position, counts every error, records the position once', () => {
  let session = createSession('ab');
  session = pressKey(session, 'x').session;
  session = pressKey(session, 'y').session;
  assert.equal(session.position, 0);
  assert.equal(session.errorCount, 2);
  assert.deepEqual(session.errorPositions, [0]);
});

test('done after the last character', () => {
  let session = createSession('ab');
  session = pressKey(session, 'a').session;
  session = pressKey(session, 'b').session;
  assert.equal(session.done, true);
  assert.equal(pressKey(session, 'a').session, session);
});

test('input session is not mutated', () => {
  const start = createSession('ab');
  const copy = structuredClone(start);
  pressKey(start, 'x');
  pressKey(start, 'a');
  assert.deepEqual(start, copy);
});
