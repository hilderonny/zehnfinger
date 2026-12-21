import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXERCISES, learnedChars } from '../../app/src/lessons.js';
import { homeKeyOf } from '../../app/src/layout.js';
import { WORDS } from '../../app/src/word-list.js';
import { createRandom, generateAdaptiveExercise, generateExercise, isAlternation, wordsForExercise } from '../../app/src/text-generator.js';

const SEEDS = [1, 2, 3, 42, 1234, 99999];

/** @param {(exercise: import('../../app/src/lessons.js').Exercise, text: string, where: string, index: number) => void} check */
function eachText(check) {
  EXERCISES.forEach((exercise, index) => {
    for (const seed of SEEDS) {
      const text = generateExercise(index, createRandom(seed));
      check(exercise, text, `${exercise.id} seed ${seed}: ${text}`, index);
    }
  });
}

test('every exercise and seed: 40–80 learned characters, single spaces', () => {
  eachText((_, text, where, index) => {
    const allowed = learnedChars(index);
    assert.ok(text.length >= 40 && text.length <= 80, where);
    assert.ok([...text].every((char) => allowed.has(char)), where);
    assert.ok(!text.includes('  ') && text.trim() === text, where);
  });
});

test('Bewegung tokens start and end with the home key and contain the key', () => {
  eachText((exercise, text, where) => {
    if (exercise.kind !== 'move') return;
    for (const token of text.split(' ')) {
      const key = exercise.keys.find((k) => token.includes(k));
      assert.ok(key !== undefined && token.length >= 3 && token.length <= 5, where);
      const home = homeKeyOf(key);
      assert.ok(token.startsWith(/** @type {string} */ (home)) && token.endsWith(/** @type {string} */ (home)), where);
    }
  });
});

test('Neue Tasten: no strict alternation, no group twice in a row', () => {
  assert.equal(isAlternation('ghgh'), true);
  assert.equal(isAlternation('ghg'), true);
  assert.equal(isAlternation('gh'), false);
  assert.equal(isAlternation('ghhg'), false);
  eachText((exercise, text, where) => {
    if (exercise.kind !== 'new') return;
    const groups = text.split(' ');
    groups.forEach((group, i) => {
      assert.ok(!isAlternation(group) && group !== groups[i - 1], where);
      assert.ok([...group].every((c) => exercise.keys.includes(c)), where);
    });
  });
});

test('every Kombination group has a new key', () => {
  eachText((exercise, text, where) => {
    if (exercise.kind !== 'combo') return;
    for (const group of text.split(' ')) assert.ok(exercise.keys.some((k) => group.includes(k)), where);
  });
});

test('Wörter exercises with at least 10 words use words', () => {
  const words = new Set(WORDS);
  eachText((exercise, text, where, index) => {
    if (exercise.kind !== 'words' || wordsForExercise(index).length < 10) return;
    const tokens = text.split(/[ ,.-]+/).filter(Boolean);
    assert.ok(tokens.every((token) => words.has(token)), where);
  });
  const punct = EXERCISES.findIndex((e) => e.id === 'punct-words');
  assert.ok(SEEDS.some((seed) => /[,.-]/.test(generateExercise(punct, createRandom(seed)))));
});

test('same seed gives the same text', () => {
  assert.equal(generateExercise(10, createRandom(7)), generateExercise(10, createRandom(7)));
});

test('adaptive text: learned characters, every weak key, drills then words containing a weak key', () => {
  const at = (/** @type {string} */ id) => EXERCISES.findIndex((e) => e.id === id);
  const capitals = EXERCISES.length - 1; // the last world teaches capitals
  const cases = [[['k'], at('dk')], [['k', 'ö', 'g'], at('gh-words')], [['e'], capitals], [['a', 'n'], capitals],
    [[',', '.', '-'], at('punct-words')], [['f', 'j'], at('fj')]];
  const words = new Set(WORDS);
  for (const [weak, index] of /** @type {[string[], number][]} */ (cases)) {
    const allowed = learnedChars(index);
    for (const seed of SEEDS) {
      const text = generateAdaptiveExercise(weak, index, createRandom(seed));
      const where = `${weak} at ${index} seed ${seed}: ${text}`;
      assert.ok(text.length <= 80 && [...text].every((char) => allowed.has(char)), where);
      assert.ok(!text.includes('  ') && text.trim() === text, where);
      assert.ok(weak.every((key) => text.includes(key)), where);
      for (const token of text.split(' ')) {
        assert.ok(!isAlternation(token), where);
        if (words.has(token)) assert.ok(weak.some((key) => token.toLowerCase().includes(key)), where);
        else assert.ok([...token].every((char) => weak.includes(char)), where);
      }
    }
  }
});
