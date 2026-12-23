import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MULTIPLIERS, STEP_CHARS, comboOf } from '../../app/src/combo.js';

/**
 * Strokes for a text; `wrong` maps a position to the number of wrong keys typed there first.
 * @param {string} text @param {Record<number, number>} [wrong]
 */
function strokes(text, wrong = {}) {
  return [...text].flatMap((char, position) => [
    ...Array.from({ length: wrong[position] ?? 0 }, () => ({ position, key: '#', time: 0 })),
    { position, key: char, time: 0 },
  ]);
}

test('a perfect 80-character run reaches ×8 and earns 4,700 points', () => {
  const text = 'a'.repeat(80);
  const combo = comboOf(text, strokes(text));
  assert.equal(combo.multiplier, 8);
  assert.equal(combo.points, 4700);
  assert.equal(combo.raises, MULTIPLIERS.length - 1);
  assert.equal(combo.fill, 1);
  assert.equal(combo.bestRun, 80);
});

test('the multiplier rises after exactly STEP_CHARS correct characters', () => {
  const text = 'a'.repeat(STEP_CHARS);
  assert.equal(comboOf(text, strokes(text).slice(0, STEP_CHARS - 1)).multiplier, 1);
  assert.equal(comboOf(text, strokes(text).slice(0, STEP_CHARS - 1)).fill, 0.9);
  assert.equal(comboOf(text, strokes(text)).multiplier, 2);
  assert.equal(comboOf(text, strokes(text)).fill, 0);
});

test('an error lowers one level and resets the count; never below ×1', () => {
  const text = 'a'.repeat(40);
  const combo = comboOf(text, strokes(text, { 30: 1 }));
  // 30 correct reach ×8; the error drops to ×4; 10 more raise to ×8 again.
  assert.equal(combo.multiplier, 8);
  assert.equal(comboOf(text, strokes(text, { 30: 1 }).slice(0, 31)).multiplier, 4);
  assert.equal(comboOf(text, strokes(text, { 0: 3 }).slice(0, 3)).multiplier, 1);
});

test('repeated wrong keys at one position each lower a level', () => {
  const text = 'a'.repeat(32);
  const combo = comboOf(text, strokes(text, { 30: 2 }).slice(0, 32));
  assert.equal(combo.multiplier, 2);
  assert.equal(combo.run, 0);
});

test('bestRun is the longest run of correct characters', () => {
  const text = 'a'.repeat(60);
  const combo = comboOf(text, strokes(text, { 25: 1 }));
  assert.equal(combo.bestRun, 35);
  assert.equal(combo.run, 35);
});
