import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MASTER_RUNS, UNLOCK_ACCURACY, doneIndex, isMastered, emptyProgress, recordGameRecord, recordKnowledge, recordRaceTime, collectedCount, isDone, isUnlocked, parseProgress, readProgress, recordKeyStats, recordPractice, recordResult, lessonSummary, worldSummary, worldUnlocked } from '../../app/src/progress.js';
import { EXERCISES } from '../../app/src/lessons.js';
import { serializeProgress } from '../../app/src/save-state.js';

/** @param {number} accuracy @param {number} errorCount @param {number} [speed] */
const result = (accuracy, errorCount, speed = 50) => ({ accuracy, speed, textLength: 80, errorCount });

test('best values kept, attempts counted, totalKeystrokes summed', () => {
  let progress = emptyProgress();
  progress = recordResult(progress, 'fj', result(0.95, 4, 60));
  progress = recordResult(progress, 'fj', result(0.8, 20, 70));
  progress = recordResult(progress, 'dk', result(1, 0));
  const lesson = progress.exercises.fj;
  assert.equal(lesson.bestAccuracy, 0.95);
  assert.equal(lesson.bestSpeed, 70);
  assert.equal(lesson.attempts, 2);
  assert.equal(progress.totalKeystrokes, 240);
});

test('perseverance data: perfectAtAttempt set once, lastErrorCount replaced, everFailed sticky', () => {
  let progress = emptyProgress();
  progress = recordResult(progress, 'fj', result(0.8, 20));
  assert.deepEqual(
    { ...progress.exercises.fj },
    { bestAccuracy: 0.8, bestSpeed: 50, attempts: 1, perfectAtAttempt: null, lastErrorCount: 20, everFailed: true, stars: 0, masterRuns: 0 },
  );
  progress = recordResult(progress, 'fj', result(0.95, 4));
  progress = recordResult(progress, 'fj', result(1, 0));
  assert.equal(progress.exercises.fj.perfectAtAttempt, 3);
  progress = recordResult(progress, 'fj', result(1, 0));
  progress = recordResult(progress, 'fj', result(0.97, 2));
  assert.equal(progress.exercises.fj.perfectAtAttempt, 3);
  assert.equal(progress.exercises.fj.lastErrorCount, 2);
  assert.equal(progress.exercises.fj.everFailed, true);
});

test('input progress is not mutated', () => {
  const progress = recordResult(emptyProgress(), 'fj', result(0.95, 4));
  const copy = structuredClone(progress);
  recordResult(progress, 'fj', result(1, 0));
  recordResult(progress, 'dk', result(1, 0));
  assert.deepEqual(progress, copy);
});

test('open rule: first exercise, previous passed, or a later entry', () => {
  assert.equal(UNLOCK_ACCURACY, 0.9);
  assert.equal(isUnlocked(emptyProgress(), 0), true);
  assert.equal(isUnlocked(emptyProgress(), 1), false);
  assert.equal(isUnlocked(recordResult(emptyProgress(), 'fj', result(0.89, 10)), 1), false);
  assert.equal(isUnlocked(recordResult(emptyProgress(), 'fj', result(0.9, 9)), 1), true);
  assert.equal(isUnlocked(recordResult(emptyProgress(), 'fj', result(0.9, 9)), 2), false);
  const later = recordResult(emptyProgress(), 'sl', result(0.5, 40));
  assert.deepEqual([1, 2, 3, 4].map((i) => isUnlocked(later, i)), [true, true, true, false]);
});

test('isDone: the exercise or a later one is passed; world summary and opening', () => {
  const progress = recordResult(recordResult(emptyProgress(), 'sl', result(0.95, 4)), 'dk', result(0.5, 40));
  assert.deepEqual([0, 1, 2, 3, 4].map((i) => isDone(progress, i)), [true, true, true, true, false]);
  assert.deepEqual(worldSummary(progress, 0), { done: 4, total: 7, stars: 2, mastered: 0 });
  assert.equal(worldUnlocked(progress, 0), true);
  assert.equal(worldUnlocked(progress, 1), false);
});

/** @param {Record<string, object>} lessons */
const v1 = (lessons) => JSON.stringify({ version: 1, totalKeystrokes: 500, lessons });
const old = { bestAccuracy: 0.95, bestSpeed: 40, attempts: 2, perfectAtAttempt: null, lastErrorCount: 3, everFailed: false, stars: 2 };

