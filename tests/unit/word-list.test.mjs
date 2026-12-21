import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WORDS } from '../../app/src/word-list.js';
import { keysForChar } from '../../app/src/layout.js';
import { EXERCISES } from '../../app/src/lessons.js';
import { wordsForExercise } from '../../app/src/text-generator.js';

test('at least 1500 words without duplicates', () => {
  assert.ok(WORDS.length >= 1500, String(WORDS.length));
  assert.deepEqual(WORDS.filter((word, index) => WORDS.indexOf(word) !== index), []);
});

test('every word has 2–10 letters, each typeable on the layout', () => {
  const bad = WORDS.filter((word) => word.length < 2 || word.length > 10
    || ![...word].every((char) => /\p{L}/u.test(char) && keysForChar(char).length > 0));
  assert.deepEqual(bad, []);
});

test('every Wörter exercise has at least 10 usable words', () => {
  EXERCISES.forEach((exercise, index) => {
    if (exercise.kind === 'words') assert.ok(wordsForExercise(index).length >= 10, exercise.id);
  });
});
