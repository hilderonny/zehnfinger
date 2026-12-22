import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RACE_LENGTH, formatRaceTime, ghostIndex, newRace, raceStats, raceText, typeKey } from '../../app/src/race-game.js';
import { createRandom } from '../../app/src/text-generator.js';

const POOLS = [['rose', 'rad', 'tor', 'lila', 'sterne'], ['abcdefgh'], ['ab', 'cd'], ['xyz']];

test('race text: exactly 100 characters of pool letters and single spaces, deterministic', () => {
  for (const pool of POOLS) {
    for (let seed = 1; seed < 40; seed += 1) {
      const text = raceText(pool, createRandom(seed));
      assert.equal(text.length, RACE_LENGTH);
      assert.equal(text, text.trim());
      assert.doesNotMatch(text, / {2}/);
      const letters = new Set(pool.join(''));
      assert.ok([...text].every((char) => char === ' ' || letters.has(char)), text);
      const words = text.split(' ');
      assert.ok(words.slice(0, -1).every((word) => pool.includes(word)), text);
      const last = /** @type {string} */ (words.at(-1));
      assert.ok(pool.includes(last) || !/(.)\1/.test(last), last);
      assert.equal(raceText(pool, createRandom(seed)), text);
    }
  }
});

test('a wrong key blocks and records its position once; the 100th character finishes', () => {
  const text = 'ab'.repeat(RACE_LENGTH / 2);
  let { state, event } = typeKey(newRace(text), 'a', 120.4);
  assert.equal(event, 'letter');
  ({ state, event } = typeKey(state, 'x', 200));
  ({ state } = typeKey(state, ' ', 300));
  assert.equal(event, 'wrong');
  assert.equal(state.typed, 1);
  assert.deepEqual(state.errors, [1]);
  assert.equal(state.wrong, 2);
  for (let i = 1; i < RACE_LENGTH; i += 1) ({ state, event } = typeKey(state, text[i], 400 + i * 10));
  assert.equal(event, 'finished');
  assert.equal(state.times.length, RACE_LENGTH);
  assert.equal(state.times[0], 120);
  assert.ok(state.times.every((time, i) => i === 0 || state.times[i - 1] <= time));
});

test('ghost index counts entries up to the time', () => {
  const ghost = [100, 200, 200, 300];
  assert.equal(ghostIndex(ghost, 0), 0);
  assert.equal(ghostIndex(ghost, 200), 3);
  assert.equal(ghostIndex(ghost, 250), 3);
  assert.equal(ghostIndex(ghost, 9999), 4);
});

test('race stats: Anschläge/Min. and percent correct', () => {
  const state = { ...newRace('a'.repeat(RACE_LENGTH)), typed: RACE_LENGTH, wrong: 4, times: [...Array(RACE_LENGTH - 1).fill(0), 40000] };
  assert.deepEqual(raceStats(state), { ms: 40000, speed: 150, percent: 96 });
});

test('race time format m:ss,t', () => {
  assert.equal(formatRaceTime(0), '0:00,0');
  assert.equal(formatRaceTime(42600), '0:42,6');
  assert.equal(formatRaceTime(61050), '1:01,0');
});