test('version 1 migrates to exercises; l11 and l13 merge into cx-words', () => {
  const progress = readProgress(v1({
    l01: old, l05: old,
    l11: { ...old, bestSpeed: 70, attempts: 3, perfectAtAttempt: 3, lastErrorCount: 0, everFailed: true },
    l13: { ...old, bestAccuracy: 0.99, attempts: 1, perfectAtAttempt: 1, lastErrorCount: 1, stars: 3 },
  }));
  assert.deepEqual(Object.keys(progress?.exercises ?? {}).sort(), ['cx-words', 'fj', 'gh-words']);
  assert.equal(progress?.version, 2);
  assert.equal(progress?.totalKeystrokes, 500);
  assert.deepEqual(progress?.exercises['cx-words'], {
    bestAccuracy: 0.99, bestSpeed: 70, attempts: 4, perfectAtAttempt: 3, lastErrorCount: 1, everFailed: true, stars: 3, masterRuns: 0,
  });
  const p = /** @type {import('../../app/src/progress.js').Progress} */ (progress);
  const ghMove = EXERCISES.findIndex((e) => e.id === 'gh-move-1');
  assert.equal(isUnlocked(p, ghMove), true);
  assert.equal(isDone(p, ghMove), true);
});

test('a version 1 file with all 17 lessons passed has the last exercise done', () => {
  const lessons = Object.fromEntries(Array.from({ length: 17 }, (_, i) => [`l${String(i + 1).padStart(2, '0')}`, old]));
  const progress = /** @type {import('../../app/src/progress.js').Progress} */ (readProgress(v1(lessons)));
  assert.equal(isDone(progress, EXERCISES.length - 1), true);
  assert.ok(EXERCISES.every((_, i) => isDone(progress, i) && isUnlocked(progress, i)));
});

test('parseProgress round-trips and survives garbage and other versions', () => {
  const progress = recordResult(emptyProgress(), 'fj', result(0.95, 4));
  assert.deepEqual(parseProgress(JSON.stringify(progress)), progress);
  for (const garbage of [null, '', '{', 'null', '42', '[]', '{"version":2,"totalKeystrokes":0,"lessons":{}}', '{"version":3,"totalKeystrokes":0,"exercises":{}}',
    '{"version":2,"totalKeystrokes":0,"exercises":{"l01":{}}}', '{"version":1,"lessons":{}}', '{"version":1,"totalKeystrokes":0,"lessons":{"l01":{"bestAccuracy":"x"}}}',
    '{"version":1,"totalKeystrokes":0,"lessons":{"nope":{}}}']) {
    assert.deepEqual(parseProgress(garbage), emptyProgress(), String(garbage));
  }
});

test('legacy key: read only while the current value is missing or invalid (0046)', () => {
  const current = recordResult(emptyProgress(), 'fj', result(0.95, 4));
  const legacy = v1({ l01: old, l02: old });
  assert.deepEqual(parseProgress(JSON.stringify(current), legacy), current);
  assert.deepEqual(parseProgress(null, legacy), readProgress(legacy));
  assert.deepEqual(parseProgress('{', legacy), readProgress(legacy));
  assert.deepEqual(parseProgress(null, '{'), emptyProgress());
});

test('readProgress returns null for invalid input and the progress for valid input', () => {
  const progress = recordResult(emptyProgress(), 'fj', result(0.95, 4));
  assert.deepEqual(readProgress(JSON.stringify(progress)), progress);
  for (const garbage of [null, '{', '[]', '{"version":2,"totalKeystrokes":0,"lessons":{}}',
    '{"version":2,"totalKeystrokes":0,"exercises":{"fj":{"bestAccuracy":2}}}']) {
    assert.equal(readProgress(garbage), null, String(garbage));
  }
});

test('stars keep the best attempt', () => {
  let progress = recordResult(emptyProgress(), 'fj', result(0.99, 1, 30));
  progress = recordResult(progress, 'fj', result(0.91, 8, 30));
  assert.equal(progress.exercises.fj.stars, 3);
});

test('entries from before M4 without stars read with derived stars; invalid stars are rejected', () => {
  const old = { bestAccuracy: 0.96, bestSpeed: 40, attempts: 1, perfectAtAttempt: null, lastErrorCount: 3, everFailed: false };
  const json = (/** @type {object} */ lesson) => JSON.stringify({ version: 2, totalKeystrokes: 80, exercises: { fj: lesson } });
  assert.equal(readProgress(json(old))?.exercises.fj.stars, 2);
  assert.equal(readProgress(json({ ...old, stars: 4 })), null);
  assert.equal(readProgress(json({ ...old, stars: 'x' })), null);
});

test('recordPractice adds keystrokes only; recordKeyStats stores statistics', () => {
  const progress = recordResult(emptyProgress(), 'fj', result(1, 0));
  const practised = recordPractice(progress, 60);
  assert.equal(practised.totalKeystrokes, 140);
  assert.deepEqual(practised.exercises, progress.exercises);
  assert.deepEqual(recordKeyStats(progress, 'fj', [1]).keys, { f: { hits: 1, errors: 0 }, j: { hits: 1, errors: 1 } });
});

