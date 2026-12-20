import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WORDS } from '../../app/src/word-list.js';
import { keysForChar } from '../../app/src/layout.js';
import { LESSONS } from '../../app/src/lessons.js';
import { wordsForLesson } from '../../app/src/text-generator.js';

test('at least 1500 words without duplicates', () => {
  assert.ok(WORDS.length >= 1500, String(WORDS.length));
  assert.deepEqual(WORDS.filter((word, index) => WORDS.indexOf(word) !== index), []);
});

test('every word has 2–10 letters, each typeable on the layout', () => {
  const bad = WORDS.filter((word) => word.length < 2 || word.length > 10
    || ![...word].every((char) => /\p{L}/u.test(char) && keysForChar(char).length > 0));
  assert.deepEqual(bad, []);
});

test('from lesson 6 (e i) on at least 10 usable words per lesson', () => {
  for (let index = 5; index < LESSONS.length; index += 1) {
    assert.ok(wordsForLesson(index).length >= 10, LESSONS[index].id);
  }
});
