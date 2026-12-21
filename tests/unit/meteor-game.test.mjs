import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_ON_SCREEN, MIN_WORDS, correctPercent, destroyedText, gameWords, newGame, step, typeKey, waveParams } from '../../app/src/meteor-game.js';
import { emptyProgress, recordResult } from '../../app/src/progress.js';
import { practiceChars } from '../../app/src/key-stats.js';
import { EXERCISES } from '../../app/src/lessons.js';
import { createRandom } from '../../app/src/text-generator.js';

/** Progress with the first `count` exercises passed. @param {number} count */
function passedUpTo(count) {
  let progress = emptyProgress();
  for (const exercise of EXERCISES.slice(0, count)) {
    progress = recordResult(progress, exercise.id, { accuracy: 1, speed: 50, textLength: 80, errorCount: 0 });
  }
  return progress;
}

/** @param {import('../../app/src/meteor-game.js').Meteor[]} meteors */
const withMeteors = (meteors) => ({ ...newGame(['xx']), toSpawn: 0, meteors });
/** @param {number} id @param {string} word @param {number} y */
const meteor = (id, word, y) => ({ id, word, x: 500, y, speed: 0.1, typed: 0, errors: [] });

test('word pool: only practice characters, lowercase, 2–8 letters; filled up to 20', () => {
  for (const count of [7, 30, EXERCISES.length]) {
    const progress = passedUpTo(count);
    const chars = practiceChars(progress);
    const words = gameWords(progress);
    assert.ok(words.length >= MIN_WORDS);
    assert.equal(new Set(words).size, words.length);
    for (const word of words) {
      assert.ok(word.length >= 2 && word.length <= 8, word);
      assert.equal(word, word.toLowerCase());
      assert.ok([...word].every((char) => chars.has(char)), word);
    }
  }
  const few = gameWords(passedUpTo(3));
  assert.equal(few.length, MIN_WORDS);
  assert.ok(few.some((word) => word.length === 3));
});

test('targeting picks the lowest meteor with that first letter', () => {
  const state = withMeteors([meteor(1, 'rose', 0.2), meteor(2, 'rad', 0.6), meteor(3, 'tor', 0.9)]);
  const { state: next, event } = typeKey(state, 'r');
  assert.equal(event, 'target');
  assert.equal(next.target, 2);
  assert.equal(next.meteors.find((m) => m.id === 2)?.typed, 1);
});

test('wrong key keeps the target and records the error position once; without target it only counts', () => {
  let { state } = typeKey(withMeteors([meteor(1, 'rose', 0.5)]), 'r');
  ({ state } = typeKey(state, 'x'));
  ({ state } = typeKey(state, ' '));
  assert.equal(state.target, 1);
  assert.deepEqual(state.meteors[0].errors, [1]);
  assert.equal(state.wrong, 2);
  const lone = typeKey(withMeteors([meteor(1, 'rose', 0.5)]), 'k');
  assert.equal(lone.event, 'wrong');
  assert.equal(lone.state.target, null);
  assert.equal(lone.state.wrong, 1);
});

test('a destroyed word gives 10 points per letter and frees the target', () => {
  let state = withMeteors([meteor(1, 'tor', 0.5), meteor(2, 'rad', 0.4)]);
  /** @type {string} */ let event = '';
  for (const char of 'tor') ({ state, event } = typeKey(state, char));
  assert.equal(event, 'destroyed');
  assert.equal(state.points, 30);
  assert.equal(state.target, null);
  assert.deepEqual(state.meteors.map((m) => m.id), [2]);
  assert.equal(state.correct, 3);
  assert.deepEqual(state.destroyed, [{ word: 'tor', errors: [] }]);
});

test('destroyed text joins words with spaces and shifts error positions', () => {
  const state = { ...newGame([]), destroyed: [{ word: 'tor', errors: [1] }, { word: 'rad', errors: [0, 2] }] };
  assert.deepEqual(destroyedText(state), { text: 'tor rad', errors: [1, 4, 6] });
  assert.equal(correctPercent({ ...state, correct: 19, wrong: 1 }), 95);
  assert.equal(correctPercent(state), 0);
});