test('keys: missing reads as empty (v1, v2), survive a round trip, invalid keys are rejected', () => {
  assert.deepEqual(readProgress(JSON.stringify({ version: 2, totalKeystrokes: 0, exercises: {} }))?.keys, {});
  assert.deepEqual(readProgress(v1({ l01: old }))?.keys, {});
  const progress = recordKeyStats(emptyProgress(), 'fjö.', [2]);
  assert.deepEqual(readProgress(serializeProgress(progress)), progress);
  /** @param {unknown} keys */
  const json = (keys) => JSON.stringify({ version: 2, totalKeystrokes: 0, exercises: {}, keys });
  for (const keys of [[], 'x', { f: { hits: 1, errors: 2 } }, { f: { hits: -1, errors: 0 } }, { ' ': { hits: 1, errors: 0 } },
    { fj: { hits: 1, errors: 0 } }, { F: { hits: 1, errors: 0 } }, { '€': { hits: 1, errors: 0 } }, { f: { hits: 'x', errors: 0 } }, { f: null }]) {
    assert.equal(readProgress(json(keys)), null, JSON.stringify(keys));
  }
});

test('doneIndex: -1 without passed exercises, then the highest passed one', () => {
  assert.equal(doneIndex(emptyProgress()), -1);
  assert.equal(doneIndex(recordResult(emptyProgress(), 'fj', result(0.5, 40))), -1);
  assert.equal(doneIndex(recordResult(emptyProgress(), 'fj', result(1, 0))), 0);
  assert.equal(doneIndex(recordResult(emptyProgress(), 'sl', result(1, 0))), EXERCISES.findIndex((e) => e.id === 'sl'));
});

test('game records: missing reads as {}, valid ones round-trip, invalid ones make the file invalid', () => {
  const json = (/** @type {unknown} */ games) => JSON.stringify({ version: 2, totalKeystrokes: 0, exercises: {}, keys: {}, games });
  assert.deepEqual(readProgress(JSON.stringify({ version: 2, totalKeystrokes: 0, exercises: {} }))?.games, {});
  assert.deepEqual(emptyProgress().games, {});
  const saved = { ...emptyProgress(), games: { meteor: { record: 1240 } } };
  assert.deepEqual(readProgress(serializeProgress(saved)), saved);
  for (const games of [null, [], { meteor: { record: -1 } }, { meteor: { record: 1.5 } }, { meteor: {} }, { tetris: { record: 3 } }]) {
    assert.equal(readProgress(json(games)), null, JSON.stringify(games));
  }
});

test('race record round-trips with its ghost; an invalid ghost makes the progress invalid', () => {
  const ghost = Array.from({ length: 100 }, (_, i) => 400 * (i + 1));
  const json = (/** @type {unknown} */ race) => JSON.stringify({ version: 2, totalKeystrokes: 0, exercises: {}, keys: {}, games: { race } });
  assert.deepEqual(readProgress(json({ record: 40000, ghost }))?.games.race, { record: 40000, ghost });
  const unsorted = [...ghost];
  [unsorted[3], unsorted[4]] = [unsorted[4], unsorted[3]];
  for (const race of [{ record: 40000 }, { record: 40000, ghost: ghost.slice(1) }, { record: 40000, ghost: unsorted },
    { record: 39000, ghost }, { record: 40000, ghost: [...ghost.slice(0, 99), 40000.5] }]) {
    assert.equal(readProgress(json(race)), null, JSON.stringify(race).slice(0, 60));
  }
});

test('recordRaceTime keeps the lower time and its ghost, returns the previous record', () => {
  const ghostOf = (/** @type {number} */ ms) => Array.from({ length: 100 }, (_, i) => Math.round((ms * (i + 1)) / 100));
  const first = recordRaceTime(emptyProgress(), 40000, ghostOf(40000));
  assert.equal(first.previous, null);
  assert.deepEqual(first.progress.games.race, { record: 40000, ghost: ghostOf(40000) });
  const slower = recordRaceTime(first.progress, 45000, ghostOf(45000));
  assert.equal(slower.previous, 40000);
  assert.deepEqual(slower.progress.games.race, first.progress.games.race);
  const equal = recordRaceTime(first.progress, 40000, ghostOf(40000).map((t, i) => (i < 99 ? 0 : t)));
  assert.deepEqual(equal.progress.games.race?.ghost, ghostOf(40000));
  const faster = recordRaceTime(slower.progress, 38000, ghostOf(38000));
  assert.equal(faster.previous, 40000);
  assert.deepEqual(faster.progress.games.race, { record: 38000, ghost: ghostOf(38000) });
});

