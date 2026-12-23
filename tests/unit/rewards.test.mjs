import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXERCISES, WORLDS } from '../../app/src/lessons.js';
import { emptyProgress, recordPractice } from '../../app/src/progress.js';
import { KNOWLEDGE_TEXTS } from '../../app/src/knowledge-texts.js';
import { BADGES, STAR_SPEED, badgeProgress, bestPassedSpeed, earnedBadgeIds, keystrokeTotalText, perfectText, resultPraise, starsFor } from '../../app/src/rewards.js';

/** @param {Partial<import('../../app/src/progress.js').LessonProgress>} [fields] @returns {import('../../app/src/progress.js').LessonProgress} */
const lesson = (fields = {}) => ({
  bestAccuracy: 0.95, bestSpeed: 50, attempts: 1, perfectAtAttempt: null, lastErrorCount: 4, everFailed: false, stars: 2, masterRuns: 0, ...fields,
});

test('starsFor: 90 % for one star, 95/98 % with minimum speed for two/three', () => {
  assert.equal(STAR_SPEED, 20);
  assert.equal(starsFor({ accuracy: 0.89, speed: 100 }), 0);
  assert.equal(starsFor({ accuracy: 0.9, speed: 5 }), 1);
  assert.equal(starsFor({ accuracy: 0.95, speed: 19 }), 1);
  assert.equal(starsFor({ accuracy: 0.95, speed: 20 }), 2);
  assert.equal(starsFor({ accuracy: 0.98, speed: 20 }), 3);
  assert.equal(starsFor({ accuracy: 0.98, speed: 19 }), 1);
});

test('every badge has id, icon, name and how-to; none is earned with empty progress', () => {
  assert.equal(BADGES.length, 34);
  assert.equal(new Set(BADGES.map((b) => b.id)).size, 34);
  for (const badge of BADGES) assert.ok(badge.icon && badge.name && badge.howTo, badge.id);
  assert.deepEqual(earnedBadgeIds(emptyProgress()), []);
});

test('every badge is earned by a finished course with perseverance in every exercise and 100 runs finished with errors', () => {
  const exercises = Object.fromEntries(EXERCISES.map((l) => [l.id, lesson({ bestAccuracy: 1, bestSpeed: 160, perfectAtAttempt: 2, stars: 3, masterRuns: 5 })]));
  const progress = { ...emptyProgress(), totalKeystrokes: 50000, exercises, knowledge: KNOWLEDGE_TEXTS.map((t) => t.id), finishedWithErrors: 100 };
  assert.deepEqual(earnedBadgeIds(progress), BADGES.map((b) => b.id));
});

test('knowledge badges count collected known texts (decision 0049)', () => {
  const ids = KNOWLEDGE_TEXTS.map((t) => t.id);
  const earned = (/** @type {string[]} */ knowledge) => earnedBadgeIds({ ...emptyProgress(), knowledge });
  assert.ok(!earned(ids.slice(0, 4)).includes('knowledge-5'));
  assert.ok(!earned([...ids.slice(0, 4), 'renamed-old-id']).includes('knowledge-5'));
  assert.ok(earned(ids.slice(0, 5)).includes('knowledge-5'));
  assert.ok(!earned(ids.slice(0, 14)).includes('knowledge-15'));
  assert.ok(earned(ids.slice(0, 15)).includes('knowledge-15'));
  assert.ok(!earned(ids.slice(0, 29)).includes('knowledge-30'));
  assert.ok(earned(ids).includes('knowledge-30'));
});

test('speed badges ignore knowledge runs: they leave no exercise entry (decision 0049)', () => {
  const progress = recordPractice({ ...emptyProgress(), knowledge: ['blauwal'] }, 400);
  assert.deepEqual(progress.exercises, {});
  assert.equal(bestPassedSpeed(progress), 0);
});

test('speed badges count only Wörter exercises passed with 90 % (decision 0033)', () => {
  const slowPass = { 'gh-words': lesson({ bestAccuracy: 0.8, bestSpeed: 200 }), fj: lesson({ bestSpeed: 190 }), 'gh-combo': lesson({ bestSpeed: 190 }) };
  assert.ok(!earnedBadgeIds({ ...emptyProgress(), exercises: slowPass }).includes('speed-60'));
  assert.equal(bestPassedSpeed({ ...emptyProgress(), exercises: slowPass }), 0);
  assert.ok(earnedBadgeIds({ ...emptyProgress(), exercises: { ...slowPass, 'ei-words': lesson({ bestSpeed: 60 }) } }).includes('speed-60'));
});

