import { test } from 'node:test';
import assert from 'node:assert/strict';
import { UNLOCK_ACCURACY, emptyProgress, isUnlocked, parseProgress, readProgress, recordResult } from '../../app/src/progress.js';

/** @param {number} accuracy @param {number} errorCount @param {number} [speed] */
const result = (accuracy, errorCount, speed = 50) => ({ accuracy, speed, textLength: 80, errorCount });

test('best values kept, attempts counted, totalKeystrokes summed', () => {
  let progress = emptyProgress();
  progress = recordResult(progress, 'l01', result(0.95, 4, 60));
  progress = recordResult(progress, 'l01', result(0.8, 20, 70));
  progress = recordResult(progress, 'l02', result(1, 0));
  const lesson = progress.lessons.l01;
  assert.equal(lesson.bestAccuracy, 0.95);
  assert.equal(lesson.bestSpeed, 70);
  assert.equal(lesson.attempts, 2);
  assert.equal(progress.totalKeystrokes, 240);
});

test('perseverance data: perfectAtAttempt set once, lastErrorCount replaced, everFailed sticky', () => {
  let progress = emptyProgress();
  progress = recordResult(progress, 'l01', result(0.8, 20));
  assert.deepEqual(
    { ...progress.lessons.l01 },
    { bestAccuracy: 0.8, bestSpeed: 50, attempts: 1, perfectAtAttempt: null, lastErrorCount: 20, everFailed: true, stars: 0 },
  );
  progress = recordResult(progress, 'l01', result(0.95, 4));
  progress = recordResult(progress, 'l01', result(1, 0));
  assert.equal(progress.lessons.l01.perfectAtAttempt, 3);
  progress = recordResult(progress, 'l01', result(1, 0));
  progress = recordResult(progress, 'l01', result(0.97, 2));
  assert.equal(progress.lessons.l01.perfectAtAttempt, 3);
  assert.equal(progress.lessons.l01.lastErrorCount, 2);
  assert.equal(progress.lessons.l01.everFailed, true);
});

test('input progress is not mutated', () => {
  const progress = recordResult(emptyProgress(), 'l01', result(0.95, 4));
  const copy = structuredClone(progress);
  recordResult(progress, 'l01', result(1, 0));
  recordResult(progress, 'l02', result(1, 0));
  assert.deepEqual(progress, copy);
});

test('unlock rule: first lesson open, next one from previous best accuracy 0.9', () => {
  assert.equal(UNLOCK_ACCURACY, 0.9);
  assert.equal(isUnlocked(emptyProgress(), 0), true);
  assert.equal(isUnlocked(emptyProgress(), 1), false);
  assert.equal(isUnlocked(recordResult(emptyProgress(), 'l01', result(0.89, 10)), 1), false);
  assert.equal(isUnlocked(recordResult(emptyProgress(), 'l01', result(0.9, 9)), 1), true);
  assert.equal(isUnlocked(recordResult(emptyProgress(), 'l01', result(0.9, 9)), 2), false);
});

test('parseProgress round-trips and survives garbage and other versions', () => {
  const progress = recordResult(emptyProgress(), 'l01', result(0.95, 4));
  assert.deepEqual(parseProgress(JSON.stringify(progress)), progress);
  for (const garbage of [null, '', '{', 'null', '42', '[]', '{"version":2,"totalKeystrokes":0,"lessons":{}}',
    '{"version":1,"lessons":{}}', '{"version":1,"totalKeystrokes":0,"lessons":{"l01":{"bestAccuracy":"x"}}}',
    '{"version":1,"totalKeystrokes":0,"lessons":{"nope":{}}}']) {
    assert.deepEqual(parseProgress(garbage), emptyProgress(), String(garbage));
  }
});

test('readProgress returns null for invalid input and the progress for valid input', () => {
  const progress = recordResult(emptyProgress(), 'l01', result(0.95, 4));
  assert.deepEqual(readProgress(JSON.stringify(progress)), progress);
  for (const garbage of [null, '{', '[]', '{"version":2,"totalKeystrokes":0,"lessons":{}}']) {
    assert.equal(readProgress(garbage), null, String(garbage));
  }
});

test('stars keep the best attempt', () => {
  let progress = recordResult(emptyProgress(), 'l01', result(0.99, 1, 30));
  progress = recordResult(progress, 'l01', result(0.91, 8, 30));
  assert.equal(progress.lessons.l01.stars, 3);
});

test('entries from before M4 without stars read with derived stars; invalid stars are rejected', () => {
  const old = { bestAccuracy: 0.96, bestSpeed: 40, attempts: 1, perfectAtAttempt: null, lastErrorCount: 3, everFailed: false };
  const json = (/** @type {object} */ lesson) => JSON.stringify({ version: 1, totalKeystrokes: 80, lessons: { l01: lesson } });
  assert.equal(readProgress(json(old))?.lessons.l01.stars, 2);
  assert.equal(readProgress(json({ ...old, stars: 4 })), null);
  assert.equal(readProgress(json({ ...old, stars: 'x' })), null);
});