test('recordGameRecord keeps the higher value and returns the previous record', () => {
  const first = recordGameRecord(emptyProgress(), 'meteor', 300);
  assert.equal(first.previous, null);
  assert.deepEqual(first.progress.games, { meteor: { record: 300 } });
  const lower = recordGameRecord(first.progress, 'meteor', 120);
  assert.equal(lower.previous, 300);
  assert.equal(lower.progress.games.meteor?.record, 300);
  const higher = recordGameRecord(lower.progress, 'meteor', 450);
  assert.equal(higher.previous, 300);
  assert.equal(higher.progress.games.meteor?.record, 450);
});

test('Meister-Lauf: 0 errors and at least 60/min count, capped at 5; others keep the count (0047)', () => {
  let progress = recordResult(emptyProgress(), 'fj', result(1, 0, 60));
  assert.equal(progress.exercises.fj.masterRuns, 1);
  progress = recordResult(progress, 'fj', result(1, 0, 59));
  progress = recordResult(progress, 'fj', result(0.99, 1, 90));
  assert.equal(progress.exercises.fj.masterRuns, 1);
  for (let i = 0; i < 6; i += 1) progress = recordResult(progress, 'fj', result(1, 0, 80));
  assert.equal(progress.exercises.fj.masterRuns, MASTER_RUNS);
  assert.equal(isMastered(progress.exercises.fj), true);
  assert.equal(isMastered(undefined), false);
  assert.deepEqual(worldSummary(progress, 0), { done: 1, total: 7, stars: 3, mastered: 1 });
  progress = recordResult(progress, 'gh-new', result(1, 0, 80));
  assert.equal(lessonSummary(progress, 'gh').mastered, 0);
});

test('masterRuns: missing reads as 0, survives a round trip, invalid values are rejected', () => {
  const old = { bestAccuracy: 0.96, bestSpeed: 40, attempts: 1, perfectAtAttempt: null, lastErrorCount: 3, everFailed: false, stars: 2 };
  const json = (/** @type {object} */ lesson) => JSON.stringify({ version: 2, totalKeystrokes: 80, exercises: { fj: lesson } });
  assert.equal(readProgress(json(old))?.exercises.fj.masterRuns, 0);
  assert.equal(readProgress(json({ ...old, masterRuns: 3 }))?.exercises.fj.masterRuns, 3);
  for (const masterRuns of [6, -1, 1.5, '2']) assert.equal(readProgress(json({ ...old, masterRuns })), null, String(masterRuns));
  const progress = recordResult(emptyProgress(), 'fj', result(1, 0, 70));
  assert.deepEqual(readProgress(serializeProgress(progress)), progress);
});

test('collected Wissenstexte: default, reading, no duplicates, unknown ids kept but not counted (decision 0049)', () => {
  const json = (/** @type {unknown} */ knowledge) => JSON.stringify({ version: 2, totalKeystrokes: 0, exercises: {}, keys: {}, games: {}, knowledge });
  assert.deepEqual(emptyProgress().knowledge, []);
  assert.deepEqual(readProgress(JSON.stringify({ version: 2, totalKeystrokes: 0, exercises: {} }))?.knowledge, []);
  assert.deepEqual(readProgress(v1({}))?.knowledge, []);
  for (const knowledge of [null, 'krake', {}, [1], ['krake', null]]) {
    assert.equal(readProgress(json(knowledge)), null, JSON.stringify(knowledge));
  }
  assert.deepEqual(readProgress(json(['krake', 'krake', 'mond']))?.knowledge, ['krake', 'mond']);
  const first = recordKnowledge(emptyProgress(), 'krake');
  assert.equal(first.isNew, true);
  const second = recordKnowledge(first.progress, 'mond');
  const again = recordKnowledge(second.progress, 'krake');
  assert.equal(again.isNew, false);
  assert.deepEqual(again.progress.knowledge, ['krake', 'mond']);
  const withUnknown = { ...again.progress, knowledge: ['krake', 'old-name', 'mond'] };
  assert.equal(collectedCount(withUnknown), 2);
  assert.deepEqual(readProgress(serializeProgress(withUnknown)), withUnknown);
});

test('points: total and runs with errors are summed, bestPoints keeps the maximum, old saves read (0062)', async () => {
  const { recordPoints } = await import('../../app/src/progress.js');
  let progress = recordPoints(emptyProgress(), 300, false);
  progress = recordPoints(progress, 200, true);
  assert.equal(progress.points, 500);
  assert.equal(progress.finishedWithErrors, 1);
  progress = recordResult(progress, 'fj', { ...result(0.95, 4), points: 900 });
  progress = recordResult(progress, 'fj', { ...result(0.95, 4), points: 400 });
  assert.equal(progress.exercises.fj.bestPoints, 900);
  assert.deepEqual(readProgress(JSON.stringify(progress)), progress);
  const old = readProgress(JSON.stringify({ ...emptyProgress(), points: undefined }));
  assert.equal(old?.points, undefined);
  assert.equal(readProgress(JSON.stringify({ ...emptyProgress(), points: -1 })), null);
});
