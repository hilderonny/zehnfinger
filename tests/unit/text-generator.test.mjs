import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXERCISES, learnedChars } from '../../app/src/lessons.js';
import { homeKeyOf } from '../../app/src/layout.js';
import { WORDS } from '../../app/src/word-list.js';
import { DRILL_LENGTH, createRandom, generateAdaptiveExercise, generateExercise, hasTripleRun, isAlternation, wordsForExercise } from '../../app/src/text-generator.js';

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

test('every exercise and seed: 40–80 learned characters (drills up to 120), single spaces', () => {
  eachText((exercise, text, where, index) => {
    const allowed = learnedChars(index);
    assert.ok(text.length >= 40 && text.length <= (exercise.kind === 'drill' ? DRILL_LENGTH : 80), where);
    if (exercise.kind === 'drill') assert.ok(text.length > 100, where);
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

test('Neue Tasten: strict alternation only with two keys and never twice in a row, no group twice in a row', () => {
  assert.equal(isAlternation('ghgh'), true);
  assert.equal(isAlternation('ghg'), true);
  assert.equal(isAlternation('gh'), false);
  assert.equal(isAlternation('ghhg'), false);
  eachText((exercise, text, where) => {
    if (exercise.kind !== 'new') return;
    const groups = text.split(' ');
    groups.forEach((group, i) => {
      assert.ok(group !== groups[i - 1], where);
      if (isAlternation(group)) assert.ok(exercise.keys.length === 2 && !isAlternation(groups[i - 1] ?? 'ff'), where);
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

/** Drills start with each key tripled; the rest must not hold a triple run. @param {string} text @param {string[]} keys */
const afterStart = (text, keys) => {
  const start = keys.map((key) => key.repeat(3)).join(' ');
  return text.startsWith(start) ? text.slice(start.length) : text;
};

test('two-key drills alternate sometimes, never twice in a row (0042)', () => {
  let alternations = 0;
  eachText((exercise, text, where) => {
    if (exercise.kind !== 'drill') return;
    const groups = text.split(' ');
    groups.forEach((group, i) => {
      if (!isAlternation(group)) return;
      alternations += 1;
      assert.ok(exercise.keys.length === 2 && !isAlternation(groups[i - 1]), where);
    });
  });
  assert.ok(alternations > 0);
});

test('only the tripled start has a character three times in a row, spaces ignored (0042)', () => {
  assert.equal(hasTripleRun('fff'), true);
  assert.equal(hasTripleRun('ff f'), true);
  assert.equal(hasTripleRun('f f f'), true);
  assert.equal(hasTripleRun('ff jf'), false);
  eachText((exercise, text, where) => {
    if (exercise.kind === 'drill') assert.ok(text.startsWith(exercise.keys.map((key) => key.repeat(3)).join(' ')), where);
    assert.ok(!hasTripleRun(afterStart(text, exercise.keys)), where);
  });
  for (const seed of Array.from({ length: 200 }, (_, i) => i)) {
    const text = generateExercise(0, createRandom(seed));
    assert.ok(!hasTripleRun(afterStart(text, ['f', 'j'])) && text.length > 100, `fj seed ${seed}: ${text}`);
  }
  for (const weak of [['k'], ['f', 'j'], ['a']]) {
    for (const seed of SEEDS) {
      const text = generateAdaptiveExercise(weak, 2, createRandom(seed));
      assert.ok(!hasTripleRun(afterStart(text, weak)) && text.length >= 40, `${weak} seed ${seed}: ${text}`);
    }
  }
});

test('same seed gives the same text', () => {
  assert.equal(generateExercise(10, createRandom(7)), generateExercise(10, createRandom(7)));
});

test('adaptive text: learned characters, every weak key, drills then words containing a weak key; a single weak key drills with the home row', () => {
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
        if (isAlternation(token)) assert.ok(weak.length === 2, where);
        if (words.has(token)) assert.ok(weak.some((key) => token.toLowerCase().includes(key)), where);
        else if (weak.length > 1) assert.ok([...token].every((char) => weak.includes(char)), where);
        else assert.ok(token === weak[0].repeat(3) || token.includes(weak[0]) && [...token].every((char) => weak.includes(char) || 'asdfjklö'.includes(char)), where);
      }
    }
  }
});

test('generateTargetExercise: drills of pairs, keys and a movement, then words; learned characters, no triple runs (0059)', async () => {
  const { generateTargetExercise, movementPairs } = await import('../../app/src/text-generator.js');
  const { EXERCISES, learnedChars } = await import('../../app/src/lessons.js');
  const index = EXERCISES.length - 1;
  const learned = learnedChars(index);
  /** @type {import('../../app/src/key-diagnosis.js').Target[]} */
  const targets = [{ kind: 'pair', id: 'ft' }, { kind: 'key', id: 'e' }, { kind: 'movement', id: 'lower' }];
  const lowerPairs = movementPairs('lower', learned);
  assert.ok(lowerPairs.includes('fv') && !lowerPairs.includes('ft'));
  for (let seed = 1; seed <= 30; seed += 1) {
    const text = generateTargetExercise(targets, index, createRandom(seed));
    assert.ok(text.length <= 80 && text.length > 50, text);
    assert.ok([...text].every((char) => learned.has(char)), text);
    assert.equal(hasTripleRun(text.split(' ').filter((token) => token !== 'eee').join(' ')), false, text);
    assert.ok(text.includes('ft'), text);
  }
  assert.equal(generateTargetExercise([{ kind: 'key', id: 'k' }], 2, createRandom(5)), generateAdaptiveExercise(['k'], 2, createRandom(5)));
});
