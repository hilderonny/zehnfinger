import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS, learnedChars } from '../../app/src/lessons.js';

test('17 lessons with ids l01 to l17, the last one is the Shift lesson', () => {
  assert.equal(LESSONS.length, 17);
  assert.deepEqual(LESSONS.map((lesson) => lesson.id), Array.from({ length: 17 }, (_, i) => `l${String(i + 1).padStart(2, '0')}`));
  assert.deepEqual(LESSONS.filter((lesson) => lesson.shift).map((lesson) => lesson.id), ['l17']);
});

test('every letter and äöüß,.- is introduced exactly once', () => {
  const introduced = LESSONS.flatMap((lesson) => lesson.newKeys).sort();
  assert.deepEqual(introduced, [...'abcdefghijklmnopqrstuvwxyzäöüß,.-'].sort());
});

test('learnedChars grows monotonically and contains space from lesson 1', () => {
  for (let index = 1; index < LESSONS.length; index += 1) {
    const before = learnedChars(index - 1);
    const now = learnedChars(index);
    assert.ok([...before].every((char) => now.has(char)), `lesson ${index + 1}`);
    assert.ok(now.size > before.size, `lesson ${index + 1}`);
  }
  assert.deepEqual([...learnedChars(0)].sort(), [' ', 'f', 'j']);
});

test('uppercase letters only from the Shift lesson on', () => {
  const hasUpper = (/** @type {number} */ index) => [...learnedChars(index)].some((char) => char !== char.toLowerCase());
  LESSONS.forEach((lesson, index) => assert.equal(hasUpper(index), lesson.shift, lesson.id));
  const last = learnedChars(LESSONS.length - 1);
  assert.ok(last.has('A') && last.has('Ä') && last.has('Z'));
});
