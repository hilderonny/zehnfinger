// Game „Meteoritenschauer“: words fall as meteors, typing a word destroys it (decision 0040, plan M9). Pure and immutable:
// time is passed in, randomness injected.
import { WORDS } from './word-list.js';
import { practiceChars } from './key-stats.js';

export const SHIELD = 3;
export const MAX_ON_SCREEN = 5;
export const POINTS_PER_LETTER = 10;
export const WAVE_PAUSE = 2;
export const MIN_WORDS = 20;
/**
 * Meteors spawn with x in [X_MIN, X_MAX] of a 1000 wide scene, at least X_GAP from those spawned in the last RECENT seconds
 * or still above NEAR_TOP (slow waves spawn less often than every 2 s, so their word pills would overlap; assumption 0041).
 */
export const X_MIN = 80;
export const X_MAX = 920;
export const X_GAP = 120;
const RECENT = 2;
const NEAR_TOP = 0.3;
const X_TRIES = 20;
const FILL_STRIDE = 37;

/** @typedef {{id: number, word: string, x: number, y: number, speed: number, typed: number, errors: number[]}} Meteor x 0–1000, y 0 (top) – 1 (ground), speed per second */
/**
 * @typedef {{words: string[], wave: number, toSpawn: number, spawnIn: number, pauseIn: number, meteors: Meteor[], target: number|null,
 *   shield: number, points: number, destroyed: {word: string, errors: number[]}[], correct: number, wrong: number, over: boolean,
 *   nextId: number}} GameState
 */
/** @typedef {{type: 'hit', meteor: Meteor} | {type: 'wave', wave: number}} StepEvent */
/** @typedef {'target'|'letter'|'destroyed'|'wrong'} KeyEvent */

/**
 * Word pool: lowercase words of 2–8 letters made only of the practice characters; filled up to MIN_WORDS with 3-letter groups.
 * @param {import('./progress.js').Progress} progress
 * @returns {string[]}
 */
export function gameWords(progress) {
  const chars = practiceChars(progress);
  const words = new Set(WORDS.map((word) => word.toLowerCase())
    .filter((word) => word.length >= 2 && word.length <= 8 && [...word].every((char) => chars.has(char))));
  const list = [...chars];
  const groups = list.flatMap((a) => list.flatMap((b) => list.flatMap((c) => (a !== b && b !== c ? [a + b + c] : []))));
  // A prime stride spreads the picks, so first letters vary; with fewer than 37 characters it is coprime to the group count.
  for (let i = 0; words.size < MIN_WORDS && i < groups.length; i += 1) words.add(groups[(i * FILL_STRIDE) % groups.length]);
  return [...words];
}

/** @param {number} wave @returns {{count: number, fallSeconds: number, spawnGap: number}} */
export function waveParams(wave) {
  return { count: 6 + 2 * wave, fallSeconds: Math.max(4, 12 - (wave - 1)), spawnGap: Math.max(0.9, 2.6 - 0.2 * (wave - 1)) };
}

/** @param {string[]} words @returns {GameState} */
export function newGame(words) {
  return {
    words, wave: 1, toSpawn: waveParams(1).count, spawnIn: 0, pauseIn: 0, meteors: [], target: null,
    shield: SHIELD, points: 0, destroyed: [], correct: 0, wrong: 0, over: false, nextId: 1,
  };
}

/**
 * Advances the game by `seconds`: meteors fall, ground hits cost shield, new meteors spawn, waves change.
 * @param {GameState} state
 * @param {number} seconds
 * @param {() => number} random
 * @returns {{state: GameState, events: StepEvent[]}}
 */
export function step(state, seconds, random) {
  if (state.over) return { state, events: [] };
  /** @type {StepEvent[]} */ const events = [];
  let { shield, target, toSpawn, spawnIn, pauseIn, wave, nextId } = state;
  /** @type {Meteor[]} */ const meteors = [];
  for (const meteor of state.meteors) {
    const moved = { ...meteor, y: meteor.y + meteor.speed * seconds };
    if (moved.y < 1) {
      meteors.push(moved);
      continue;
    }
    shield -= 1;
    if (target === meteor.id) target = null;
    events.push({ type: 'hit', meteor: moved });
  }
  if (shield <= 0) return { state: { ...state, meteors, shield: 0, target: null, over: true }, events };

  if (pauseIn > 0) pauseIn = Math.max(0, pauseIn - seconds);
  else if (toSpawn > 0) {
    spawnIn -= seconds;
    if (spawnIn <= 0) {
      const meteor = spawn(state.words, meteors, waveParams(wave).fallSeconds, nextId, random);
      if (meteor) {
        meteors.push(meteor);
        nextId += 1;
        toSpawn -= 1;
        spawnIn = Math.max(spawnIn, 0) + waveParams(wave).spawnGap;
      }
    }
  } else if (meteors.length === 0) {
    wave += 1;
    toSpawn = waveParams(wave).count;
    spawnIn = 0;
    pauseIn = WAVE_PAUSE;
    events.push({ type: 'wave', wave });
  }
  return { state: { ...state, meteors, shield, target, toSpawn, spawnIn, pauseIn, wave, nextId }, events };
}

