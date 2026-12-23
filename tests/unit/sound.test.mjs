import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TONES, resolveSound } from '../../app/src/sound.js';

test('sound is on unless switched off', () => {
  assert.equal(resolveSound(null), true);
  assert.equal(resolveSound('on'), true);
  assert.equal(resolveSound('off'), false);
});

test('tones are short: each note ≤ 0.2 s, each tone ≤ 0.6 s', () => {
  assert.deepEqual(Object.keys(TONES).sort(), ['combo', 'error', 'fail', 'pass']);
  for (const [name, notes] of Object.entries(TONES)) {
    assert.ok(notes.length > 0, name);
    assert.ok(notes.every((note) => note.duration > 0 && note.duration <= 0.2 && note.frequency > 0), name);
    assert.ok(notes.reduce((sum, note) => sum + note.duration, 0) <= 0.6, name);
  }
});
