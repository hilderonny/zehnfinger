import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS, learnedChars } from '../../app/src/lessons.js';
import { createRandom, generateExercise } from '../../app/src/text-generator.js';

const SEEDS = [1, 2, 3, 42, 1234, 99999];

test('every lesson and seed: 40–80 characters of learned chars, single spaces, all new keys', () => {
  LESSONS.forEach((lesson, index) => {
    const allowed = learnedChars(index);
    for (const seed of SEEDS) {
      const text = generateExercise(index, createRandom(seed));
      const where = `${lesson.id} seed ${seed}: ${text}`;
      assert.ok(text.length >= 40 && text.length <= 80, where);
      assert.ok([...text].every((char) => allowed.has(char)), where);
      assert.ok(!text.includes('  ') && text.trim() === text, where);
      for (const key of lesson.newKeys) assert.ok(text.includes(key), `${where} lacks ${key}`);
      if (lesson.shift) assert.ok(/\p{Lu}/u.test(text), where);
    }
  });
});

test('lessons with enough words contain words in the second half', () => {
  const text = generateExercise(8, createRandom(5));
  const second = text.slice(text.length / 2).split(' ');
  assert.ok(second.some((token) => /[a-zäöüß]{2,}/.test(token) && new Set(token).size > 2), text);
});

test('same seed gives the same text', () => {
  assert.equal(generateExercise(10, createRandom(7)), generateExercise(10, createRandom(7)));
});
