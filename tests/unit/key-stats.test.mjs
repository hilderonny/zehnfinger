import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KEY_DECAY, MIN_ERRORS, MIN_HITS, WEAK_KEY_COUNT, practiceChars, updateKeyStats, weakestKeys } from '../../app/src/key-stats.js';
import { emptyProgress, recordResult } from '../../app/src/progress.js';

const pass = { accuracy: 1, speed: 50, textLength: 80, errorCount: 0 };

test('updateKeyStats counts hits and errors per character, ignores space, capitals count for the letter', () => {
  assert.deepEqual(updateKeyStats({}, 'fA a', [1]), { f: { hits: 1, errors: 0 }, a: { hits: 2, errors: 1 } });
});

test('updateKeyStats decays old values before adding and does not mutate its input', () => {
  const keys = { f: { hits: 10, errors: 5 }, j: { hits: 20, errors: 0 } };
  const copy = structuredClone(keys);
  const result = updateKeyStats(keys, 'f', [0]);
  assert.deepEqual(keys, copy);
  assert.equal(KEY_DECAY, 0.9);
  assert.ok(Math.abs(result.f.hits - 10) < 1e-9 && Math.abs(result.f.errors - 5.5) < 1e-9);
  assert.ok(Math.abs(result.j.hits - 18) < 1e-9 && result.j.errors === 0);
});

test('weakestKeys: at least 20 hits, 0.5 errors, allowed; by rate, ties by key, at most 3', () => {
  assert.equal(MIN_HITS, 20);
  assert.equal(WEAK_KEY_COUNT, 3);
  const keys = {
    a: { hits: 19.9, errors: 10 }, s: { hits: 30, errors: 0 }, x: { hits: 30, errors: 20 },
    k: { hits: 20, errors: 2 }, d: { hits: 40, errors: 4 }, ö: { hits: 20, errors: 4 }, l: { hits: 100, errors: 1 },
  };
  const allowed = new Set('asdfjklö');
  assert.deepEqual(weakestKeys(keys, allowed), ['ö', 'd', 'k']);
  assert.deepEqual(weakestKeys({ l: keys.l }, allowed), ['l']);
  assert.deepEqual(weakestKeys(keys, new Set()), []);
  assert.equal(MIN_ERRORS, 0.5);
  assert.deepEqual(weakestKeys({ f: { hits: 30, errors: 0.49 } }, allowed), []);
});

test('practiceChars: empty without done exercises, grows with passed ones, not with open ones', () => {
  assert.deepEqual(practiceChars(emptyProgress()), new Set());
  const fj = recordResult(emptyProgress(), 'fj', pass);
  assert.deepEqual(practiceChars(fj), new Set(['f', 'j']));
  const open = recordResult(fj, 'dk', { ...pass, accuracy: 0.5 });
  assert.deepEqual(practiceChars(open), new Set(['f', 'j']));
  assert.deepEqual(practiceChars(recordResult(fj, 'dk', pass)), new Set(['f', 'j', 'd', 'k']));
});