test('perseverance counts only exercises that became error-free after attempts with errors', () => {
  const ids = (/** @type {(number|null)[]} */ values) => earnedBadgeIds({
    ...emptyProgress(),
    exercises: Object.fromEntries(values.map((v, i) => [EXERCISES[i].id, lesson({ perfectAtAttempt: v })])),
  });
  assert.ok(!ids([1, null]).includes('persevere-1'));
  assert.ok(ids([1, 3]).includes('persevere-1'));
  assert.ok(!ids([2, 2, 2, 2, 1]).includes('persevere-5'));
  assert.ok(ids([2, 2, 2, 2, 2]).includes('persevere-5'));
});

test('perfectText', () => {
  assert.equal(perfectText(undefined), null);
  assert.equal(perfectText(lesson()), null);
  assert.equal(perfectText(lesson({ perfectAtAttempt: 1 })), 'Fehlerfrei');
  assert.equal(perfectText(lesson({ perfectAtAttempt: 4 })), 'Fehlerfrei · im 4. Versuch');
});

test('resultPraise: Meister-Lauf count, mastery and hint (0047)', () => {
  const pick = (/** @type {ReturnType<typeof resultPraise>} */ p) => [p.masterRun, p.mastered, p.masterHint];
  const fast = { accuracy: 1, speed: 72, errorCount: 0 };
  assert.deepEqual(pick(resultPraise(undefined, fast)), [1, false, null]);
  assert.deepEqual(pick(resultPraise(lesson({ masterRuns: 2 }), fast)), [3, false, null]);
  assert.deepEqual(pick(resultPraise(lesson({ masterRuns: 4 }), fast)), [5, true, null]);
  assert.deepEqual(pick(resultPraise(lesson(), { accuracy: 0.98, speed: 64, errorCount: 1 })), [null, false, 0]);
  assert.deepEqual(pick(resultPraise(lesson({ masterRuns: 3 }), { accuracy: 1, speed: 59, errorCount: 0 })), [null, false, 3]);
  assert.deepEqual(pick(resultPraise(lesson({ masterRuns: 3 }), { accuracy: 0.8, speed: 70, errorCount: 9 })), [null, false, null]);
  assert.deepEqual(pick(resultPraise(lesson({ masterRuns: 5 }), fast)), [null, false, null]);
  assert.deepEqual(pick(resultPraise(lesson({ masterRuns: 5 }), { accuracy: 0.95, speed: 40, errorCount: 2 })), [null, false, null]);
});

test('mastery badges at 10, 25 and 50 mastered exercises', () => {
  const ids = (/** @type {number} */ count) => earnedBadgeIds({
    ...emptyProgress(),
    exercises: Object.fromEntries(EXERCISES.slice(0, count).map((e) => [e.id, lesson({ masterRuns: 5 })])),
  }).filter((id) => id.startsWith('mastered-'));
  assert.deepEqual(ids(9), []);
  assert.deepEqual(ids(10), ['mastered-10']);
  assert.deepEqual(ids(25), ['mastered-10', 'mastered-25']);
  assert.deepEqual(ids(50), ['mastered-10', 'mastered-25', 'mastered-50']);
  assert.equal(BADGES.find((b) => b.id === 'home-row')?.name, 'Grundreihe geschafft');
});

test('resultPraise: no record on the first attempt; record, fewer errors and comeback later', () => {
  assert.deepEqual(resultPraise(undefined, { accuracy: 1, speed: 90, errorCount: 0 }), { stars: 3, record: false, fewerErrors: 0, comeback: false, masterRun: 1, mastered: false, masterHint: null });
  const before = lesson({ bestAccuracy: 0.95, bestSpeed: 50, lastErrorCount: 4 });
  assert.equal(resultPraise(before, { accuracy: 0.9, speed: 51, errorCount: 9 }).record, true);
  assert.equal(resultPraise(before, { accuracy: 0.96, speed: 40, errorCount: 3 }).record, true);
  assert.equal(resultPraise(before, { accuracy: 0.95, speed: 50, errorCount: 4 }).record, false);
  assert.equal(resultPraise(before, { accuracy: 0.97, speed: 40, errorCount: 1 }).fewerErrors, 3);
  assert.equal(resultPraise(before, { accuracy: 0.9, speed: 40, errorCount: 9 }).fewerErrors, 0);
  const failed = lesson({ bestAccuracy: 0.8, everFailed: true });
  assert.equal(resultPraise(failed, { accuracy: 0.92, speed: 40, errorCount: 6 }).comeback, true);
  assert.equal(resultPraise(failed, { accuracy: 0.85, speed: 40, errorCount: 12 }).comeback, false);
  assert.equal(resultPraise(lesson({ everFailed: true }), { accuracy: 0.92, speed: 40, errorCount: 6 }).comeback, false);
});

