import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXERCISES, WORLDS, exerciseTitle, learnedChars } from '../../app/src/lessons.js';
import { keyHint } from '../../app/src/layout.js';

test('six worlds with 7/5/25/18/12/8 exercises, 75 in all, unique ids', () => {
  assert.deepEqual(WORLDS.map((w) => w.name), ['Grundreihe', 'Zeigefinger-Strecke', 'Obere Reihe', 'Untere Reihe', 'Sonderzeichen', 'Großbuchstaben']);
  assert.deepEqual(WORLDS.map((w) => w.lessons.flatMap((l) => l.exercises).length), [7, 5, 25, 18, 12, 8]);
  assert.equal(EXERCISES.length, 75);
  assert.equal(new Set(EXERCISES.map((e) => e.id)).size, 75);
  EXERCISES.forEach((e) => assert.equal(WORLDS[e.worldIndex].lessons.some((l) => l.id === e.lessonId), true, e.id));
});

test('every letter and äöüß,.- has exactly one Bewegung exercise or first appears in a home-row drill', () => {
  const w1 = new Set(EXERCISES.filter((e) => e.kind === 'drill').flatMap((e) => e.keys));
  for (const char of 'abcdefghijklmnopqrstuvwxyzäöüß,.-') {
    const moves = EXERCISES.filter((e) => e.kind === 'move' && e.keys.includes(char)).length;
    assert.equal(w1.has(char) ? moves === 0 : moves === 1, true, char);
  }
});

test('one Bewegung exercise per new key; a one-key lesson has no Neue Tasten', () => {
  for (const lesson of WORLDS.slice(1, 5).flatMap((w) => w.lessons)) {
    const keys = lesson.exercises.find((e) => e.kind === 'words')?.keys ?? [];
    assert.deepEqual(lesson.exercises.filter((e) => e.kind === 'move').map((e) => e.keys), keys.map((k) => [k]), lesson.id);
    assert.equal(lesson.exercises.some((e) => e.kind === 'new'), keys.length > 1, lesson.id);
    assert.equal(lesson.intro, true, lesson.id);
  }
  assert.deepEqual(WORLDS[5].lessons.map((l) => l.intro), [true, true, false, false]);
  assert.ok(WORLDS[0].lessons.every((l) => !l.intro && l.exercises.length === 1));
});

test('capitals only in world 6; learnedChars grows monotonically', () => {
  EXERCISES.forEach((e, index) => {
    const chars = learnedChars(index);
    assert.equal([...chars].some((c) => c !== c.toLowerCase()), e.worldIndex === 5, e.id);
    if (index > 0) assert.ok([...learnedChars(index - 1)].every((c) => chars.has(c)), e.id);
  });
});

test('exerciseTitle names world, lesson and stage', () => {
  const byId = (/** @type {string} */ id) => /** @type {import('../../app/src/lessons.js').Exercise} */ (EXERCISES.find((e) => e.id === id));
  assert.equal(exerciseTitle(byId('ei-move-1')), 'Obere Reihe · e i · Bewegung e');
  assert.equal(exerciseTitle(byId('fj')), 'Grundreihe · f j');
  assert.equal(byId('shiftR-move-1').label, 'Bewegung ⇧');
});

test('capital Ä is learned in Shift links and typed with the left Shift (decision 0049)', () => {
  const index = EXERCISES.findIndex((e) => e.id === 'shiftL-new');
  assert.ok(learnedChars(index).has('Ä'));
  assert.ok(!learnedChars(index - 1).has('Ä'));
  assert.equal(keyHint('Ä'), 'Großes Ä: linker kleiner Finger hält Umschalt, rechter kleiner Finger tippt');
});