test('no two meteors share a first letter and at most 5 are on screen', () => {
  const random = createRandom(7);
  let state = newGame(gameWords(passedUpTo(EXERCISES.length)));
  for (let i = 0; i < 2000; i += 1) {
    ({ state } = step(state, 0.1, random));
    const firsts = state.meteors.map((m) => m.word[0]);
    assert.equal(new Set(firsts).size, firsts.length);
    assert.ok(state.meteors.length <= MAX_ON_SCREEN);
    for (const m of state.meteors) assert.ok(m.x >= 80 && m.x <= 920);
    if (state.over) break;
  }
  assert.equal(state.over, true);
});

test('a ground hit costs one shield point and frees its target; at 0 the round is over', () => {
  let state = { ...withMeteors([meteor(1, 'rose', 0.95)]), shield: 2 };
  ({ state } = typeKey(state, 'r'));
  const first = step(state, 1, () => 0.5);
  assert.equal(first.state.shield, 1);
  assert.equal(first.state.target, null);
  assert.equal(first.events[0].type, 'hit');
  assert.equal(first.state.over, false);
  const last = step({ ...first.state, meteors: [meteor(2, 'tor', 0.99)] }, 1, () => 0.5);
  assert.equal(last.state.shield, 0);
  assert.equal(last.state.over, true);
  assert.deepEqual(step(last.state, 1, () => 0.5).state, last.state);
});

test('wave parameters grow and stop at their limits', () => {
  assert.deepEqual(waveParams(1), { count: 8, fallSeconds: 12, spawnGap: 2.6 });
  assert.equal(waveParams(5).count, 16);
  assert.equal(waveParams(5).fallSeconds, 8);
  assert.ok(Math.abs(waveParams(5).spawnGap - 1.8) < 1e-9);
  assert.deepEqual(waveParams(12), { count: 30, fallSeconds: 4, spawnGap: 0.9 });
});

test('the next wave starts 2 s after the last meteor is gone', () => {
  const ended = withMeteors([]);
  const { state, events } = step(ended, 0.1, () => 0.5);
  assert.deepEqual(events, [{ type: 'wave', wave: 2 }]);
  assert.equal(state.toSpawn, waveParams(2).count);
  let current = state;
  for (let i = 0; i < 19; i += 1) ({ state: current } = step(current, 0.1, () => 0.5));
  assert.equal(current.meteors.length, 0);
  ({ state: current } = step(current, 0.1, () => 0.5));
  ({ state: current } = step(current, 0.1, () => 0.5));
  assert.equal(current.meteors.length, 1);
});

test('the game is deterministic for the same random source', () => {
  const words = gameWords(passedUpTo(30));
  const run = () => {
    const random = createRandom(3);
    let state = newGame(words);
    for (let i = 0; i < 300; i += 1) ({ state } = step(state, 0.05, random));
    return state;
  };
  assert.deepEqual(run(), run());
});

test('a new meteor keeps 120 apart from meteors still near the top', () => {
  const random = createRandom(5);
  for (let i = 0; i < 200; i += 1) {
    const state = { ...newGame(['ab', 'cd']), meteors: [{ ...meteor(99, 'xy', 0.25), x: 100 + i * 4 }] };
    const { state: next } = step(state, 0.01, random);
    const spawned = next.meteors.find((m) => m.id !== 99);
    assert.ok(spawned && Math.abs(spawned.x - state.meteors[0].x) >= 120);
  }
});

test('a blocked spawn does not pile up: after a free slot, the next meteor waits a full spawn gap', () => {
  const full = { ...newGame(['ab', 'cd', 'ef', 'gh', 'ij', 'kl', 'mn']), meteors: [1, 2, 3, 4, 5].map((id) => ({ ...meteor(id, `${'acegi'[id - 1]}x`, 0.1), speed: 0 })) };
  let { state } = step(full, 3, () => 0.5);
  assert.equal(state.meteors.length, 5);
  ({ state } = step({ ...state, meteors: state.meteors.slice(1) }, 0.01, () => 0.5));
  assert.equal(state.meteors.length, 5);
  ({ state } = step({ ...state, meteors: state.meteors.slice(1) }, 0.01, () => 0.5));
  assert.equal(state.meteors.length, 4);
});