test('home-row badge = world 1 done; course badge = last exercise done', () => {
  const entry = { home: lesson() };
  assert.deepEqual(earnedBadgeIds({ ...emptyProgress(), exercises: entry }), ['home-row']);
  assert.ok(!earnedBadgeIds({ ...emptyProgress(), exercises: { ao: lesson() } }).includes('home-row'));
  const ids = earnedBadgeIds({ ...emptyProgress(), exercises: { 'caps-words': lesson() } });
  assert.ok(ids.includes('home-row') && ids.includes('course'));
  assert.equal(BADGES.find((b) => b.id === 'course')?.howTo, 'Schaffe alle Übungen mit mindestens 90 %.');
});

test('Fehlerfrei and Dreifach-Stern steps count different exercises (decision 0034)', () => {
  const ids = (/** @type {number} */ count, /** @type {object} */ fields) => earnedBadgeIds({
    ...emptyProgress(),
    exercises: Object.fromEntries(EXERCISES.slice(0, count).map((e) => [e.id, lesson(fields)])),
  });
  assert.ok(!ids(9, { perfectAtAttempt: 1 }).includes('perfect-10'));
  assert.ok(ids(10, { perfectAtAttempt: 1 }).includes('perfect-10'));
  assert.ok(!ids(49, { perfectAtAttempt: 1 }).includes('perfect-50'));
  assert.ok(ids(50, { perfectAtAttempt: 1 }).includes('perfect-50'));
  assert.ok(!ids(4, { stars: 3 }).includes('three-stars-5'));
  assert.ok(ids(5, { stars: 3 }).includes('three-stars-5'));
  assert.ok(!ids(19, { stars: 3 }).includes('three-stars-20'));
  assert.ok(ids(20, { stars: 3 }).includes('three-stars-20'));
});

test('world star badge needs 3 stars in every exercise of that world (assumption 0044)', () => {
  const world = (/** @type {number} */ worldIndex, /** @type {number} */ lastStars) => {
    const list = EXERCISES.filter((e) => e.worldIndex === worldIndex);
    return Object.fromEntries(list.map((e, i) => [e.id, lesson({ stars: i === list.length - 1 ? lastStars : 3 })]));
  };
  assert.ok(earnedBadgeIds({ ...emptyProgress(), exercises: world(1, 3) }).includes('stars-w2'));
  assert.ok(!earnedBadgeIds({ ...emptyProgress(), exercises: world(1, 2) }).includes('stars-w2'));
  assert.ok(!earnedBadgeIds({ ...emptyProgress(), exercises: world(1, 3) }).includes('stars-w1'));
  assert.equal(BADGES.filter((b) => b.id.startsWith('stars-')).length, WORLDS.length);
  assert.equal(BADGES.find((b) => b.id === 'stars-w1')?.name, 'Alle Sterne: Grundreihe');
});

test('badge progress counts towards the target, capped and with separators (assumption 0045)', () => {
  const badge = (/** @type {string} */ id) => /** @type {import('../../app/src/rewards.js').Badge} */ (BADGES.find((b) => b.id === id));
  const progress = { ...emptyProgress(), totalKeystrokes: 1500, exercises: { fj: lesson({ perfectAtAttempt: 3, stars: 3 }), dk: lesson({ bestSpeed: 45.7 }) } };
  assert.deepEqual(badgeProgress(badge('keys-10000'), progress), { current: 1500, target: 10000, earned: false, text: '1.500 / 10.000' });
  assert.equal(badgeProgress(badge('keys-1000'), progress).text, '1.000 / 1.000');
  assert.equal(badgeProgress(badge('persevere-5'), progress).text, '1 / 5');
  assert.equal(badgeProgress(badge('home-row'), progress).text, '2 / 7');
  assert.equal(badgeProgress(badge('stars-w1'), progress).text, '5 / 21');
  assert.equal(badgeProgress(badge('course'), progress).text, `2 / ${EXERCISES.length}`);
});

test('keystroke total line uses German thousands separators', () => {
  assert.equal(keystrokeTotalText(0), 'Bisher getippt: 0 Anschläge');
  assert.equal(keystrokeTotalText(12345), 'Bisher getippt: 12.345 Anschläge');
});

test('reachableStars ignores speed; „Durchgezogen“ counts finished runs with errors (0062)', async () => {
  const { reachableStars, badgeProgress } = await import('../../app/src/rewards.js');
  const { emptyProgress } = await import('../../app/src/progress.js');
  assert.equal(reachableStars(80, 0), 3);
  assert.equal(reachableStars(80, 1), 3);
  assert.equal(reachableStars(80, 3), 2);
  assert.equal(reachableStars(80, 9), 0);
  const badge = BADGES.find((b) => b.id === 'through-10');
  assert.ok(badge);
  assert.equal(badgeProgress(badge, { ...emptyProgress(), finishedWithErrors: 10 }).earned, true);
  assert.equal(badgeProgress(badge, emptyProgress()).current, 0);
});
