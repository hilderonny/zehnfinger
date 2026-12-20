import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSession, pressKey } from '../../app/src/typing-session.js';
import { scoreSession } from '../../app/src/scoring.js';

test('accuracy and speed of a known session', () => {
  let session = createSession('abcd');
  session = pressKey(session, 'x', 0).session;
  for (const [index, char] of [...'abcd'].entries()) session = pressKey(session, char, (index + 1) * 7500).session;
  // 4 characters in 30 s → 8 per minute; 4 / (4 + 1) = 0.8
  assert.deepEqual(scoreSession(session), { accuracy: 0.8, speed: 8 });
});

test('zero duration gives speed 0', () => {
  const session = pressKey(createSession('a'), 'a', 500).session;
  assert.deepEqual(scoreSession(session), { accuracy: 1, speed: 0 });
});