/**
 * A new meteor whose first letter no meteor on screen has; null if none fits or the screen is full.
 * @param {string[]} words
 * @param {Meteor[]} meteors
 * @param {number} fallSeconds
 * @param {number} id
 * @param {() => number} random
 * @returns {Meteor|null}
 */
function spawn(words, meteors, fallSeconds, id, random) {
  if (meteors.length >= MAX_ON_SCREEN) return null;
  const used = new Set(meteors.map((meteor) => meteor.word[0]));
  const free = words.filter((word) => !used.has(word[0]));
  if (free.length === 0) return null;
  const word = free[Math.floor(random() * free.length)];
  const recent = meteors.filter((meteor) => meteor.y / meteor.speed < RECENT || meteor.y < NEAR_TOP).map((meteor) => meteor.x);
  let x = 0;
  for (let i = 0; i < X_TRIES; i += 1) {
    x = Math.round(X_MIN + random() * (X_MAX - X_MIN));
    if (recent.every((other) => Math.abs(other - x) >= X_GAP)) break;
  }
  return { id, word, x, y: 0, speed: 1 / fallSeconds, typed: 0, errors: [] };
}

/**
 * One typed character. Without a target, it picks the lowest meteor whose word starts with it. A wrong key only counts (decision 0040).
 * @param {GameState} state
 * @param {string} char
 * @returns {{state: GameState, event: KeyEvent, meteor: Meteor|null}} meteor: the targeted one after the key, null for a wrong key without target
 */
export function typeKey(state, char) {
  if (state.over) return { state, event: 'wrong', meteor: null };
  const current = state.meteors.find((meteor) => meteor.id === state.target);
  if (!current) {
    const lowest = state.meteors.filter((meteor) => meteor.word[0] === char).sort((a, b) => b.y - a.y)[0];
    if (!lowest) return { state: { ...state, wrong: state.wrong + 1 }, event: 'wrong', meteor: null };
    const meteor = { ...lowest, typed: 1 };
    return { state: replace({ ...state, target: meteor.id, correct: state.correct + 1 }, meteor), event: 'target', meteor };
  }
  if (current.word[current.typed] !== char) {
    const errors = current.errors.includes(current.typed) ? current.errors : [...current.errors, current.typed];
    const meteor = { ...current, errors };
    return { state: replace({ ...state, wrong: state.wrong + 1 }, meteor), event: 'wrong', meteor };
  }
  const meteor = { ...current, typed: current.typed + 1 };
  const correct = state.correct + 1;
  if (meteor.typed < meteor.word.length) return { state: replace({ ...state, correct }, meteor), event: 'letter', meteor };
  return {
    state: {
      ...state, correct, target: null,
      meteors: state.meteors.filter((other) => other.id !== meteor.id),
      points: state.points + POINTS_PER_LETTER * meteor.word.length,
      destroyed: [...state.destroyed, { word: meteor.word, errors: meteor.errors }],
    },
    event: 'destroyed',
    meteor,
  };
}

/** @param {GameState} state @param {Meteor} meteor */
const replace = (state, meteor) => ({ ...state, meteors: state.meteors.map((other) => (other.id === meteor.id ? meteor : other)) });

/**
 * Destroyed words joined by spaces with their error positions, for one key statistics update per round.
 * @param {GameState} state
 * @returns {{text: string, errors: number[]}}
 */
export function destroyedText(state) {
  let offset = 0;
  /** @type {number[]} */ const errors = [];
  for (const { word, errors: positions } of state.destroyed) {
    errors.push(...positions.map((position) => offset + position));
    offset += word.length + 1;
  }
  return { text: state.destroyed.map(({ word }) => word).join(' '), errors };
}

/** Share of correct keystrokes in percent, rounded; 0 without keystrokes. @param {GameState} state */
export function correctPercent(state) {
  const all = state.correct + state.wrong;
  return all === 0 ? 0 : Math.round((state.correct / all) * 100);
}
